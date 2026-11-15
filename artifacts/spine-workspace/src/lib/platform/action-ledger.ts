/**
 * Action Ledger — the operator-readable governance timeline.
 *
 * Canon (P2.3 observability contract): every governed action must be
 * explainable without manual log stitching. One entry answers:
 *   Who initiated it, for which tenant/workspace, under which role?
 *   What evidence and freshness informed the proposal?
 *   Which policy permitted / required approval / denied?
 *   Who decided, when, against what immutable proposal version?
 *   What executed, with what idempotency boundary?
 *   Did the Spine reconcile, fail, or remain pending?
 *   What should the operator do next?
 *
 * `deriveLedgerStage` is a pure state machine so terminal states
 * (blocked, rejected, expired, failed, retrying, awaiting_reconciliation,
 * reconciled) are deterministically testable against the failure-mode matrix.
 */

import type { GovernanceDecisionOutcome } from "@spineworkspace/capability";

/** Canonical governance vocabulary — single definition lives in @spineworkspace/capability. */
export type LedgerPolicyDecision = GovernanceDecisionOutcome;

export type LedgerStage =
  | "awaiting_approval"
  | "approved_not_executed"
  | "executing"
  | "retrying"
  | "blocked"
  | "rejected"
  | "expired"
  | "failed"
  | "awaiting_reconciliation"
  | "reconciliation_mismatch"
  | "reconciled";

export type OperatorGuidance =
  | "review_and_decide"
  | "monitor_execution"
  | "investigate_failure"
  | "await_reconciliation"
  | "investigate_mismatch"
  | "no_action_required"
  | "contact_operator";

export interface ActionLedgerEntry {
  /** Shared operation_id created at proposal initiation. */
  operationId: string;
  correlationId?: string;

  actor: {
    principalId: string;
    tenantId: string;
    workspaceId?: string;
    role?: string;
  };

  proposal: {
    id: string;
    /** Immutable proposal version the decision binds to. */
    version: string;
    title: string;
    confidenceScore?: number;
    reasoning?: string;
    relatedSignals: string[];
    evidenceRefs: string[];
    createdAt: string;
    expiresAt?: string;
  };

  policy: {
    decision: LedgerPolicyDecision;
    policyRefs: string[];
    riskLevel: "low" | "medium" | "high";
    requiredApprovers?: string[];
  };

  decision?: {
    status: "approved" | "rejected";
    decidedBy: string;
    decidedAt: string;
    comment?: string;
  };

  execution?: {
    status: "queued" | "running" | "succeeded" | "failed";
    /** Idempotency boundary — replays must not duplicate external writes. */
    idempotencyKey?: string;
    evidenceRefs: string[];
    reconciliationStatus?: "pending" | "reconciled" | "mismatch";
    retryCount?: number;
    retryable?: boolean;
  };

  reconciliation?: {
    status: "pending" | "reconciled" | "mismatch";
    spineRevision?: string;
    resolvedAt?: string;
  };
}

export interface LedgerStageResult {
  stage: LedgerStage;
  guidance: OperatorGuidance;
  /** True when the stage is terminal (no further state change expected). */
  terminal: boolean;
}

/**
 * Derive the operator-facing stage from the ledger entry state.
 *
 * Precedence (safest first):
 *   policy blocked -> rejected decision -> expired proposal ->
 *   execution failed -> executing/retrying -> awaiting reconciliation ->
 *   mismatch -> reconciled -> approved (not yet executed) -> awaiting approval
 */
export function deriveLedgerStage(
  entry: ActionLedgerEntry,
  now: string = new Date().toISOString()
): LedgerStageResult {
  const nowMs = Date.parse(now);
  const { policy, decision, execution, reconciliation, proposal } = entry;

  // 1. Policy refusal — execution can never begin.
  if (policy.decision === "blocked") {
    return { stage: "blocked", guidance: "contact_operator", terminal: true };
  }

  // 2. Durable human rejection.
  if (decision?.status === "rejected") {
    return { stage: "rejected", guidance: "no_action_required", terminal: true };
  }

  // 3. Proposal expiry — blocks execution even if a proposal exists
  //    (failure-mode matrix: "Approval expires or is revoked").
  const expiresMs = proposal.expiresAt ? Date.parse(proposal.expiresAt) : Number.NaN;
  const isExpired = Number.isFinite(expiresMs) && Number.isFinite(nowMs) && expiresMs <= nowMs;
  if (isExpired && !execution) {
    return { stage: "expired", guidance: "contact_operator", terminal: true };
  }

  // 4. Execution lifecycle.
  if (execution) {
    if (execution.status === "failed") {
      const willRetry = (execution.retryCount ?? 0) > 0 && execution.retryable === true;
      if (willRetry) {
        return { stage: "retrying", guidance: "monitor_execution", terminal: false };
      }
      return { stage: "failed", guidance: "investigate_failure", terminal: true };
    }

    if (execution.status === "queued" || execution.status === "running") {
      return { stage: "executing", guidance: "monitor_execution", terminal: false };
    }

    // execution.status === "succeeded"
    const reconStatus = reconciliation?.status ?? execution.reconciliationStatus ?? "pending";
    if (reconStatus === "mismatch") {
      return {
        stage: "reconciliation_mismatch",
        guidance: "investigate_mismatch",
        terminal: true,
      };
    }
    if (reconStatus === "reconciled") {
      return { stage: "reconciled", guidance: "no_action_required", terminal: true };
    }
    // Failure-mode matrix: "Reconciliation is delayed" — never claim completion.
    return {
      stage: "awaiting_reconciliation",
      guidance: "await_reconciliation",
      terminal: false,
    };
  }

  // 5. Approved but not yet dispatched.
  if (decision?.status === "approved") {
    return { stage: "approved_not_executed", guidance: "monitor_execution", terminal: false };
  }

  // 6. Waiting on the human gate.
  return { stage: "awaiting_approval", guidance: "review_and_decide", terminal: false };
}

/** Display metadata for each ledger stage (UI + operator guidance copy). */
export const LEDGER_STAGE_META: Record<
  LedgerStage,
  { label: string; tone: "pending" | "progress" | "success" | "warning" | "danger" | "neutral" }
> = {
  awaiting_approval: { label: "Awaiting approval", tone: "pending" },
  approved_not_executed: { label: "Approved — not yet executed", tone: "progress" },
  executing: { label: "Executing", tone: "progress" },
  retrying: { label: "Retrying", tone: "warning" },
  blocked: { label: "Blocked by policy", tone: "danger" },
  rejected: { label: "Rejected", tone: "neutral" },
  expired: { label: "Expired", tone: "warning" },
  failed: { label: "Failed", tone: "danger" },
  awaiting_reconciliation: { label: "Executed — awaiting reconciliation", tone: "pending" },
  reconciliation_mismatch: { label: "Reconciliation mismatch", tone: "danger" },
  reconciled: { label: "Reconciled", tone: "success" },
};

export const LEDGER_GUIDANCE_COPY: Record<OperatorGuidance, string> = {
  review_and_decide: "Review the proposal evidence and make a governed decision.",
  monitor_execution: "No action needed — execution is in progress under policy.",
  investigate_failure:
    "Investigate the execution failure; replay is available via the idempotency key.",
  await_reconciliation: "Executed successfully; the Spine has not yet reconciled the outcome.",
  investigate_mismatch:
    "Provider outcome differs from canonical state — investigate before re-execution.",
  no_action_required: "No action required.",
  contact_operator: "Contact the platform operator for this workspace.",
};
