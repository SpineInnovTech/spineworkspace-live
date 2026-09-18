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
} from "@integratewise/capability";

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
      "cf-worker": "integratewise-govern-worker",
    };
    if (options.serviceSecret) {
      this.headers["x-service-secret"] = options.serviceSecret;
    }
  }

  async getSemantic(capabilityId: string): Promise<SemanticCapability | undefined> {
    const res = await this.fetch(
      `/api/v1/capability-registry/semantic/${encodeURIComponent(capabilityId)}`,
    );
    if (res.status === 404) return undefined;
    this.assertAvailable(res);
    const body = (await res.json()) as { found: boolean; capability?: SemanticCapability };
    return body.found ? body.capability : undefined;
  }

  async listTools(capabilityId?: string): Promise<readonly ToolCapability[]> {
    const path = capabilityId
      ? `/api/v1/capability-registry/tools?capabilityId=${encodeURIComponent(capabilityId)}`
      : "/api/v1/capability-registry/tools";
    const res = await this.fetch(path);
    this.assertAvailable(res);
    const body = (await res.json()) as { tools: ToolCapability[] };
    return body.tools ?? [];
  }

  async listRoutes(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId: string;
  }): Promise<readonly CapabilityRouteDescriptor[]> {
    const res = await this.fetch(
      `/api/v1/capability-registry/routes?capabilityId=${encodeURIComponent(query.capabilityId)}`,
      { headers: { "x-tenant-id": query.tenantId, "x-workspace-id": query.workspaceId } },
    );
    this.assertAvailable(res);
    const body = (await res.json()) as { routes: CapabilityRouteDescriptor[] };
    return body.routes ?? [];
  }

  async listBindings(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly ConnectionBinding[]> {
    const path = query.capabilityId
      ? `/api/v1/capability-registry/bindings?capabilityId=${encodeURIComponent(query.capabilityId)}`
      : "/api/v1/capability-registry/bindings";
    const res = await this.fetch(path, {
      headers: { "x-tenant-id": query.tenantId, "x-workspace-id": query.workspaceId },
    });
    this.assertAvailable(res);
    const body = (await res.json()) as { bindings: ConnectionBinding[] };
    return body.bindings ?? [];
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
