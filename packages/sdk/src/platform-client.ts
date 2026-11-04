import { createExecutionApi } from "./governed/execution.js";
import {
  createConnectorsApi,
  createContinuityApi,
  createMcpApi,
} from "./governed/ecosystem.js";
import { createSessionApi } from "./governed/session.js";
import { createTwinApi } from "./governed/twin.js";
import { createWorkApi } from "./governed/work.js";
import type {
  ApprovedCapabilityPlan,
  CapabilityManifest,
  ConnectedEcosystemResponse,
  SpineWorkspaceClientConfig,
  PlatformCatalogue,
  PlatformEndpointsResponse,
  PlatformPackagesResponse,
  PlatformServicesResponse,
  PreparedCapabilityPlan,
} from "./platform-types.js";
import { createTransport, pathSegment, type JsonBody } from "./transport.js";

/**
 * Browser- and server-safe client for the governed Workbench API.
 *
 * It never accepts a provider endpoint, connection id, tenant identity, or
 * direct execute instruction. The Gateway derives identity from the session,
 * resolves a server-owned capability manifest, prepares an immutable plan,
 * and performs a side effect only when the user explicitly approves it.
 */
export class SpineWorkspace {
  readonly capability: {
    resolve: () => Promise<CapabilityManifest>;
    prepare: (capabilityId: string, input: JsonBody) => Promise<PreparedCapabilityPlan>;
    approve: (planId: string) => Promise<ApprovedCapabilityPlan>;
  };

  /** Alias kept for natural plural call sites. */
  readonly capabilities: SpineWorkspace["capability"];

  readonly workbench: {
    connectedEcosystem: () => Promise<ConnectedEcosystemResponse>;
  };

  /** One Access session and execution authority. */
  readonly session: ReturnType<typeof createSessionApi>;
  /** The Work record every workbench and Twin anchors on. */
  readonly work: ReturnType<typeof createWorkApi>;
  /** Twin: ask, plan, propose, hand off. Twin never executes. */
  readonly twin: ReturnType<typeof createTwinApi>;
  /** Governed execution of Twin proposals, with approval and verification. */
  readonly execution: ReturnType<typeof createExecutionApi>;
  readonly connectors: ReturnType<typeof createConnectorsApi>;
  readonly mcp: ReturnType<typeof createMcpApi>;
  readonly continuity: ReturnType<typeof createContinuityApi>;

  /** Read-only, unauthenticated discovery of the public Gateway contract. */
  readonly platform: {
    catalogue: () => Promise<PlatformCatalogue>;
    packages: () => Promise<PlatformPackagesResponse>;
    services: () => Promise<PlatformServicesResponse>;
    endpoints: () => Promise<PlatformEndpointsResponse>;
    openApi: () => Promise<Record<string, unknown>>;
  };

  constructor(config: SpineWorkspaceClientConfig) {
    const transport = createTransport(config);

    this.capability = {
      resolve: () =>
        transport.request<CapabilityManifest>("/api/v1/workbench/capabilities/resolve", {
          method: "POST",
        }),
      prepare: (capabilityId, input) =>
        transport.request<PreparedCapabilityPlan>(
          `/api/v1/workbench/capabilities/${pathSegment(capabilityId, "capabilityId")}/invoke`,
          { method: "POST", body: { input } }
        ),
      approve: (planId) =>
        transport.request<ApprovedCapabilityPlan>(
          `/api/v1/workbench/capability-plans/${pathSegment(planId, "planId")}/approve`,
          { method: "POST", body: { confirmation: "approve" } }
        ),
    };
    this.capabilities = this.capability;
    this.workbench = {
      connectedEcosystem: () =>
        transport.request<ConnectedEcosystemResponse>("/api/v1/workbench/connected-ecosystem"),
    };
    this.session = createSessionApi(transport);
    this.work = createWorkApi(transport);
    this.twin = createTwinApi(transport);
    this.execution = createExecutionApi(transport);
    this.connectors = createConnectorsApi(transport);
    this.mcp = createMcpApi(transport);
    this.continuity = createContinuityApi(transport);
    this.platform = {
      catalogue: () => transport.requestPublic<PlatformCatalogue>("/api/v1/platform"),
      packages: () => transport.requestPublic<PlatformPackagesResponse>("/api/v1/platform/packages"),
      services: () => transport.requestPublic<PlatformServicesResponse>("/api/v1/platform/services"),
      endpoints: () => transport.requestPublic<PlatformEndpointsResponse>("/api/v1/platform/endpoints"),
      openApi: () => transport.requestPublic<Record<string, unknown>>("/api/v1/platform/openapi.json"),
    };
  }
}

export function createPlatformClient(config: SpineWorkspaceClientConfig): SpineWorkspace {
  return new SpineWorkspace(config);
}
