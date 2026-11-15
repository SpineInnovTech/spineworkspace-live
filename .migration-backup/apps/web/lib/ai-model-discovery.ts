import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";
import {
  parseModelsDevCatalog,
  deriveHostModelRoutes,
  type ModelsDevCatalog,
} from "@spineworkspace/cloudflare-adapters";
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
      return {};
    }

    const data = await res.json();
    const catalog = parseModelsDevCatalog(data);
    cachedCatalog = { timestamp: now, catalog };
    return catalog;
  } catch {
    if (cachedCatalog) return cachedCatalog.catalog;
    return {};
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
 * Discovers host-reported models and enriches metadata from models.dev.
 *
 * Invariants:
 * 1. Host estate is authoritative for what a connected host reports.
 * 2. Server keys and catalog membership never establish execution permission.
 * 3. models.dev supplies model metadata, not connection authority.
 * 4. Spine Fabric governs readiness: only "ready" routes can be executed.
 * 5. Zero hardcoded model identifiers in source.
 */
export async function discoverAvailableModelRoutes(
  options: DiscoverModelRoutesOptions = {}
): Promise<ModelDiscoveryResult> {
  const tenantId = options.tenantId?.trim() || "";
  const workspaceId = options.workspaceId;
  const probeTimeout = options.probeTimeoutMs ?? 1500;

  const catalog = await fetchModelsDevCatalog(probeTimeout);

  const rawHostEstate =
    options.hostEstate ||
    (await fetchGatewayHostEstate(options.bearerToken, probeTimeout));

  const hostRoutes = deriveHostModelRoutes(rawHostEstate, catalog, {
    context: { ...(tenantId ? { tenantId } : {}), workspaceId },
    hasExecutionAdapter: options.hasExecutionAdapter,
  });

  return {
    routes: hostRoutes,
    state: "activation_required",
    discoveredVia: {
      hostCount: hostRoutes.length,
      providerCount: 0,
      bootstrapCount: 0,
    },
  };
}
