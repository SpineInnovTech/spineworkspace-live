// ─── Platform Console Shared Types ──────────────────────────────────────────
// These are UI projection types only. Canonical truth lives in Neon Postgres
// via the Pipeline promotion path. These shapes mirror Gateway response
// contracts and must never be written to directly from browser code.

export type HealthStatus = "healthy" | "degraded" | "critical" | "unknown" | "maintenance";
export type EntityStatus = "active" | "inactive" | "pending" | "suspended" | "archived";
export type ChangeKind = "create" | "update" | "delete" | "config" | "deploy" | "approve" | "deny";

// ─── Org / Tenancy ───────────────────────────────────────────────────────────
export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan?: string;
  status?: EntityStatus;
  tenantCount?: number;
  createdAt?: string;
  region?: string;
}

export interface Tenant {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  status: EntityStatus;
  environment: "production" | "staging" | "development" | "sandbox";
  workspaceCount: number;
  createdAt: string;
}

export interface WorkspaceItem {
  id: string;
  tenantId?: string;
  name?: string;
  status?: EntityStatus;
  profile?: string;
  connectedConnectors?: number;
  createdAt?: string;
}

// ─── Identity ────────────────────────────────────────────────────────────────
export interface PlatformUser {
  id: string;
  email?: string;
  name: string;
  role?: string;
  status?: EntityStatus;
  orgId?: string;
  lastSeen?: string;
  mfaEnabled?: boolean;
  identityProvider?: string;
}

export interface ServiceAccount {
  id: string;
  name: string;
  role: string;
  scopes: string[];
  status: EntityStatus;
  createdAt: string;
  lastUsed: string;
}

// ─── Connectors ──────────────────────────────────────────────────────────────
export type ConnectorHealth = "healthy" | "degraded" | "offline" | "unhealthy" | "unknown";
export type ConnectorAuthType = "oauth2" | "api_key" | "basic" | "mcp" | "none";

export interface ConnectorRegistryEntry {
  id: string;
  name: string;
  category: string;
  authType: ConnectorAuthType;
  version: string;
  status: EntityStatus;
  managedOAuth: boolean;
  mcpEnabled: boolean;
  instanceCount: number;
  lastUpdated: string;
  health: ConnectorHealth;
}

export interface ConnectionInstance {
  id: string;
  connectorId: string;
  connectorName: string;
  tenantId?: string;
  tenantName?: string;
  status: "connected" | "error" | "pending" | "suspended" | string;
  health: ConnectorHealth;
  lastSync?: string;
  errorMessage?: string;
}

// ─── MCP ─────────────────────────────────────────────────────────────────────
export interface McpServer {
  id: string;
  name: string;
  type?: string;
  status?: EntityStatus;
  health?: HealthStatus;
  toolCount?: number;
  activeConnections?: number;
  lastHeartbeat?: string;
  version?: string;
}

// ─── Workers / Runtime ───────────────────────────────────────────────────────
export interface WorkerEntry {
  id: string;
  name: string;
  type: "cloudflare" | "node" | "edge";
  status: EntityStatus;
  health: HealthStatus;
  region: string;
  lastDeploy: string;
  requestsPerMin: number;
  errorRate: number;
}

export interface QueueEntry {
  id: string;
  name: string;
  type: "cloudflare" | "internal";
  status: EntityStatus;
  depth: number;
  processedToday: number;
  errorRate: number;
  bindingWorker: string;
}

export interface JobEntry {
  id: string;
  name: string;
  status: "running" | "queued" | "completed" | "failed" | "paused";
  workerId: string;
  startedAt: string;
  duration?: string;
  errorMessage?: string;
}

// ─── Spine / Pipeline ────────────────────────────────────────────────────────
export interface PipelineRun {
  id: string;
  name: string;
  status: "running" | "success" | "failed" | "queued";
  entityType: string;
  promoted: number;
  rejected: number;
  startedAt: string;
  duration: string;
  tenantId: string;
}

export interface ProjectionDefinition {
  id: string;
  name: string;
  entityType: string;
  status: EntityStatus;
  health: HealthStatus;
  lastRun: string;
  staleCount: number;
  version: string;
}

// ─── Governance ──────────────────────────────────────────────────────────────
export type ApprovalState = "pending" | "approved" | "denied" | "expired";

export interface PendingApproval {
  id: string;
  title?: string;
  description?: string;
  requestedBy?: string;
  requestedAt?: string;
  capability?: string;
  risk?: "low" | "medium" | "high" | "critical";
  confidence?: number;
  state?: ApprovalState;
  tenantId?: string;
}

export interface AuditEntry {
  id: string;
  actor: string;
  actorType: "user" | "service" | "twin" | "system";
  action: string;
  resource: string;
  resourceId: string;
  timestamp: string;
  outcome: "success" | "failure" | "denied";
  ipAddress?: string;
  tenantId: string;
}

// ─── Models / Intelligence ───────────────────────────────────────────────────
export interface ModelProvider {
  id: string;
  name: string;
  status: EntityStatus;
  health: HealthStatus;
  models: number;
  requestsToday: number;
  latencyP50: number;
  latencyP99: number;
  errorRate: number;
}

export interface ModelEntry {
  id: string;
  providerId: string;
  providerName: string;
  name: string;
  type: "chat" | "embedding" | "image" | "audio" | "code";
  status: EntityStatus;
  contextWindow: number;
  inputCostPer1k: number;
  outputCostPer1k: number;
  routingWeight: number;
}

// ─── Observability ───────────────────────────────────────────────────────────
export interface ServiceHealth {
  service: string;
  status: HealthStatus;
  latencyP50?: number;
  latencyP99?: number;
  errorRate?: number;
  uptime?: string;
  lastIncident?: string;
  /** One readiness sample in milliseconds. Not a percentile. */
  sampleMs?: number;
  /** Probe note from the response: an HTTP status or the returned error string. */
  detail?: string;
}

export interface Alert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  service: string;
  triggeredAt: string;
  resolvedAt?: string;
  status: "firing" | "resolved";
}

// ─── Deployment ──────────────────────────────────────────────────────────────
export interface DeploymentEntry {
  id: string;
  appName: string;
  environment: string;
  status: "success" | "failed" | "deploying" | "rollback";
  version: string;
  deployedAt: string;
  deployedBy: string;
  commitSha: string;
}

// ─── Billing ─────────────────────────────────────────────────────────────────
export interface EntitlementEntry {
  orgId: string;
  orgName: string;
  plan: string;
  connectorLimit: number;
  connectorUsed: number;
  apiCallLimit: number;
  apiCallUsed: number;
  dataRetentionDays: number;
  renewalDate: string;
}

// ─── Change log ──────────────────────────────────────────────────────────────
export interface ChangeEntry {
  id: string;
  kind: ChangeKind;
  actor: string;
  resource: string;
  summary: string;
  timestamp: string;
  environment: string;
}
