/**
 * MCP Pool — core domain types.
 *
 * Defines the contract every MCP must satisfy to register with the Pool,
 * and the types Hermes uses to discover and invoke capabilities.
 */

// ─── Manifest ────────────────────────────────────────────────────────────────

/** A capability an MCP exposes. */
export interface CapabilityDeclaration {
  /** Fully-qualified name (e.g. "provider.connections.list"). */
  name: string;
  /** Semver string (e.g. "1.0.0"). */
  version: string;
  /** Human-readable description. */
  description?: string;
  /** Optional JSON Schema for invocation input. */
  inputSchema?: Record<string, unknown>;
  /** Optional JSON Schema for invocation result. */
  outputSchema?: Record<string, unknown>;
  /** Capability plane for governance/routing. */
  plane?: "operational" | "cognitive";
  /** If true, capability may be shared across tenants in the same org. */
  crossTenant?: boolean;
  /** If true, capability may be invoked by machine clients. */
  machineClient?: boolean;
}

/** Visibility scope for an MCP. */
export type MCPVisibility = "internal" | "external";

/** An MCP's self-declared identity and surface. */
export interface MCPServiceManifest {
  /** Unique service identifier (e.g. "provider-management"). */
  id: string;
  /** Human-readable name. */
  name: string;
  /** Semver of this service. */
  version: string;
  /** Description of purpose and responsibilities. */
  description?: string;
  /** Capabilities this MCP exposes. */
  capabilities: CapabilityDeclaration[];
  /** Who can discover this MCP. */
  visibility: MCPVisibility;
  /** Optional relative path for health checks (default "/health"). */
  healthEndpoint?: string;
}

// ─── Registry ────────────────────────────────────────────────────────────────

export type PoolEntryStatusKind = "healthy" | "degraded" | "unhealthy" | "unknown";

export interface PoolEntryStatus {
  kind: PoolEntryStatusKind;
  lastChecked: string | null;
  lastError?: string;
}

/** A registered MCP in the pool. */
export interface PoolEntry {
  manifest: MCPServiceManifest;
  /** Cloudflare service binding target name. */
  targetBinding: string;
  status: PoolEntryStatus;
  registeredAt: string;
  /** Tenant/user scope — empty arrays means global (legacy). */
  allowedTenants: string[];
  allowedUsers: string[];
}

// ─── Resolution ──────────────────────────────────────────────────────────────

export interface CapabilityQuery {
  /** Fully-qualified capability name. */
  capability: string;
  /** Optional semver constraint (e.g. "^1.0.0", ">=2.0.0"). */
  version?: string;
  /**
   * Service id to resolve against (e.g. "spine"). Required when more than one
   * registered MCP declares the same capability name — the Pool refuses to
   * guess, because guessing silently routes canonical Spine traffic elsewhere.
   */
  service?: string;
}

export interface CapabilityResolution {
  /** Resolved capability declaration. */
  declaration: CapabilityDeclaration;
  /** The MCP service that provides this capability. */
  service: MCPServiceManifest;
  /** The service binding name to invoke. */
  targetBinding: string;
}

// ─── Invocation ──────────────────────────────────────────────────────────────

export interface InvocationContext {
  /** Authenticated tenant ID. */
  tenantId: string;
  /** Authenticated user ID. */
  userId: string;
  /** Correlation ID for tracing. */
  correlationId?: string;
  /** Arbitrary context passed through the chain. */
  [key: string]: unknown;
}

export interface InvocationRequest {
  /** Fully-qualified capability name. */
  capability: string;
  /** Optional version constraint. */
  version?: string;
  /** Service id to disambiguate a capability offered by more than one MCP. */
  service?: string;
  /** Arguments to pass to the capability handler. */
  args: Record<string, unknown>;
  /** Execution context. */
  context: InvocationContext;
}

export interface InvocationResult {
  status: "success" | "error";
  data?: unknown;
  error?: string;
  /** Duration in milliseconds. */
  durationMs: number;
}

// ─── Health ──────────────────────────────────────────────────────────────────

export interface PoolHealthEntry {
  serviceId: string;
  serviceName: string;
  version: string;
  status: PoolEntryStatusKind;
  lastChecked: string | null;
  capabilities: string[];
}

export interface PoolHealthSummary {
  overall: "healthy" | "degraded" | "unhealthy";
  services: PoolHealthEntry[];
  total: number;
  healthy: number;
  degraded: number;
  unhealthy: number;
}

// ─── API response wrappers ───────────────────────────────────────────────────

export interface PoolApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
