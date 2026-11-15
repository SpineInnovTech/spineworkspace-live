import { NextResponse } from "next/server";
import { fetchAiBoundedContext } from "@/lib/ai-bounded-context";
import {
  resolveConnectedModelRoute,
  type ModelRoute,
  type ModelRoutingAuthority,
  type IntelligenceRequirements,
} from "@spineworkspace/cloudflare-adapters";
import { discoverAvailableModelRoutes } from "@/lib/ai-model-discovery";
import { bearerFromRequestHeaders } from "@/lib/session";

const UNTRUSTED_IDENTITY_KEYS = new Set([
  "tenantId",
  "tenant_id",
  "workspaceId",
  "workspace_id",
  "role",
  "roles",
  "department",
  "admin",
  "permissions",
]);

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    for (const key of UNTRUSTED_IDENTITY_KEYS) {
      if (key in body) {
        return NextResponse.json(
          { error: "UNTRUSTED_IDENTITY_REJECTED", field: key },
          { status: 403 }
        );
      }
    }

    const bounded = await fetchAiBoundedContext(request.headers, message);
    if (bounded.status === "unauthenticated") {
      return NextResponse.json(
        {
          error: "AUTHENTICATION_REQUIRED",
          response:
            "Sign in to use AI chat. Business context is only available through authorized server-side context assembly.",
        },
        { status: 401 }
      );
    }
    if (bounded.status === "unavailable") {
      return NextResponse.json(
        {
          error: bounded.code,
          response:
            "Authorized business context is unavailable right now. I cannot answer from broad legacy data sources.",
          context_state: "degraded",
        },
        { status: 503 }
      );
    }

    const tenantId = bounded.bundle.tenantId;
    const principalId = bounded.bundle.principal?.principalId;
    const workspaceId = bounded.bundle.principal?.workspaceId;

    if (!tenantId || !principalId) {
      return NextResponse.json(
        {
          error: "UNAUTHENTICATED_SESSION",
          response:
            "Verified tenant and principal authority could not be resolved from server session context.",
        },
        { status: 401 }
      );
    }

    const authority: ModelRoutingAuthority = {
      tenantId,
      workspaceId,
      principalId,
      workId: bounded.bundle.workRoot?.workId,
      purpose: "ai-chat",
    };

    const requestedRouteId = typeof body.routeId === "string" ? body.routeId : undefined;
    const requestedModelId = typeof body.modelId === "string" ? body.modelId : undefined;

    const requirements: IntelligenceRequirements = {
      intent: "chat",
      preferredModelId: requestedRouteId || requestedModelId,
      capabilityFloor: {
        minTier: "fast",
      },
    };

    const bearerToken = bearerFromRequestHeaders(request.headers);
    const discovery = await discoverAvailableModelRoutes({
      tenantId,
      workspaceId,
      bearerToken,
    });
    const availableRoutes: ModelRoute[] = discovery.routes;

    // A requested model is only a preference; it cannot bypass authority or readiness.
    const resolution = resolveConnectedModelRoute(authority, requirements, availableRoutes);
    if (resolution.state === "resolved_host") {
      return NextResponse.json({
        response: "Continue this request in your connected host.",
        context_state: "host_handoff_required",
        handoffRequired: true,
        targetHost: resolution.route.host_adapter,
      }, { status: 202 });
    }
    // Web discovery does not yet expose a verified execution binding/credential resolver.
    // Never substitute a platform environment key or report unexecuted work as a completion.
    return NextResponse.json({
      response: "Your connected model is not ready yet.",
      context_state: "activation_required",
      authority: "trusted_server_context",
    }, { status: 409 });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      {
        error: "AI_CHAT_FAILED",
        response: "Authorized AI chat is temporarily unavailable.",
      },
      { status: 503 }
    );
  }
}
