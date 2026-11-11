import { parseApprovalOutcome, reviewableActionInput, type ApprovalOutcome, type ReviewJson } from "@spineworkspace/contracts";
import { parseApprovalReview, type ApprovalPlanReview } from "./approval-review";

export interface ApprovalWorkflow {
  review: ApprovalPlanReview;
  outcome: ApprovalOutcome;
  inputReview: { available: false } | { available: true; value: ReviewJson };
}

export function parseApprovalWorkflow(value: unknown, expected: { tenantId: string; workspaceId: string; planId: string }): ApprovalWorkflow | null {
  const review = parseApprovalReview(value, expected);
  if (!review || !value || typeof value !== "object" || !("outcome" in value) || !("inputReview" in value)) return null;
  const outcome = parseApprovalOutcome(value.outcome, { ...expected, planHash: review.planHash });
  const input = value.inputReview;
  if (!outcome || !input || typeof input !== "object" || !("available" in input)) return null;
  if (input.available === false) return { review, outcome, inputReview: { available: false } };
  if (input.available !== true || !("value" in input)) return null;
  const safe = reviewableActionInput(input.value);
  return safe === undefined ? null : { review, outcome, inputReview: { available: true, value: safe } };
}
