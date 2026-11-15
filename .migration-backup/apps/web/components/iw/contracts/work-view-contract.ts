/**
 * Target view contract for every authorized Work row (see
 * docs/engineering/SpineWorkspace-Domain-Work-and-Twin-Loops.md).
 *
 * Twin is contextual inside each Work view — not separate sidebar groups.
 */

export const WORK_VIEW_CONTRACT_DIMENSIONS = [
  "source-grounded-facts",
  "business-context",
  "twin-understanding",
  "suggestion",
  "proposal",
  "evidence",
  "approval",
  "action",
  "outcome",
  "continuity",
  "memory-promotion",
] as const;

export type WorkViewContractDimension = (typeof WORK_VIEW_CONTRACT_DIMENSIONS)[number];

export type WorkViewContractLabels = Record<WorkViewContractDimension, string>;

/** Human labels for UI regions and acceptance checklists. */
export const WORK_VIEW_CONTRACT_LABELS: WorkViewContractLabels = {
  "source-grounded-facts": "Source-grounded facts",
  "business-context": "Business context",
  "twin-understanding": "Twin understanding",
  suggestion: "Suggestion",
  proposal: "Proposal",
  evidence: "Evidence",
  approval: "Approval",
  action: "Action",
  outcome: "Outcome",
  continuity: "Continuity",
  "memory-promotion": "Memory promotion",
};
