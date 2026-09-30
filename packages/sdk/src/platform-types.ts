/** Types returned by the public, governed Workbench capability API. */

export type CapabilityCategory = "crm" | "communication" | "productivity" | "project";
export type CapabilityRisk = "medium" | "high";

export interface ActiveWorkbenchContext {
  contextId: string;
  route: string;
  viewId: string;
  entityType?: string;
  entityId?: string;
  entityName?: string;
}

export interface CapabilityInputField {
  name: string;
  label: string;
  type: "text" | "email" | "textarea" | "datetime" | "select";
  required: boolean;
  multiple?: boolean;
  options?: string[];
}

/** A server-owned capability safe to render in a Workbench. */
export interface WorkbenchCapability {
  id: string;
  title: string;
  description: string;
  provider: string;
  category: CapabilityCategory;
  requiresApproval: true;
  risk: CapabilityRisk;
  inputFields: readonly CapabilityInputField[];
}

export interface CapabilityManifest {
  activeContext: ActiveWorkbenchContext;
  capabilities: readonly WorkbenchCapability[];
}

export interface CapabilityPlan {
  id: string;
  status: "pending_approval";
  capabilityId: string;
  title: string;
  provider: string;
  risk: CapabilityRisk;
  review: Record<string, unknown>;
  context: Omit<ActiveWorkbenchContext, "entityName">;
  expiresAt: string;
}

export interface PreparedCapabilityPlan {
  status: "pending_approval";
  plan: CapabilityPlan;
}

export interface ApprovedCapabilityPlan {
  status: "executed";
  planId: string;
  result: Record<string, unknown>;
}

export interface ConnectedEcosystemResponse {
  version: "connected-ecosystem-evidence.v1";
  generatedAt: string;
  activation: {
    source: "bootstrap" | "tenant_spine_config";
    configVersion: string;
    routeCount: number;
  };
  routes: ReadonlyArray<{
    capabilityId: string;
    provider: string;
    contribution: string;
    capabilities: readonly string[];
    path: readonly string[];
    health: { state: "active" | "connected"; source: "tenant_integration_registry" };
  }>;
  integrations: ReadonlyArray<{
    provider: string;
    activatedCapabilityIds: readonly string[];
    health: "active" | "connected";
  }>;
  activeWorkContext:
    | {
        state: "active";
        contextId: string;
        route: string;
        viewId: string;
        entity?: { id: string; type: string };
      }
    | { state: "none" }
    | { state: "unavailable" };
}

/** Read-only discovery response served by the public Platform API catalogue. */
export interface PlatformCatalogue {
  version: "spineworkspace-platform-catalog.v1";
  apiVersion: "v1";
  gateway: {
    origin: string;
    directServiceAccess: "disabled";
    description: string;
  };
  resources: {
    packages: string;
    services: string;
    endpoints: string;
    openapi: string;
  };
}

export interface PublicPlatformPackage {
  name: "@spineworkspace/sdk" | "@spineworkspace/spine-schema";
  version: string;
  description: string;
  install: string;
  access: "public";
}

export interface PlatformServiceDescriptor {
  id: string;
  name: string;
  description: string;
  access: "gateway_only" | "oauth_resource_server" | "webhook_ingress";
  endpointGroups: readonly string[];
}

export interface PlatformEndpointDescriptor {
  id: string;
  serviceId: string;
  methods: readonly ("GET" | "POST" | "DELETE")[];
  path: string;
  authentication: "none" | "bearer" | "oauth" | "signature";
  governance: "read_only" | "gateway_enforced" | "approval_required";
  summary: string;
}

export interface PlatformPackagesResponse {
  version: "spineworkspace-platform-catalog.v1";
  packages: readonly PublicPlatformPackage[];
}

export interface PlatformServicesResponse {
  version: "spineworkspace-platform-catalog.v1";
  services: readonly PlatformServiceDescriptor[];
  notice: string;
}

export interface PlatformEndpointsResponse {
  version: "spineworkspace-platform-catalog.v1";
  endpoints: readonly PlatformEndpointDescriptor[];
}

export type AccessTokenProvider = () =>
  | string
  | null
  | undefined
  | Promise<string | null | undefined>;

export interface SpineWorkspaceClientConfig {
  /** Absolute URL of the SpineWorkspace Gateway; no service URLs are exposed. */
  baseUrl: string;
  /** Supplies a short-lived session token, for example from Clerk. Required for governed operations. */
  getAccessToken?: AccessTokenProvider;
  /** Optional fetch implementation for server runtimes and tests. */
  fetch?: typeof globalThis.fetch;
  /** Defaults to `include` to support the Gateway's authenticated browser flow. */
  credentials?: RequestCredentials;
}
