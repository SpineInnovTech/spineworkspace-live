/**
 * MCP Pool — core domain types.
 *
 * Defines the contract every MCP must satisfy to register with the Pool,
 * and the types Hermes and the authenticated MCP ingress use to discover
 * and invoke internal capabilities.
 */

export type McpCapabilityPlane = "operational" | "cognitive" | "development";

export type McpTrustClassification =
  | "first_party"
  | "verified_publisher"
  | "community"
  | "unverified";

export type McpBindingSubject = "platform" | "organization" | "user";

export interface CapabilityDeclaration {
  /** Fully-qualified name (for example, "provider.connections.list"). */
  name: string;
  /** Semver string (for example, "1.0.0"). */
  version: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  plane?: McpCapabilityPlane;
  /** If true, capability may be shared across tenants in the same org. */
  crossTenant?: boolean;
  /** If true, capability may be invoked by machine clients. */
  machineClient?: boolean;
}

export type MCPVisibility = "internal" | "external";

export interface MCPServiceManifest {
  id: string;
  name: string;
  version: string;
  description?: string;
  capabilities: CapabilityDeclaration[];
  visibility: MCPVisibility;
  healthEndpoint?: string;
}

export type PoolEntryStatusKind = "healthy" | "degraded" | "unhealthy" | "unknown";

export interface PoolEntryStatus {
  kind: PoolEntryStatusKind;
  lastChecked: string | null;
  lastError?: string;
}

export interface PoolEntry {
  manifest: MCPServiceManifest;
  /** Cloudflare service binding target name. */
  targetBinding: string;
  status: PoolEntryStatus;
  registeredAt: string;
  /** Empty arrays mean all authenticated tenants/users/workspaces/roles. */
  allowedTenants: string[];
  allowedUsers: string[];
  allowedWorkspaces?: string[];
  allowedRoles?: string[];
  plane?: McpCapabilityPlane;
  revoked?: boolean;
  revokedAt?: string;
  revocationReason?: string;
  trust?: McpTrustClassification;
  supportedBindingSubjects?: McpBindingSubject[];
}

export type McpRegistryRecord = PoolEntry;

export interface McpRegistryEntrySummary {
  version: "mcp-registry-entry.v1";
  resourceId: string;
  serverKey: string;
  serverName: string;
  releaseVersion: string;
  trust: McpTrustClassification;
  supportedBindingSubjects: McpBindingSubject[];
  registrationStatus: "published" | "revoked";
  plane: McpCapabilityPlane;
  declaredCapabilities: string[];
  allowedTenants: string[];
  status: PoolEntryStatusKind;
}

export interface CapabilityQuery {
  capability: string;
  version?: string;
}

export interface CapabilityResolution {
  declaration: CapabilityDeclaration;
  service: MCPServiceManifest;
  targetBinding: string;
}

export interface InvocationContext {
  /** Authenticated tenant ID, supplied by the trusted ingress. */
  tenantId: string;
  /** Authenticated user ID, supplied by the trusted ingress. */
  userId: string;
  workspaceId?: string;
  roles?: string[];
  correlationId?: string;
  plane?: McpCapabilityPlane;
  targetTenantId?: string;
  isMachineClient?: boolean;
  /** Additional trusted context propagated through the internal chain. */
  [key: string]: unknown;
}

export interface InvocationRequest {
  capability: string;
  version?: string;
  args: Record<string, unknown>;
  context: InvocationContext;
}

export type InvocationErrorCode =
  | "capability_not_found"
  | "governance_denied"
  | "binding_unavailable"
  | "downstream_timeout"
  | "downstream_error"
  | "invalid_downstream_response";

export interface InvocationResult {
  status: "success" | "error";
  data?: unknown;
  error?: string;
  code?: InvocationErrorCode;
  /** Resolved internal MCP service ID; never a vendor URL or secret. */
  targetService?: string;
  correlationId?: string;
  durationMs: number;
}

export interface PoolHealthEntry {
  serviceId: string;
  serviceName: string;
  version: string;
  status: PoolEntryStatusKind;
  lastChecked: string | null;
  capabilityCount?: number;
  capabilities?: string[];
}

export interface PoolHealthSummary {
  overall: "healthy" | "degraded" | "unhealthy";
  services: PoolHealthEntry[];
  total: number;
  healthy: number;
  degraded: number;
  unhealthy: number;
}

export interface PoolApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
