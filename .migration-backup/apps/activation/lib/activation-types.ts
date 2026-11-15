/**
 * Frontend-safe view of an activation run.
 *
 * These mirror the Gateway's `ActivationRunView` (services/gateway/src/
 * activation-run.ts). The Gateway is the authority: this app renders what it
 * reports and never derives a status of its own.
 */

export const ACTIVATION_STEP_IDS = [
  "discovery",
  "consent",
  "configuration",
  "binding",
  "hydration",
  "projection",
  "verification",
] as const;

export type ActivationStepId = (typeof ACTIVATION_STEP_IDS)[number];

export type ActivationRunStatus =
  | "in_progress"
  | "awaiting_input"
  | "blocked"
  | "failed"
  | "partial"
  | "ready"
  | "rolled_back";

export type ActivationStepStatus =
  | "pending"
  | "in_progress"
  | "awaiting_input"
  | "blocked"
  | "succeeded"
  | "partial"
  | "failed"
  | "skipped"
  | "rolled_back";

/** Coverage is whether the owner reports the domain, never how good it is. */
export type CoverageState = "covered" | "unmet" | "unknown";
/** Derived by the Gateway at read time from the owner's expiry and window. */
export type CoverageFreshness = "current" | "stale" | "unknown" | "none";
export type CoverageOverall = "covered" | "partial" | "unmet";

export interface HydrationDomainView {
  domain: string;
  requirement: "required" | "supporting";
  sourceIds: string[];
  coverageState: CoverageState;
  freshness: CoverageFreshness;
  freshnessAt: string | null;
  contextHash: string | null;
  expiresAt: string | null;
  confidence: number | null;
  freshnessWindowSeconds: number | null;
  basis: string;
  evaluatedAt: string;
}

export interface HydrationCoverageSummary {
  overall: CoverageOverall;
  required: { total: number; covered: number; stale: number; unmet: number; unknown: number };
  domains: HydrationDomainView[];
}

export interface ActivationEvidenceView {
  evidenceId: string;
  stepId: ActivationStepId;
  kind: string;
  source: string;
  digest: string | null;
  payload: Record<string, unknown>;
  recordedAt: string;
}

export interface ActivationStepView {
  stepId: ActivationStepId;
  ordinal: number;
  label: string;
  description: string;
  input: string | null;
  status: ActivationStepStatus;
  attempt: number;
  detail: string | null;
  failure: { code: string; message: string } | null;
  startedAt: string | null;
  finishedAt: string | null;
  evidence: ActivationEvidenceView[];
}

export interface ActivationNextAction {
  kind: "execute" | "retry" | "resume" | "rollback" | "none";
  stepId: ActivationStepId | null;
  label: string;
}

export interface ActivationRunView {
  runId: string;
  workspaceId: string;
  sourceKind: string;
  sourceRef: string;
  status: ActivationRunStatus;
  currentStep: ActivationStepId;
  planHash: string | null;
  configVersion: number | null;
  failure: { code: string; message: string } | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  steps: ActivationStepView[];
  /** Null until hydration has been evaluated; never a placeholder. */
  coverage: HydrationCoverageSummary | null;
  nextAction: ActivationNextAction;
}

export interface ActivationRunSummary {
  runId: string;
  workspaceId: string;
  sourceKind: string;
  sourceRef: string;
  status: ActivationRunStatus;
  currentStep: ActivationStepId;
  configVersion: number | null;
  failure: { code: string; message: string } | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ActivationContext {
  authenticated: boolean;
  user: { id: string; name: string | null; email: string | null } | null;
  tenant: { id: string; name: string; slug: string } | null;
  /** Verified membership role. The Gateway enforces it; the UI only reflects it. */
  role: string | null;
}

/** Workspace authorities may start, advance and roll back a run. */
export function canWriteActivation(role: string | null): boolean {
  return role === "owner" || role === "admin";
}

/** Statuses that still have work left. `ready` and `rolled_back` are terminal. */
export function isTerminalRunStatus(status: ActivationRunStatus): boolean {
  return status === "ready" || status === "rolled_back";
}

export function runStatusTone(
  status: ActivationRunStatus
): "success" | "warning" | "danger" | "info" | "neutral" {
  switch (status) {
    case "ready":
      return "success";
    case "in_progress":
      return "info";
    case "awaiting_input":
      return "warning";
    case "blocked":
      return "warning";
    case "partial":
      return "warning";
    case "failed":
      return "danger";
    case "rolled_back":
      return "neutral";
  }
}

export function runStatusLabel(status: ActivationRunStatus): string {
  switch (status) {
    case "partial":
      return "Partially covered";
    case "ready":
      return "Verified ready";
    case "in_progress":
      return "In progress";
    case "awaiting_input":
      return "Awaiting input";
    case "blocked":
      return "Blocked";
    case "failed":
      return "Failed";
    case "rolled_back":
      return "Rolled back";
  }
}

export function stepStatusTone(
  status: ActivationStepStatus
): "success" | "warning" | "danger" | "info" | "neutral" {
  switch (status) {
    case "succeeded":
      return "success";
    case "partial":
      return "warning";
    case "in_progress":
      return "info";
    case "awaiting_input":
      return "warning";
    case "blocked":
      return "warning";
    case "failed":
      return "danger";
    case "rolled_back":
      return "neutral";
    case "skipped":
      return "neutral";
    case "pending":
      return "neutral";
  }
}

export function stepStatusLabel(status: ActivationStepStatus): string {
  switch (status) {
    case "succeeded":
      return "Succeeded";
    case "partial":
      return "Partial";
    case "in_progress":
      return "Running";
    case "awaiting_input":
      return "Awaiting input";
    case "blocked":
      return "Blocked";
    case "failed":
      return "Failed";
    case "rolled_back":
      return "Rolled back";
    case "skipped":
      return "Skipped";
    case "pending":
      return "Pending";
  }
}
