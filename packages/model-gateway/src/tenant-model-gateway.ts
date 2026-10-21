import type {
  ModelGateway,
  ModelRequest,
  ModelResponse,
  ModelChunk,
  ModelRoute,
  ModelRoutingAuthority,
  IntelligenceRequirements,
  IntelligenceCapabilityFloor,
} from "@spineworkspace/contracts/infrastructure";
import { resolveConnectedModelRoute } from "./connected-model-routes";
import { UniversalAISDKGenerator } from "./universal-generator";
import { getGovernedBootstrapRoutes } from "./bootstrap-routes";
import type { ResolvedModelCredential } from "./ai-sdk-factory";

export interface TenantModelGatewayEnv {
  AI?: unknown;
  OPENROUTER_API_KEY?: string;
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  GOOGLE_API_KEY?: string;
  GEMINI_API_KEY?: string;
  GOOGLE_GENERATIVE_AI_API_KEY?: string;
  XAI_API_KEY?: string;
  CLOUDFLARE_API_TOKEN?: string;
  CF_AI_TOKEN?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CF_ACCOUNT_ID?: string;
  AI_GATEWAY_ID?: string;
  AI_GATEWAY_ACCOUNT_ID?: string;
  AI_SEARCH?: unknown;
  [key: string]: unknown;
}

export interface TenantModelGatewayOptions {
  tenantId: string;
  workspaceId?: string;
  principalId?: string;
  roles?: string[];
  workId?: string;
  intent?: string;
  activeHost?: string;
  availableRoutes?: ModelRoute[];
  env: TenantModelGatewayEnv;
  currentOnboardingUsage?: number;
  dataClassification?: "public" | "internal" | "confidential" | "restricted" | "personal";
  capabilityFloor?: IntelligenceCapabilityFloor;
  credentialsByProvider?: Record<string, ResolvedModelCredential>;
  resolveCredential?: (
    route: ModelRoute
  ) => Promise<ResolvedModelCredential | undefined> | ResolvedModelCredential | undefined;
  onUsageIncrement?: (info: {
    tenantId: string;
    newUsage: number;
    route: ModelRoute;
  }) => Promise<void> | void;
}

function deriveRoutesFromEnv(tenantId: string, env: TenantModelGatewayEnv): {
  routes: ModelRoute[];
  credentials: Record<string, ResolvedModelCredential>;
} {
  const routes: ModelRoute[] = [];
  const credentials: Record<string, ResolvedModelCredential> = {};
  const now = new Date().toISOString();

  if (env.OPENAI_API_KEY?.trim()) {
    credentials.openai = { apiKey: env.OPENAI_API_KEY.trim() };
    routes.push({
      route_id: "openai:gpt-4o",
      model_id: "gpt-4o",
      provider_id: "openai",
      driver_type: "openai",
      source_kind: "platform_managed",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 128_000,
      modalities: ["text", "image"],
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  if (env.ANTHROPIC_API_KEY?.trim()) {
    credentials.anthropic = { apiKey: env.ANTHROPIC_API_KEY.trim() };
    routes.push({
      route_id: "anthropic:claude-3-5-sonnet",
      model_id: "claude-3-5-sonnet-20241022",
      provider_id: "anthropic",
      driver_type: "anthropic",
      source_kind: "platform_managed",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 200_000,
      modalities: ["text", "image"],
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  if (env.GOOGLE_API_KEY?.trim() || env.GEMINI_API_KEY?.trim() || env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    const key = (env.GOOGLE_API_KEY || env.GEMINI_API_KEY || env.GOOGLE_GENERATIVE_AI_API_KEY)!.trim();
    credentials.google = { apiKey: key };
    routes.push(
      {
        route_id: "google:gemini-3.8-flash",
        model_id: "gemini-3.8-flash",
        display_name: "Gemini 3.8 Flash (Multimodal & Fast)",
        provider_id: "google",
        driver_type: "google",
        source_kind: "platform_managed",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "fast",
        context_window: 1_000_000,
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
        display_name: "Gemini 4 Argon (Frontier Reasoning & Coding)",
        provider_id: "google",
        driver_type: "google",
        source_kind: "platform_managed",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
        tier_class: "frontier",
        context_window: 1_000_000,
        modalities: ["text", "image"],
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      },
      {
        route_id: "google:gemini-3.5-flash-lite",
        model_id: "gemini-3.5-flash-lite",
        display_name: "Gemini 3.5 Flash-Lite (High Throughput)",
        provider_id: "google",
        driver_type: "google",
        source_kind: "platform_managed",
        execution_mode: "direct_inference",
        capabilities: ["chat", "coding", "tools"],
        tier_class: "fast",
        context_window: 1_000_000,
        modalities: ["text"],
        observed_at: now,
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
        authorization_state: "authorized",
        health_status: "healthy",
      }
    );
  }

  if (env.XAI_API_KEY?.trim()) {
    credentials.xai = { apiKey: env.XAI_API_KEY.trim() };
    routes.push({
      route_id: "xai:grok-2",
      model_id: "grok-2",
      provider_id: "xai",
      driver_type: "openai-compatible",
      base_url: "https://api.x.ai/v1",
      source_kind: "platform_managed",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "vision", "tools", "reasoning"],
      tier_class: "frontier",
      context_window: 128_000,
      modalities: ["text", "image"],
      observed_at: now,
      discovered_via: "dynamic_discovery",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    });
  }

  if (env.OPENROUTER_API_KEY?.trim()) {
    credentials.openrouter = { apiKey: env.OPENROUTER_API_KEY.trim() };
    routes.push({
      route_id: "openrouter:free",
      model_id: "meta-llama/llama-3.3-70b-instruct:free",
      provider_id: "openrouter",
      driver_type: "openai-compatible",
      base_url: "https://openrouter.ai/api/v1",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      capabilities: ["chat", "coding", "reasoning", "tools"],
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

/**
 * Universal Backend ModelGateway Factory for tenant-scoped inference.
 * Used across backend services (Cognitive Brain, Think/Triage, Agent Colony Swarms, Twin).
 */
export function createTenantModelGateway(options: TenantModelGatewayOptions): ModelGateway {
  const { tenantId, env } = options;
  let currentOnboardingUsage = options.currentOnboardingUsage ?? 0;

  return {
    async generate(request: ModelRequest): Promise<ModelResponse> {
      const authority: ModelRoutingAuthority = {
        tenantId,
        workspaceId: options.workspaceId || request.metadata?.workspaceId,
        principalId: options.principalId || request.metadata?.userId || "system",
        workId: options.workId || request.metadata?.workId,
        activeHost: options.activeHost,
        purpose: request.metadata?.purpose || options.intent || "reasoning",
        roles: options.roles,
      };

      const requirements: IntelligenceRequirements = {
        intent: request.metadata?.intent || options.intent || "reasoning",
        preferredModelId: (request.metadata?.preferredModelId as string) || request.model,
        capabilityFloor: {
          minTier:
            request.tier === "critical"
              ? "frontier"
              : request.tier === "balanced"
                ? "balanced"
                : request.tier === "fast"
                  ? "fast"
                  : options.capabilityFloor?.minTier,
          requiredCapabilities: options.capabilityFloor?.requiredCapabilities,
          requiredModalities: options.capabilityFloor?.requiredModalities,
          minContextWindow: options.capabilityFloor?.minContextWindow,
        },
        dataClassification:
          (request.metadata?.dataClassification as any) ||
          options.dataClassification,
      };

      // 1. Determine candidate routes
      let routes: ModelRoute[] = [];
      let credentials: Record<string, ResolvedModelCredential> = {
        ...(options.credentialsByProvider || {}),
      };

      if (options.availableRoutes && options.availableRoutes.length > 0) {
        routes = options.availableRoutes;
      } else {
        const derived = deriveRoutesFromEnv(tenantId, env);
        routes = derived.routes;
        credentials = { ...credentials, ...derived.credentials };

        // If no provider routes exist from env, load governed bootstrap routes for onboarding
        if (routes.length === 0) {
          const cfAccountId =
            env.CLOUDFLARE_ACCOUNT_ID?.trim() ||
            (env as any).CF_ACCOUNT_ID?.trim() ||
            (env as any).ACCOUNT_ID?.trim();
          const bootstrap = getGovernedBootstrapRoutes({
            tenantId,
            currentUsageCount: currentOnboardingUsage,
            cloudflareAccountId: cfAccountId,
            dataClassification: requirements.dataClassification,
          });
          const hasOpenRouter = Boolean(env.OPENROUTER_API_KEY?.trim());
          const hasCloudflare = Boolean(
            env.CLOUDFLARE_API_TOKEN?.trim() || (env as any).CF_AI_TOKEN?.trim()
          );

          if (hasOpenRouter) {
            credentials.openrouter = { apiKey: env.OPENROUTER_API_KEY!.trim() };
          }
          if (hasCloudflare) {
            credentials["cloudflare-workers-ai"] = {
              apiKey: (env.CLOUDFLARE_API_TOKEN || (env as any).CF_AI_TOKEN)!.trim(),
            };
          }

          if (hasOpenRouter || hasCloudflare) {
            routes = bootstrap.filter((r) => {
              if (r.provider_id === "openrouter") return hasOpenRouter;
              if (r.provider_id === "cloudflare-workers-ai") return hasCloudflare;
              return true;
            });
          } else {
            routes = bootstrap;
          }
        }
      }

      // 2. Resolve route through pure resolution rules
      const resolution = resolveConnectedModelRoute(authority, requirements, routes);

      if (resolution.state === "activation_required") {
        throw new Error(
          `[TenantModelGateway] Activation required: ${resolution.reason} (capability: ${resolution.capability})`
        );
      }
      if (resolution.state === "authorization_denied") {
        throw new Error(`[TenantModelGateway] Authorization denied: ${resolution.reason}`);
      }
      if (resolution.state === "unavailable") {
        throw new Error(`[TenantModelGateway] Model route unavailable: ${resolution.reason}`);
      }

      // Host execution requires handoff back to the active host
      if (resolution.state === "resolved_host" && resolution.handoffRequired) {
        return {
          content: JSON.stringify({
            handoffRequired: true,
            targetHost: resolution.route.host_adapter || resolution.route.provider_id,
            modelId: resolution.route.model_id,
            reason: resolution.reason || "Execution requires active host handoff",
          }),
          model: resolution.route.model_id,
          cached: false,
          provider: resolution.route.provider_id,
          cost: 0,
        };
      }

      const selectedRoute = resolution.route;
      let credential =
        (selectedRoute.connection_id ? credentials[selectedRoute.connection_id] : undefined) ||
        credentials[selectedRoute.provider_id] ||
        credentials[selectedRoute.provider_id.toLowerCase()] ||
        (selectedRoute.driver_type ? credentials[selectedRoute.driver_type] : undefined);

      if (!credential?.apiKey && options.resolveCredential) {
        const resolved = await options.resolveCredential(selectedRoute);
        if (resolved) {
          credential = resolved;
        }
      }

      const generator = new UniversalAISDKGenerator({
        route: selectedRoute,
        credential,
      });

      const response = await generator.generate(request);

      if (selectedRoute.source_kind === "platform_free" && options.onUsageIncrement) {
        try {
          currentOnboardingUsage += 1;
          await options.onUsageIncrement({
            tenantId,
            newUsage: currentOnboardingUsage,
            route: selectedRoute,
          });
        } catch (e) {
          console.warn("[TenantModelGateway] Failed to record onboarding usage increment:", e);
        }
      }

      return response;
    },

    async *stream(request: ModelRequest): AsyncIterable<ModelChunk> {
      const authority: ModelRoutingAuthority = {
        tenantId,
        workspaceId: options.workspaceId || request.metadata?.workspaceId,
        principalId: options.principalId || request.metadata?.userId || "system",
        workId: options.workId || request.metadata?.workId,
        activeHost: options.activeHost,
        purpose: request.metadata?.purpose || options.intent || "reasoning",
        roles: options.roles,
      };

      const requirements: IntelligenceRequirements = {
        intent: request.metadata?.intent || options.intent || "reasoning",
        preferredModelId: (request.metadata?.preferredModelId as string) || request.model,
        capabilityFloor: {
          minTier:
            request.tier === "critical"
              ? "frontier"
              : request.tier === "balanced"
                ? "balanced"
                : request.tier === "fast"
                  ? "fast"
                  : options.capabilityFloor?.minTier,
          requiredCapabilities: options.capabilityFloor?.requiredCapabilities,
          requiredModalities: options.capabilityFloor?.requiredModalities,
          minContextWindow: options.capabilityFloor?.minContextWindow,
        },
        dataClassification:
          (request.metadata?.dataClassification as any) ||
          options.dataClassification,
      };

      let routes: ModelRoute[] = [];
      let credentials: Record<string, ResolvedModelCredential> = {
        ...(options.credentialsByProvider || {}),
      };

      if (options.availableRoutes && options.availableRoutes.length > 0) {
        routes = options.availableRoutes;
      } else {
        const derived = deriveRoutesFromEnv(tenantId, env);
        routes = derived.routes;
        credentials = { ...credentials, ...derived.credentials };

        if (routes.length === 0) {
          const cfAccountId =
            env.CLOUDFLARE_ACCOUNT_ID?.trim() ||
            (env as any).CF_ACCOUNT_ID?.trim() ||
            (env as any).ACCOUNT_ID?.trim();
          const bootstrap = getGovernedBootstrapRoutes({
            tenantId,
            currentUsageCount: currentOnboardingUsage,
            cloudflareAccountId: cfAccountId,
            dataClassification: requirements.dataClassification,
          });
          const hasOpenRouter = Boolean(env.OPENROUTER_API_KEY?.trim());
          const hasCloudflare = Boolean(
            env.CLOUDFLARE_API_TOKEN?.trim() || (env as any).CF_AI_TOKEN?.trim()
          );

          if (hasOpenRouter) {
            credentials.openrouter = { apiKey: env.OPENROUTER_API_KEY!.trim() };
          }
          if (hasCloudflare) {
            credentials["cloudflare-workers-ai"] = {
              apiKey: (env.CLOUDFLARE_API_TOKEN || (env as any).CF_AI_TOKEN)!.trim(),
            };
          }

          if (hasOpenRouter || hasCloudflare) {
            routes = bootstrap.filter((r) => {
              if (r.provider_id === "openrouter") return hasOpenRouter;
              if (r.provider_id === "cloudflare-workers-ai") return hasCloudflare;
              return true;
            });
          } else {
            routes = bootstrap;
          }
        }
      }

      const resolution = resolveConnectedModelRoute(authority, requirements, routes);

      if (
        resolution.state === "activation_required" ||
        resolution.state === "authorization_denied" ||
        resolution.state === "unavailable"
      ) {
        throw new Error(`[TenantModelGateway] Stream unavailable: ${resolution.reason}`);
      }

      // Host execution requires handoff back to the active host
      if (resolution.state === "resolved_host" && resolution.handoffRequired) {
        yield {
          content: `[Host handoff required to ${resolution.route.host_adapter || resolution.route.provider_id} for model ${resolution.route.model_id}]`,
        };
        return;
      }

      const selectedRoute = resolution.route;
      let credential =
        (selectedRoute.connection_id ? credentials[selectedRoute.connection_id] : undefined) ||
        credentials[selectedRoute.provider_id] ||
        credentials[selectedRoute.provider_id.toLowerCase()] ||
        (selectedRoute.driver_type ? credentials[selectedRoute.driver_type] : undefined);

      if (!credential?.apiKey && options.resolveCredential) {
        const resolved = await options.resolveCredential(selectedRoute);
        if (resolved) {
          credential = resolved;
        }
      }

      const generator = new UniversalAISDKGenerator({
        route: selectedRoute,
        credential,
      });

      for await (const chunk of generator.stream(request)) {
        yield chunk;
      }

      if (selectedRoute.source_kind === "platform_free" && options.onUsageIncrement) {
        try {
          currentOnboardingUsage += 1;
          await options.onUsageIncrement({
            tenantId,
            newUsage: currentOnboardingUsage,
            route: selectedRoute,
          });
        } catch (e) {
          console.warn("[TenantModelGateway] Failed to record onboarding usage increment:", e);
        }
      }
    },
  };
}
