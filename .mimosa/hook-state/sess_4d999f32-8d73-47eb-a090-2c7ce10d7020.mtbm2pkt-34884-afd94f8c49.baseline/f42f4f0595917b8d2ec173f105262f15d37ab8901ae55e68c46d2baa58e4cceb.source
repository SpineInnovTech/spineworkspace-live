/**
 * Governance — one decision engine.
 *
 * Governance Law: confidence never grants authority. Every proposed action
 * resolves deterministically to exactly one of allowed | approval_required |
 * blocked. No other component may reinterpret policy; they call `evaluate`.
 */

import type {
  ActorContext,
  Connection,
  ExecutionContext,
  ResolvedCapability,
  Reversibility,
  RiskClass,
} from "./contracts";
import type { ExecutionPlan } from "./execution-plan";
import { contentHash } from "./canonical-json";

export type GovernanceDecisionOutcome = "allowed" | "approval_required" | "blocked";

export interface GovernanceDecision {
  readonly id: string;

  readonly decision: GovernanceDecisionOutcome;

  readonly reasonCodes: readonly string[];

  readonly capabilityId: string;
  readonly toolCapabilityId: string;

  readonly tenantId: string;
  readonly workspaceId: string;
  readonly actorId: string;

  readonly policySnapshotId: string;

  readonly evidenceRequirements: readonly string[];

  readonly executionPlanId: string;
  readonly planHash: string;
  readonly issuedAt: string;
  readonly expiresAt?: string;
}

/**
 * The policy state a decision was made against. Snapshotting it makes a
 * decision reproducible and auditable after policy changes.
 */
export interface PolicySnapshot {
  readonly id: string;
  readonly tenantId: string;
  readonly version: string;
  /** Risk at or above this level always needs human approval. */
  readonly approvalRiskThreshold: RiskClass;
  /** Reversibility classes that always need human approval. */
  readonly approvalReversibilities: readonly Reversibility[];
  /** Capability ids that are never permitted for this tenant. */
  readonly blockedCapabilityIds: readonly string[];
  /** Risk at or above this level is refused outright, approval or not. */
  readonly blockedRiskThreshold?: RiskClass;
  /** Permission required to execute a mutating capability at all. */
  readonly requiredPermissions: readonly string[];
  /** Roles permitted to approve. */
  readonly approverRoles: readonly string[];
  /** Seconds a decision stays valid. */
  readonly decisionTtlSeconds: number;
  /** Evidence classes an approver must be shown before approving. */
  readonly evidenceRequirements: readonly string[];
}

export const DEFAULT_POLICY_SNAPSHOT: Omit<PolicySnapshot, "id" | "tenantId"> = {
  version: "1",
  approvalRiskThreshold: "medium",
  approvalReversibilities: ["irreversible", "compensatable"],
  blockedCapabilityIds: [],
  requiredPermissions: [],
  approverRoles: ["Owner", "Admin", "Approver", "Manager"],
  decisionTtlSeconds: 900,
  evidenceRequirements: ["expected_effects", "evidence_context"],
};

export interface GovernanceInput {
  readonly actor: ActorContext;
  readonly resolved: ResolvedCapability;
  readonly connection: Connection;
  readonly plan: ExecutionPlan;
  readonly policy: PolicySnapshot;
  readonly context: ExecutionContext;
  readonly now?: Date;
  readonly decisionId?: string;
}

const RISK_ORDER: Record<RiskClass, number> = {
  read: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

/** Non-read operations. A plan whose effects are all reads is a read action. */
function isMutating(plan: ExecutionPlan): boolean {
  return plan.expectedEffects.some((effect) => effect.operation !== "read");
}

/**
 * Deterministic policy evaluation. Same inputs → same decision and the same
 * ordered reason codes. No randomness, no confidence scores, no clock-derived
 * branching other than the decision's own expiry stamp.
 */
export async function evaluate(input: GovernanceInput): Promise<GovernanceDecision> {
  const { actor, resolved, connection, plan, policy, context } = input;
  const now = input.now ?? new Date();

  const blocked: string[] = [];
  const approval: string[] = [];
  const allowed: string[] = [];

  // ── Identity and binding integrity ───────────────────────────────────────
  if (actor.tenantId !== plan.tenantId || resolved.tenantId !== plan.tenantId) {
    blocked.push("tenant_mismatch");
  }
  if (actor.workspaceId !== plan.workspaceId || resolved.workspaceId !== plan.workspaceId) {
    blocked.push("workspace_mismatch");
  }
  if (actor.actorId !== plan.actorId) {
    blocked.push("actor_mismatch");
  }
  if (resolved.semanticCapability.id !== plan.capabilityId) {
    blocked.push("capability_mismatch");
  }
  if (resolved.toolCapability.id !== plan.toolCapabilityId) {
    blocked.push("tool_capability_mismatch");
  }
  if (resolved.connectionId !== plan.connectionId || connection.id !== plan.connectionId) {
    blocked.push("connection_mismatch");
  }
  if (connection.tenantId !== plan.tenantId) {
    blocked.push("connection_tenant_mismatch");
  }

  // ── Capability and connection state ──────────────────────────────────────
  if (policy.blockedCapabilityIds.includes(plan.capabilityId)) {
    blocked.push("capability_blocked_by_policy");
  }
  if (!resolved.toolCapability.enabled) {
    blocked.push("tool_capability_disabled");
  }
  if (connection.status !== "healthy") {
    blocked.push(`connection_${connection.status}`);
  }
  const missingScopes = resolved.toolCapability.scopes.filter(
    (scope) => !connection.grantedScopes.includes(scope)
  );
  if (missingScopes.length > 0) {
    blocked.push("insufficient_connection_scopes");
  }

  const mutating = isMutating(plan);
  const risk = RISK_ORDER[plan.riskClass] ?? RISK_ORDER.critical;

  if (policy.blockedRiskThreshold && risk >= RISK_ORDER[policy.blockedRiskThreshold]) {
    blocked.push("risk_class_blocked_by_policy");
  }

  // ── Actor authority ──────────────────────────────────────────────────────
  const missingPermissions = policy.requiredPermissions.filter(
    (permission) => !actor.permissions.includes(permission)
  );
  if (mutating && missingPermissions.length > 0) {
    blocked.push("actor_missing_permission");
  }

  // Twin Law: a non-human actor never carries its own authority to mutate.
  if (mutating && actor.actorType !== "human") {
    approval.push("non_human_actor_requires_human_approval");
  }

  // ── Risk and reversibility ───────────────────────────────────────────────
  if (mutating && risk >= RISK_ORDER[policy.approvalRiskThreshold]) {
    approval.push("risk_class_requires_approval");
  }
  if (mutating && policy.approvalReversibilities.includes(plan.reversibility)) {
    approval.push(`reversibility_${plan.reversibility}_requires_approval`);
  }
  if (mutating && approval.length === 0) {
    approval.push("mutation_requires_approval");
  }

  if (!mutating) {
    allowed.push("read_only_capability");
  }

  // ── Single deterministic outcome ─────────────────────────────────────────
  const decision: GovernanceDecisionOutcome = blocked.length
    ? "blocked"
    : approval.length
      ? "approval_required"
      : "allowed";

  const reasonCodes = blocked.length
    ? blocked.sort()
    : approval.length
      ? approval.sort()
      : allowed.sort();

  const issuedAt = now.toISOString();
  const expiresAt =
    decision === "blocked"
      ? undefined
      : new Date(now.getTime() + policy.decisionTtlSeconds * 1000).toISOString();

  const id =
    input.decisionId ??
    `gdc_${await contentHash({
      planHash: plan.planHash,
      policySnapshotId: policy.id,
      actorId: actor.actorId,
      decision,
      reasonCodes,
      issuedAt,
      correlationId: context.correlationId,
    })}`;

  return Object.freeze({
    id,
    decision,
    reasonCodes: Object.freeze(reasonCodes),
    capabilityId: plan.capabilityId,
    toolCapabilityId: plan.toolCapabilityId,
    tenantId: plan.tenantId,
    workspaceId: plan.workspaceId,
    actorId: plan.actorId,
    policySnapshotId: policy.id,
    evidenceRequirements: Object.freeze([...policy.evidenceRequirements]),
    executionPlanId: plan.id,
    planHash: plan.planHash,
    issuedAt,
    expiresAt,
  });
}

export function isDecisionExpired(decision: GovernanceDecision, now: Date = new Date()): boolean {
  if (!decision.expiresAt) return true;
  return new Date(decision.expiresAt).getTime() <= now.getTime();
}

export function canApprove(actor: ActorContext, policy: PolicySnapshot): boolean {
  if (actor.actorType !== "human") return false;
  return actor.roles.some((role) => policy.approverRoles.includes(role));
}

export function policySnapshot(
  tenantId: string,
  overrides: Partial<Omit<PolicySnapshot, "tenantId">> = {}
): PolicySnapshot {
  const merged = { ...DEFAULT_POLICY_SNAPSHOT, ...overrides };
  return Object.freeze({
    ...merged,
    id: overrides.id ?? `pol_${tenantId}_v${merged.version}`,
    tenantId,
  });
}
