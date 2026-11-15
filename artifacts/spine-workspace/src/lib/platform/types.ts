/**
 * Platform API — shared types.
 *
 * Customer Zero consumes SpineWorkspace through the same modular Platform API
 * surfaces exposed to customers. Every workspace in this application is a
 * projection over these surfaces — never over hardcoded business data.
 *
 * Surfaces:
 *   Identity · Integrations · Adaptive Spine · Knowledge ·
 *   Capabilities · Agent Runtime · Analytics · Notifications
 */

export type SurfaceId =
  | "identity"
  | "integrations"
  | "spine"
  | "knowledge"
  | "capabilities"
  | "agent-runtime"
  | "analytics"
  | "notifications";

export type HealthStatus = "healthy" | "degraded" | "down";
export type RunStatus = "running" | "idle" | "paused" | "error";
export type Trend = "up" | "down" | "flat";

// ============ ADAPTIVE SPINE TYPES ============

export type SpineFieldType =
  | "text"
  | "number"
  | "email"
  | "date"
  | "boolean"
  | "json"
  | "reference"
  | "uuid";

export interface SpineField {
  id: string;
  name: string;
  fieldType: SpineFieldType;
  required: boolean;
  indexed: boolean;
  searchable: boolean;
  displayOrder?: number;
  validationRules?: Record<string, unknown>;
}

export interface SpineEntityType {
  id: string;
  name: string;
  plural: string;
  description?: string;
  icon?: string;
  color?: string;
  category: "CRM" | "Operations" | "Communication" | "Knowledge" | "Finance" | "Organization";
  fields: SpineField[];
  relationships?: string[]; // relationship type names
  createdAt: string;
  updatedAt: string;
}

export interface SpineEntity {
  id: string;
  tenantId: string;
  typeId: string;
  typeName: string;
  data: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface SpineRelationship {
  id: string;
  tenantId: string;
  sourceEntityId: string;
  targetEntityId: string;
  relationshipType: string;
  relationshipName: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface SpineTimelineEntry {
  id: string;
  tenantId: string;
  entityId: string;
  entityTypeId: string;
  action: "create" | "update" | "delete" | "relate" | "unrelate";
  fieldName?: string;
  oldValue?: unknown;
  newValue?: unknown;
  source: "api" | "ui" | "connector" | "twin" | "import";
  sourceId?: string;
  userId: string;
  createdAt: string;
  metadata?: {
    reasoning?: string;
    proposalId?: string;
    confidenceScore?: number;
    [key: string]: unknown;
  };
}

/** Identity surface */
export interface Organization {
  id: string;
  name: string;
  tagline: string;
  foundedYear: number;
  employees: number;
  healthScore: number; // 0-100
}

export interface Department {
  id: DepartmentId;
  name: string;
  headcount: number;
  /** Platform surfaces this department's workspace consumes. */
  surfaces: SurfaceId[];
}

export type DepartmentId =
  | "founder"
  | "product"
  | "sales"
  | "marketing"
  | "customer_success"
  | "operations"
  | "technology"
  | "finance"
  | "administration"
  | "partnerships"
  | "knowledge";

/**
 * URL-safe route slugs — canonical IDs stay underscore-style internally.
 * Route paths use these; never treat a slug as a canonical DepartmentId.
 */
export const departmentRouteSlug: Record<DepartmentId, string> = {
  founder: "founder",
  product: "product",
  sales: "sales",
  marketing: "marketing",
  customer_success: "customer-success",
  operations: "operations",
  technology: "technology",
  finance: "finance",
  administration: "administration",
  partnerships: "partnerships",
  knowledge: "knowledge",
};

/** Integrations surface */
export interface Connector {
  id: string;
  name: string;
  category: string;
  status: HealthStatus;
  lastSync: string; // ISO
  syncsToday: number;
  ownerDepartment: DepartmentId;
}

/**
 * Adaptive Spine surface — summary view model.
 *
 * Distinct from `SpineEntity` above, which is the canonical Spine record.
 * This is the aggregated per-entity-type rollup the dashboard renders.
 */
export interface SpineSummaryEntity {
  id: string;
  name: string;
  records: number;
  updatedToday: number;
}

/** Capabilities surface */
export interface Capability {
  id: string;
  name: string;
  surface: SurfaceId;
  executionsToday: number;
  avgLatencyMs: number;
  successRate: number; // 0-100
}

/** Agent Runtime surface — every agent is a production worker. */
export interface AgentWorker {
  id: string;
  name: string;
  department: DepartmentId;
  status: RunStatus;
  executionsToday: number;
  itemsProcessed: number;
  itemsLabel: string;
  avgExecutionSeconds: number;
  confidence: number; // 0-100
  capabilities: string[];
  lastRun: string; // ISO
}

/** Knowledge surface */
export interface KnowledgeArea {
  id: string;
  name: string;
  documents: number;
  updatedToday: number;
}

/** Analytics surface */
export interface Metric {
  id: string;
  label: string;
  value: string;
  raw: number;
  trend: Trend;
  changePct: number;
  unit?: string;
}

export interface EvidenceStat {
  id: string;
  label: string;
  value: string;
  detail: string;
}

/** Notifications surface */
export interface Approval {
  id: string;
  title: string;
  requestedBy: string;
  department: DepartmentId;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  surface: SurfaceId;
  severity: "info" | "warning" | "critical";
  createdAt: string;
}

// ─── Workspace Discovery Response ──────────────────────────────────────────

export type ConnectorSyncStatus =
  | "disconnected"
  | "pending_auth"
  | "connected"
  | "syncing_full"
  | "syncing_delta"
  | "healthy"
  | "degraded"
  | "reauth_required"
  | "error";

export type OnboardingHydrationState =
  | "not_started"
  | "sampling"
  | "hydrating"
  | "ready"
  | "partial"
  | "failed";

export interface ConnectorProjection {
  id: string;
  provider: string;
  displayName: string;
  syncStatus: ConnectorSyncStatus;
  onboarding: {
    hydrationState: OnboardingHydrationState;
    creamy: boolean;
    hydratedEntityCount?: number;
    hydratedAt?: string;
  };
  capabilities: string[];
}

export interface SignalSummary {
  id: string;
  type: string;
  message: string;
  severity: "info" | "warning" | "error";
}

export interface TwinProposalSummary {
  id: string;
  title: string;
  status: "pending" | "approved" | "rejected" | "executed" | "failed" | "expired";
  confidence?: number;
}

export interface WorkspaceDiscoveryResponse {
  version: "v1";
  generatedAt: string;
  correlationId?: string;

  workspace: {
    id: string;
    tenantId: string;
    name: string;
    lifecyclePhase?: string;
    onboarding: {
      complete: boolean;
      creamy: boolean;
      hydrationState: OnboardingHydrationState;
      hydratedAt?: string;
    };
  };

  connectors: ConnectorProjection[];

  spine: {
    entityCounts: Record<string, number>;
    relationshipCount?: number;
    freshness: "fresh" | "stale" | "unknown";
    asOf?: string;
  };

  proposals: {
    items: TwinProposalSummary[];
    source: "canonical" | "unavailable";
    reason?: string;
  };

  signals: {
    items: SignalSummary[];
    source: "canonical" | "aggregate_only" | "unavailable";
    activeCount?: number;
  };

  governance: {
    pendingApprovalCount: number;
    source: "canonical" | "derived" | "unavailable";
  };

  capabilities: {
    items: Array<{ id: string; name: string; surface: string }>;
    source: "canonical" | "unavailable";
  };

  completeness: {
    status: "complete" | "partial";
    missing: string[];
  };
}
