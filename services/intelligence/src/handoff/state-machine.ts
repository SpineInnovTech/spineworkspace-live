/**
 * Handoff Lifecycle State Machine — transitionTo helper.
 *
 * Validates allowed transitions per the canonical state machine,
 * persists to D1 handoff_state_log, and updates handoff_packages.state.
 * Rejects invalid transitions with HTTP 409.
 */

import { isValidTransition, type HandoffState } from "@integratewise/types";

export interface TransitionResult {
  success: boolean;
  package_id: string;
  from_state: HandoffState;
  to_state: HandoffState;
  occurred_at: string;
  error?: string;
}

/**
 * Transition a handoff package to a new state.
 * Validates the transition is allowed, logs to handoff_state_log, updates state.
 *
 * @throws Returns error result (does not throw) — caller should return 409 on invalid.
 */
export async function transitionTo(
  db: D1Database,
  packageId: string,
  toState: HandoffState,
  actor: string,
  reason?: string
): Promise<TransitionResult> {
  const now = new Date().toISOString();

  // 1. Get current state
  const pkg = await db
    .prepare(`SELECT state, tenant_id FROM handoff_packages WHERE package_id = ?`)
    .bind(packageId)
    .first<{ state: string; tenant_id: string }>();

  if (!pkg) {
    return {
      success: false,
      package_id: packageId,
      from_state: "PROPOSED" as HandoffState,
      to_state: toState,
      occurred_at: now,
      error: `Package not found: ${packageId}`,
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
      occurred_at: now,
      error: `Invalid transition: ${fromState} → ${toState}. Allowed: [${getAllowedNext(fromState).join(", ")}]`,
    };
  }

  // 3. Log the transition
  const logId = `stl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await db
    .prepare(
      `INSERT INTO handoff_state_log (id, package_id, from_state, to_state, actor, reason, occurred_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(logId, packageId, fromState, toState, actor, reason || null, now)
    .run();

  // 4. Update package state
  await db
    .prepare(`UPDATE handoff_packages SET state = ?, updated_at = ? WHERE package_id = ?`)
    .bind(toState, now, packageId)
    .run();

  return {
    success: true,
    package_id: packageId,
    from_state: fromState,
    to_state: toState,
    occurred_at: now,
  };
}

function getAllowedNext(state: HandoffState): HandoffState[] {
  const transitions: Record<HandoffState, HandoffState[]> = {
    PROPOSED: ["APPROVED", "CANCELLED"],
    APPROVED: ["EXECUTING", "CANCELLED"],
    EXECUTING: ["AWAITING_OUTCOME", "FAILED", "CANCELLED"],
    AWAITING_OUTCOME: ["COMPLETED", "FAILED"],
    COMPLETED: [],
    FAILED: [],
    CANCELLED: [],
  };
  return transitions[state] || [];
}
