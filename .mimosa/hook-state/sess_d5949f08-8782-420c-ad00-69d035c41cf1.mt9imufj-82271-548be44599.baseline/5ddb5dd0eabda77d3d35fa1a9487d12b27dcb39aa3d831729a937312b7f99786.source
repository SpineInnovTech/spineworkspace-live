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
import { gatewayFetch, GatewayError, getTenantId } from "@/lib/gateway/proxy";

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
    const err = new Error("Missing required projection dimension from One Access");
    (err as any).status = 502;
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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TwinRequestBody;
    const { action, context, proposal, entity } = body;
    const prompt = body.prompt || body.query;
    const accountId =
      body.account_id || (entity?.id as string) || ((entity as any)?.account_id as string);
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
          context: {
            ...(context || {}),
            tenantId: twinContext.tenantId,
            userId: twinContext.userId,
            department: twinContext.department,
            role: twinContext.role,
          },
        },
      });

      return NextResponse.json({
        success: true,
        action: "ask",
        response: result.response || (result as any).message,
        confidence: result.confidence ?? 0.9,
        citations: result.citations ?? [],
        proposal: (result as any).proposal,
      });
    }

    // 3. ASSIGN TWIN (Decide -> Plan)
    if (action === "assign") {
      const result = await gatewayFetch<{
        planId?: string;
        tasks?: Array<{ id: string; title: string; status: string }>;
        proposal?: Record<string, unknown>;
      }>("/api/v1/cognitive/twin/assign", {
        method: "POST",
        body: {
          objective: prompt,
          context: {
            tenantId: twinContext.tenantId,
            userId: twinContext.userId,
            department: twinContext.department,
          },
        },
      });

      return NextResponse.json({
        success: true,
        action: "assign",
        result,
      });
    }

    // 4. APPROVE ACTION (Act -> Mutate & Reconcile)
    if (action === "approve") {
      const result = await gatewayFetch("/api/v1/cognitive/twin/execute", {
        method: "POST",
        body: {
          proposal: proposal || { id: `prop-${Date.now()}` },
          tenantId: twinContext.tenantId,
          userId: twinContext.userId,
          approvedAt: new Date().toISOString(),
        },
      });

      return NextResponse.json({
        success: true,
        action: "approve",
        result,
      });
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
  } catch (error: any) {
    if (error?.status === 502) {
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
