/**
 * Platform Board domain types.
 *
 * The Board is the customer-facing management application over the shared
 * runtime. It configures the intended workspace, activates it, inspects
 * observed readiness, governs shared settings and links back to Workbench.
 * It is not a platform backend and not an operator console.
 */

// ---------------------------------------------------------------------------
// Authority
// ---------------------------------------------------------------------------

export type BoardRole = "owner" | "admin" | "operator" | "member" | "guest";

export type BoardPermission =
  | "board.read"
  | "board.admin.read"
  | "board.configure"
  | "board.activate"
  | "board.audit.read"
  | "board.billing.read"
  | "board.developer.read";

/**
 * The effective actor, resolved entirely on the server. Every field here is
 * derived from the verified session (or a verified API key) — never from a
 * browser-supplied header, role name or tenant id.
 */
export interface BoardActor {
  userId: string;
  tenantId: string;
  /** Resolved workspace scope. `TENANT_WIDE_SCOPE` when no workspace is bound. */
  workspaceId: string;
  role: BoardRole;
  profile: string;
  via: "session" | "api-key";
  permissions: readonly BoardPermission[];
  /** Version of the role→permission policy used for this decision. */
  policyVersion: string;
  traceId: string;
}

// ---------------------------------------------------------------------------
// Surface envelope
// ---------------------------------------------------------------------------

/**
 * Honest surface states. `unverified` and `not_configured` are first-class:
 * the Board never renders a green state it cannot evidence.
 */
export type BoardSurfaceState =
  | "ready"
  | "partial"
  | "empty"
  | "unavailable"
  | "not_configured"
  | "denied"
  | "unverified";

export interface BoardColumn {
  key: string;
  label: string;
  /** `mono` renders ids, timestamps and hashes in the mono face. */
  format?: "text" | "mono" | "status" | "timestamp";
}

export interface BoardRow {
  id: string;
  cells: Record<string, string>;
  /** Optional drilldown target for the row. */
  href?: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}

/**
 * A resolution input. `unresolved` means the Projection Engine did not supply
 * it; the Board never fills it in from a guess or a default.
 */
export type ResolutionInput = { status: "resolved"; value: string } | { status: "unresolved" };

/**
 * How a projection was resolved and what snapshot backs it.
 *
 * Resolution is `Role x Department x Industry x Connector Category x Active
 * Context x Policy` (ADR-2026-09-04-12). The snapshot is a rebuildable cache,
 * never truth: `expired` means it must be rebuilt before it can read current.
 */
export interface BoardProjectionMeta {
  projectionId: string;
  resolution: {
    role: ResolutionInput;
    department: ResolutionInput;
    industry: ResolutionInput;
    connectorCategory: ResolutionInput;
    activeContext: ResolutionInput;
    policy: ResolutionInput;
  };
  snapshot: {
    contextHash: string | null;
    freshnessAt: string | null;
    expiresAt: string | null;
    expired: boolean;
  };
  coverage: string;
  quality: string;
  confidence: number | null;
}

export interface BoardSurface {
  surface: string;
  title: string;
  description: string;
  state: BoardSurfaceState;
  /** ISO-8601 instant the data was read. Rendered as the as-of stamp. */
  asOf: string;
  /** Why the surface is not `ready`. Always present when state !== "ready". */
  reason?: string;
  /** Which authority produced this surface. */
  source: string;
  columns: BoardColumn[];
  rows: BoardRow[];
  /** Free-form facts rendered above the table (counts, limits, freshness). */
  facts?: { label: string; value: string; tone?: BoardRow["tone"] }[];
  /** Present when the surface is backed by a projection snapshot. */
  projection?: BoardProjectionMeta;
  traceId: string;
}

// ---------------------------------------------------------------------------
// Configuration versions
// ---------------------------------------------------------------------------

export type ConfigVersionStatus =
  | "draft"
  | "validated"
  | "active"
  | "observed"
  | "superseded"
  | "rejected";

export interface ConfigValidationIssue {
  path: string;
  message: string;
  severity: "error" | "warning";
}

export interface ConfigValidation {
  valid: boolean;
  issues: ConfigValidationIssue[];
  validatedAt: string;
  validatedBy: string;
}

export interface ConfigObservation {
  state: "verified" | "partial" | "failed" | "unverified";
  detail: string;
  observedAt: string;
  source: string;
}

export interface ConfigVersion {
  id: string;
  tenantId: string;
  workspaceId: string;
  version: number;
  status: ConfigVersionStatus;
  payload: Record<string, unknown>;
  payloadHash: string;
  validation: ConfigValidation | null;
  observation: ConfigObservation | null;
  createdBy: string;
  createdAt: string;
  validatedAt: string | null;
  activatedAt: string | null;
  supersededAt: string | null;
  rollbackOf: string | null;
}

/** Impact preview computed before activation. Never mutates state. */
export interface ConfigImpactPreview {
  versionId: string;
  payloadHash: string;
  activeVersionId: string | null;
  runtimeRevision: string | null;
  changes: { path: string; before: string; after: string }[];
  affectedCapabilities: string[];
  affectedConnections: string[];
  requiresActivation: boolean;
  blockers: string[];
}

/** Approval is bound to both the desired document and the reviewed owner state. */
export interface ConfigActivationInput {
  payloadHash: string;
  expectedActiveVersionId: string | null;
  expectedRuntimeRevision: string;
}

// ---------------------------------------------------------------------------
// Audit
// ---------------------------------------------------------------------------

export type AuditOutcome = "succeeded" | "failed" | "denied" | "blocked";

export interface AuditEvent {
  id: string;
  tenantId: string;
  workspaceId: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  outcome: AuditOutcome;
  detail: Record<string, unknown>;
  traceId: string;
  occurredAt: string;
}

// ---------------------------------------------------------------------------
// Overview summaries
// ---------------------------------------------------------------------------

export type SummaryId =
  | "readiness"
  | "connections"
  | "capabilities"
  | "context-freshness"
  | "pending-decisions"
  | "usage";

export interface BoardSummary {
  id: SummaryId;
  label: string;
  /** Headline value. `—` when the value cannot be evidenced. */
  value: string;
  state: BoardSurfaceState;
  asOf: string;
  detail: string;
  drilldown: { href: string; label: string };
  source: string;
}

export interface BoardOverview {
  asOf: string;
  tenantId: string;
  workspaceId: string;
  role: BoardRole;
  summaries: BoardSummary[];
  traceId: string;
}
