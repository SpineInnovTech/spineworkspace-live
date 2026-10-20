import { NextResponse } from "next/server";
import { fetchAiBoundedContext } from "@/lib/ai-bounded-context";
import {
  resolveConnectedModelRoute,
  UniversalAISDKGenerator,
  type ModelRoute,
  type ModelRoutingAuthority,
  type IntelligenceRequirements,
} from "@spineworkspace/model-gateway";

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

    const contextString = `
You are an AI assistant for SpineWorkspace.

You may reason only over the following authorized bounded context assembled by the server:
${bounded.summary}

Bundle snapshot (authorized projection only):
${JSON.stringify(
  {
    selection: bounded.bundle.selection,
    evidence: bounded.bundle.evidence?.items?.slice(0, 5),
    knowledge: bounded.bundle.knowledge?.items?.slice(0, 5),
    capabilities: bounded.bundle.capabilities?.slice(0, 10),
  },
  null,
  2
)}

User Question: ${message}

Provide a helpful, concise response grounded in the authorized context above.
If the context does not contain enough information, say so explicitly and do not invent business facts.
`;

    const tenantId =
      ((bounded.bundle.selection as unknown as Record<string, unknown>)?.tenantId as string) ||
      "customer-zero";
    const authority: ModelRoutingAuthority = {
      tenantId,
      principalId:
        ((bounded.bundle.selection as unknown as Record<string, unknown>)?.userId as string) ||
        "session-user",
      workId: bounded.bundle.workRoot?.workId,
      purpose: "ai-chat",
    };

    const requestedRouteId = typeof body.routeId === "string" ? body.routeId : undefined;
    const requestedModelId = typeof body.modelId === "string" ? body.modelId : undefined;

    const requirements: IntelligenceRequirements = {
      intent: "chat",
      capabilityFloor: {
        minTier: "fast",
      },
    };

    const now = new Date().toISOString();
    const availableRoutes: ModelRoute[] = [];

    if (process.env.OPENAI_API_KEY?.trim()) {
      availableRoutes.push({
        route_id: "openai:gpt-4o",
        model_id: "gpt-4o",
        provider_id: "openai",
        driver_type: "openai",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "frontier",
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      });
      availableRoutes.push({
        route_id: "openai:gpt-4o-mini",
        model_id: "gpt-4o-mini",
        provider_id: "openai",
        driver_type: "openai",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "vision", "tools"],
        tier_class: "fast",
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      });
    }

    if (process.env.ANTHROPIC_API_KEY?.trim()) {
      availableRoutes.push({
        route_id: "anthropic:claude-3-7-sonnet",
        model_id: "claude-3-7-sonnet-20250219",
        provider_id: "anthropic",
        driver_type: "anthropic",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "frontier",
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      });
      availableRoutes.push({
        route_id: "anthropic:claude-3-5-haiku",
        model_id: "claude-3-5-haiku-20241022",
        provider_id: "anthropic",
        driver_type: "anthropic",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "tools"],
        tier_class: "fast",
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      });
    }

    if (process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
      availableRoutes.push({
        route_id: "google:gemini-2.5-flash",
        model_id: "gemini-2.5-flash",
        provider_id: "google",
        driver_type: "google",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "fast",
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      });
    }

    if (process.env.OPENROUTER_API_KEY?.trim()) {
      availableRoutes.push({
        route_id: "openrouter:free",
        model_id: "meta-llama/llama-3.3-70b-instruct:free",
        provider_id: "openrouter",
        driver_type: "openai-compatible",
        base_url: "https://openrouter.ai/api/v1",
        source_kind: "platform_free",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "tools"],
        tier_class: "free",
        observed_at: now,
        discovered_via: "provider_catalog",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      });
    }

    // Resolve route: if explicitly requested and valid, use it; otherwise use governed resolution
    let selectedRoute: ModelRoute | undefined;
    if (requestedRouteId || requestedModelId) {
      selectedRoute = availableRoutes.find(
        (r) => r.route_id === requestedRouteId || r.model_id === requestedModelId
      );
    }

    if (!selectedRoute) {
      const resolution = resolveConnectedModelRoute(authority, requirements, availableRoutes);

      if (
        resolution.state === "activation_required" ||
        resolution.state === "unavailable" ||
        resolution.state === "authorization_denied"
      ) {
        return NextResponse.json({
          response:
            "No connected AI model is available for your workspace. Please connect a host (such as ChatGPT, Claude, or Gemini) or configure an inference provider in Connected Ecosystem.",
          context_state: "activation_required",
          authority: "trusted_server_context",
        });
      }
      selectedRoute = resolution.route;
    }

    const credentialKey =
      selectedRoute.provider_id === "openai"
        ? process.env.OPENAI_API_KEY
        : selectedRoute.provider_id === "anthropic"
        ? process.env.ANTHROPIC_API_KEY
        : selectedRoute.provider_id === "google"
        ? (process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY)
        : process.env.OPENROUTER_API_KEY;

    const generator = new UniversalAISDKGenerator({
      route: selectedRoute,
      credential: { apiKey: credentialKey },
    });

    const response = await generator.generate({
      prompt: contextString,
    });

    return NextResponse.json({
      response: response.content,
      context_state: "authorized_bounded",
      authority: "trusted_server_context",
      provenance: {
        model_id: selectedRoute.model_id,
        provider_id: selectedRoute.provider_id,
        source_kind: selectedRoute.source_kind,
      },
    });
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
