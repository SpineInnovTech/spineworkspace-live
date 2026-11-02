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
  /** Inference endpoint; distinct from the Spine product API gateway origin. */
  CLOUDFLARE_AI_GATEWAY_URL?: string;
  AI_SEARCH?: unknown;
  [key: string]: unknown;
}

export interface TenantModelGatewayOptions {
  tenantId: string;
  workspaceId?: string;
  principalId?: string;
  roles?: string[];
  platformRouteAuthorization?: ModelRoutingAuthority["platformRouteAuthorization"];
  workId?: string;
  intent?: string;
  activeHost?: string;
  availableRoutes?: ModelRoute[];
  env: TenantModelGatewayEnv;
  currentOnboardingUsage?: number;
  dataClassification?: "public" | "internal" | "confidential" | "restricted" | "personal";
  capabilityFloor?: IntelligenceCapabilityFloor;
  /** Legacy name: credentials must be keyed by connection_id, never provider name. */
  credentialsByProvider?: Record<string, ResolvedModelCredential>;
  resolveCredential?: (
    route: ModelRoute
  ) => Promise<ResolvedModelCredential | undefined> | ResolvedModelCredential | undefined;
  /** Explicit server transport for an admitted platform route (e.g. Workers AI binding). */
  generatePlatform?: (route: ModelRoute, request: ModelRequest) => Promise<ModelResponse>;
  onUsageIncrement?: (info: {
    tenantId: string;
    newUsage: number;
    route: ModelRoute;
  }) => Promise<void> | void;
}

function strongerTier(a?: IntelligenceCapabilityFloor["minTier"], b?: IntelligenceCapabilityFloor["minTier"]) {
  const tiers = ["free", "fast", "balanced", "frontier"];
  return tiers.indexOf(a || "") > tiers.indexOf(b || "") ? a : b;
}

export class HostModelHandoffRequiredError extends Error {
  readonly code = "HOST_HANDOFF_REQUIRED";
  constructor(readonly route: ModelRoute) {
    super("Continue this request in the connected host.");
    this.name = "HostModelHandoffRequiredError";
  }
}

/** Resolve only explicitly supplied inventory. Keys and catalog entries are not admission. */
export function createTenantModelGateway(options: TenantModelGatewayOptions): ModelGateway {
  const selectRoute = (request: ModelRequest): ModelRoute => {
    const authority: ModelRoutingAuthority = {
      tenantId: options.tenantId,
      workspaceId: options.workspaceId,
      principalId: options.principalId || "",
      activeHost: options.activeHost,
      roles: options.roles,
      workId: options.workId,
      platformRouteAuthorization: options.platformRouteAuthorization,
    };
    const requirements: IntelligenceRequirements = {
      intent: options.intent || "reasoning",
      preferredModelId: request.model,
      capabilityFloor: {
        ...options.capabilityFloor,
        minTier: strongerTier(options.capabilityFloor?.minTier,
          request.tier === "critical" ? "frontier" : request.tier),
      },
      dataClassification: options.dataClassification,
    };
    const resolution = resolveConnectedModelRoute(authority, requirements, options.availableRoutes ?? []);
    if (resolution.state === "activation_required") throw new Error(`Activation required: ${resolution.reason}`);
    if (resolution.state === "authorization_denied") throw new Error(`Authorization denied: ${resolution.reason}`);
    if (resolution.state === "unavailable") throw new Error(`Model route unavailable: ${resolution.reason}`);
    if (resolution.route.execution_mode === "host_execution") throw new HostModelHandoffRequiredError(resolution.route);
    return resolution.route;
  };

  const generatorFor = async (route: ModelRoute) => {
    const resolvedCredential = options.resolveCredential
      ? await options.resolveCredential(route)
      : options.credentialsByProvider?.[route.connection_id!];
    if (!resolvedCredential?.apiKey?.trim()) throw new Error("Activation required: connected model credentials are unavailable");

    // Only admitted platform routes may use the deployment's inference endpoint.
    // Preserve endpoints supplied by the scoped credential or trusted inventory.
    // CLOUDFLARE_GATEWAY_URL belongs to the Spine product API transport.
    const credential = route.execution_mode === "platform_gateway" &&
      !resolvedCredential.baseUrl && !route.base_url && options.env.CLOUDFLARE_AI_GATEWAY_URL
      ? { ...resolvedCredential, baseUrl: options.env.CLOUDFLARE_AI_GATEWAY_URL }
      : resolvedCredential;
    return new UniversalAISDKGenerator({ route, credential });
  };

  return {
    async generate(request: ModelRequest): Promise<ModelResponse> {
      const route = selectRoute(request);
      if (route.execution_transport === "workers_ai_binding") {
        if (!options.generatePlatform) throw new Error("Workers AI execution binding unavailable");
        return options.generatePlatform(route, request);
      }
      return (await generatorFor(route)).generate(request);
    },
    async *stream(request: ModelRequest): AsyncIterable<ModelChunk> {
      const route = selectRoute(request);
      // A platform transport without streaming must not silently switch credentials/transport.
      if (route.execution_transport === "workers_ai_binding") {
        throw new Error("Streaming unavailable for this platform transport");
      }
      yield* (await generatorFor(route)).stream(request);
    },
  };
}
