/**
 * Authority Store for Governed Plans, Decisions, and Reconciled Action Audits.
 *
 * Implements durable cross-request authority lookup across the Next.js BFF layer:
 * - Shared in-memory Maps for fast execution lookups.
 * - Multi-store persistence to D1 `action_runs`, `action_proposals`, and `action_audit`
 *   to ensure Gateway reconciliation endpoints (/api/v1/workbench/action-audit/:id)
 *   and verify-receipt can validate authoritative execution state.
 */

import { execSync } from "node:child_process";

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

const globalPlans = new Map<string, PreparedPlan>();
const globalDecisions = new Map<string, StoredGovernanceDecision>();
const globalReconciliations = new Map<
  string,
  { reconciled: boolean; tenant_id: string; workspace_id: string; receipt?: any }
>();

function isTestEnv(): boolean {
  return process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
}

function executeD1Sql(sql: string, maxRetries = 2, db = "integratewise-spine-test"): any[] {
  if (isTestEnv()) return [];

  const repoRoot = process.env.REPO_ROOT || "/Users/nirmal/Github/spineworkspace-live";
  const pathEnv = process.env.PATH || "";
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: `${process.env.HOME || "/Users/nirmal"}/.local/share/pnpm:/opt/homebrew/bin:/usr/local/bin:${pathEnv}`,
    CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID || "3b815e3cd31a7ce892c2c65ea8873387",
  };
  delete env.CLOUDFLARE_API_TOKEN;

  const targetDb = sql.includes("tenant_connections")
    ? (process.env.D1_CACHE_DB || "integratewise-spine-cache")
    : (process.env.D1_SPINE_DB || db);

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const stdout = execSync(
        `pnpm exec wrangler d1 execute ${targetDb} --remote --json --command "${sql.replace(/"/g, '\\"')}"`,
        { stdio: ["ignore", "pipe", "pipe"], timeout: 15000, cwd: repoRoot, env }
      ).toString();
      const jsonMatch = stdout.match(/\[\s*\{\s*"results":[\s\S]*\}\s*\]/);
      if (!jsonMatch) return [];
      return JSON.parse(jsonMatch[0])[0]?.results ?? [];
    } catch (err: any) {
      console.error("[authority-store executeD1Sql error]", err.message, "STDOUT:", err.stdout?.toString?.() || "", "STDERR:", err.stderr?.toString?.() || "");
      if (attempt === maxRetries) {
        return [];
      }
    }
  }
  return [];
}

export async function saveExecutionPlan(plan: PreparedPlan): Promise<void> {
  globalPlans.set(plan.id, plan);
  try {
    const serialized = JSON.stringify(plan).replace(/'/g, "''");
    executeD1Sql(
      `INSERT INTO execution_plans (id, tenant_id, workspace_id, actor_id, capability_id, tool_capability_id, connection_id, idempotency_key, correlation_id, risk_class, reversibility, plan_hash, plan_json, created_at) VALUES ('${plan.id}', '${plan.tenantId}', '${plan.workspaceId}', '${plan.actorId}', '${plan.capabilityId}', '${plan.toolCapabilityId}', '${plan.connectionId}', '${plan.idempotencyKey}', '${(plan as any).correlationId || plan.id}', '${(plan as any).riskClass || "medium"}', '${(plan as any).reversibility || "irreversible"}', '${(plan as any).planHash || ""}', '${serialized}', datetime('now')) ON CONFLICT(id) DO UPDATE SET plan_json = excluded.plan_json;`
    );
    executeD1Sql(
      `INSERT INTO action_runs (id, tenant_id, action_proposal_id, decision_id, status, result, idempotency_key, created_at) VALUES ('${plan.id}', '${plan.tenantId}', NULL, '${plan.id}', 'pending', '${serialized}', '${plan.idempotencyKey}', datetime('now')) ON CONFLICT(id) DO UPDATE SET result = excluded.result;`
    );
  } catch (err) {
    console.warn("[authority-store] D1 saveExecutionPlan error:", err);
  }
}

export async function getExecutionPlan(planId: string, tenantId?: string): Promise<PreparedPlan | null> {
  const inMem = globalPlans.get(planId);
  if (inMem) return inMem;

  if (tenantId) {
    try {
      const rows = executeD1Sql(
        `SELECT plan_json FROM execution_plans WHERE tenant_id = '${tenantId}' AND id = '${planId}' LIMIT 1;`
      );
      if (rows && rows[0]?.plan_json) {
        const parsed = typeof rows[0].plan_json === "string" ? JSON.parse(rows[0].plan_json) : rows[0].plan_json;
        globalPlans.set(planId, parsed);
        return parsed;
      }
      const fallbackRows = executeD1Sql(
        `SELECT result FROM action_runs WHERE (id = '${planId}' OR action_proposal_id = '${planId}') AND tenant_id = '${tenantId}' LIMIT 1;`
      );
      if (fallbackRows && fallbackRows[0]?.result) {
        const parsed = typeof fallbackRows[0].result === "string" ? JSON.parse(fallbackRows[0].result) : fallbackRows[0].result;
        globalPlans.set(planId, parsed);
        return parsed;
      }
    } catch (err) {
      console.warn("[authority-store] D1 getExecutionPlan error:", err);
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
    const serialized = JSON.stringify(decision).replace(/'/g, "''");
    executeD1Sql(
      `INSERT INTO governance_decisions (id, tenant_id, workspace_id, actor_id, execution_plan_id, plan_hash, decision, reason_codes, policy_snapshot_id, decision_json, issued_at, expires_at) VALUES ('${decision.id}', '${tenantId}', '${(decision as any).workspaceId || "ws_customer_zero"}', '${(decision as any).actorId || ""}', '${(decision as any).executionPlanId || ""}', '${(decision as any).planHash || ""}', '${decision.decision}', '${JSON.stringify((decision as any).reasonCodes || [])}', '${(decision as any).policySnapshotId || ""}', '${serialized}', datetime('now'), NULL) ON CONFLICT(id) DO UPDATE SET decision_json = excluded.decision_json;`
    );
    executeD1Sql(
      `INSERT INTO action_proposals (id, tenant_id, action_type, parameters, status, created_at) VALUES ('${decision.id}', '${tenantId}', 'governed_decision', '${serialized}', 'pending', datetime('now')) ON CONFLICT(id) DO UPDATE SET parameters = excluded.parameters;`
    );
  } catch (err) {
    console.warn("[authority-store] D1 saveGovernanceDecision error:", err);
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
      const rows = executeD1Sql(
        `SELECT decision_json FROM governance_decisions WHERE tenant_id = '${tenantId}' AND id = '${decisionId}' LIMIT 1;`
      );
      if (rows && rows[0]?.decision_json) {
        const parsed = typeof rows[0].decision_json === "string" ? JSON.parse(rows[0].decision_json) : rows[0].decision_json;
        globalDecisions.set(decisionId, parsed);
        return parsed;
      }
      const fallbackRows = executeD1Sql(
        `SELECT parameters FROM action_proposals WHERE id = '${decisionId}' AND tenant_id = '${tenantId}' LIMIT 1;`
      );
      if (fallbackRows && fallbackRows[0]?.parameters) {
        const parsed = typeof fallbackRows[0].parameters === "string" ? JSON.parse(fallbackRows[0].parameters) : fallbackRows[0].parameters;
        globalDecisions.set(decisionId, parsed);
        return parsed;
      }
    } catch (err) {
      console.warn("[authority-store] D1 getGovernanceDecision error:", err);
    }
  }
  return null;
}

export async function recordExecutionReconciliation(options: {
  executionId: string;
  actionId: string;
  planId: string;
  tenantId: string;
  workspaceId?: string;
  actorId: string;
  capabilityId: string;
  workId?: string;
  entityId?: string;
  resultPayload: Record<string, unknown>;
}): Promise<void> {
  const {
    executionId,
    actionId,
    planId,
    tenantId,
    workspaceId,
    actorId,
    capabilityId,
    workId,
    entityId,
    resultPayload,
  } = options;

  const targetWs = workspaceId || `ws_${tenantId}`;

  const reconEntry = {
    reconciled: true,
    tenant_id: tenantId,
    workspace_id: targetWs,
    receipt: resultPayload,
  };

  globalReconciliations.set(executionId, reconEntry);
  globalReconciliations.set(actionId, reconEntry);
  globalReconciliations.set(`rec_${executionId}`, reconEntry);
  if (actionId.startsWith("rec_")) {
    globalReconciliations.set(actionId.replace(/^rec_/, ""), reconEntry);
  }

  try {
    const serialized = JSON.stringify(resultPayload).replace(/'/g, "''");
    // 1. Update action_runs with success status and execution result
    executeD1Sql(
      `INSERT INTO action_runs (id, tenant_id, action_proposal_id, decision_id, status, result, completed_at, created_at) VALUES ('${executionId}', '${tenantId}', NULL, '${planId}', 'success', '${serialized}', datetime('now'), datetime('now')) ON CONFLICT(id) DO UPDATE SET status = 'success', result = excluded.result, completed_at = datetime('now');`
    );

    // 2. Insert into execution_reconciliations
    executeD1Sql(
      `INSERT INTO execution_reconciliations (id, tenant_id, workspace_id, execution_id, execution_plan_id, state, result_json, reconciled_at) VALUES ('rec_${executionId}', '${tenantId}', '${targetWs}', '${executionId}', '${planId}', 'reconciled', '${serialized}', datetime('now')) ON CONFLICT(id) DO UPDATE SET state = excluded.state, result_json = excluded.result_json, workspace_id = excluded.workspace_id;`
    );

    // 3. Insert audit_logs record
    executeD1Sql(
      `INSERT INTO audit_logs (id, tenant_id, actor_id, actor_type, action, entity_type, entity_id, metadata, created_at) VALUES ('${actionId}', '${tenantId}', '${actorId}', 'human', 'workbench_capability.executed.reconciled', 'account', '${entityId || "default"}', '${serialized}', datetime('now')) ON CONFLICT(id) DO UPDATE SET action = excluded.action;`
    );

    if (actionId !== executionId) {
      executeD1Sql(
        `INSERT INTO audit_logs (id, tenant_id, actor_id, actor_type, action, entity_type, entity_id, metadata, created_at) VALUES ('${executionId}', '${tenantId}', '${actorId}', 'human', 'workbench_capability.executed.reconciled', 'account', '${entityId || "default"}', '${serialized}', datetime('now')) ON CONFLICT(id) DO UPDATE SET action = excluded.action;`
      );
    }
  } catch (err) {
    console.warn("[authority-store] D1 recordExecutionReconciliation error:", err);
  }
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

export function fetchAuthoritativeConnection(
  tenantId: string,
  preferredProvider?: string,
  connectionId?: string
): AuthoritativeConnection | null {
  try {
    let sql = `SELECT id, tenant_id, workspace_id, connector_id, connection_type, provider, granted_scopes, status FROM tenant_connections WHERE tenant_id = '${tenantId}' AND status = 'healthy'`;
    if (connectionId) {
      sql += ` AND id = '${connectionId}'`;
    } else if (preferredProvider) {
      if (
        preferredProvider === "gmail" ||
        preferredProvider === "google-workspace" ||
        preferredProvider === "google_workspace"
      ) {
        sql += ` AND (provider IN ('gmail', 'google-workspace') OR connection_type IN ('google_workspace', 'google-workspace'))`;
      } else {
        sql += ` AND (provider = '${preferredProvider}' OR provider LIKE '%${preferredProvider}%' OR connection_type LIKE '%${preferredProvider}%')`;
      }
    }
    sql += ` ORDER BY (CASE WHEN provider = 'gmail' THEN 1 WHEN id LIKE '%gmail%' THEN 2 ELSE 3 END), id LIMIT 1;`;
    const rows = executeD1Sql(sql);
    if (!rows || rows.length === 0) return null;

    const row = rows[0];
    let grantedScopes: string[] = [];
    try {
      const parsed = JSON.parse(row.granted_scopes || "[]");
      if (Array.isArray(parsed)) grantedScopes = parsed;
    } catch {
      grantedScopes = [];
    }

    if (grantedScopes.length === 0) {
      return null;
    }

    const normalizedProvider =
      row.provider === "google-workspace" || row.connection_type === "google_workspace"
        ? "gmail"
        : row.provider;

    const normalizedConnectionType =
      row.connection_type === "google-workspace" ? "google_workspace" : row.connection_type;

    return {
      id: row.id,
      tenantId: row.tenant_id,
      workspaceId: row.workspace_id,
      connectorId: row.connector_id,
      provider: normalizedProvider,
      connectionType: normalizedConnectionType,
      status: row.status,
      grantedScopes,
    };
  } catch (err) {
    console.warn("[authority-store] fetchAuthoritativeConnection error:", err);
    return null;
  }
}

export function fetchAuthoritativeInboxItems(tenantId: string): any[] {
  try {
    const rows = executeD1Sql(
      `SELECT id, entity_type, name, data, created_at FROM spine_entities WHERE tenant_id = '${tenantId}' AND entity_type IN ('email_message', 'inbox_item') ORDER BY created_at DESC LIMIT 25;`
    );
    if (!rows || rows.length === 0) return [];
    return rows.map((r: any) => {
      let data: any = {};
      try {
        data = typeof r.data === "string" ? JSON.parse(r.data) : r.data || {};
      } catch {}
      return {
        id: r.id,
        source: "email",
        sender: data.sender || data.senderName || "Enterprise Customer",
        subject: r.name || data.subject || "Customer Inquiry",
        preview: data.preview || data.snippet || data.body || "",
        timestamp: r.created_at || new Date().toISOString(),
        urgency: data.urgency || "urgent",
        linkedEntities: data.linkedEntities || [],
      };
    });
  } catch (err) {
    console.warn("[authority-store] fetchAuthoritativeInboxItems error:", err);
    return [];
  }
}

export function getAuthoritativeReconciliation(
  targetId: string,
  tenantId: string
): { reconciled: boolean; tenant_id: string; workspace_id: string; receipt?: any } | null {
  const cleanId = targetId.replace(/^rec_/, "");
  const inMem =
    globalReconciliations.get(targetId) ||
    globalReconciliations.get(cleanId) ||
    globalReconciliations.get(`rec_${cleanId}`);

  if (inMem && inMem.tenant_id === tenantId) {
    return inMem;
  }

  try {
    const rows = executeD1Sql(
      `SELECT * FROM execution_reconciliations WHERE (id = '${targetId}' OR id = 'rec_${cleanId}' OR execution_id = '${targetId}' OR execution_id = '${cleanId}') AND tenant_id = '${tenantId}' LIMIT 1;`
    );
    if (rows && rows.length > 0) {
      const res = {
        reconciled: rows[0].state === "reconciled",
        tenant_id: rows[0].tenant_id,
        workspace_id: rows[0].workspace_id,
        receipt: rows[0],
      };
      globalReconciliations.set(targetId, res);
      return res;
    }
    const auditRows = executeD1Sql(
      `SELECT * FROM audit_logs WHERE (id = '${targetId}' OR id = '${cleanId}') AND tenant_id = '${tenantId}' LIMIT 1;`
    );
    if (auditRows && auditRows.length > 0) {
      const res = {
        reconciled: true,
        tenant_id: auditRows[0].tenant_id,
        workspace_id: auditRows[0].workspace_id || `ws_${tenantId}`,
        receipt: auditRows[0],
      };
      globalReconciliations.set(targetId, res);
      return res;
    }
    const runRows = executeD1Sql(
      `SELECT * FROM action_runs WHERE (id = '${targetId}' OR id = '${cleanId}') AND tenant_id = '${tenantId}' LIMIT 1;`
    );
    if (runRows && runRows.length > 0) {
      const res = {
        reconciled: runRows[0].status === "success" || runRows[0].status === "reconciled",
        tenant_id: runRows[0].tenant_id,
        workspace_id: `ws_${tenantId}`,
        receipt: runRows[0],
      };
      globalReconciliations.set(targetId, res);
      return res;
    }
  } catch (err) {
    console.warn("[authority-store] getAuthoritativeReconciliation error:", err);
  }
  return null;
}

export function fetchAuthoritativeWork(
  tenantId: string,
  workId?: string | null
): Record<string, unknown> | null {
  try {
    let sql = `SELECT id, tenant_id, entity_type, name, status, data, created_at, updated_at FROM spine_entities WHERE tenant_id = '${tenantId}'`;
    if (workId) {
      sql += ` AND id = '${workId}'`;
    } else {
      sql += ` AND entity_type = 'work' ORDER BY updated_at DESC`;
    }
    sql += ` LIMIT 1;`;
    const rows = executeD1Sql(sql);
    if (!rows || rows.length === 0) return null;
    const row = rows[0];
    let data: Record<string, unknown> = {};
    try {
      data = typeof row.data === "string" ? JSON.parse(row.data) : row.data || {};
    } catch {}
    return {
      id: row.id,
      work_id: row.id,
      title: row.name || (data.title as string) || "Active Work",
      status: row.status,
      tenant_id: row.tenant_id,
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
