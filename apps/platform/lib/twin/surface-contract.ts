/**
 * Twin Workbench surface contract — `twin-surface/1`.
 *
 * Client-safe: no server imports, no secrets, no Node APIs. The Platform surface
 * and a later domain app consume this file (or a copy of it) unchanged.
 *
 * Authority rules encoded here:
 *  - The surface never invents success. Every command resolves to one of the
 *    `TwinCommandOutcome` values returned by the owning service.
 *  - Approval, execution, readback and outcome are four distinct owner-confirmed
 *    states (`TwinTimelineEntry.owner` + `confirmation`).
 *  - A failed source is `unavailable`/`error`, never `empty`.
 *  - `forbidden` carries no detail about the resource.
 */

export const TWIN_SURFACE_CONTRACT_VERSION = "twin-surface/1" as const;
export type TwinSurfaceContractVersion = typeof TWIN_SURFACE_CONTRACT_VERSION;

/** Reuses AgentWorkStatus from @spineworkspace/contracts, plus the honest `unknown`. */
export type TwinWorkStatus =
  | "pending"
  | "running"
  | "awaiting_approval"
  | "blocked"
  | "completed"
  | "failed"
  | "cancelled"
  | "unknown";

/* ---------------------------------------------------------------- envelope */

export type TwinSourceKey =
  | "actor"
  | "model"
  | "context"
  | "work"
  | "plan"
  | "execution"
  | "continuity";

export type TwinSourceStatus =
  | { state: "ok" }
  | { state: "empty" }
  | { state: "stale"; asOf: string }
  | { state: "forbidden" }
  | { state: "unavailable"; dependency: string; reason: string }
  | { state: "error"; code: string; message: string };

export interface TwinEnvelope<T> {
  contractVersion: TwinSurfaceContractVersion;
  /** Request/trace id echoed from the BFF; safe to show and to quote in support. */
  traceId: string;
  latencyMs?: number;
  data: T | null;
  /** Per-source status so a partial payload says which source is missing. */
  sources: Partial<Record<TwinSourceKey, TwinSourceStatus>>;
}

/* ------------------------------------------------------------------- actor */

export interface TwinActorView {
  principalId: string;
  tenantId: string;
  workspaceId?: string;
  /** Display only. Authorization is always re-derived server-side. */
  roleLabel?: string;
  capabilities: string[];
}

/* ------------------------------------------------------------------- model */

export type TwinModelState = "configured" | "missing" | "failed" | "unknown";

export interface TwinModelStatus {
  state: TwinModelState;
  modelId?: string;
  /** Actual blocking condition, e.g. "No model route configured for tenant". */
  detail?: string;
}

/* ----------------------------------------------------------------- context */

export type TwinFreshness = "fresh" | "stale" | "unknown";

export interface TwinContextAnchor {
  id: string;
  title: string;
  /** Opaque source reference, e.g. `spine://account/acme#risk`. */
  sourceRef: string;
  category: "account" | "risk" | "document" | "signal" | "kpi" | "memory" | "other";
  freshness: TwinFreshness;
  asOf?: string;
  excerpt?: string;
}

export interface TwinContextUnknown {
  sourceRef: string;
  reason: "inaccessible" | "unavailable" | "stale" | "conflicting" | "not_found";
  /** What the gap affects, so partial context is never silent. */
  affects: "answer" | "action" | "both";
}

export interface TwinContextView {
  focalEntityRef?: string;
  anchors: TwinContextAnchor[];
  unknowns: TwinContextUnknown[];
  constraints: string[];
  assembledAt: string;
  partial: boolean;
}

/* -------------------------------------------------------------------- work */

export interface TwinWorkSummary {
  workId: string;
  goal: string;
  status: TwinWorkStatus;
  version: number;
  updatedAt: string;
  attemptCount: number;
  /** Human-readable reason when waiting, blocked or unknown. */
  waitingOn?: string;
}

export interface TwinTaskView {
  taskId: string;
  objective: string;
  assignedAgentRole: string;
  status:
    | "pending"
    | "running"
    | "awaiting_approval"
    | "approved"
    | "rejected"
    | "blocked"
    | "completed"
    | "retryable_failure"
    | "terminal_failure"
    | "cancelled";
  receiptId?: string;
  error?: string;
  retryCount?: number;
}

/* -------------------------------------------------------------------- plan */

export type TwinApprovalState =
  | "not_required"
  | "pending"
  | "approved"
  | "rejected"
  | "expired"
  | "revoked"
  | "invalidated";

export interface TwinPlanAction {
  actionRef: string;
  title: string;
  capability: string;
  /** Account/target the action will affect. */
  targetLabel: string;
  targetRef: string;
}

export interface TwinPlanView {
  planId: string;
  /** Approval binds to this exact version + digest; a changed plan invalidates it. */
  version: number;
  digest: string;
  actions: TwinPlanAction[];
  constraints: string[];
  expectedOutcome: string;
  verificationMethod: string;
  requiresApproval: boolean;
  approvalState: TwinApprovalState;
  /** Server decision. The UI never infers this from the role label. */
  canDecide: boolean;
  /** Why the decision control is disabled, when it is. */
  decisionBlockedReason?: string;
}

/* ---------------------------------------------------------------- timeline */

export type TwinTimelineKind =
  | "intent"
  | "model_result"
  | "plan_prepared"
  | "approval"
  | "execution"
  | "readback"
  | "reconciliation"
  | "outcome"
  | "intervention"
  | "resume";

export type TwinTimelineOwner = "twin" | "govern" | "hermes" | "work" | "spine" | "human";

/** `reported` is a claim by the actor; `confirmed` is owner-confirmed evidence. */
export type TwinConfirmation = "reported" | "confirmed" | "unknown" | "failed";

export interface TwinTimelineEntry {
  id: string;
  kind: TwinTimelineKind;
  owner: TwinTimelineOwner;
  confirmation: TwinConfirmation;
  at: string;
  summary: string;
  receiptId?: string;
  evidenceRefs?: string[];
}

export interface TwinWorkDetail {
  summary: TwinWorkSummary;
  tasks: TwinTaskView[];
  plan: TwinPlanView | null;
  timeline: TwinTimelineEntry[];
  evidenceRefs: string[];
  /** Interventions the server will currently accept for this Work version. */
  allowedInterventions: TwinInterventionAction[];
}

/* ---------------------------------------------------------------- commands */

export type TwinInterventionAction = "pause" | "cancel";

export interface TwinIntentCommand {
  message: string;
  workId?: string;
  entityRef?: string;
  idempotencyKey: string;
}

export interface TwinPlanDecisionCommand {
  workId: string;
  planId: string;
  planVersion: number;
  planDigest: string;
  decision: "approve" | "reject";
  idempotencyKey: string;
}

export interface TwinInterventionCommand {
  workId: string;
  action: TwinInterventionAction;
  expectedVersion: number;
  idempotencyKey: string;
}

export interface TwinResumeCommand {
  workId: string;
  expectedVersion: number;
  idempotencyKey: string;
}

export type TwinCommandOutcome =
  | "accepted"
  | "denied"
  | "conflict"
  | "unavailable"
  | "unsupported"
  | "error";

export interface TwinCommandResult {
  outcome: TwinCommandOutcome;
  message: string;
  workId?: string;
  workVersion?: number;
  /** An accepted command means the owner took it, not that the effect happened. */
  effectConfirmed: false;
}

/* ------------------------------------------------------------ intent stream */

export type TwinStreamEvent =
  | { type: "status"; message: string }
  | { type: "twin_chunk"; text: string }
  | {
      type: "twin_complete";
      reply: string;
      model?: string;
      workId?: string;
      sessionId?: string;
      contextHits?: number;
      evidenceRefs?: string[];
    }
  | { type: "error"; code: string; message: string };

/* ---------------------------------------------------------------- bootstrap */

export interface TwinSurfaceBootstrap {
  actor: TwinActorView | null;
  model: TwinModelStatus;
  works: TwinWorkSummary[];
}

/* ------------------------------------------------------------------ guards */

export function isTwinEnvelope<T = unknown>(value: unknown): value is TwinEnvelope<T> {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    v.contractVersion === TWIN_SURFACE_CONTRACT_VERSION &&
    typeof v.traceId === "string" &&
    typeof v.sources === "object" &&
    v.sources !== null
  );
}

/** Non-ok source statuses that must be surfaced to the user, in display order. */
export function degradedSources(
  sources: TwinEnvelope<unknown>["sources"]
): Array<{ key: TwinSourceKey; status: TwinSourceStatus }> {
  return (Object.entries(sources) as Array<[TwinSourceKey, TwinSourceStatus]>)
    .filter(([, s]) => s.state !== "ok" && s.state !== "empty")
    .map(([key, status]) => ({ key, status }));
}
