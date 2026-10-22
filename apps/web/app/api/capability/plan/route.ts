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

function governUrl(): string {
  return process.env.GOVERN_URL || "https://govern-test.connect-a1b.workers.dev";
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
    try {
      const res = await fetch(`${governUrl()}/v1/capability/plans/${encodeURIComponent(planId)}`, {
        headers: {
          "Content-Type": "application/json",
          ...actorHeaders(actor),
          "x-service-secret": governSecret,
        },
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          plan?: PreparedPlan;
          found?: boolean;
        };
        if (body?.plan) {
          plan = body.plan;
        }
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

  if (decisionId) {
    decision = await getGovernanceDecision(decisionId, actor.tenantId);
  }

  return NextResponse.json({
    ok: true,
    found: true,
    plan,
    decision,
  });
}

export { CapabilityActor };
