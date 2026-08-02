/**
 * One Access Network - Universal Identity, Connection, Discovery, Capability, and Semantic Spine Layer
 *
 * Host-neutral layer that projects governed tools and business context into any host platform.
 *
 * Used by:
 * - IntegrateWise apps/web
 * - IntegrateWise apps/platform
 * - ChatGPT apps
 * - Claude integrations
 * - MCP clients
 * - Plugin hosts
 * - Agent runtimes
 * - External SaaS applications
 * - Customer portals
 * - Developer tools
 * - Custom enterprise hosts
 */

export interface HostDefinition {
  id: string;
  tenantId?: string;

  type:
    | "integratewise-web"
    | "integratewise-platform"
    | "chatgpt"
    | "claude"
    | "mcp-client"
    | "plugin"
    | "agent-runtime"
    | "external-app";

  name: string;
  clientId: string;

  allowedScopes: string[];
  allowedCapabilities: string[];
  redirectUris?: string[];

  status: "active" | "disabled" | "pending";
}

export interface TenantConnection {
  id: string;
  tenantId: string;
  providerId: string;

  credentialRef: string;
  grantedScopes: string[];

  status:
    | "connected"
    | "expired"
    | "revoked"
    | "degraded"
    | "configuration_required";

  authorizedHosts: string[];
}

export interface CanonicalCapability {
  id: string;
  providerId: string;

  name: string;
  description: string;

  inputSchema: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;

  reads: string[];
  writes: string[];

  entityTypeRefs: string[];
  processRefs: string[];
  businessContextRefs: string[];
  kpiRefs: string[];

  requiredScopes: string[];
  requiredPermissions: string[];

  riskLevel: "low" | "medium" | "high" | "critical";
  approvalPolicyRef?: string;
}

export interface HostCapabilityProjection {
  hostId: string;
  tenantId: string;
  workspaceId?: string;

  capabilities: Array<{
    capabilityId: string;
    displayName: string;
    description: string;
    inputSchema: Record<string, unknown>;
    annotations: Record<string, unknown>;

    connectionState: string;
    accessState: string;
    approvalState: string;
  }>;

  generatedAt: string;
  expiresAt: string;
  projectionVersion: string;
}

export interface HostAdapter {
  hostId: string;
  hostType: string;

  authenticate(input: HostAuthenticationInput): Promise<HostPrincipal>;

  discoverHostCapabilities(
    context: HostContext
  ): Promise<DiscoveredHostCapability[]>;

  publishCapabilities(
    projection: HostCapabilityProjection
  ): Promise<HostPublicationResult>;

  invokeCapability(
    request: HostCapabilityInvocation
  ): Promise<HostCapabilityResult>;

  reportEvents(
    events: HostEvent[]
  ): Promise<void>;
}

export interface HostAuthenticationInput {
  hostId: string;
  credentials: Record<string, unknown>;
}

export interface HostPrincipal {
  hostId: string;
  tenantId: string;
  userId?: string;
  scopes: string[];
  capabilities: string[];
  grantId: string;
}

export interface HostContext {
  hostId: string;
  tenantId: string;
  workspaceId?: string;
  userId?: string;
}

export interface DiscoveredHostCapability {
  hostId: string;
  capabilityId: string;
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  connectionState: string;
}

export interface HostPublicationResult {
  hostId: string;
  projectionId: string;
  publishedAt: string;
  capabilitiesPublished: number;
}

export interface HostCapabilityInvocation {
  hostId: string;
  tenantId: string;
  capabilityId: string;
  input: Record<string, unknown>;
  grantId: string;
}

export interface HostCapabilityResult {
  success: boolean;
  output?: Record<string, unknown>;
  error?: string;
  lineageId?: string;
}

export interface HostEvent {
  hostId: string;
  tenantId: string;
  type: string;
  payload: Record<string, unknown>;
  timestamp: string;
}

// ─── Universal Route Definitions ───────────────────────────────────────────

export const UNIVERSAL_ROUTES = {
  // Universal identity, tenant, consent, delegation, and client authorization
  auth: {
    login: "/auth/login",
    authorize: "/auth/authorize",
    consent: "/auth/consent",
    session: "/auth/session",
    clients: "/auth/clients",
    grants: "/auth/grants",
    connections: "/auth/connections",
  },

  // Universal catalog of all installable or consumable resources
  marketplace: {
    connectors: "/marketplace/connectors",
    mcp: "/marketplace/mcp",
    plugins: "/marketplace/plugins",
    agents: "/marketplace/agents",
    models: "/marketplace/models",
    templates: "/marketplace/templates",
  },

  // Universal connection and authorization management
  connectors: {
    list: "/connectors",
    detail: (connectorId: string) => `/connectors/${connectorId}`,
    authorization: (connectorId: string) => `/connectors/${connectorId}/authorization`,
    configuration: (connectorId: string) => `/connectors/${connectorId}/configuration`,
    capabilities: (connectorId: string) => `/connectors/${connectorId}/capabilities`,
    schema: (connectorId: string) => `/connectors/${connectorId}/schema`,
    health: (connectorId: string) => `/connectors/${connectorId}/health`,
  },

  // Universal discovery of hosts, tools, schemas, resources, capabilities, and connections
  discovery: {
    hosts: "/discovery/hosts",
    connections: "/discovery/connections",
    tools: "/discovery/tools",
    schemas: "/discovery/schemas",
    capabilities: "/discovery/capabilities",
    sources: "/discovery/sources",
    runs: "/discovery/runs",
  },

  // Universal effective-access view
  capabilityMatrix: {
    root: "/capability-matrix",
    users: "/capability-matrix/users",
    roles: "/capability-matrix/roles",
    agents: "/capability-matrix/agents",
    hosts: "/capability-matrix/hosts",
    connectors: "/capability-matrix/connectors",
    environments: "/capability-matrix/environments",
  },

  // Universal semantic model
  spine: {
    schema: "/spine/schema",
    entities: "/spine/entities",
    relationships: "/spine/relationships",
    businessContext: "/spine/business-context",
    kpis: "/spine/kpis",
    knowledge: "/spine/knowledge",
    mappings: "/spine/mappings",
    lineage: "/spine/lineage",
    capabilityBindings: "/spine/capability-bindings",
    projections: "/spine/projections",
  },

  // Connected Tool Matrix
  connectedToolMatrix: {
    root: "/connected-tool-matrix",
    detail: (toolId: string) => `/connected-tool-matrix/${toolId}`,
  },

  // Tool Capability Matrix
  toolCapabilityMatrix: {
    root: "/tool-capability-matrix",
    detail: (capabilityId: string) => `/tool-capability-matrix/${capabilityId}`,
  },
} as const;

export type UniversalRouteKey = keyof typeof UNIVERSAL_ROUTES;

export default UNIVERSAL_ROUTES;