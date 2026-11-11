import type { D1Like } from "./d1-stores";
import type { ExecutionPlan } from "./execution-plan";

export class PlanDomainAuthorityDenied extends Error {
  constructor(readonly code: "domain_membership_required" | "domain_policy_invalid" | "plan_domain_context_required", readonly status: 403 | 409) {
    super(code);
  }
}

/**
 * Retained executable plans have no owner-stamped domain provenance. Work/entity
 * IDs, current active context and caller hints cannot retrospectively bind one.
 * An explicit policy therefore requires a newly supported domain-bound plan,
 * even when its current grants happen to be contributors. Missing policy keeps
 * the retained membership behavior; malformed metadata never restores it.
 */
export async function assertPlanDomainAuthority(
  db: D1Like,
  plan: Pick<ExecutionPlan, "tenantId" | "workspaceId" | "actorId">,
  reviewerId?: string
): Promise<void> {
  for (const actorId of new Set([plan.actorId, ...(reviewerId ? [reviewerId] : [])])) {
    const row = await db.prepare(`SELECT m.metadata FROM tenant_users m
      JOIN tenants t ON t.id=m.tenant_id AND t.status='active'
      JOIN workspaces w ON w.tenant_id=t.id AND w.id=?
      WHERE m.tenant_id=? AND (m.principal_id=? OR (m.id=? AND COALESCE(m.principal_id,'')=''))
        AND m.status='active'`)
      .bind(plan.workspaceId, plan.tenantId, actorId, actorId)
      .first<{ metadata: unknown }>();
    if (!row) throw new PlanDomainAuthorityDenied("domain_membership_required", 403);
    let metadata: unknown = row.metadata;
    if (typeof metadata === "string") {
      try { metadata = JSON.parse(metadata); }
      catch { throw new PlanDomainAuthorityDenied("domain_policy_invalid", 403); }
    }
    if (metadata != null && (typeof metadata !== "object" || Array.isArray(metadata)))
      throw new PlanDomainAuthorityDenied("domain_policy_invalid", 403);
    if (typeof metadata === "object" && metadata !== null && Object.hasOwn(metadata, "domain_roles"))
      throw new PlanDomainAuthorityDenied("plan_domain_context_required", 409);
  }
}
