/**
 * Governance pre-check — "No consequential capability invocation may bypass
 * Governance." Deployment is consequential by definition; rollback and any
 * production deployment are approval-class.
 */

export type GovernanceOutcome = "allowed" | "approval_required" | "blocked";

export interface GovernanceDecision {
  outcome: GovernanceOutcome;
  reason: string;
  approvalToken?: string;
}

interface EnvLike {
  GOVERN?: Fetcher;
}

export function deploymentRiskClass(
  capability: string,
  environment: string | undefined
): "high" | "critical" {
  if (capability === "deployment.rollback") return "critical";
  if (environment === "production") return "critical";
  return "high";
}

/**
 * Resolve a governance decision through the govern service.
 * Fails CLOSED: if GOVERN is unavailable, consequential deployments block.
 */
export async function resolveGovernance(
  env: EnvLike,
  args: {
    actorId: string;
    actorType: string;
    tenantId: string;
    workspaceId: string;
    capability: string;
    environment?: string;
    risk: "high" | "critical";
  }
): Promise<GovernanceDecision> {
  if (!env.GOVERN) {
    return { outcome: "blocked", reason: "GOVERN binding unavailable — deployment fails closed" };
  }
  try {
    const res = await env.GOVERN.fetch("https://govern/api/v1/decide", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-actor-id": args.actorId,
        "x-actor-type": args.actorType,
        "x-tenant-id": args.tenantId,
        "x-workspace-id": args.workspaceId,
      },
      body: JSON.stringify({
        capability: args.capability,
        risk: args.risk,
        context: { environment: args.environment },
      }),
    });
    if (!res.ok) {
      return { outcome: "blocked", reason: `govern returned ${res.status}` };
    }
    const body = (await res.json().catch(() => ({}))) as {
      outcome?: string;
      reason?: string;
      approvalToken?: string;
    };
    const outcome = body.outcome;
    if (outcome !== "allowed" && outcome !== "approval_required" && outcome !== "blocked") {
      return { outcome: "blocked", reason: "govern returned unknown outcome" };
    }
    return { outcome, reason: body.reason ?? "", approvalToken: body.approvalToken };
  } catch (e: any) {
    return { outcome: "blocked", reason: `govern unreachable: ${String(e?.message ?? e)}` };
  }
}
