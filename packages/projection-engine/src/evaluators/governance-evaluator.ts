import type { LegacyProjectionRequest } from "../types";

/**
 * Governance Evaluator — Evaluates policy gates for each capability.
 *
 * Governance decisions:
 * - allowed: capability can execute without approval
 * - approval_required: capability needs human approval before execution
 * - denied: capability is blocked by policy
 * - escalated: capability requires elevated review
 */
export class GovernanceEvaluator {
  constructor(private env: any) {}

  async evaluate(capabilities: any[], request: LegacyProjectionRequest): Promise<any[]> {
    if (capabilities.length === 0) return [];

    const policy = await this.getTenantGovernancePolicy(request.tenant_id);
    const decisions: any[] = [];

    for (const cap of capabilities) {
      const decision = this.evaluateCapability(cap, policy, request);
      decisions.push(decision);
    }

    return decisions;
  }

  private evaluateCapability(capability: any, policy: any, _request: LegacyProjectionRequest): any {
    // Default: allowed if no policy says otherwise
    let decision: "allowed" | "approval_required" | "denied" | "escalated" = "allowed";
    let reason = "No policy constraint";

    // Check if capability is in denied list
    if (policy.denied_capabilities?.includes(capability.id)) {
      decision = "denied";
      reason = "Capability denied by tenant policy";
    }
    // Check if capability requires approval
    else if (policy.approval_required_capabilities?.includes(capability.id)) {
      decision = "approval_required";
      reason = "Capability requires human approval";
    }
    // Check connector status
    else if (capability.status === "degraded") {
      decision = "escalated";
      reason = "Capability is degraded, escalated for review";
    }
    // Check governance tier
    else if (capability.category === "financial" && policy.require_approval_for_financial) {
      decision = "approval_required";
      reason = "Financial capabilities require approval";
    }

    return {
      capability_id: capability.id,
      decision,
      reason,
      approver: decision === "approval_required" ? policy.default_approver : undefined,
      expires_at: undefined,
      conditions: [],
    };
  }

  private async getTenantGovernancePolicy(_tenantId: string): Promise<any> {
    // TODO: Read from D1 tenant_governance_policy table
    // For now, return permissive defaults
    return {
      denied_capabilities: [],
      approval_required_capabilities: [],
      require_approval_for_financial: true,
      default_approver: null,
    };
  }
}
