/**
 * Handoff State Machine — transitionTo() helper
 *
 * Validates state transitions against ALLOWED_TRANSITIONS,
 * persists to D1, and rejects invalid transitions with 409.
 *
 * Phase 5 Task 21
 * Requirements: 6.1, 6.2, 6.3, 6.4
 */

import { isValidTransition, ALLOWED_TRANSITIONS, type HandoffState } from "@integratewise/types";

export interface TransitionResult {
  success: boolean;
  package_id: string;
  from_state: HandoffState;
  to_state: HandoffState;
  error?: string;
  /**
   * G-20: the ContinuityRun stage this transition advanced to, when a
   * ContinuityRun seam was supplied and the advance succeeded. Undefined when
   * no seam was supplied, no run was found, the transition mapped to no stage,
   * or the (best-effort, non-fatal) advance failed.
   */
  continuity_stage?: ContinuityRunStage;
}

/**
 * G-20: The ContinuityRun stages a handoff transition can advance to.
 * Mirrors ContinuityRunStage in @integratewise/spine-schema (work.ts) without
 * importing spine-schema here (the intelligence service does not depend on it).
 */
export type ContinuityRunStage =
  | "intent"
  | "context_assembly"
  | "capability_selection"
  | "governance"
  | "execution"
  | "outcome"
  | "verification"
  | "reconciliation"
  | "canonical_refresh";

/**
 * G-20 SEAM: the intelligence worker cannot reach the pipeline's Neon writer
 * (ContinuityRunCanonicalWriter) directly — that binding is the runtime
 * integration point. This thin, unit-testable interface lets the handoff state
 * machine advance the associated ContinuityRun stage without a hard dependency
 * on the pipeline package. At runtime it is backed by an implementation that
 * calls ContinuityRunCanonicalWriter.appendStage (see the pipeline's Neon
 * writer); in tests it is backed by a mock.
 */
export interface ContinuityRunStageAdvancer {
  /**
   * Resolve the ContinuityRun id associated with a handoff package, or
   * undefined when no run is linked (in which case the stage advance is
   * skipped). Kept async so a runtime implementation can look the id up in
   * Neon/D1.
   */
  resolveRunId(packageId: string): Promise<string | undefined> | string | undefined;
  /** Append a stage to the ContinuityRun's stage_history (best-effort). */
  appendStage(
    runId: string,
    stage: ContinuityRunStage,
    actor: string,
    outcome?: string,
    metadata?: Record<string, unknown>
  ): Promise<void>;
}

export interface TransitionOptions {
  /**
   * G-20: optional ContinuityRun seam. When supplied, a successful handoff
   * transition ALSO advances the associated ContinuityRun stage — best-effort
   * and NON-FATAL to the handoff transition.
   */
  continuityRun?: ContinuityRunStageAdvancer;
}

/**
 * G-20: Map a handoff target state to the ContinuityRun stage it advances.
 * Grounded in the ContinuityRunStage vocabulary in work.ts (intent /
 * context_assembly / capability_selection / governance / execution / outcome /
 * verification / reconciliation / canonical_refresh):
 *   APPROVED         -> governance   (governance approved the handoff)
 *   EXECUTING        -> execution    (execution has begun)
 *   AWAITING_OUTCOME -> outcome      (awaiting the outcome event)
 *   COMPLETED        -> verification (outcome confirmed / verified)
 *   FAILED           -> reconciliation (needs reconciliation of expected vs actual)
 * PROPOSED and CANCELLED map to no ContinuityRun stage advance.
 */
export const HANDOFF_STATE_TO_CONTINUITY_STAGE: Partial<
  Record<HandoffState, ContinuityRunStage>
> = {
  APPROVED: "governance",
  EXECUTING: "execution",
  AWAITING_OUTCOME: "outcome",
  COMPLETED: "verification",
  FAILED: "reconciliation",
};

/**
 * Transition a handoff package to a new state.
 * Validates the transition, persists state + log entry to D1.
 * Returns error with current state if transition is invalid.
 */
export async function transitionTo(
  db: D1Database,
  packageId: string,
  toState: HandoffState,
  actor: string,
  reason?: string,
  options?: TransitionOptions
): Promise<TransitionResult> {
  // 1. Get current state
  const pkg = await db
    .prepare("SELECT state FROM handoff_packages WHERE package_id = ?")
    .bind(packageId)
    .first<{ state: string }>();

  if (!pkg) {
    return {
      success: false,
      package_id: packageId,
      from_state: "PROPOSED" as HandoffState, // placeholder
      to_state: toState,
      error: `Package ${packageId} not found`,
    };
  }

  const fromState = pkg.state as HandoffState;

  // 2. Validate transition
  if (!isValidTransition(fromState, toState)) {
    return {
      success: false,
      package_id: packageId,
      from_state: fromState,
      to_state: toState,
      error: `Invalid transition: ${fromState} → ${toState}. Allowed from ${fromState}: ${getAllowedTargets(fromState).join(", ")}`,
    };
  }

  const now = new Date().toISOString();
  const logId = crypto.randomUUID();

  // 3. Persist state change + log entry (atomic batch)
  const batch = [
    db
      .prepare("UPDATE handoff_packages SET state = ?, updated_at = ? WHERE package_id = ?")
      .bind(toState, now, packageId),
    db
      .prepare(
        "INSERT INTO handoff_state_log (id, package_id, from_state, to_state, actor, reason, occurred_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(logId, packageId, fromState, toState, actor, reason || null, now),
  ];

  await db.batch(batch);

  // 4. Structured log
  console.log(
    JSON.stringify({
      event: "handoff_state_transition",
      package_id: packageId,
      from_state: fromState,
      to_state: toState,
      actor,
      reason: reason || null,
      timestamp: now,
    })
  );

  // 5. G-20: advance the associated ContinuityRun stage — best-effort and
  // NON-FATAL. Any failure here (no seam, no linked run, no mapped stage, or a
  // writer error) never fails the handoff transition, which is already
  // persisted above.
  const continuity_stage = await advanceContinuityRun(
    packageId,
    toState,
    actor,
    reason,
    options?.continuityRun
  );

  return {
    success: true,
    package_id: packageId,
    from_state: fromState,
    to_state: toState,
    continuity_stage,
  };
}

/**
 * G-20: best-effort ContinuityRun stage advance for a successful handoff
 * transition. Returns the stage advanced to, or undefined when skipped/failed.
 * NEVER throws — the handoff transition must not be affected.
 */
async function advanceContinuityRun(
  packageId: string,
  toState: HandoffState,
  actor: string,
  reason: string | undefined,
  advancer?: ContinuityRunStageAdvancer
): Promise<ContinuityRunStage | undefined> {
  if (!advancer) return undefined;

  const stage = HANDOFF_STATE_TO_CONTINUITY_STAGE[toState];
  if (!stage) return undefined;

  try {
    const runId = await advancer.resolveRunId(packageId);
    if (!runId) return undefined;

    await advancer.appendStage(runId, stage, actor, toState, {
      source: "handoff_state_machine",
      package_id: packageId,
      handoff_state: toState,
      reason: reason ?? null,
    });
    return stage;
  } catch (err: any) {
    console.warn(
      JSON.stringify({
        event: "handoff_continuity_advance_failed",
        package_id: packageId,
        to_state: toState,
        stage,
        error: err?.message ?? String(err),
      })
    );
    return undefined;
  }
}

function getAllowedTargets(state: HandoffState): HandoffState[] {
  const targets = [...(ALLOWED_TRANSITIONS[state] || [])];
  if (state !== "CANCELLED") targets.push("CANCELLED");
  return [...new Set(targets)];
}
