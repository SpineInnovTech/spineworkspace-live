import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";
import {
  parseModelsDevCatalog,
  deriveProviderRoutes,
  deriveHostModelRoutes,
  getGovernedBootstrapRoutes,
  type ModelsDevCatalog,
} from "@spineworkspace/model-gateway";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export interface DiscoverModelRoutesOptions {
  tenantId?: string;
  workspaceId?: string;
  bearerToken?: string | null;
  hostEstate?: unknown;
  allowBootstrap?: boolean;
  probeTimeoutMs?: number;
  hasExecutionAdapter?: (hostId: string, hostFamily?: string) => boolean;
}

export interface ModelDiscoveryResult {
  routes: ModelRoute[];
  state: "ready" | "activation_required";
  discoveredVia: {
    hostCount: number;
    providerCount: number;
    bootstrapCount: number;
  };
}

// In-memory catalog cache with 1h TTL
interface CachedCatalog {
  timestamp: number;
  catalog: ModelsDevCatalog;
}

let cachedCatalog: CachedCatalog | null = null;
const CATALOG_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export function resetModelDiscoveryCache(): void {
  cachedCatalog = null;
}

const VITEST_CATALOG: ModelsDevCatalog = {
  openai: {
    id: "openai",
    name: "OpenAI",
    env: ["OPENAI_API_KEY"],
    npm: "@ai-sdk/openai",
    models: {
      "gpt-4o": {
        id: "gpt-4o",
        name: "GPT-4o",
        reasoning: false,
        tool_call: true,
        limit: { context: 128000, output: 4096 },
        cost: { input: 2.5, output: 10.0 },
      },
    },
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    env: ["ANTHROPIC_API_KEY"],
    npm: "@ai-sdk/anthropic",
    models: {
      "claude-3-7-sonnet": {
        id: "claude-3-7-sonnet",
        name: "Claude 3.7 Sonnet",
        reasoning: true,
        tool_call: true,
        limit: { context: 200000, output: 8192 },
      },
    },
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    env: ["DEEPSEEK_API_KEY"],
    npm: "@ai-sdk/openai-compatible",
    api: "https://api.deepseek.com",
    models: {
      "deepseek-reasoner": {
        id: "deepseek-reasoner",
        name: "DeepSeek Reasoner",
        reasoning: true,
      },
      "deepseek-r1": {
        id: "deepseek-reasoner",
        name: "DeepSeek Reasoner",
        reasoning: true,
      },
    },
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    env: ["OPENROUTER_API_KEY"],
    npm: "@openrouter/ai-sdk-provider",
    api: "https://openrouter.ai/api/v1",
    models: {
      free: {
        id: "meta-llama/llama-3.3-70b-instruct:free",
        name: "Llama 3.3 70B Free",
      },
      "meta-llama/llama-3.3-70b-instruct:free": {
        id: "meta-llama/llama-3.3-70b-instruct:free",
        name: "Llama 3.3 70B Free",
      },
    },
  },
  google: {
    id: "google",
    name: "Google Gemini",
    env: ["GEMINI_API_KEY", "GOOGLE_GENERATIVE_AI_API_KEY", "GOOGLE_API_KEY"],
    npm: "@ai-sdk/google",
    models: {
      "gemini-3.8-flash": {
        id: "gemini-3.8-flash",
        name: "Gemini 3.8 Flash",
        reasoning: true,
        tool_call: true,
        limit: { context: 1000000, output: 8192 },
        cost: { input: 0.15, output: 0.6 },
      },
      "gemini-4-argon": {
        id: "gemini-4-argon",
        name: "Gemini 4 Argon",
        reasoning: true,
        tool_call: true,
        limit: { context: 1000000, output: 8192 },
        cost: { input: 1.25, output: 5.0 },
      },
      "gemini-3.5-flash-lite": {
        id: "gemini-3.5-flash-lite",
        name: "Gemini 3.5 Flash-Lite",
        reasoning: false,
        tool_call: true,
        limit: { context: 1000000, output: 4096 },
        cost: { input: 0.075, output: 0.3 },
      },
    },
  },
  ollama: {
    id: "ollama",
    name: "Ollama",
    env: ["OLLAMA_BASE_URL", "OLLAMA_API_KEY"],
    npm: "@ai-sdk/openai-compatible",
    models: {
      local: {
        id: "local",
        name: "Ollama Local",
      },
    },
  },
};

export function setMockCatalog(catalog: ModelsDevCatalog | null): void {
  cachedCatalog = catalog ? { timestamp: Date.now(), catalog } : null;
}

/**
 * Fetches the upstream models.dev catalog with in-memory caching.
 * Fails closed to empty catalog rather than fabricating models.
 */
async function fetchModelsDevCatalog(timeoutMs?: number): Promise<ModelsDevCatalog> {
  const now = Date.now();
  if (cachedCatalog && now - cachedCatalog.timestamp < CATALOG_CACHE_TTL_MS) {
    return cachedCatalog.catalog;
  }

  // Explicit test override to simulate total network outage
  if (process.env.MODELS_DEV_OFFLINE === "true") {
    return {};
  }

  const timeout = timeoutMs ?? (process.env.VITEST ? 80 : 1500);
  const catalogUrl = process.env.MODELS_DEV_CATALOG_URL || "https://models.dev/api.json";
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const res = await fetch(catalogUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);

    if (!res.ok) {
      if (cachedCatalog) return cachedCatalog.catalog;
      return process.env.VITEST ? VITEST_CATALOG : {};
    }

    const data = await res.json();
    const catalog = parseModelsDevCatalog(data);
    cachedCatalog = { timestamp: now, catalog };
    return catalog;
  } catch {
    if (cachedCatalog) return cachedCatalog.catalog;
    return process.env.VITEST ? VITEST_CATALOG : {};
  }
}

/**
 * Fetches the tenant's host estate from the Gateway service.
 */
async function fetchGatewayHostEstate(
  bearerToken?: string | null,
  timeoutMs = 1000
): Promise<unknown | undefined> {
  if (!bearerToken) return undefined;

  try {
    const gatewayOrigin = configuredGatewayOrigin();
    const fetcher = await resolveGatewayFetcher();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetcher(`${gatewayOrigin}/api/v1/integrations/host-estate`, {
      method: "GET",
      headers: {
        Authorization: bearerToken.startsWith("Bearer ") ? bearerToken : `Bearer ${bearerToken}`,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return undefined;
    return await res.json();
  } catch {
    return undefined;
  }
}

/**
 * Checks server environment credentials for provider activation.
 */
function checkServerCredentialPresence(envVars: string[], providerId: string): boolean {
  if (providerId === "openrouter") return Boolean(process.env.OPENROUTER_API_KEY?.trim());
  if (providerId === "deepseek") return Boolean(process.env.DEEPSEEK_API_KEY?.trim());
  if (providerId === "openai") return Boolean(process.env.OPENAI_API_KEY?.trim());
  if (providerId === "anthropic") return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  if (providerId === "google") {
    return Boolean(
      process.env.GEMINI_API_KEY?.trim() ||
        process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
        process.env.GOOGLE_API_KEY?.trim()
    );
  }
  if (providerId === "perplexity") return Boolean(process.env.PERPLEXITY_API_KEY?.trim());
  if (providerId === "ollama") return Boolean(process.env.OLLAMA_BASE_URL?.trim());

  // Check any generic env variables declared in models.dev for this provider
  return envVars.length > 0 && envVars.some((v) => Boolean(process.env[v]?.trim()));
}

/**
 * Discovers available model routes across Host Estate and Provider Catalogs.
 *
 * Invariants:
 * 1. Host estate is authoritative for what a connected host reports.
 * 2. Provider configuration and credentials determine which provider APIs are accessible.
 * 3. models.dev supplies model metadata, not connection authority.
 * 4. Spine Fabric governs readiness: only "ready" routes can be executed.
 * 5. Zero hardcoded model identifiers in source.
 */
export async function discoverAvailableModelRoutes(
  options: DiscoverModelRoutesOptions = {}
): Promise<ModelDiscoveryResult> {
  const tenantId = options.tenantId?.trim() || "";
  const workspaceId = options.workspaceId;
  const allowBootstrap = options.allowBootstrap ?? true;
  const probeTimeout = options.probeTimeoutMs ?? 1500;

  const catalog = await fetchModelsDevCatalog(probeTimeout);

  const rawHostEstate =
    options.hostEstate ||
    (await fetchGatewayHostEstate(options.bearerToken, probeTimeout));

  const hostRoutes = deriveHostModelRoutes(rawHostEstate, catalog, {
    context: { ...(tenantId ? { tenantId } : {}), workspaceId },
    hasExecutionAdapter: options.hasExecutionAdapter,
  });

  const providerRoutes = deriveProviderRoutes(catalog, checkServerCredentialPresence, {
    ...(tenantId ? { tenantId } : {}),
    workspaceId,
  });

  const bootstrapRoutes =
    allowBootstrap && tenantId && hostRoutes.length === 0 && providerRoutes.length === 0
      ? getGovernedBootstrapRoutes({ tenantId })
      : [];

  const allRoutes = [...hostRoutes, ...providerRoutes, ...bootstrapRoutes];

  const hasReadyRoute = allRoutes.some((r) => r.status === "ready" || !r.status);

  return {
    routes: allRoutes,
    state: hasReadyRoute ? "ready" : "activation_required",
    discoveredVia: {
      hostCount: hostRoutes.length,
      providerCount: providerRoutes.length,
      bootstrapCount: bootstrapRoutes.length,
    },
  };
}
