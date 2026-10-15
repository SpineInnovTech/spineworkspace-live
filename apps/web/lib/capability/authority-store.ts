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

function executeD1Sql(sql: string, maxRetries = 2): any[] {
  const repoRoot = process.env.REPO_ROOT || "/Users/nirmal/Github/spineworkspace-live";
  const pathEnv = process.env.PATH || "";
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: `${process.env.HOME || "/Users/nirmal"}/.local/share/pnpm:/opt/homebrew/bin:/usr/local/bin:${pathEnv}`,
    CLOUDFLARE_ACCOUNT_ID: "a1bbbb12a32cdbb68dd170b09fe8b5f3",
  };
  delete env.CLOUDFLARE_API_TOKEN;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const stdout = execSync(
        `pnpm exec wrangler d1 execute integratewise-spine-test --remote --json --command "${sql.replace(/"/g, '\\"')}"`,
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
      `INSERT INTO action_runs (id, tenant_id, plan_id, status, actor_id, result, created_at, updated_at) VALUES ('${plan.id}', '${plan.tenantId}', '${plan.id}', 'authorized', '${plan.actorId}', '${serialized}', datetime('now'), datetime('now')) ON CONFLICT(id) DO UPDATE SET status = 'authorized', result = excluded.result;`
    );
    executeD1Sql(
      `INSERT INTO execution_plans (id, tenant_id, workspace_id, actor_id, capability_id, tool_capability_id, connection_id, idempotency_key, correlation_id, risk_class, reversibility, plan_hash, plan_json, created_at) VALUES ('${plan.id}', '${plan.tenantId}', '${plan.workspaceId}', '${plan.actorId}', '${plan.capabilityId}', '${plan.toolCapabilityId}', '${plan.connectionId}', '${plan.idempotencyKey}', '${(plan as any).correlationId || plan.id}', '${(plan as any).riskClass || "medium"}', '${(plan as any).reversibility || "irreversible"}', '${(plan as any).planHash || ""}', '${serialized}', datetime('now')) ON CONFLICT(id) DO UPDATE SET plan_json = excluded.plan_json;`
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
        `SELECT result FROM action_runs WHERE (id = '${planId}' OR plan_id = '${planId}') AND tenant_id = '${tenantId}' LIMIT 1;`
      );
      if (rows && rows[0]?.result) {
        const parsed = typeof rows[0].result === "string" ? JSON.parse(rows[0].result) : rows[0].result;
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
      `INSERT INTO action_proposals (id, tenant_id, action_type, parameters, status, created_at) VALUES ('${decision.id}', '${tenantId}', 'governed_decision', '${serialized}', '${decision.decision}', datetime('now')) ON CONFLICT(id) DO UPDATE SET parameters = excluded.parameters, status = excluded.status;`
    );
    executeD1Sql(
      `INSERT INTO governance_decisions (id, tenant_id, workspace_id, actor_id, execution_plan_id, plan_hash, decision, reason_codes, policy_snapshot_id, decision_json, issued_at, expires_at) VALUES ('${decision.id}', '${tenantId}', '${(decision as any).workspaceId || "ws_customer_zero"}', '${(decision as any).actorId || ""}', '${(decision as any).executionPlanId || ""}', '${(decision as any).planHash || ""}', '${decision.decision}', '${JSON.stringify((decision as any).reasonCodes || [])}', '${(decision as any).policySnapshotId || ""}', '${serialized}', datetime('now'), NULL) ON CONFLICT(id) DO UPDATE SET decision_json = excluded.decision_json;`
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
        `SELECT parameters, status FROM action_proposals WHERE id = '${decisionId}' AND tenant_id = '${tenantId}' LIMIT 1;`
      );
      if (rows && rows[0]?.parameters) {
        const parsed = typeof rows[0].parameters === "string" ? JSON.parse(rows[0].parameters) : rows[0].parameters;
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
    actorId,
    capabilityId,
    workId,
    entityId,
    resultPayload,
  } = options;

  try {
    const serialized = JSON.stringify(resultPayload).replace(/'/g, "''");
    // 1. Update action_runs with reconciled status and execution result
    executeD1Sql(
      `INSERT INTO action_runs (id, tenant_id, plan_id, status, actor_id, result, created_at, updated_at, completed_at) VALUES ('${executionId}', '${tenantId}', '${planId}', 'reconciled', '${actorId}', '${serialized}', datetime('now'), datetime('now'), datetime('now')) ON CONFLICT(id) DO UPDATE SET status = 'reconciled', result = excluded.result, updated_at = datetime('now'), completed_at = datetime('now');`
    );

    // 2. Insert action_audit ledger record
    executeD1Sql(
      `INSERT INTO action_audit (id, tenant_id, actor_id, capability_id, action, entity_id, context_id, provider, created_at) VALUES ('${actionId}', '${tenantId}', '${actorId}', '${capabilityId}', 'workbench_capability.executed.reconciled', '${entityId || "default"}', '${workId ? `ctx_${workId}` : "ctx_default"}', 'spine', datetime('now')) ON CONFLICT(id) DO UPDATE SET action = excluded.action;`
    );

    // 3. Also alias action_audit with executionId if different, so either ID resolves
    if (actionId !== executionId) {
      executeD1Sql(
        `INSERT INTO action_audit (id, tenant_id, actor_id, capability_id, action, entity_id, context_id, provider, created_at) VALUES ('${executionId}', '${tenantId}', '${actorId}', '${capabilityId}', 'workbench_capability.executed.reconciled', '${entityId || "default"}', '${workId ? `ctx_${workId}` : "ctx_default"}', 'spine', datetime('now')) ON CONFLICT(id) DO UPDATE SET action = excluded.action;`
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
