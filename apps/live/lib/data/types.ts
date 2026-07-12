/**
 * Canonical domain types for the IntegrateWise product experience layer.
 *
 * These types describe what the UI renders. They intentionally say nothing
 * about how data is produced — that is platform authority (auth, connector
 * execution, ingestion, canonicalization, Spine writes, governance,
 * capability resolution, AI orchestration) and lives behind real contracts.
 * Repository adapters in `lib/data/repositories` are the only place the UI
 * touches a data source; swap the seeded adapter for an API-backed one
 * without touching a single component.
 */

export type ID = string;

// ─── Workspace / account ──────────────────────────────────────────────

export type PrimaryRole =
  | "customer_success"
  | "sales_revenue"
  | "operations"
  | "business_intelligence"
  | "engineering"
  | "customer_zero";

export interface WorkspaceProfile {
  fullName: string;
  workEmail: string;
  jobTitle: string;
  timezone: string;
  primaryRole: PrimaryRole | null;
  goal: string;
}

export interface Workspace {
  id: ID;
  name: string;
  slug: string;
  plan: "starter" | "growth" | "enterprise";
  region: string;
  createdAt: string;
  activationStatus: "not_started" | "in_progress" | "activated";
}

// ─── Configuration Manager ────────────────────────────────────────────

export type InfrastructureProviderKind = "hosting" | "identity" | "storage" | "vector_index";

export interface InfrastructureProviderOption {
  id: ID;
  kind: InfrastructureProviderKind;
  name: string;
  description: string;
  recommended?: boolean;
  region: string;
}

export interface ConfigurationSelection {
  hostingProviderId: ID | null;
  identityProviderId: ID | null;
  storageProviderId: ID | null;
  vectorIndexProviderId: ID | null;
  dataResidency: "us" | "eu" | "in" | "auto";
  retentionDays: number;
}

export interface CompiledConfiguration {
  compiledAt: string;
  version: string;
  checksum: string;
  selection: ConfigurationSelection;
  warnings: string[];
}

// ─── Activation Bridge ────────────────────────────────────────────────

export type ActivationStepStatus = "pending" | "ready" | "in_progress" | "complete" | "blocked";

export interface ActivationStep {
  id: ID;
  title: string;
  description: string;
  status: ActivationStepStatus;
  href?: string;
}

export interface ActivationStage {
  id: ID;
  label: string;
  description: string;
  status: ActivationStepStatus;
  tasks: ActivationStep[];
  guidance: string;
  focusAreas: string[];
}

// ─── Integration Manager / Connector Marketplace ──────────────────────

export type ConnectorCategory =
  | "crm"
  | "support"
  | "productivity"
  | "communication"
  | "data_warehouse"
  | "devops"
  | "finance"
  | "storage"
  | "ai";

/**
 * The four connection paths Integration Manager preserves rather than
 * treating every connection as an API integration:
 * MCP = tool protocol, AI Connector = intelligence provider,
 * API Connector = stateful system integration, API Wrapper = an existing
 * callable turned into a governed capability.
 */
export type ConnectionPath = "mcp" | "ai_connector" | "api_connector" | "api_wrapper";

export interface Connector {
  id: ID;
  name: string;
  category: ConnectorCategory;
  connectionPath: ConnectionPath;
  description: string;
  logoToken: string; // maps to a local icon/gradient, never a remote URL
  popular?: boolean;
  authMethod: "oauth2" | "api_key" | "basic";
  capabilities: string[];
}

export type ConnectionStatus =
  | "not_connected"
  | "authorizing"
  | "connected"
  | "hydrating"
  | "action_required"
  | "error";

export interface Connection {
  id: ID;
  connectorId: ID;
  status: ConnectionStatus;
  connectedAt: string | null;
  lastSyncedAt: string | null;
  accountLabel: string | null;
  scopesGranted: string[];
  health: "healthy" | "degraded" | "offline";
}

// ─── Data Pipeline / Hydration ────────────────────────────────────────

export type PipelineStageId =
  | "connect"
  | "authorize"
  | "discover"
  | "ingest"
  | "normalize"
  | "resolve"
  | "promote"
  | "hydrate";

export type PipelineStageStatus = "pending" | "active" | "complete" | "error";

export interface PipelineStage {
  id: PipelineStageId;
  label: string;
  status: PipelineStageStatus;
  detail: string;
  startedAt: string | null;
  completedAt: string | null;
  recordCount?: number;
}

export interface PipelineRun {
  id: ID;
  connectionId: ID;
  connectorId: ID;
  stages: PipelineStage[];
  startedAt: string;
  overallStatus: "running" | "complete" | "error" | "paused";
}

// ─── User Workbench ───────────────────────────────────────────────────

export type WorkbenchItemPriority = "low" | "normal" | "high" | "urgent";
export type WorkbenchItemState = "open" | "in_progress" | "waiting" | "done";

export interface WorkbenchItem {
  id: ID;
  title: string;
  summary: string;
  entityType: "account" | "signal" | "task" | "record";
  sourceConnectorId: ID | null;
  priority: WorkbenchItemPriority;
  state: WorkbenchItemState;
  owner: string;
  updatedAt: string;
  tags: string[];
  memoryContext: string[];
}

// ─── Continuity Bridge ────────────────────────────────────────────────

export interface ContinuityLink {
  id: ID;
  sourceSystem: string;
  targetSystem: string;
  entityLabel: string;
  lastSyncedAt: string;
  driftDetected: boolean;
  bridgedFields: number;
}

// ─── Governance & Approvals ───────────────────────────────────────────

export type ApprovalStatus = "pending" | "approved" | "rejected" | "escalated";

export interface ApprovalRequest {
  id: ID;
  title: string;
  description: string;
  requestedBy: string;
  requestedAt: string;
  riskLevel: "low" | "medium" | "high";
  status: ApprovalStatus;
  policy: string;
  affectedSystems: string[];
}

// ─── AI Twin ───────────────────────────────────────────────────────────

export type TwinInsightKind = "suggestion" | "risk" | "summary" | "automation";

/**
 * OODA stage (Observe, Orient, Decide, Act) — the Twin's reasoning loop.
 * Twin never asks the user for context; it observes and orients from
 * Spine data alone, then proposes a decision for governed action.
 */
export type OodaStage = "observe" | "orient" | "decide" | "act";

export interface TwinInsight {
  id: ID;
  kind: TwinInsightKind;
  oodaStage: OodaStage;
  title: string;
  body: string;
  confidence: number;
  createdAt: string;
  relatedWorkbenchItemId?: ID;
  suggestedActions: string[];
}

// ─── Notifications ─────────────────────────────────────────────────────

export type NotificationKind = "approval" | "pipeline" | "governance" | "twin" | "system";

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href?: string;
}

// ─── Admin ──────────────────────────────────────────────────────────────

export interface AdminTenantSummary {
  id: ID;
  name: string;
  plan: "starter" | "growth" | "enterprise";
  activeConnections: number;
  seats: number;
  status: "active" | "trial" | "suspended";
  createdAt: string;
}

export interface AdminConnectorRegistryEntry {
  id: ID;
  name: string;
  version: string;
  status: "ga" | "beta" | "deprecated";
  installs: number;
}
