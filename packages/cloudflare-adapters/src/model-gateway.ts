import type {
  ModelGateway,
  ModelRequest,
  ModelResponse,
  ModelResponseSource,
  ModelRoute,
  ModelRoutingAuthority,
  IntelligenceRequirements,
} from "@spineworkspace/contracts/infrastructure";
import {
  resolveConnectedModelRoute,
  UniversalAISDKGenerator,
  type ResolvedModelCredential,
} from "@spineworkspace/model-gateway";

/** Minimal Workers AI surface — no `Ai` type from workers-types in contracts. */
export interface CloudflareAiBinding {
  run(model: string, inputs: Record<string, unknown>): Promise<unknown>;
}

export interface AiSearchBinding {
  search(
    query: string,
    options: { limit?: number; includeVectors?: boolean }
  ): Promise<{ results?: Array<{ text?: string; score?: number; metadata?: Record<string, unknown> }> }>;
}

export interface CloudflareModelGatewayConfig {
  ai?: CloudflareAiBinding;
  openRouterApiKey?: string;
  openaiApiKey?: string;
  xaiApiKey?: string;
  googleApiKey?: string;
  anthropicApiKey?: string;
  aiGatewayId?: string;
  aiGatewayAccountId?: string;
  aiSearch?: AiSearchBinding;
  availableRoutes?: ModelRoute[];
  authority?: ModelRoutingAuthority;
  credentialsByProvider?: Record<string, ResolvedModelCredential>;
}

async function augmentWithRetrieval(
  request: ModelRequest,
  config: CloudflareModelGatewayConfig
): Promise<{ prompt: string; sources: ModelResponseSource[] }> {
  let prompt = request.prompt;
  const sources: ModelResponseSource[] = [];

  if (request.useRetrieval && config.aiSearch) {
    try {
      const searchResult = await config.aiSearch.search(request.prompt, {
        limit: 5,
        includeVectors: false,
      });
      if (searchResult?.results?.length) {
        for (const r of searchResult.results) {
          sources.push({
            title: (r.metadata?.title as string) || "Untitled",
            url: r.metadata?.url as string | undefined,
            score: r.score,
          });
        }
        const ragContext = searchResult.results.map((r) => r.text ?? "").join("\n\n");
        prompt = `Context from knowledge base:\n${ragContext}\n\nQuestion: ${request.prompt}`;
      }
    } catch (err) {
      console.error("[CloudflareModelGateway] retrieval failed:", err);
    }
  }

  return { prompt, sources };
}

function buildConfiguredRoutes(
  config: CloudflareModelGatewayConfig,
  tenantId: string
): {
  routes: ModelRoute[];
  credentials: Record<string, ResolvedModelCredential>;
} {
  const routes: ModelRoute[] = [];
  const credentials: Record<string, ResolvedModelCredential> = {
    ...(config.credentialsByProvider || {}),
  };
  const now = new Date().toISOString();

  if (config.openaiApiKey?.trim()) {
    credentials.openai = { apiKey: config.openaiApiKey.trim() };
    routes.push({
      route_id: "openai:gpt-4o",
      model_id: "gpt-4o",
      provider_id: "openai",
      driver_type: "openai",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: tenantId,
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 128000,
      modalities: ["text", "image"],
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  if (config.anthropicApiKey?.trim()) {
    credentials.anthropic = { apiKey: config.anthropicApiKey.trim() };
    routes.push({
      route_id: "anthropic:claude-3-5-sonnet",
      model_id: "claude-3-5-sonnet-20241022",
      provider_id: "anthropic",
      driver_type: "anthropic",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: tenantId,
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 200000,
      modalities: ["text", "image"],
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  if (config.googleApiKey?.trim()) {
    credentials.google = { apiKey: config.googleApiKey.trim() };
    routes.push(
      {
        route_id: "google:gemini-3.8-flash",
        model_id: "gemini-3.8-flash",
        display_name: "Gemini 3.8 Flash",
        provider_id: "google",
        driver_type: "google",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        tenant_id: tenantId,
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "fast",
        context_window: 1000000,
        modalities: ["text", "image"],
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      },
      {
        route_id: "google:gemini-4-argon",
        model_id: "gemini-4-argon",
        display_name: "Gemini 4 Argon",
        provider_id: "google",
        driver_type: "google",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        tenant_id: tenantId,
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "frontier",
        context_window: 1000000,
        modalities: ["text", "image"],
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      }
    );
  }

  if (config.xaiApiKey?.trim()) {
    credentials.xai = { apiKey: config.xaiApiKey.trim() };
    routes.push({
      route_id: "xai:grok-2",
      model_id: "grok-2",
      provider_id: "xai",
      driver_type: "openai-compatible",
      base_url: "https://api.x.ai/v1",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: tenantId,
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 128000,
      modalities: ["text", "image"],
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  if (config.openRouterApiKey?.trim()) {
    credentials.openrouter = { apiKey: config.openRouterApiKey.trim() };
    routes.push({
      route_id: "openrouter:free",
      model_id: "meta-llama/llama-3.3-70b-instruct:free",
      provider_id: "openrouter",
      driver_type: "openai-compatible",
      base_url: "https://openrouter.ai/api/v1",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "tools"],
      tier_class: "free",
      cost_basis: { inputPerMillion: 0, outputPerMillion: 0, currency: "USD" },
      observed_at: now,
      discovered_via: "provider_catalog",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  return { routes, credentials };
}

export function createCloudflareModelGateway(config: CloudflareModelGatewayConfig): ModelGateway {
  return {
    async generate(request: ModelRequest): Promise<ModelResponse> {
      const { prompt, sources } = await augmentWithRetrieval(request, config);
      const withSources = (r: ModelResponse): ModelResponse =>
        sources.length ? { ...r, sources } : r;

      const tenantId = request.metadata?.tenantId || "default-tenant";
      const { routes: configuredRoutes, credentials } = buildConfiguredRoutes(config, tenantId);
      const availableRoutes =
        config.availableRoutes && config.availableRoutes.length > 0
          ? config.availableRoutes
          : configuredRoutes;

      const authority: ModelRoutingAuthority = config.authority || {
        tenantId: request.metadata?.tenantId || "default-tenant",
        principalId: request.metadata?.userId || "system",
        workId: request.metadata?.workId,
        purpose: request.metadata?.purpose,
      };

      const requirements: IntelligenceRequirements = {
        intent: request.metadata?.intent || "chat",
        capabilityFloor: {
          minTier:
            request.tier === "critical"
              ? "frontier"
              : request.tier === "balanced"
              ? "balanced"
              : undefined,
        },
      };

      const resolution = resolveConnectedModelRoute(authority, requirements, availableRoutes);

      if (resolution.state === "activation_required") {
        throw new Error(
          `[ModelGateway] Activation required: ${resolution.reason} (capability: ${resolution.capability})`
        );
      }

      if (resolution.state === "authorization_denied") {
        throw new Error(`[ModelGateway] Authorization denied: ${resolution.reason}`);
      }

      if (resolution.state === "unavailable") {
        throw new Error(`[ModelGateway] Model route unavailable: ${resolution.reason}`);
      }

      const selectedRoute = resolution.route;
      const credential = credentials[selectedRoute.provider_id];

      const generator = new UniversalAISDKGenerator({
        route: selectedRoute,
        credential,
      });

      const response = await generator.generate({
        ...request,
        prompt,
      });

      return withSources(response);
    },
  };
}
