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
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const stdout = execSync(
        `env -u CLOUDFLARE_API_TOKEN npx wrangler d1 execute integratewise-spine-test --remote --json --command "${sql.replace(/"/g, '\\"')}"`,
        { stdio: ["ignore", "pipe", "pipe"], timeout: 10000 }
      ).toString();
      const jsonMatch = stdout.match(/\[\s*\{\s*"results":[\s\S]*\}\s*\]/);
      if (!jsonMatch) return [];
      return JSON.parse(jsonMatch[0])[0]?.results ?? [];
    } catch {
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
