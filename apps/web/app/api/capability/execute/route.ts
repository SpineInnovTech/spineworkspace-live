/**
 * Capability Execute — run a prepared and approved capability through Hermes.
 *
 * BFF proxy to the Govern/Hermes governed execution chain:
 *   1. Read the immutable execution plan from Govern (trusted service secret).
 *   2. Read the governance decision.
 *   3. If the decision requires approval, mint a single-use approval token
 *      from Govern using the current human actor as the approver.
 *   4. POST an authorized execution command to Hermes `/execute`.
 *
 * The browser never sees the approval signing secret and never receives a
 * reusable token.
 */

import { NextRequest, NextResponse } from "next/server";

import {
  actorHeaders,
  resolveCapabilityActor,
} from "@/lib/capability/actor";

function governUrl(): string {
  return process.env.GOVERN_URL || "https://govern-test.connect-a1b.workers.dev";
}

function hermesUrl(): string {
  return process.env.HERMES_URL || "https://hermes-test.connect-a1b.workers.dev";
}

export const runtime = "nodejs";

interface PreparedPlan {
  id: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  capabilityId: string;
  toolCapabilityId: string;
  connectionId: string;
  idempotencyKey: string;
  normalizedInput: Record<string, unknown>;
}

interface GovernanceDecision {
  id: string;
  decision: "allowed" | "approval_required" | "denied" | "blocked";
}

async function serviceHeaders(
  tenantId: string
): Promise<Record<string, string> | null> {
  const secret = process.env.GOVERN_SERVICE_SECRET;
  if (!secret) return null;
  return {
    "Content-Type": "application/json",
    "x-service-secret": secret,
    "x-tenant-id": tenantId,
  };
}

async function fetchPlan(
  planId: string,
  tenantId: string
): Promise<PreparedPlan | null> {
  const headers = await serviceHeaders(tenantId);
  if (!headers) return null;

  try {
    const res = await fetch(`${governUrl()}/v1/authority/plans/${planId}`, {
      method: "GET",
      headers,
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { execution_plan?: PreparedPlan };
    return body.execution_plan ?? null;
  } catch {
    return null;
  }
}

async function fetchDecision(
  decisionId: string,
  tenantId: string
): Promise<GovernanceDecision | null> {
  const headers = await serviceHeaders(tenantId);
  if (!headers) return null;

  try {
    const res = await fetch(`${governUrl()}/v1/authority/decisions/${decisionId}`, {
      method: "GET",
      headers,
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { governance_decision?: GovernanceDecision };
    return body.governance_decision ?? null;
  } catch {
    return null;
  }
}

async function mintApprovalToken(
  decisionId: string,
  planId: string,
  approver: Awaited<ReturnType<typeof resolveCapabilityActor>> & NonNullable<Awaited<ReturnType<typeof resolveCapabilityActor>>>,
  reviewNotes?: string
): Promise<{ token: string } | { error: string; status: number }> {
  const res = await fetch(`${governUrl()}/v1/approvals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...actorHeaders(approver),
      "x-service-secret": process.env.GOVERN_SERVICE_SECRET || "",
    },
    body: JSON.stringify({
      governance_decision_id: decisionId,
      execution_plan_id: planId,
      ...(reviewNotes ? { review_notes: reviewNotes } : {}),
    }),
  });

  const data = (await res.json().catch(() => ({
    error: "Govern returned non-JSON",
  }))) as Record<string, unknown>;

  if (!res.ok) {
    return {
      error: String(data.error || "approval_failed"),
      status: res.status,
    };
  }

  const token = data.approval_token;
  if (typeof token !== "string") {
    return { error: "approval_token_missing", status: 502 };
  }
  return { token };
}

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json(
      { error: "Authentication required to execute actions" },
      { status: 401 }
    );
  }

  if (!process.env.GOVERN_SERVICE_SECRET) {
    return NextResponse.json(
      { error: "Govern service secret not configured" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    execution_plan_id?: string;
    governance_decision_id?: string;
    review_notes?: string;
  };

  const planId = body.execution_plan_id;
  const decisionId = body.governance_decision_id;
  if (!planId || !decisionId) {
    return NextResponse.json(
      { error: "execution_plan_id and governance_decision_id are required" },
      { status: 400 }
    );
  }

  const plan = await fetchPlan(planId, actor.tenantId);
  if (!plan) {
    return NextResponse.json(
      { error: "execution_plan_not_found" },
      { status: 404 }
    );
  }

  const decision = await fetchDecision(decisionId, actor.tenantId);
  if (!decision) {
    return NextResponse.json(
      { error: "governance_decision_not_found" },
      { status: 404 }
    );
  }

  if (decision.decision === "denied" || decision.decision === "blocked") {
    return NextResponse.json(
      {
        error: "execution_not_authorized",
        detail: `Governance decision is ${decision.decision}`,
      },
      { status: 403 }
    );
  }

  let approvalToken: string | undefined;
  if (decision.decision === "approval_required") {
    const approval = await mintApprovalToken(
      decisionId,
      planId,
      actor,
      body.review_notes
    );
    if ("error" in approval) {
      return NextResponse.json(
        { error: approval.error },
        { status: approval.status }
      );
    }
    approvalToken = approval.token;
  }

  try {
    const res = await fetch(`${hermesUrl()}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": plan.tenantId,
      },
      body: JSON.stringify({
        execution_plan_id: plan.id,
        tenant_id: plan.tenantId,
        workspace_id: plan.workspaceId,
        actor_id: plan.actorId,
        governance_decision_id: decision.id,
        ...(approvalToken ? { approval_token: approvalToken } : {}),
        capability_id: plan.capabilityId,
        tool_capability_id: plan.toolCapabilityId,
        connection_id: plan.connectionId,
        idempotency_key: plan.idempotencyKey,
        normalized_input: plan.normalizedInput,
      }),
    });

    const data = (await res.json().catch(() => ({
      error: "Hermes returned non-JSON",
    }))) as Record<string, unknown>;
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("[capability execute] Error:", error);
    return NextResponse.json({ error: "Capability execute failed" }, { status: 502 });
  }
}
