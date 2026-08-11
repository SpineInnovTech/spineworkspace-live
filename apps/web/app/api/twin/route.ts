/**
 * Twin API Route
 * POST /api/twin/analyze - Get Twin analysis / proposal for a situation
 * POST /api/twin/execute - Execute approved proposal
 * POST /api/twin/signals - Get Twin signals
 *
 * Resolves tenant/department from auth context via Gateway.
 */

import { NextResponse } from "next/server";
import { gatewayFetch, GatewayError, getTenantId } from "@/lib/gateway/proxy";

/**
 * Resolve the Twin context from the authenticated user's session.
 * Uses Gateway's /api/v1/auth/me to get real tenant, department, and role.
 * Falls back to a dev-mode context when Clerk is not configured.
 */
async function getTwinContext(): Promise<{
  tenantId: string;
  userId: string;
  department: string;
  role: string;
}> {
  const tenantId = await getTenantId();

  // Try to get real user profile from Gateway
  try {
    const profile = await gatewayFetch<{
      user?: {
        id: string;
        department?: string;
        role?: string;
      };
    }>("/api/v1/auth/me", { method: "GET" });

    if (profile.user) {
      return {
        tenantId,
        userId: profile.user.id,
        // Gateway resolves department from tenant config, not hardcoded
        department: profile.user.department || "BIZOPS",
        role: profile.user.role || "viewer",
      };
    }
  } catch {
    // Gateway auth/me might fail in dev mode without a real session
    // Fall through to dev defaults
  }

  // Dev mode fallback — no hardcoded 'sales', use neutral defaults
  return {
    tenantId,
    userId: "dev-user",
    department: "BIZOPS",
    role: "viewer",
  };
}

interface TwinRequestBody {
  action?: "analyze" | "execute" | "signals";
  prompt?: string;
  context?: Record<string, unknown>;
  proposal?: Record<string, unknown>;
}

export async function POST(request: Request) {
  try {
    const { action, prompt, context, proposal } = (await request.json()) as TwinRequestBody;

    const twinContext = await getTwinContext();

    // Route Twin requests through Gateway's cognitive/twin endpoints
    if (action === "analyze") {
      const result = await gatewayFetch<{
        response?: string;
        confidence?: number;
        citations?: string[];
        proposal?: Record<string, unknown>;
      }>("/api/v1/cognitive/twin/ask", {
        method: "POST",
        body: {
          query: prompt,
          context: {
            ...context,
            tenantId: twinContext.tenantId,
            userId: twinContext.userId,
            department: twinContext.department,
            role: twinContext.role,
          },
        },
      });

      return NextResponse.json({
        success: true,
        proposal: result.proposal || result,
      });
    }

    if (action === "execute") {
      const result = await gatewayFetch("/api/v1/cognitive/twin/execute", {
        method: "POST",
        body: {
          proposal,
          tenantId: twinContext.tenantId,
          userId: twinContext.userId,
        },
      });

      return NextResponse.json({
        success: true,
        result,
      });
    }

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
    console.error("[v0] Twin API error:", error);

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
