import { NextRequest, NextResponse } from "next/server";
import {
  actorHeaders,
  resolveCapabilityActor,
  type CapabilityActor,
} from "@/lib/capability/actor";
import {
  getExecutionPlan,
  getGovernanceDecision,
  type PreparedPlan,
  type StoredGovernanceDecision,
} from "@/lib/capability/authority-store";

export const runtime = "nodejs";

function governUrl(): string | null {
  const configured = process.env.GOVERN_URL?.trim();
  if (!configured) return null;
  try {
    const endpoint = new URL(configured);
    if (!["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password) return null;
    return configured.replace(/\/+$/, "");
  } catch { return null; }
}

export async function GET(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "unauthorized", message: "Authentication required to inspect capability plans" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const planId = searchParams.get("id") || searchParams.get("plan") || searchParams.get("planId");
  const decisionId = searchParams.get("decision") || searchParams.get("decisionId");

  if (!planId) {
    return NextResponse.json(
      { error: "invalid_request", message: "Plan ID is required ('id' or 'plan')" },
      { status: 400 }
    );
  }

  let plan: PreparedPlan | null = null;
  let decision: StoredGovernanceDecision | null = null;

  // 1. If remote Govern is configured, try remote Govern first
  const governSecret = process.env.GOVERN_SERVICE_SECRET;
  if (governSecret && governSecret.trim().length > 0) {
    const endpoint = governUrl();
    if (!endpoint) return NextResponse.json({ error: "governance_endpoint_unconfigured" }, { status: 503 });
    try {
      const res = await fetch(`${endpoint}/v1/capability/plans/${encodeURIComponent(planId)}`, {
        headers: {
          "Content-Type": "application/json",
          ...actorHeaders(actor),
          "x-service-secret": governSecret,
        },
        signal: AbortSignal.timeout(5000),
      });
      // An explicit authority denial cannot be overridden by a cached record.
      if (!res.ok && res.status >= 400 && res.status < 500) {
        return NextResponse.json(
          { error: res.status === 404 ? "plan_not_found" : "plan_access_denied" },
          { status: res.status }
        );
      }
      if (res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          plan?: PreparedPlan;
          found?: boolean;
        };
        if (!body?.plan) {
          return NextResponse.json({ error: "plan_not_found" }, { status: 404 });
        }
        plan = body.plan;
      }
    } catch {
      // Remote govern unavailable; fall back to local store
    }
  }

  // 2. Fall back to authoritative store
  if (!plan) {
    plan = await getExecutionPlan(planId, actor.tenantId);
  }

  if (!plan) {
    return NextResponse.json(
      { error: "plan_not_found", message: `Execution plan '${planId}' not found` },
      { status: 404 }
    );
  }

  if (plan.id !== planId || plan.tenantId !== actor.tenantId ||
      !plan.workspaceId || plan.workspaceId !== actor.workspaceId) {
    return NextResponse.json({ error: "plan_access_denied" }, { status: 403 });
  }

  if (decisionId) {
    decision = await getGovernanceDecision(decisionId, actor.tenantId);
    if (!decision) return NextResponse.json({ error: "governance_decision_not_found" }, { status: 404 });
    const authority = decision as StoredGovernanceDecision & { workspaceId?: string; executionPlanId?: string };
    if (decision.id !== decisionId || decision.tenantId !== actor.tenantId ||
        authority.workspaceId !== actor.workspaceId || authority.executionPlanId !== plan.id) {
      return NextResponse.json({ error: "plan_decision_authority_mismatch" }, { status: 403 });
    }
  }

  return NextResponse.json({
    ok: true,
    found: true,
    plan,
    decision,
  });
}

export { CapabilityActor };
