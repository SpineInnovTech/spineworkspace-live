/**
 * Twin API Route
 *
 * Implements the 4 Universal Contextual Actions + backwards-compatible routes:
 * POST /api/twin
 *   - action: "store"   (Store in Spine SSOT)
 *   - action: "ask"     (Ask your Twin - Grounded Cognitive Reasoning)
 *   - action: "assign"  (Assign your Twin - Bounded Task Planning)
 *   - action: "approve" (Approve Twin's Action - Governed Execution)
 *   - action: "analyze" (Legacy alias for ask)
 *   - action: "execute" (Fail closed - proposals execute through Governed Runtime)
 *   - action: "signals" (Get Active Signals)
 */

import { NextResponse } from "next/server";
import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";
import { intentFromTwinProposal } from "@/lib/capability/intent";
import {
  assertSpineAnchoredTwinAction,
  enrichTwinPayloadContext,
  extractSpineAnchors,
} from "@/lib/spine/compounding-context";
import { fetchTwinOrientContext, orientMemoryFromBundle } from "@/lib/ai-bounded-context";

/**
 * Resolve the Twin context from the authenticated user's session.
 */
async function getTwinContext(): Promise<{
  tenantId: string;
  userId: string;
  department: string;
  role: string;
}> {
  const profile = await gatewayFetch<{
    tenant?: { id?: string };
    user?: {
      id?: string;
      department?: string;
      role?: string;
    };
  }>("/api/v1/auth/me", { method: "GET" });

  if (
    !profile ||
    !profile.tenant?.id ||
    !profile.user?.id ||
    !profile.user?.department ||
    !profile.user?.role
  ) {
    const err = new Error("Missing required projection dimension from One Access") as Error & {
      status?: number;
    };
    err.status = 502;
    throw err;
  }

  return {
    tenantId: profile.tenant.id,
    userId: profile.user.id,
    department: profile.user.department,
    role: profile.user.role,
  };
}

interface TwinRequestBody {
  action?: "store" | "ask" | "assign" | "approve" | "analyze" | "execute" | "signals";
  prompt?: string;
  query?: string;
  account_id?: string;
  entity_id?: string;
  context?: Record<string, unknown>;
  proposal?: Record<string, unknown>;
  entity?: Record<string, unknown>;
}

async function resolveTwinOrient(request: Request, anchor: ReturnType<typeof extractSpineAnchors>, queryHint?: string) {
  const orientResult = await fetchTwinOrientContext(request.headers, anchor, queryHint);
  if (orientResult.status !== "available") {
    return undefined;
  }
  return orientMemoryFromBundle(orientResult.bundle);
}

async function callLocalCapabilityRoute(
  request: Request,
  path: "/api/capability/prepare" | "/api/capability/execute" | "/api/capability/approve",
  body: Record<string, unknown>
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  const url = new URL(path, request.url);
  const cookie = request.headers.get("cookie") || "";
  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({
    error: "Non-JSON response from capability route",
  }))) as Record<string, unknown>;
  return { ok: response.ok, status: response.status, data };
}

async function runGovernedCapability(
  request: Request,
  proposal: Record<string, unknown> | undefined
): Promise<NextResponse> {
  const intent = intentFromTwinProposal(proposal ?? {});
  if (!intent) {
    return NextResponse.json(
      { error: "twin_proposal_not_executable", detail: "Missing capability intent" },
      { status: 400 }
    );
  }

  const prepared = await callLocalCapabilityRoute(
    request,
    "/api/capability/prepare",
    intent as unknown as Record<string, unknown>
  );
  if (!prepared.ok) {
    return NextResponse.json(
      {
        error: prepared.data.error || "capability_prepare_failed",
        detail: prepared.data,
      },
      { status: prepared.status }
    );
  }

  const executionPlan = prepared.data.execution_plan as { id?: string } | undefined;
  const governanceDecision = prepared.data.governance_decision as { id?: string; decision?: string } | undefined;
  if (!executionPlan?.id || !governanceDecision?.id) {
    return NextResponse.json(
      { error: "capability_prepare_incomplete", detail: prepared.data },
      { status: 502 }
    );
  }

  let approvalToken: string | undefined;
  if (governanceDecision.decision === "approval_required") {
    const approved = await callLocalCapabilityRoute(request, "/api/capability/approve", {
      execution_plan_id: executionPlan.id,
      governance_decision_id: governanceDecision.id,
      review_notes: "Approved via Twin human action",
    });
    if (!approved.ok || !approved.data.approval_token) {
      return NextResponse.json(
        {
          error: approved.data.error || "capability_approval_failed",
          detail: approved.data,
        },
        { status: approved.status || 403 }
      );
    }
    approvalToken = approved.data.approval_token as string;
  }

  const executed = await callLocalCapabilityRoute(request, "/api/capability/execute", {
    execution_plan_id: executionPlan.id,
    governance_decision_id: governanceDecision.id,
    ...(approvalToken ? { approval_token: approvalToken } : {}),
  });

  return NextResponse.json(
    {
      success: executed.ok,
      action: "approve",
      prepared: prepared.data,
      executed: executed.data,
    },
    { status: executed.status }
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TwinRequestBody;
    const { action, context, proposal, entity } = body;
    const prompt = body.prompt || body.query;
    const accountId =
      body.account_id ||
      (entity?.id as string) ||
      (typeof entity?.account_id === "string" ? entity.account_id : undefined);
    const entityId = body.entity_id || (entity?.id as string);

    // Fail closed on direct browser proposal execution
    if (action === "execute") {
      return NextResponse.json(
        {
          error: "governed_twin_execution_unavailable",
          state: "unavailable",
        },
        { status: 503 }
      );
    }

    const twinContext = await getTwinContext();
    const spineAnchor = extractSpineAnchors(twinContext.tenantId, body);

    // 1. STORE IN SPINE (Observe -> Store)
    if (action === "store") {
      const result = await gatewayFetch("/api/v1/spine/store", {
        method: "POST",
        body: {
          entity: entity || context,
          tenantId: twinContext.tenantId,
          userId: twinContext.userId,
          department: twinContext.department,
          timestamp: new Date().toISOString(),
        },
      });

      return NextResponse.json({
        success: true,
        action: "store",
        result,
      });
    }

    // 2. ASK TWIN / ANALYZE (Orient -> Reason)
    if (action === "ask" || action === "analyze") {
      const anchorGate = assertSpineAnchoredTwinAction(action, spineAnchor);
      if (!anchorGate.ok) {
        return NextResponse.json({ error: anchorGate.error }, { status: 400 });
      }
      const orient = await resolveTwinOrient(request, spineAnchor, prompt);
      const result = await gatewayFetch<{
        response?: string;
        confidence?: number;
        citations?: string[];
        proposal?: Record<string, unknown>;
      }>("/api/v1/cognitive/twin/ask", {
        method: "POST",
        body: {
          query: prompt,
          ...(entity ? { entity } : {}),
          ...(accountId ? { account_id: accountId } : {}),
          ...(entityId ? { entity_id: entityId } : {}),
          context: enrichTwinPayloadContext(
            {
              ...(context || {}),
              tenantId: twinContext.tenantId,
              userId: twinContext.userId,
              department: twinContext.department,
              role: twinContext.role,
            },
            spineAnchor,
            orient
          ),
        },
      });

      return NextResponse.json({
        success: true,
        action: "ask",
        response:
          result.response ||
          (typeof (result as Record<string, unknown>).message === "string"
            ? (result as Record<string, unknown>).message
            : undefined),
        confidence: result.confidence ?? 0.9,
        citations: result.citations ?? [],
        proposal: (result as Record<string, unknown>).proposal as
          | Record<string, unknown>
          | undefined,
      });
    }

    // 3. ASSIGN TWIN (Decide -> Plan)
    if (action === "assign") {
      const anchorGate = assertSpineAnchoredTwinAction("assign", spineAnchor);
      if (!anchorGate.ok) {
        return NextResponse.json({ error: anchorGate.error }, { status: 400 });
      }
      const orient = await resolveTwinOrient(request, spineAnchor, prompt);
      const result = await gatewayFetch<{
        planId?: string;
        tasks?: Array<{ id: string; title: string; status: string }>;
        proposal?: Record<string, unknown>;
      }>("/api/v1/cognitive/twin/assign", {
        method: "POST",
        body: {
          objective: prompt,
          context: enrichTwinPayloadContext(
            {
              tenantId: twinContext.tenantId,
              userId: twinContext.userId,
              department: twinContext.department,
            },
            spineAnchor,
            orient
          ),
        },
      });

      return NextResponse.json({
        success: true,
        action: "assign",
        result,
      });
    }

    // 4. APPROVE ACTION (Act -> Mutate & Reconcile)
    // Twin proposals execute only through the governed capability chain:
    // prepare -> approve (when required) -> Hermes -> provider -> reconcile.
    if (action === "approve") {
      return runGovernedCapability(request, proposal);
    }

    // 5. SIGNALS
    if (action === "signals") {
      const result = await gatewayFetch("/api/v1/cognitive/twin/signals", {
        method: "POST",
        body: {
          tenantId: twinContext.tenantId,
          userId: twinContext.userId,
          department: twinContext.department,
        },
      });

      return NextResponse.json({
        success: true,
        signals: result,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      (error as { status?: number }).status === 502
    ) {
      return NextResponse.json({ error: "missing_projection_dimension" }, { status: 502 });
    }

    if (error instanceof GatewayError) {
      return NextResponse.json(
        { error: `Gateway error: ${error.status}` },
        { status: error.status }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
