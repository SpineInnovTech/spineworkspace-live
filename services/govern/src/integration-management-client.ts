/**
 * Lightweight HTTP client for Integration Management's durable capability registry.
 *
 * Governance reads canonical metadata (semantic, tools, routes, bindings)
 * from Integration Management's Neon store via its HTTP API.
 * This keeps the store authoritative in one place.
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

interface IntegrationManagementClientOptions {
  baseUrl: string;
  tenantId: string;
  workspaceId: string;
  serviceSecret?: string;
}

/**
 * Reads durable capability metadata from Integration Management's HTTP API.
 * Implements the same lookup interfaces that NeonCapabilityRegistryStore does,
 * so it can be used interchangeably as the metadata source in CapabilityFabric.
 */
export class IntegrationManagementRegistryClient
  implements CapabilityMetadataLookup, CapabilityRouteLookup, ConnectionBindingLookup
{
  private readonly baseUrl: string;
  private readonly tenantId: string;
  private readonly workspaceId: string;
  private readonly headers: Record<string, string>;

  constructor(options: IntegrationManagementClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.tenantId = options.tenantId;
    this.workspaceId = options.workspaceId;
    this.headers = {
      "x-tenant-id": options.tenantId,
      "x-workspace-id": options.workspaceId,
      "content-type": "application/json",
    };
    if (options.serviceSecret) {
      this.headers["x-service-secret"] = options.serviceSecret;
    }
  }

  async getSemantic(capabilityId: string): Promise<SemanticCapability | undefined> {
    const res = await this.fetch(
      `${this.baseUrl}/api/v1/capability-registry/semantic/${encodeURIComponent(capabilityId)}`,
    );
    if (!res.ok) return undefined;
    const body = (await res.json()) as { found: boolean; capability?: SemanticCapability };
    return body.found ? body.capability : undefined;
  }

  async listTools(capabilityId?: string): Promise<readonly ToolCapability[]> {
    const url = capabilityId
      ? `${this.baseUrl}/api/v1/capability-registry/tools?capabilityId=${encodeURIComponent(capabilityId)}`
      : `${this.baseUrl}/api/v1/capability-registry/tools`;
    const res = await this.fetch(url);
    if (!res.ok) return [];
    const body = (await res.json()) as { tools: ToolCapability[] };
    return body.tools ?? [];
  }

  async listRoutes(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId: string;
  }): Promise<readonly CapabilityRouteDescriptor[]> {
    const res = await this.fetch(
      `${this.baseUrl}/api/v1/capability-registry/routes?capabilityId=${encodeURIComponent(query.capabilityId)}`,
      { headers: { "x-tenant-id": query.tenantId, "x-workspace-id": query.workspaceId } },
    );
    if (!res.ok) return [];
    const body = (await res.json()) as { routes: CapabilityRouteDescriptor[] };
    return body.routes ?? [];
  }

  async listBindings(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly ConnectionBinding[]> {
    const url = query.capabilityId
      ? `${this.baseUrl}/api/v1/capability-registry/bindings?capabilityId=${encodeURIComponent(query.capabilityId)}`
      : `${this.baseUrl}/api/v1/capability-registry/bindings`;
    const res = await this.fetch(url, {
      headers: { "x-tenant-id": query.tenantId, "x-workspace-id": query.workspaceId },
    });
    if (!res.ok) return [];
    const body = (await res.json()) as { bindings: ConnectionBinding[] };
    return body.bindings ?? [];
  }

  private async fetch(url: string, init?: RequestInit): Promise<Response> {
    return globalThis.fetch(url, {
      ...init,
      headers: { ...this.headers, ...init?.headers },
    });
  }
}
