export interface ApprovalPlanReview {
  planId: string;
  planHash: string;
  capabilityId: string;
  toolCapabilityId: string;
  risk: string;
  reversibility: string;
  createdAt: string;
  effects: { operation: string; targetType: string; targetId?: string; description: string }[];
}

export function isApprovalPlanId(value: string): boolean {
  return /^xpl_[\w-]{1,150}$/.test(value);
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
function text(value: unknown, maxLength = 1_000): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxLength;
}

/** Accept only the documented read-only projection, never an owner's raw plan. */
export function parseApprovalReview(
  value: unknown,
  expected: { tenantId: string; workspaceId: string; planId: string }
): ApprovalPlanReview | null {
  const body = record(value);
  const scope = record(body?.scope);
  const review = record(body?.review);
  if (
    body?.mode !== "review_only" ||
    scope?.tenantId !== expected.tenantId ||
    scope.workspaceId !== expected.workspaceId ||
    review?.planId !== expected.planId ||
    !isApprovalPlanId(expected.planId) ||
    typeof review.planHash !== "string" ||
    !/^[a-f0-9]{64}$/.test(review.planHash) ||
    !text(review.capabilityId) ||
    !text(review.toolCapabilityId) ||
    !text(review.risk) ||
    !["read", "low", "medium", "high", "critical"].includes(review.risk) ||
    !text(review.reversibility) ||
    !["reversible", "compensatable", "irreversible"].includes(review.reversibility) ||
    !text(review.createdAt) ||
    !Number.isFinite(Date.parse(review.createdAt)) ||
    !Array.isArray(review.effects) ||
    review.effects.length > 100
  )
    return null;
  const effects: ApprovalPlanReview["effects"] = [];
  for (const value of review.effects) {
    const effect = record(value);
    if (
      !text(effect?.operation) ||
      !["create", "update", "delete", "send", "transition", "read"].includes(effect.operation) ||
      !text(effect.targetType) ||
      !text(effect.description, 2_000) ||
      (effect.targetId !== undefined && !text(effect.targetId))
    )
      return null;
    effects.push({
      operation: effect.operation,
      targetType: effect.targetType,
      description: effect.description,
      ...(typeof effect.targetId === "string" ? { targetId: effect.targetId } : {}),
    });
  }
  return {
    planId: expected.planId,
    planHash: review.planHash,
    capabilityId: review.capabilityId,
    toolCapabilityId: review.toolCapabilityId,
    risk: review.risk,
    reversibility: review.reversibility,
    createdAt: review.createdAt,
    effects,
  };
}
