import type { Proposal, ProposedAction } from "./types";

const ACTION_TYPES = new Set<ProposedAction["type"]>([
  "memory_update",
  "signal_review",
  "objective_check",
  "governance_action",
  "act_dispatch",
]);

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function resolveActionType(value: unknown): ProposedAction["type"] {
  if (typeof value === "string" && ACTION_TYPES.has(value as ProposedAction["type"])) {
    return value as ProposedAction["type"];
  }
  return "act_dispatch";
}

/**
 * Map MCP / D1 proposal.list rows (and nested Twin Proposal shapes) into the
 * Proposal contract expected by dispatchApproved. Refuses twin-auto approval by
 * leaving approvedBy unset when the reviewer is twin-auto.
 */
export function mapApprovedProposalPayload(raw: unknown): Proposal | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const nestedAction =
    row.action && typeof row.action === "object"
      ? (row.action as Record<string, unknown>)
      : undefined;

  const id = asNonEmptyString(row.id) ?? asNonEmptyString(row.proposal_id);
  if (!id) return null;

  const statusRaw = asNonEmptyString(row.status) ?? "approved";
  if (statusRaw !== "approved") return null;

  const approvedByCandidate =
    asNonEmptyString(row.approvedBy) ??
    asNonEmptyString(row.approved_by) ??
    asNonEmptyString(row.reviewed_by);
  const approvedBy =
    approvedByCandidate && approvedByCandidate !== "twin-auto" ? approvedByCandidate : undefined;

  const governPlanId =
    asNonEmptyString(row.governPlanId) ?? asNonEmptyString(row.govern_plan_id) ?? id;

  const actionId =
    asNonEmptyString(nestedAction?.id) ?? asNonEmptyString(row.action_id) ?? `${id}-action`;
  const actionType = resolveActionType(nestedAction?.type ?? row.type ?? row.action_type);
  const target =
    asNonEmptyString(nestedAction?.target) ??
    asNonEmptyString(row.target) ??
    asNonEmptyString(row.originating_entity_type) ??
    asNonEmptyString(row.capability_id) ??
    "unknown";
  const reasoning =
    asNonEmptyString(nestedAction?.reasoning) ??
    asNonEmptyString(row.reasoning) ??
    asNonEmptyString(row.reasoning_summary) ??
    asNonEmptyString(row.action_description) ??
    "Approved proposal dispatch";

  const action: ProposedAction = {
    id: actionId,
    type: actionType,
    target,
    reasoning,
    impact: asNonEmptyString(nestedAction?.impact) ?? asNonEmptyString(row.impact) ?? "pending",
    risk: asNonEmptyString(nestedAction?.risk) ?? asNonEmptyString(row.risk) ?? "unknown",
    requiresApproval: true,
    suggestedApprover: "founder",
    workId:
      asNonEmptyString(nestedAction?.workId) ??
      asNonEmptyString(row.work_id) ??
      asNonEmptyString(row.workId),
    goalId:
      asNonEmptyString(nestedAction?.goalId) ??
      asNonEmptyString(row.goal_id) ??
      asNonEmptyString(row.goalId),
    kpiId:
      asNonEmptyString(nestedAction?.kpiId) ??
      asNonEmptyString(row.kpi_id) ??
      asNonEmptyString(row.kpiId),
    capabilityId:
      asNonEmptyString(nestedAction?.capabilityId) ??
      asNonEmptyString(row.capability_id) ??
      asNonEmptyString(row.capabilityId) ??
      target,
    accountId:
      asNonEmptyString(nestedAction?.accountId) ??
      asNonEmptyString(row.account_id) ??
      asNonEmptyString(row.accountId),
  };

  return {
    id,
    action,
    status: "approved",
    createdAt:
      asNonEmptyString(row.createdAt) ??
      asNonEmptyString(row.created_at) ??
      new Date().toISOString(),
    approvedBy,
    approvedAt:
      asNonEmptyString(row.approvedAt) ??
      asNonEmptyString(row.approved_at) ??
      asNonEmptyString(row.reviewed_at),
    governPlanId,
    authority: "govern",
  };
}
