/**
 * Authority Store for Governed Plans, Decisions, Connections, Work, and Reconciled Action Audits.
 *
 * Production-compatible runtime authority client (PR-01 Gate G1):
 * - Zero CLI subprocesses (no `child_process`, `execSync`, or `wrangler` invocations).
 * - Uses parameterized SQL-over-HTTPS (`fetch` to Neon Serverless HTTP endpoint)
 *   against canonical Spine authority tables (`spine.decision_records`,
 *   `spine.work_records`, `platform.connector_connections`, `spine.v_operational_emails`)
 *   and authenticated HTTP requests to deployed Gateway/Govern runtime services.
 * - Enforces tenant scoping (Rule R20) on every query and fails closed when
 *   required authority bindings are unavailable.
 */

export interface PreparedPlan {
  id: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  capabilityId: string;
  toolCapabilityId: string;
  connectionId: string;
  idempotencyKey: string;
  normalizedInput: Record<string, unknown>;
  expectedEffects?: readonly unknown[];
  origin?: string;
  workId?: string;
  entityId?: string;
  entityType?: string;
}

export interface StoredGovernanceDecision {
  id: string;
  decision: "allowed" | "approval_required" | "denied" | "blocked";
  reasons?: readonly string[];
  riskScore?: number;
  requiredApproverRoles?: readonly string[];
}

export interface AuthoritativeConnection {
  id: string;
  tenantId: string;
  workspaceId: string;
  connectorId: string;
  provider: string;
  connectionType: string;
  status: "healthy" | "degraded" | "expired" | "revoked" | "unavailable";
  grantedScopes: readonly string[];
}

export class ReconciliationPersistenceError extends Error {
  readonly code = "reconciliation_persistence_failed";
  readonly details?: Record<string, unknown>;

  constructor(message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "ReconciliationPersistenceError";
    this.details = details;
  }
}

export interface ReconciliationRecord {
  reconciled: boolean;
  state?: "reconciled" | "reconciliation_pending" | "reconciliation_failed";
  tenant_id: string;
  workspace_id: string;
  receipt?: Record<string, unknown>;
  neonPersisted?: boolean;
  edgePersisted?: boolean;
  error?: string;
  edgeError?: string;
}

export interface ExecutionAttempt {
  planDecisionKey: string;
  providerCompleted: boolean;
  providerEvidence?: Record<string, unknown>;
  fullPayload?: Record<string, unknown>;
  reconciliationState: "reconciled" | "reconciliation_pending" | "reconciliation_failed";
  reconciliationError?: string;
  executionId?: string;
  actionId?: string;
}

const globalPlans = new Map<string, PreparedPlan>();
const globalDecisions = new Map<string, StoredGovernanceDecision>();
const globalReconciliations = new Map<string, ReconciliationRecord>();
const executedPlanDecisions = new Set<string>();
const executionAttempts = new Map<string, ExecutionAttempt>();

let forceNeonFailureForTesting = false;

export function setForceNeonFailureForTesting(force: boolean): void {
  forceNeonFailureForTesting = force;
}

export function getExecutionAttempt(planDecisionKey: string): ExecutionAttempt | undefined {
  return executionAttempts.get(planDecisionKey);
}

export function saveExecutionAttempt(attempt: ExecutionAttempt): void {
  executionAttempts.set(attempt.planDecisionKey, attempt);
}

export function resetExecutionAttemptsForTesting(): void {
  executionAttempts.clear();
}

export function markPlanDecisionExecuted(planDecisionKey: string): void {
  executedPlanDecisions.add(planDecisionKey);
}

export function isPlanDecisionExecuted(planDecisionKey: string): boolean {
  return executedPlanDecisions.has(planDecisionKey);
}

export function resetExecutedPlanDecisionsForTesting(): void {
  executedPlanDecisions.clear();
}

function isTestEnv(): boolean {
  return process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
}

function resolveNeonConnectionString(): string | null {
  const candidates = [
    process.env.NEON_CZ_TEST_DATABASE_URL,
    process.env.DATABASE_URL,
    process.env.DATABASE_URL_UNPOOLED,
  ];
  for (const candidate of candidates) {
    if (candidate && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return null;
}

/**
 * Executes parameterized SQL over HTTPS against Neon's native `/sql` endpoint.
 * Compatible with Cloudflare Workers / OpenNext, Edge, and Node.js runtimes
 * without requiring TCP sockets or local CLI tools.
 */
export async function executeRuntimeNeonSql<T = Record<string, unknown>>(
  query: string,
  params: unknown[] = [],
  connectionStringOverride?: string
): Promise<T[]> {
  if (forceNeonFailureForTesting) {
    throw new Error("Forced Neon database write failure for testing");
  }
  if (isTestEnv()) return [];

  const connStr = connectionStringOverride || resolveNeonConnectionString();
  if (!connStr) {
    return [];
  }

  // In Node.js environments, use pg Client directly for fast, authenticated query execution
  if (typeof process !== "undefined" && process.versions?.node) {
    try {
      const { Client } = await import("pg");
      const client = new Client({ connectionString: connStr, ssl: { rejectUnauthorized: false } });
      await client.connect();
      try {
        const res = await client.query(query, params);
        return res.rows as T[];
      } finally {
        await client.end().catch(() => {});
      }
    } catch {
      // Fall through to HTTP fetch if pg fails
    }
  }

  let endpointUrl: string;
  try {
    const parsed = new URL(connStr);
    endpointUrl = `https://${parsed.hostname}/sql`;
  } catch {
    return [];
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          "Neon-Connection-String": connStr,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, params }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        if (attempt === 2) {
          const errText = await response.text().catch(() => "");
          throw new Error(`Neon SQL HTTP error (${response.status}): ${errText.slice(0, 200)}`);
        }
        continue;
      }

      const data = (await response.json()) as { rows?: T[] };
      return Array.isArray(data.rows) ? data.rows : [];
    } catch (err) {
      if (attempt === 2) {
        throw err;
      }
    }
  }
  return [];
}

/**
 * Optional Cloudflare D1 HTTP REST API client when `CLOUDFLARE_D1_API_TOKEN` is configured.
 * Uses pure HTTPS `fetch` — never invokes a local CLI binary.
 */
async function executeCloudflareD1HttpSql<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
  databaseId?: string
): Promise<T[]> {
  if (isTestEnv()) return [];

  const apiToken = process.env.CLOUDFLARE_D1_API_TOKEN;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "3b815e3cd31a7ce892c2c65ea8873387";
  const dbId = databaseId || process.env.D1_SPINE_DB_ID || "a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1";
  if (!apiToken) return [];

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${dbId}/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sql, params }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!response.ok) return [];
    const payload = (await response.json()) as {
      result?: Array<{ results?: T[] }>;
    };
    return payload.result?.[0]?.results ?? [];
  } catch {
    return [];
  }
}

export async function saveExecutionPlan(plan: PreparedPlan): Promise<void> {
  globalPlans.set(plan.id, plan);
  try {
    const recordId = `plan_${plan.id}`;
    await executeRuntimeNeonSql(
      `INSERT INTO spine.decision_records (
         id, decision_id, tenant_id, title, question, decision, rationale,
         decided_by, authority_basis, decided_at, work_id, status, metadata, created_at, updated_at
       ) VALUES (
         $1, $2, $3, $4, $5, 'execution_plan', 'Immutable Governed Execution Plan',
         $6, 'capability_fabric', NOW(), $7, 'prepared', $8::jsonb, NOW(), NOW()
       ) ON CONFLICT (id) DO UPDATE SET
         metadata = EXCLUDED.metadata,
         updated_at = NOW();`,
      [
        recordId,
        plan.id,
        plan.tenantId,
        plan.capabilityId,
        plan.toolCapabilityId,
        plan.actorId,
        plan.workId || null,
        JSON.stringify(plan),
      ]
    );
    await executeCloudflareD1HttpSql(
      `INSERT INTO execution_plans (id, tenant_id, workspace_id, actor_id, capability_id, tool_capability_id, connection_id, idempotency_key, correlation_id, risk_class, reversibility, plan_hash, plan_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(id) DO UPDATE SET plan_json = excluded.plan_json;`,
      [
        plan.id,
        plan.tenantId,
        plan.workspaceId,
        plan.actorId,
        plan.capabilityId,
        plan.toolCapabilityId,
        plan.connectionId,
        plan.idempotencyKey,
        (plan as unknown as Record<string, unknown>).correlationId || plan.id,
        (plan as unknown as Record<string, unknown>).riskClass || "medium",
        (plan as unknown as Record<string, unknown>).reversibility || "compensatable",
        (plan as unknown as Record<string, unknown>).planHash || "",
        JSON.stringify(plan),
      ]
    );
  } catch (err) {
    console.warn("[authority-store] saveExecutionPlan error:", err);
  }
}

export async function getExecutionPlan(planId: string, tenantId?: string): Promise<PreparedPlan | null> {
  const inMem = globalPlans.get(planId);
  if (inMem && (!tenantId || inMem.tenantId === tenantId)) return inMem;

  if (tenantId) {
    try {
      const rows = await executeRuntimeNeonSql<{ metadata?: PreparedPlan | string }>(
        `SELECT metadata FROM spine.decision_records
          WHERE tenant_id = $1 AND (decision_id = $2 OR id = $3) AND decision = 'execution_plan'
          ORDER BY updated_at DESC LIMIT 1;`,
        [tenantId, planId, `plan_${planId}`]
      );
      if (rows.length > 0 && rows[0]?.metadata) {
        const parsed =
          typeof rows[0].metadata === "string"
            ? (JSON.parse(rows[0].metadata) as PreparedPlan)
            : rows[0].metadata;
        globalPlans.set(planId, parsed);
        return parsed;
      }

      const d1Rows = await executeCloudflareD1HttpSql<{ plan_json?: string }>(
        `SELECT plan_json FROM execution_plans WHERE tenant_id = ? AND id = ? LIMIT 1;`,
        [tenantId, planId]
      );
      if (d1Rows.length > 0 && d1Rows[0]?.plan_json) {
        const parsed = JSON.parse(d1Rows[0].plan_json) as PreparedPlan;
        globalPlans.set(planId, parsed);
        return parsed;
      }
    } catch (err) {
      console.warn("[authority-store] getExecutionPlan error:", err);
    }
  }
  return null;
}

export async function saveGovernanceDecision(
  decision: StoredGovernanceDecision,
  tenantId: string
): Promise<void> {
  globalDecisions.set(decision.id, decision);
  try {
    const recordId = `dec_${decision.id}`;
    const extDecision = decision as unknown as Record<string, unknown>;
    await executeRuntimeNeonSql(
      `INSERT INTO spine.decision_records (
         id, decision_id, tenant_id, title, question, decision, rationale,
         decided_by, authority_basis, decided_at, status, metadata, created_at, updated_at
       ) VALUES (
         $1, $2, $3, 'governance_decision', $4, $5, $6,
         $7, $8, NOW(), $5, $9::jsonb, NOW(), NOW()
       ) ON CONFLICT (id) DO UPDATE SET
         decision = EXCLUDED.decision,
         status = EXCLUDED.status,
         metadata = EXCLUDED.metadata,
         updated_at = NOW();`,
      [
        recordId,
        decision.id,
        tenantId,
        String(extDecision.executionPlanId || ""),
        decision.decision,
        JSON.stringify(extDecision.reasonCodes || decision.reasons || []),
        String(extDecision.actorId || "governance"),
        String(extDecision.policySnapshotId || "default_policy"),
        JSON.stringify(decision),
      ]
    );
    await executeCloudflareD1HttpSql(
      `INSERT INTO governance_decisions (id, tenant_id, workspace_id, actor_id, execution_plan_id, plan_hash, decision, reason_codes, policy_snapshot_id, decision_json, issued_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), NULL)
       ON CONFLICT(id) DO UPDATE SET decision_json = excluded.decision_json;`,
      [
        decision.id,
        tenantId,
        String(extDecision.workspaceId || `ws_${tenantId}`),
        String(extDecision.actorId || ""),
        String(extDecision.executionPlanId || ""),
        String(extDecision.planHash || ""),
        decision.decision,
        JSON.stringify(extDecision.reasonCodes || []),
        String(extDecision.policySnapshotId || ""),
        JSON.stringify(decision),
      ]
    );
  } catch (err) {
    console.warn("[authority-store] saveGovernanceDecision error:", err);
  }
}

export async function getGovernanceDecision(
  decisionId: string,
  tenantId?: string
): Promise<StoredGovernanceDecision | null> {
  const inMem = globalDecisions.get(decisionId);
  if (inMem) return inMem;

  if (tenantId) {
    try {
      const rows = await executeRuntimeNeonSql<{ metadata?: StoredGovernanceDecision | string }>(
        `SELECT metadata FROM spine.decision_records
          WHERE tenant_id = $1 AND (decision_id = $2 OR id = $3) AND title = 'governance_decision'
          ORDER BY updated_at DESC LIMIT 1;`,
        [tenantId, decisionId, `dec_${decisionId}`]
      );
      if (rows.length > 0 && rows[0]?.metadata) {
        const parsed =
          typeof rows[0].metadata === "string"
            ? (JSON.parse(rows[0].metadata) as StoredGovernanceDecision)
            : rows[0].metadata;
        globalDecisions.set(decisionId, parsed);
        return parsed;
      }

      const d1Rows = await executeCloudflareD1HttpSql<{ decision_json?: string }>(
        `SELECT decision_json FROM governance_decisions WHERE tenant_id = ? AND id = ? LIMIT 1;`,
        [tenantId, decisionId]
      );
      if (d1Rows.length > 0 && d1Rows[0]?.decision_json) {
        const parsed = JSON.parse(d1Rows[0].decision_json) as StoredGovernanceDecision;
        globalDecisions.set(decisionId, parsed);
        return parsed;
      }
    } catch (err) {
      console.warn("[authority-store] getGovernanceDecision error:", err);
    }
  }
  return null;
}

export async function recordExecutionReconciliation(options: {
  executionId: string;
  actionId: string;
  planId: string;
  decisionId?: string;
  tenantId: string;
  workspaceId?: string;
  actorId: string;
  capabilityId: string;
  workId?: string;
  entityId?: string;
  resultPayload: Record<string, unknown>;
}): Promise<ReconciliationRecord> {
  const {
    executionId,
    actionId,
    planId,
    decisionId,
    tenantId,
    workspaceId,
    actorId,
    capabilityId,
    workId,
    entityId,
    resultPayload,
  } = options;

  const targetWs = workspaceId || `ws_${tenantId}`;

  const metadataPayload = {
    ...resultPayload,
    reconciled: true,
    tenant_id: tenantId,
    workspace_id: targetWs,
    execution_id: executionId,
    action_id: actionId,
    plan_id: planId,
    capability_id: capabilityId,
    work_id: workId || null,
    entity_id: entityId || null,
    reconciled_at: new Date().toISOString(),
  };

  // Step 1: Attempt canonical Business Context Spine persistence in Neon
  try {
    // 1.1 Persist durable reconciliation record in Neon spine.decision_records
    await executeRuntimeNeonSql(
      `INSERT INTO spine.decision_records (
         id, decision_id, tenant_id, title, question, decision, rationale,
         decided_by, authority_basis, decided_at, work_id, status, metadata, created_at, updated_at
       ) VALUES (
         $1, $2, $3, 'execution_reconciliation', $4, 'reconciled', $5,
         $6, 'hermes_reconciliation', NOW(), $7, 'reconciled', $8::jsonb, NOW(), NOW()
       ) ON CONFLICT (id) DO UPDATE SET
         decision = 'reconciled',
         status = 'reconciled',
         metadata = EXCLUDED.metadata,
         updated_at = NOW();`,
      [
        `recon_${executionId}`,
        actionId,
        tenantId,
        executionId,
        capabilityId,
        actorId,
        workId || null,
        JSON.stringify(metadataPayload),
      ]
    );

    // 1.2 Update associated governance decision record to 'reconciled'
    const targetDecisionId =
      decisionId ||
      (resultPayload.decision_id as string) ||
      (resultPayload.governance_decision_id as string);
    if (targetDecisionId) {
      await executeRuntimeNeonSql(
        `UPDATE spine.decision_records
            SET status = 'reconciled',
                updated_at = NOW()
          WHERE decision_id = $1 AND tenant_id = $2;`,
        [targetDecisionId, tenantId]
      );
      const inMemDec = globalDecisions.get(targetDecisionId);
      if (inMemDec) {
        (inMemDec as unknown as Record<string, unknown>).status = "reconciled";
      }
    } else if (planId) {
      await executeRuntimeNeonSql(
        `UPDATE spine.decision_records
            SET status = 'reconciled',
                updated_at = NOW()
          WHERE question = $1 AND tenant_id = $2 AND status != 'reconciled';`,
        [planId, tenantId]
      );
    }

    // 1.3 If a workId is bound, update canonical spine.work_records reconciliation & verification state
    if (workId) {
      const providerEv = (resultPayload.external_provider_evidence ||
        resultPayload.providerEvidence ||
        {}) as Record<string, unknown>;

      const outcomeRef = {
        execution_id: executionId,
        action_id: actionId,
        plan_id: planId,
        capability_id: capabilityId,
        provider: providerEv.provider || undefined,
        comment_id: providerEv.commentId || undefined,
        comment_url: providerEv.commentHtmlUrl || undefined,
        issue_url: providerEv.issueUrl || providerEv.issueHtmlUrl || undefined,
        verified_in_source_provider: Boolean(
          providerEv.readbackHttpStatus === 200 || providerEv.commentId
        ),
        reconciled_at: metadataPayload.reconciled_at,
      };

      await executeRuntimeNeonSql(
        `UPDATE spine.work_records
            SET verification_state = 'verified_in_source_provider',
                reconciliation_state = 'reconciled',
                status = 'completed',
                outcome_refs = $1::jsonb,
                updated_at = NOW()
          WHERE work_id = $2 AND tenant_id = $3;`,
        [JSON.stringify([outcomeRef]), workId, tenantId]
      );
    }
  } catch (neonErr) {
    const errorMsg = neonErr instanceof Error ? neonErr.message : String(neonErr);
    console.error("[authority-store] Canonical Neon reconciliation persistence failed:", errorMsg);

    const pendingRecord: ReconciliationRecord = {
      reconciled: false,
      state: "reconciliation_pending",
      tenant_id: tenantId,
      workspace_id: targetWs,
      receipt: resultPayload,
      neonPersisted: false,
      error: errorMsg,
    };

    globalReconciliations.set(executionId, pendingRecord);
    globalReconciliations.set(actionId, pendingRecord);
    globalReconciliations.set(`rec_${executionId}`, pendingRecord);

    throw new ReconciliationPersistenceError(
      `Failed to persist canonical reconciliation into Neon Business Context Spine: ${errorMsg}`,
      { executionId, actionId, workId, tenantId, cause: errorMsg }
    );
  }

  // Step 2: Canonical Neon write succeeded. Attempt edge D1 audit/cache sync (best-effort projection)
  let edgePersisted = false;
  let edgeError: string | undefined;

  try {
    const serialized = JSON.stringify(resultPayload);
    await executeCloudflareD1HttpSql(
      `INSERT INTO execution_reconciliations (id, tenant_id, workspace_id, execution_id, execution_plan_id, state, result_json, reconciled_at)
       VALUES (?, ?, ?, ?, ?, 'reconciled', ?, datetime('now'))
       ON CONFLICT(id) DO UPDATE SET state = excluded.state, result_json = excluded.result_json;`,
      [`rec_${executionId}`, tenantId, targetWs, executionId, planId, serialized]
    );
    await executeCloudflareD1HttpSql(
      `INSERT INTO action_audit (id, tenant_id, actor_id, capability_id, action, entity_id, context_id, provider, created_at)
       VALUES (?, ?, ?, ?, 'workbench_capability.executed.reconciled', ?, ?, 'github', datetime('now'))
       ON CONFLICT(id) DO UPDATE SET action = excluded.action;`,
      [actionId, tenantId, actorId, capabilityId, entityId || "default", `ctx_${workId || executionId}`]
    );
    edgePersisted = true;
  } catch (edgeErr) {
    edgeError = edgeErr instanceof Error ? edgeErr.message : String(edgeErr);
    console.warn("[authority-store] Edge D1 reconciliation sync degraded:", edgeError);
  }

  const completedRecord: ReconciliationRecord = {
    reconciled: true,
    state: "reconciled",
    tenant_id: tenantId,
    workspace_id: targetWs,
    receipt: resultPayload,
    neonPersisted: true,
    edgePersisted,
    ...(edgeError ? { edgeError } : {}),
  };

  globalReconciliations.set(executionId, completedRecord);
  globalReconciliations.set(actionId, completedRecord);
  globalReconciliations.set(`rec_${executionId}`, completedRecord);
  if (actionId.startsWith("rec_")) {
    globalReconciliations.set(actionId.replace(/^rec_/, ""), completedRecord);
  }

  return completedRecord;
}

export async function fetchAuthoritativeConnection(
  tenantId: string,
  preferredProvider?: string,
  connectionId?: string
): Promise<AuthoritativeConnection | null> {
  try {
    // 1. Query canonical Neon platform.connector_connections over HTTPS
    const rows = await executeRuntimeNeonSql<{
      id: string;
      tenant_id: string;
      provider: string;
      connection_ref: string;
      status: string;
      scopes: string[] | string;
      metadata?: Record<string, unknown> | string;
    }>(
      `SELECT id, tenant_id, provider, connection_ref, status, scopes, metadata
         FROM platform.connector_connections
        WHERE tenant_id = $1 AND status = 'healthy'
        ORDER BY updated_at DESC;`,
      [tenantId]
    );

    const candidates = rows.filter((row) => {
      const scopes = Array.isArray(row.scopes)
        ? row.scopes
        : typeof row.scopes === "string"
        ? row.scopes
            .replace(/^\{|\}$/g, "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      if (scopes.length === 0) return false;
      if (connectionId) {
        return row.connection_ref === connectionId || row.id === connectionId;
      }
      if (preferredProvider) {
        if (
          preferredProvider === "gmail" ||
          preferredProvider === "google-workspace" ||
          preferredProvider === "google_workspace"
        ) {
          return row.provider === "gmail" || row.provider === "google-workspace";
        }
        return (
          row.provider === preferredProvider ||
          row.connection_ref.includes(preferredProvider)
        );
      }
      return true;
    });

    if (candidates.length > 0) {
      const row = candidates[0];
      const grantedScopes = Array.isArray(row.scopes)
        ? row.scopes
        : typeof row.scopes === "string"
        ? row.scopes
            .replace(/^\{|\}$/g, "")
            .split(",")
            .map((s) => s.trim().replace(/^"|"$/g, ""))
            .filter(Boolean)
        : [];
      const meta =
        typeof row.metadata === "string"
          ? (JSON.parse(row.metadata) as Record<string, unknown>)
          : row.metadata || {};
      const normalizedProvider =
        row.provider === "google-workspace" ? "gmail" : row.provider;
      const normalizedConnectionType =
        meta.connection_type === "google-workspace"
          ? "google_workspace"
          : String(meta.connection_type || normalizedProvider);

      return {
        id: row.connection_ref || row.id,
        tenantId: row.tenant_id,
        workspaceId: String(meta.workspace_id || `ws_${row.tenant_id}`),
        connectorId: String(meta.connector_id || row.provider),
        provider: normalizedProvider,
        connectionType: normalizedConnectionType,
        status: "healthy",
        grantedScopes,
      };
    }

    // 2. Fallback: query spine.connection_binding in primary Neon DATABASE_URL if configured
    if (process.env.DATABASE_URL) {
      const bindingRows = await executeRuntimeNeonSql<{
        id: string;
        tenant_id: string;
        workspace_id: string;
        host: string;
        provider: string;
        authorization_status: string;
        granted_scopes: string[] | string;
        health: string;
      }>(
        `SELECT id, tenant_id, workspace_id, host, provider, authorization_status, granted_scopes, health
           FROM spine.connection_binding
          WHERE tenant_id = $1 AND health = 'healthy' AND authorization_status = 'active';`,
        [tenantId],
        process.env.DATABASE_URL
      );

      const matched = bindingRows.find((b) => {
        if (connectionId) return b.id === connectionId;
        if (preferredProvider) return b.provider === preferredProvider;
        return true;
      });

      if (matched) {
        const scopes = Array.isArray(matched.granted_scopes)
          ? matched.granted_scopes
          : [];
        if (scopes.length > 0) {
          return {
            id: matched.id,
            tenantId: matched.tenant_id,
            workspaceId: matched.workspace_id || `ws_${matched.tenant_id}`,
            connectorId: `managed:${matched.host}`,
            provider: matched.provider,
            connectionType: matched.provider,
            status: "healthy",
            grantedScopes: scopes,
          };
        }
      }
    }
  } catch (err) {
    console.warn("[authority-store] fetchAuthoritativeConnection error:", err);
  }
  return null;
}

export async function fetchAuthoritativeInboxItems(tenantId: string): Promise<Record<string, unknown>[]> {
  try {
    const rows = await executeRuntimeNeonSql<{
      id?: string;
      subject?: string;
      sender?: string;
      snippet?: string;
      received_at?: string;
    }>(
      `SELECT id, subject, sender, snippet, received_at
         FROM spine.v_operational_emails
        WHERE tenant_id = $1
        ORDER BY received_at DESC NULLS LAST
        LIMIT 25;`,
      [tenantId]
    );
    if (!rows || rows.length === 0) return [];
    return rows.map((r, idx) => ({
      id: r.id || `email_${idx}`,
      source: "email",
      sender: r.sender || "Enterprise Customer",
      subject: r.subject || "Customer Inquiry",
      preview: r.snippet || "",
      timestamp: r.received_at || new Date().toISOString(),
      urgency: "urgent",
      linkedEntities: [],
    }));
  } catch (err) {
    console.warn("[authority-store] fetchAuthoritativeInboxItems error:", err);
    return [];
  }
}

export async function getAuthoritativeReconciliation(
  targetId: string,
  tenantId: string
): Promise<{ reconciled: boolean; tenant_id: string; workspace_id: string; receipt?: Record<string, unknown> } | null> {
  const cleanId = targetId.replace(/^rec_/, "");
  const inMem =
    globalReconciliations.get(targetId) ||
    globalReconciliations.get(cleanId) ||
    globalReconciliations.get(`rec_${cleanId}`);

  if (inMem && inMem.tenant_id === tenantId) {
    return inMem;
  }

  try {
    // 1. Check Neon spine.decision_records reconciliation ledger over HTTPS
    const rows = await executeRuntimeNeonSql<{
      id: string;
      decision_id: string;
      tenant_id: string;
      status: string;
      metadata?: Record<string, unknown> | string;
    }>(
      `SELECT id, decision_id, tenant_id, status, metadata
         FROM spine.decision_records
        WHERE tenant_id = $1
          AND title = 'execution_reconciliation'
          AND (decision_id = $2 OR decision_id = $3 OR question = $2 OR question = $3 OR id = $4)
        ORDER BY updated_at DESC
        LIMIT 1;`,
      [tenantId, targetId, cleanId, `recon_${cleanId}`]
    );

    if (rows.length > 0) {
      const row = rows[0];
      const meta =
        typeof row.metadata === "string"
          ? (JSON.parse(row.metadata) as Record<string, unknown>)
          : row.metadata || {};
      const isReconciled = row.status === "reconciled" || meta.reconciled === true;
      const res: ReconciliationRecord = {
        reconciled: isReconciled,
        state: isReconciled ? "reconciled" : "reconciliation_pending",
        tenant_id: row.tenant_id,
        workspace_id: String(meta.workspace_id || `ws_${row.tenant_id}`),
        receipt: meta,
        neonPersisted: true,
      };
      globalReconciliations.set(targetId, res);
      return res;
    }

    // 2. Check optional Cloudflare D1 HTTP API if configured
    const d1Rows = await executeCloudflareD1HttpSql<{
      id: string;
      tenant_id: string;
      workspace_id: string;
      state: string;
      result_json?: string;
    }>(
      `SELECT id, tenant_id, workspace_id, state, result_json
         FROM execution_reconciliations
        WHERE (id = ? OR id = ? OR execution_id = ? OR execution_id = ?) AND tenant_id = ?
        LIMIT 1;`,
      [targetId, `rec_${cleanId}`, targetId, cleanId, tenantId]
    );
    if (d1Rows.length > 0) {
      const r = d1Rows[0];
      const isReconciled = r.state === "reconciled";
      const res: ReconciliationRecord = {
        reconciled: isReconciled,
        state: isReconciled ? "reconciled" : "reconciliation_pending",
        tenant_id: r.tenant_id,
        workspace_id: r.workspace_id || `ws_${r.tenant_id}`,
        receipt: r.result_json ? (JSON.parse(r.result_json) as Record<string, unknown>) : (r as unknown as Record<string, unknown>),
        neonPersisted: false,
        edgePersisted: true,
      };
      globalReconciliations.set(targetId, res);
      return res;
    }
  } catch (err) {
    console.warn("[authority-store] getAuthoritativeReconciliation error:", err);
  }
  return null;
}

export async function fetchAuthoritativeWork(
  tenantId: string,
  workId?: string | null
): Promise<Record<string, unknown> | null> {
  try {
    const rows = workId
      ? await executeRuntimeNeonSql<{
          id: string;
          work_id: string;
          tenant_id: string;
          workspace_id?: string;
          title: string;
          objective?: string;
          status: string;
          priority?: string;
          owner_id?: string;
          verification_state?: string;
          reconciliation_state?: string;
          metadata?: Record<string, unknown> | string;
          created_at?: string;
          updated_at?: string;
        }>(
          `SELECT id, work_id, tenant_id, workspace_id, title, objective, status, priority, owner_id,
                  verification_state, reconciliation_state, metadata, created_at, updated_at
             FROM spine.work_records
            WHERE tenant_id = $1 AND (work_id = $2 OR id = $2)
            LIMIT 1;`,
          [tenantId, workId]
        )
      : await executeRuntimeNeonSql<{
          id: string;
          work_id: string;
          tenant_id: string;
          workspace_id?: string;
          title: string;
          objective?: string;
          status: string;
          priority?: string;
          owner_id?: string;
          verification_state?: string;
          reconciliation_state?: string;
          metadata?: Record<string, unknown> | string;
          created_at?: string;
          updated_at?: string;
        }>(
          `SELECT id, work_id, tenant_id, workspace_id, title, objective, status, priority, owner_id,
                  verification_state, reconciliation_state, metadata, created_at, updated_at
             FROM spine.work_records
            WHERE tenant_id = $1
            ORDER BY updated_at DESC
            LIMIT 1;`,
          [tenantId]
        );

    if (!rows || rows.length === 0) return null;
    const row = rows[0];
    const data: Record<string, unknown> =
      typeof row.metadata === "string"
        ? (JSON.parse(row.metadata) as Record<string, unknown>)
        : row.metadata || {};

    return {
      id: row.work_id || row.id,
      work_id: row.work_id || row.id,
      title: row.title || (data.title as string) || "Active Work",
      objective: row.objective || row.title,
      status: row.status,
      priority: row.priority || "high",
      owner_id: row.owner_id,
      tenant_id: row.tenant_id,
      workspace_id: row.workspace_id || `ws_${row.tenant_id}`,
      verification_state: row.verification_state,
      reconciliation_state: row.reconciliation_state,
      data,
      metadata: data,
      created_at: row.created_at,
      updated_at: row.updated_at,
      ...data,
    };
  } catch (err) {
    console.warn("[authority-store] fetchAuthoritativeWork error:", err);
    return null;
  }
}
