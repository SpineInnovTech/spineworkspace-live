/**
 * Service-bound client for Integration Management's durable capability registry.
 *
 * Governance reads canonical metadata (semantic, tools, routes, bindings)
 * through a Cloudflare service binding. It never opens its own Neon connection
 * and never falls back to provider-specific metadata ownership.
 */

import type {
  CapabilityMetadataLookup,
  CapabilityRouteDescriptor,
  CapabilityRouteLookup,
  ConnectionBinding,
  ConnectionBindingLookup,
  SemanticCapability,
  ToolCapability,
} from "@spineworkspace/capability";

export interface RegistryFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface IntegrationManagementClientOptions {
  /** Cloudflare service binding for Integration Management. */
  fetcher: RegistryFetcher;
  /** Synthetic host used only to construct service-binding request URLs. */
  baseUrl?: string;
  serviceSecret?: string;
}

export class CapabilityRegistryUnavailableError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Capability registry request failed with HTTP ${status}`);
    this.name = "CapabilityRegistryUnavailableError";
    this.status = status;
  }
}

/**
 * Reads durable capability metadata from Integration Management's internal API.
 * Implements the same lookup interfaces as the durable registry store, keeping
 * CapabilityFabric storage-neutral while avoiding a second database authority.
 */
export class IntegrationManagementRegistryClient
  implements CapabilityMetadataLookup, CapabilityRouteLookup, ConnectionBindingLookup
{
  private readonly fetcher: RegistryFetcher;
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  constructor(options: IntegrationManagementClientOptions) {
    this.fetcher = options.fetcher;
    this.baseUrl = (options.baseUrl ?? "http://integration-management").replace(/\/$/, "");
    this.headers = {
      "content-type": "application/json",
      // Service-binding fetches do not reliably inject cf-worker in this
      // estate, so the caller stamps the internal trust assertion itself.
      // Public callers cannot forge it — the edge strips inbound cf-worker.
      "cf-worker": "spineworkspace-govern-worker",
    };
    if (options.serviceSecret) {
      this.headers["x-service-secret"] = options.serviceSecret;
    }
  }

  /**
   * Request-scoped prefetch caches. `fabricFor` constructs a fresh client per
   * request, so these collapse the per-capability fan-out — each source
   * provider used to issue its own filtered call per semantic, exceeding the
   * Workers subrequest limit on `/v1/capabilities`.
   */
  private allSemanticsPromise?: Promise<readonly SemanticCapability[]>;
  private allToolsPromise?: Promise<readonly ToolCapability[]>;
  private readonly allRoutesCache = new Map<
    string,
    Promise<readonly CapabilityRouteDescriptor[]>
  >();
  private readonly allBindingsCache = new Map<
    string,
    Promise<readonly ConnectionBinding[]>
  >();

  async listSemantic(): Promise<readonly SemanticCapability[]> {
    return this.prefetchSemantics();
  }

  async getSemantic(capabilityId: string): Promise<SemanticCapability | undefined> {
    const res = await this.fetch(
      `/api/v1/capability-registry/semantic/${encodeURIComponent(capabilityId)}`
    );
    if (res.status === 404) return undefined;
    this.assertAvailable(res);
    const body = (await res.json()) as { found: boolean; capability?: SemanticCapability };
    return body.found ? body.capability : undefined;
  }

  async listTools(capabilityId?: string): Promise<readonly ToolCapability[]> {
    const all = await this.prefetchTools();
    return capabilityId ? all.filter((tool) => tool.capabilityId === capabilityId) : all;
  }

  async listRoutes(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId: string;
  }): Promise<readonly CapabilityRouteDescriptor[]> {
    const all = await this.prefetchRoutes(query.tenantId, query.workspaceId);
    return all.filter((route) => route.capabilityId === query.capabilityId);
  }

  async listBindings(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly ConnectionBinding[]> {
    const all = await this.prefetchBindings(query.tenantId, query.workspaceId);
    if (!query.capabilityId) return all;
    const routes = await this.prefetchRoutes(query.tenantId, query.workspaceId);
    const eligible = new Set(
      routes
        .filter((route) => route.capabilityId === query.capabilityId)
        .map((route) => route.connectionBindingId)
    );
    return all.filter((binding) => eligible.has(binding.id));
  }

  private prefetchSemantics(): Promise<readonly SemanticCapability[]> {
    this.allSemanticsPromise ??= this.fetch("/api/v1/capability-registry/semantics").then(
      async (res) => {
        this.assertAvailable(res);
        const body = (await res.json()) as { semantics: SemanticCapability[] };
        return body.semantics ?? [];
      }
    );
    return this.allSemanticsPromise;
  }

  private prefetchTools(): Promise<readonly ToolCapability[]> {
    this.allToolsPromise ??= this.fetch("/api/v1/capability-registry/tools").then(
      async (res) => {
        this.assertAvailable(res);
        const body = (await res.json()) as { tools: ToolCapability[] };
        return body.tools ?? [];
      }
    );
    return this.allToolsPromise;
  }

  private prefetchRoutes(
    tenantId: string,
    workspaceId: string
  ): Promise<readonly CapabilityRouteDescriptor[]> {
    const key = `${tenantId} ${workspaceId}`;
    let cached = this.allRoutesCache.get(key);
    if (!cached) {
      cached = this.fetch("/api/v1/capability-registry/routes", {
        headers: { "x-tenant-id": tenantId, "x-workspace-id": workspaceId },
      }).then(async (res) => {
        this.assertAvailable(res);
        const body = (await res.json()) as { routes: CapabilityRouteDescriptor[] };
        return body.routes ?? [];
      });
      this.allRoutesCache.set(key, cached);
    }
    return cached;
  }

  private prefetchBindings(
    tenantId: string,
    workspaceId: string
  ): Promise<readonly ConnectionBinding[]> {
    const key = `${tenantId} ${workspaceId}`;
    let cached = this.allBindingsCache.get(key);
    if (!cached) {
      cached = this.fetch("/api/v1/capability-registry/bindings", {
        headers: { "x-tenant-id": tenantId, "x-workspace-id": workspaceId },
      }).then(async (res) => {
        this.assertAvailable(res);
        const body = (await res.json()) as { bindings: ConnectionBinding[] };
        return body.bindings ?? [];
      });
      this.allBindingsCache.set(key, cached);
    }
    return cached;
  }

  private assertAvailable(response: Response): void {
    if (!response.ok) {
      throw new CapabilityRegistryUnavailableError(response.status);
    }
  }

  private async fetch(path: string, init?: RequestInit): Promise<Response> {
    return this.fetcher.fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { ...this.headers, ...init?.headers },
    });
  }
}
