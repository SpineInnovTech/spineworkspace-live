import { readOperationalInbox, type InboxReadStatus } from "./inbox-authority";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";
import {
  writeDecisionRecordViaPipeline,
  writeWorkRecordViaPipeline,
  verifyWorkChainViaPipeline,
  advanceContinuityRunStageViaPipeline,
  type PipelineWorkRecord,
} from "./pipeline-client";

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
  tenantId?: string;
  decision: "allowed" | "approval_required" | "denied" | "blocked" | "approved";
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
function authorityCacheKey(tenantId: string, id: string): string {
  return JSON.stringify([tenantId, id]);
}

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

// On Vercel, DATABASE_URL / DATABASE_URL_UNPOOLED are injected by the Neon
// marketplace integration and point at the Neon Auth database, which has no
// spine/platform schemas. Spine data must come from SPINE_DATABASE_URL there.
// On Cloudflare (production), DATABASE_URL is the spine database secret.
// NEON_CZ_TEST_DATABASE_URL is a test database and must never serve production.
function isProductionDeployment(): boolean {
  const environment = process.env.ENVIRONMENT?.trim().toLowerCase();
  return process.env.VERCEL_ENV === "production" || environment === "production" || environment === "prod";
}

export function resolveNeonConnectionString(): string | null {
  const allowGenericDatabaseUrl = !process.env.VERCEL;
  const candidates = [
    process.env.SPINE_DATABASE_URL,
    isProductionDeployment() ? undefined : process.env.NEON_CZ_TEST_DATABASE_URL,
    allowGenericDatabaseUrl ? process.env.DATABASE_URL : undefined,
    allowGenericDatabaseUrl ? process.env.DATABASE_URL_UNPOOLED : undefined,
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
      const client = new Client({ connectionString: connStr, ssl: { rejectUnauthorized: true } });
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

export interface D1RawExecutionResult {
  executed: boolean;
  success: boolean;
  changes?: number;
  error?: string;
  results?: Record<string, unknown>[];
}

/**
 * Low-level Cloudflare D1 HTTP REST API client.
 * Returns execution metadata (changes, success, errors) to distinguish
 * unique constraint violations from operational failures.
 */
export async function executeCloudflareD1Raw(options: {
  sql: string;
  params?: unknown[];
  databaseId?: string;
}): Promise<D1RawExecutionResult> {
  if (isTestEnv()) return { executed: false, success: false };

  const apiToken = (process.env.CLOUDFLARE_D1_API_TOKEN || process.env.CLOUDFLARE_API_TOKEN)?.trim();
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const dbId = (options.databaseId || process.env.D1_SPINE_DB_ID || process.env.D1_DATABASE_ID)?.trim();
  // A credential alone cannot select a deployment lane or a database.
  if (!apiToken || !accountId || !dbId) return { executed: false, success: false, error: "d1_runtime_unconfigured" };

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${dbId}/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sql: options.sql, params: options.params || [] }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );

    const payload = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      errors?: Array<{ code: number; message: string }>;
      result?: Array<{
        results?: Record<string, unknown>[];
        success?: boolean;
        meta?: { changes?: number; rows_written?: number };
      }>;
    };

    if (!response.ok || payload.success === false) {
      const errCode = payload.errors?.[0]?.code;
      const errMsg = payload.errors?.[0]?.message || `HTTP ${response.status}`;
      const isAuthOrPermissionFailure =
        response.status === 401 ||
        response.status === 403 ||
        errCode === 7500 ||
        errCode === 7403 ||
        errCode === 10000 ||
        errMsg.includes("do not have permission") ||
        errMsg.includes("not authorized");
      return {
        executed: !isAuthOrPermissionFailure,
        success: false,
        error: errMsg,
      };
    }

    const firstResult = payload.result?.[0];
    if (payload.success !== true || firstResult?.success !== true) {
      return { executed: false, success: false, error: "d1_query_unconfirmed" };
    }
    const changes = firstResult.meta?.changes ?? firstResult.meta?.rows_written ?? 0;

    return {
      executed: true,
      success: true,
      changes,
      results: firstResult?.results ?? [],
    };
  } catch (err) {
    return {
      executed: false,
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Cloudflare D1 HTTP REST API client when `CLOUDFLARE_D1_API_TOKEN` is configured.
 * Uses pure HTTPS `fetch` — never invokes a local CLI binary.
 */
export async function executeCloudflareD1HttpSql<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
  databaseId?: string
): Promise<T[]> {
  const raw = await executeCloudflareD1Raw({ sql, params, databaseId });
  if (raw.executed && raw.success && raw.results) {
    return raw.results as T[];
  }
  return [];
}

/**
 * Distributed Approval Replay Store backed by remote D1 `context_gateway_assertion_nonces`.
 * Ensures single-use approval token consumption persists across isolates and worker restarts.
 */
export class DurableD1ApprovalReplayStore {
  private inMemoryFallback = new Map<string, number>();

  constructor(private readonly defaultTenantId: string = "replay-guard-global") {}

  async consume(jti: string, expiresAtEpochMs: number): Promise<boolean> {
    const nonce = `jti_${jti.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
    const expiresAtIso = new Date(expiresAtEpochMs).toISOString();

    const d1Result = await executeCloudflareD1Raw({
      sql: `INSERT INTO context_gateway_assertion_nonces (nonce, tenant_id, principal_id, expires_at, created_at)
            VALUES (?, ?, 'hermes_replay_guard', ?, datetime('now'));`,
      params: [nonce, this.defaultTenantId, expiresAtIso],
    });

    if (d1Result.executed) {
      if (!d1Result.success) {
        // Unique constraint violation on nonce: replay rejected!
        return false;
      }
      this.inMemoryFallback.set(jti, expiresAtEpochMs);
      executeCloudflareD1Raw({
        sql: `INSERT INTO approval_token_uses (jti, expires_at_ms, used_at) VALUES (?, ?, datetime('now')) ON CONFLICT(jti) DO NOTHING;`,
        params: [jti, expiresAtEpochMs],
      }).catch(() => {});
      return true;
    }

    // Only isolated unit tests may substitute process-local replay protection.
    if (!isTestEnv()) return false;
    if (this.inMemoryFallback.has(jti)) {
      return false;
    }
    this.inMemoryFallback.set(jti, expiresAtEpochMs);
    return true;
  }
}

/**
 * Distributed Idempotency Store backed by remote D1 `context_gateway_assertion_nonces`.
 */
export class DurableD1IdempotencyStore {
  private inMemoryFallback = new Map<string, string>();

  async claim(tenantId: string, idempotencyKey: string, executionId: string): Promise<boolean> {
    const nonce = `idem_${idempotencyKey.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
    const d1Result = await executeCloudflareD1Raw({
      sql: `INSERT INTO context_gateway_assertion_nonces (nonce, tenant_id, principal_id, expires_at, created_at)
            VALUES (?, ?, ?, datetime('now', '+1 day'), datetime('now'));`,
      params: [nonce, tenantId, executionId],
    });

    if (d1Result.executed) {
      if (d1Result.success) {
        executeCloudflareD1Raw({
          sql: `INSERT INTO execution_idempotency (tenant_id, idempotency_key, execution_id, claimed_at)
                VALUES (?, ?, ?, datetime('now')) ON CONFLICT(tenant_id, idempotency_key) DO NOTHING;`,
          params: [tenantId, idempotencyKey, executionId],
        }).catch(() => {});
        return true;
      }
      const existing = await this.lookup(tenantId, idempotencyKey);
      return existing === executionId;
    }

    if (!isTestEnv()) return false;
    const key = `${tenantId}:${idempotencyKey}`;
    const existing = this.inMemoryFallback.get(key);
    if (existing) {
      return existing === executionId;
    }
    this.inMemoryFallback.set(key, executionId);
    return true;
  }

  async lookup(tenantId: string, idempotencyKey: string): Promise<string | null> {
    const nonce = `idem_${idempotencyKey.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
    const d1Result = await executeCloudflareD1Raw({
      sql: `SELECT principal_id FROM context_gateway_assertion_nonces WHERE nonce = ? AND tenant_id = ? LIMIT 1;`,
      params: [nonce, tenantId],
    });

    if (d1Result.executed && d1Result.success && d1Result.results && d1Result.results.length > 0) {
      return (d1Result.results[0]?.principal_id as string) ?? null;
    }

    if (!isTestEnv()) return null;
    const key = `${tenantId}:${idempotencyKey}`;
    return this.inMemoryFallback.get(key) ?? null;
  }
}

export async function saveExecutionPlan(plan: PreparedPlan): Promise<void> {
  globalPlans.set(authorityCacheKey(plan.tenantId, plan.id), plan);
  try {
    if (forceNeonFailureForTesting) {
      throw new Error("Forced Neon database write failure for testing");
    }
    if (!isTestEnv()) {
      await writeDecisionRecordViaPipeline({
        decision_id: plan.id,
        tenant_id: plan.tenantId,
        title: plan.capabilityId,
        question: plan.toolCapabilityId,
        decision: "execution_plan",
        rationale: "Immutable Governed Execution Plan",
        decided_by: plan.actorId,
        authority_basis: "capability_fabric",
        decided_at: new Date().toISOString(),
        work_id: plan.workId || undefined,
        status: "prepared",
        metadata: plan as unknown as Record<string, unknown>,
      });
    }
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
  if (!tenantId?.trim()) return null;
  const inMem = globalPlans.get(authorityCacheKey(tenantId, planId));
  if (inMem?.tenantId === tenantId) return inMem;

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
        if (parsed.tenantId !== tenantId) return null;
        globalPlans.set(authorityCacheKey(tenantId, planId), parsed);
        return parsed;
      }

      const d1Rows = await executeCloudflareD1HttpSql<{ plan_json?: string }>(
        `SELECT plan_json FROM execution_plans WHERE tenant_id = ? AND id = ? LIMIT 1;`,
        [tenantId, planId]
      );
      if (d1Rows.length > 0 && d1Rows[0]?.plan_json) {
        const parsed = JSON.parse(d1Rows[0].plan_json) as PreparedPlan;
        if (parsed.tenantId !== tenantId) return null;
        globalPlans.set(authorityCacheKey(tenantId, planId), parsed);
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
  if (decision.tenantId && decision.tenantId !== tenantId) {
    throw new Error("Governance decision tenant does not match its storage authority");
  }
  decision = { ...decision, tenantId };
  globalDecisions.set(authorityCacheKey(tenantId, decision.id), decision);
  try {
    if (forceNeonFailureForTesting) {
      throw new Error("Forced Neon database write failure for testing");
    }
    const extDecision = decision as unknown as Record<string, unknown>;
    if (!isTestEnv()) {
      await writeDecisionRecordViaPipeline({
        decision_id: decision.id,
        tenant_id: tenantId,
        title: "governance_decision",
        question: String(extDecision.executionPlanId || ""),
        decision: decision.decision,
        rationale: JSON.stringify(extDecision.reasonCodes || decision.reasons || []),
        decided_by: String(extDecision.actorId || "governance"),
        authority_basis: String(extDecision.policySnapshotId || "default_policy"),
        decided_at: new Date().toISOString(),
        status: decision.decision,
        metadata: decision as unknown as Record<string, unknown>,
      });
    }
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
  if (!tenantId?.trim()) return null;
  const inMem = globalDecisions.get(authorityCacheKey(tenantId, decisionId));
  if (inMem?.tenantId === tenantId) return inMem;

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
        if (parsed.tenantId && parsed.tenantId !== tenantId) return null;
        const scoped = { ...parsed, tenantId };
        globalDecisions.set(authorityCacheKey(tenantId, decisionId), scoped);
        return scoped;
      }

      const d1Rows = await executeCloudflareD1HttpSql<{ decision_json?: string }>(
        `SELECT decision_json FROM governance_decisions WHERE tenant_id = ? AND id = ? LIMIT 1;`,
        [tenantId, decisionId]
      );
      if (d1Rows.length > 0 && d1Rows[0]?.decision_json) {
        const parsed = JSON.parse(d1Rows[0].decision_json) as StoredGovernanceDecision;
        if (parsed.tenantId && parsed.tenantId !== tenantId) return null;
        const scoped = { ...parsed, tenantId };
        globalDecisions.set(authorityCacheKey(tenantId, decisionId), scoped);
        return scoped;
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

  // Step 1: Attempt canonical Business Context Spine persistence via Pipeline (pg-110 single writer)
  try {
    if (forceNeonFailureForTesting) {
      throw new Error("Forced Neon database write failure for testing");
    }
    // 1.1 Persist durable reconciliation decision record through Pipeline canonical writer
    if (!isTestEnv()) {
      await writeDecisionRecordViaPipeline({
        decision_id: actionId,
        tenant_id: tenantId,
        title: "execution_reconciliation",
        question: executionId,
        decision: "reconciled",
        rationale: capabilityId,
        decided_by: actorId,
        authority_basis: "hermes_reconciliation",
        decided_at: metadataPayload.reconciled_at,
        work_id: workId || undefined,
        status: "reconciled",
        metadata: metadataPayload,
      });
    }

    // 1.2 Advance associated governance decision record to 'reconciled' via Pipeline
    const targetDecisionId =
      decisionId ||
      (resultPayload.decision_id as string) ||
      (resultPayload.governance_decision_id as string);
    if (targetDecisionId) {
      const existingDecision = await getGovernanceDecision(targetDecisionId, tenantId);
      const inMemDec = globalDecisions.get(authorityCacheKey(tenantId, targetDecisionId));
      if (inMemDec) {
        (inMemDec as unknown as Record<string, unknown>).status = "reconciled";
      }
      if (!isTestEnv()) {
        await writeDecisionRecordViaPipeline({
          decision_id: targetDecisionId,
          tenant_id: tenantId,
          title: "governance_decision",
          question: planId,
          decision: "approved",
          rationale: "reconciled",
          decided_by: actorId,
          authority_basis: "hermes_reconciliation",
          decided_at: metadataPayload.reconciled_at,
          work_id: workId || undefined,
          status: "reconciled",
          metadata: {
            ...(existingDecision ?? {}),
            status: "reconciled",
            reconciled_at: metadataPayload.reconciled_at,
          },
        });
      }
    } else if (planId && !isTestEnv()) {
      const existingPlan = await getExecutionPlan(planId, tenantId);
      await writeDecisionRecordViaPipeline({
        decision_id: planId,
        tenant_id: tenantId,
        title: existingPlan?.capabilityId || "execution_plan",
        question: planId,
        decision: "execution_plan",
        rationale: "reconciled",
        decided_by: actorId,
        authority_basis: "hermes_reconciliation",
        decided_at: metadataPayload.reconciled_at,
        work_id: workId || undefined,
        status: "reconciled",
        metadata: {
          ...(existingPlan ?? {}),
          status: "reconciled",
          reconciled_at: metadataPayload.reconciled_at,
        },
      });
    }

    // 1.3 If a workId is bound, update canonical spine.work_records reconciliation & verification state via Pipeline canonical writer
    if (workId) {
      const providerEv = (resultPayload.external_provider_evidence ||
        resultPayload.providerEvidence ||
        {}) as Record<string, unknown>;

      const commentUrl =
        typeof providerEv.commentHtmlUrl === "string" ? providerEv.commentHtmlUrl : undefined;
      const issueUrl =
        typeof providerEv.issueUrl === "string"
          ? providerEv.issueUrl
          : typeof providerEv.issueHtmlUrl === "string"
            ? providerEv.issueHtmlUrl
            : undefined;
      const outcomeRef = {
        execution_id: executionId,
        action_id: actionId,
        plan_id: planId,
        capability_id: capabilityId,
        provider: providerEv.provider || undefined,
        comment_id: providerEv.commentId || undefined,
        comment_url: commentUrl,
        issue_url: issueUrl,
        verified_in_source_provider: Boolean(
          providerEv.readbackHttpStatus === 200 || providerEv.commentId
        ),
        reconciled_at: metadataPayload.reconciled_at,
      };
      const outcomeRefs = [executionId, commentUrl, issueUrl].filter(
        (value): value is string => typeof value === "string" && value.length > 0
      );

      // Fetch existing work record and merge updates for Pipeline canonical write
      const existingWork = await fetchAuthoritativeWork(tenantId, workId);
      if (existingWork) {
        const pipelineWorkRecord: PipelineWorkRecord = {
          work_id: workId,
          tenant_id: tenantId,
          workspace_id: existingWork.workspace_id as string || `ws_${tenantId}`,
          work_type: "reconciliation",
          title: existingWork.title as string || "Reconciliation Work",
          objective: existingWork.objective as string || "",
          status: "completed",
          priority: existingWork.priority as string || "high",
          owner_id: existingWork.owner_id as string || actorId,
          initiator: actorId,
          human_participants: existingWork.human_participants as string[] || [],
          ai_participants: existingWork.ai_participants as string[] || [],
          assigned_agent_ids: existingWork.assigned_agent_ids as string[] || [],
          related_entity_ids: existingWork.related_entity_ids as string[] || [],
          related_kpi_ids: existingWork.related_kpi_ids as string[] || [],
          context_contract: existingWork.context_contract as Record<string, unknown> || {},
          authority_context: existingWork.authority_context as string || undefined,
          evidence_refs: existingWork.evidence_refs as string[] || [],
          decision_refs: existingWork.decision_refs as string[] || [],
          commitment_refs: existingWork.commitment_refs as string[] || [],
          dependency_ids: existingWork.dependency_ids as string[] || [],
          blocker_ids: existingWork.blocker_ids as string[] || [],
          handoff_state: existingWork.handoff_state as string || "human_holding",
          current_holder: existingWork.current_holder as string || actorId,
          previous_holder: existingWork.previous_holder as string || undefined,
          continuity_thread_id: existingWork.continuity_thread_id as string || undefined,
          proposal_refs: existingWork.proposal_refs as string[] || [],
          execution_plan_refs: existingWork.execution_plan_refs as string[] || [],
          outcome_refs: outcomeRefs,
          verification_state: "verified_in_source_provider",
          reconciliation_state: "reconciled",
          next_action: existingWork.next_action as string || undefined,
          due_at: existingWork.due_at as string || undefined,
          last_context_at: metadataPayload.reconciled_at,
          metadata: {
            ...(existingWork.metadata as Record<string, unknown> || {}),
            reconciliation: outcomeRef,
          },
        };

        const pipelineResult = await writeWorkRecordViaPipeline(pipelineWorkRecord);
        if (!pipelineResult.success) {
          throw new Error(`Pipeline canonical work write failed: ${pipelineResult.error}`);
        }
      } else {
        console.warn(`[authority-store] Work record ${workId} not found for reconciliation update; skipping Pipeline write`);
      }

      // F2: Advance the KPI -> Signal -> Work chain to 'verified' and notify Pipeline
      let verifiedSignalId: string | undefined =
        (resultPayload.source_signal_id as string) ||
        (resultPayload.signalId as string) ||
        (metadataPayload as any)?.signal_id;

      try {
        const chainRows = (await executeRuntimeNeonSql(
          `UPDATE spine.kpi_signal_links
              SET chain_state = 'verified',
                  updated_at = NOW()
            WHERE (work_id = $1 OR ($3::text IS NOT NULL AND signal_id = $3::text))
              AND tenant_id = $2
            RETURNING signal_id;`,
          [workId, tenantId, verifiedSignalId || null]
        )) as Array<{ signal_id?: string }>;

        if (!verifiedSignalId && chainRows?.[0]?.signal_id) {
          verifiedSignalId = chainRows[0].signal_id;
        }
      } catch (chainErr) {
        console.warn("[authority-store] kpi_signal_links verified update fallback:", chainErr);
      }

      // Trigger Pipeline /v1/spine/work/verify to emit reconciliation_completed event
      if (verifiedSignalId) {
        try {
          await verifyWorkChainViaPipeline(tenantId, verifiedSignalId);
        } catch (verifyCallErr) {
          console.warn("[authority-store] /v1/spine/work/verify call error:", verifyCallErr);
        }
      }
    }

    // 1.4 If an entityId (account) is bound and target industryVertical was observed/reconciled, update spine.account
    const providerEv = (resultPayload.external_provider_evidence ||
      resultPayload.providerEvidence ||
      {}) as Record<string, unknown>;
    const observedFields = (providerEv.observedFields || {}) as Record<string, unknown>;
    const targetVertical =
      (observedFields.industryVertical as string) ||
      ((resultPayload.businessMutation as any)?.current as string) ||
      ((resultPayload.businessMutation as any)?.to as string);

    if (entityId && targetVertical) {
      await executeRuntimeNeonSql(
        `UPDATE spine.account
            SET industry_vertical = $1,
                updated_at = NOW()
          WHERE account_id = $2 AND tenant_id = $3;`,
        [targetVertical, entityId, tenantId]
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

    // 2. Fallback: query spine.connection_binding in the spine database if configured
    const spineConnectionString = resolveNeonConnectionString();
    if (spineConnectionString) {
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
        spineConnectionString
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

export async function fetchAuthoritativeInboxItems(
  tenantId: string,
  status: InboxReadStatus = "all",
): Promise<Record<string, unknown>[]> {
  // An absent/malformed database binding is unavailable, not an empty inbox.
  const connection = resolveNeonConnectionString();
  if (!connection) throw new Error("inbox_store_unavailable");
  try {
    const url = new URL(connection);
    if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.hostname) throw new Error();
  } catch { throw new Error("inbox_store_unavailable"); }
  return readOperationalInbox(executeRuntimeNeonSql, tenantId, status);
}

export async function getAuthoritativeReconciliation(
  targetId: string,
  tenantId: string,
  workId?: string | null
): Promise<{ reconciled: boolean; tenant_id: string; workspace_id: string; receipt?: Record<string, unknown> } | null> {
  const cleanId = targetId.replace(/^rec_/, "");
  const inMem =
    globalReconciliations.get(targetId) ||
    globalReconciliations.get(cleanId) ||
    globalReconciliations.get(`rec_${cleanId}`) ||
    (workId ? globalReconciliations.get(workId) : undefined);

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
          AND (
            decision_id = $2
            OR decision_id = $3
            OR question = $2
            OR question = $3
            OR id = $4
            OR ($5::text IS NOT NULL AND work_id = $5)
            OR work_id = $2
            OR metadata->>'action_id' = $2
            OR metadata->>'actionId' = $2
            OR metadata->>'execution_id' = $2
            OR metadata->>'executionId' = $2
          )
        ORDER BY updated_at DESC
        LIMIT 1;`,
      [tenantId, targetId, cleanId, `recon_${cleanId}`, workId || null]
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

    // 3. Check D1 action_runs ledger for verified execution status
    const runRows = await executeCloudflareD1HttpSql<{
      id: string;
      tenant_id: string;
      status: string;
      result?: string;
    }>(
      `SELECT id, tenant_id, status, result
         FROM action_runs
        WHERE (id = ? OR id = ?) AND tenant_id = ?
        LIMIT 1;`,
      [targetId, cleanId, tenantId]
    );
    if (runRows.length > 0) {
      const run = runRows[0];
      const isSuccess = run.status === "success";
      let meta: Record<string, unknown> = {};
      try {
        if (run.result) meta = JSON.parse(run.result);
      } catch {
        meta = {};
      }
      const runRes: ReconciliationRecord = {
        reconciled: isSuccess,
        state: isSuccess ? "reconciled" : "reconciliation_pending",
        tenant_id: run.tenant_id,
        workspace_id: `ws_${run.tenant_id}`,
        receipt: meta,
        neonPersisted: false,
        edgePersisted: true,
      };
      globalReconciliations.set(targetId, runRes);
      return runRes;
    }

    // 4. Check D1 action_audit ledger for reconciled action record
    const auditRows = await executeCloudflareD1HttpSql<{
      id: string;
      tenant_id: string;
      action: string;
    }>(
      `SELECT id, tenant_id, action
         FROM action_audit
        WHERE id = ? AND tenant_id = ?
        LIMIT 1;`,
      [targetId, tenantId]
    );
    if (auditRows.length > 0 && auditRows[0].action.includes("reconciled")) {
      const auditRes: ReconciliationRecord = {
        reconciled: true,
        state: "reconciled",
        tenant_id: auditRows[0].tenant_id,
        workspace_id: `ws_${auditRows[0].tenant_id}`,
        receipt: { action: auditRows[0].action },
        neonPersisted: false,
        edgePersisted: true,
      };
      globalReconciliations.set(targetId, auditRes);
      return auditRes;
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
