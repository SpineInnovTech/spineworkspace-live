/**
 * Governed Work → Twin → HITL → Hermes → readback → reconciliation → memory loops.
 * Pure state machine for tests and in-view observability (no side effects in reducers).
 */

export type TwinExecutionPhase =
  | "idle"
  | "evidence_loaded"
  | "proposal_prepared"
  | "awaiting_exact_version_approval"
  | "approved_exact_version"
  | "hermes_executing"
  | "source_readback"
  | "reconciled"
  | "context_refreshed"
  | "session_resumable";

export type LearningPhase =
  | "learning_candidate"
  | "learning_review"
  | "learning_publication"
  | "org_recall_permitted";

export type WorkTwinLoopEvent =
  | { type: "LOAD_EVIDENCE"; evidenceVersion: string; sourceRef: string }
  | { type: "PREPARE_PROPOSAL"; proposalId: string; planVersion: string }
  | { type: "SUBMIT_FOR_APPROVAL" }
  | { type: "APPROVE_EXACT_VERSION"; approverId: string; approvedPlanVersion: string }
  | { type: "REJECT_APPROVAL"; reason: string }
  | { type: "HERMES_DISPATCH"; executionId: string }
  | { type: "READBACK_OBSERVED"; observedVersion: string; independentSource: string }
  | { type: "RECONCILE"; matchesExpected: boolean }
  | { type: "REFRESH_CONTEXT"; bundleVersion: string }
  | { type: "RESUME_SESSION"; sessionId: string }
  | { type: "STAGE_LEARNING_CANDIDATE"; candidateId: string }
  | { type: "REVIEW_LEARNING"; reviewerId: string; decision: "approve" | "reject" }
  | { type: "PUBLISH_ORG_MEMORY"; publicationId: string; exactVersion: string }
  | { type: "PERMIT_ORG_RECALL"; recallScope: string };

export interface WorkTwinLoopState {
  executionPhase: TwinExecutionPhase;
  learningPhase: LearningPhase | null;
  evidenceVersion: string | null;
  sourceRef: string | null;
  proposalId: string | null;
  planVersion: string | null;
  approvedPlanVersion: string | null;
  executionId: string | null;
  observedVersion: string | null;
  independentSource: string | null;
  reconciled: boolean;
  contextBundleVersion: string | null;
  sessionId: string | null;
  learningCandidateId: string | null;
  orgPublicationId: string | null;
  orgRecallScope: string | null;
  blockedReason: string | null;
  transitionLog: string[];
}

export const INITIAL_WORK_TWIN_LOOP_STATE: WorkTwinLoopState = {
  executionPhase: "idle",
  learningPhase: null,
  evidenceVersion: null,
  sourceRef: null,
  proposalId: null,
  planVersion: null,
  approvedPlanVersion: null,
  executionId: null,
  observedVersion: null,
  independentSource: null,
  reconciled: false,
  contextBundleVersion: null,
  sessionId: null,
  learningCandidateId: null,
  orgPublicationId: null,
  orgRecallScope: null,
  blockedReason: null,
  transitionLog: [],
};

function logTransition(state: WorkTwinLoopState, label: string): WorkTwinLoopState {
  return { ...state, transitionLog: [...state.transitionLog, label] };
}

export function reduceWorkTwinLoop(
  state: WorkTwinLoopState,
  event: WorkTwinLoopEvent
): WorkTwinLoopState {
  switch (event.type) {
    case "LOAD_EVIDENCE":
      if (state.executionPhase !== "idle") return state;
      return logTransition(
        {
          ...state,
          executionPhase: "evidence_loaded",
          evidenceVersion: event.evidenceVersion,
          sourceRef: event.sourceRef,
          blockedReason: null,
        },
        "evidence_loaded"
      );
    case "PREPARE_PROPOSAL":
      if (state.executionPhase !== "evidence_loaded") return state;
      return logTransition(
        {
          ...state,
          executionPhase: "proposal_prepared",
          proposalId: event.proposalId,
          planVersion: event.planVersion,
        },
        "proposal_prepared"
      );
    case "SUBMIT_FOR_APPROVAL":
      if (state.executionPhase !== "proposal_prepared") return state;
      return logTransition(
        { ...state, executionPhase: "awaiting_exact_version_approval" },
        "awaiting_exact_version_approval"
      );
    case "APPROVE_EXACT_VERSION":
      if (state.executionPhase !== "awaiting_exact_version_approval") return state;
      if (event.approvedPlanVersion !== state.planVersion) {
        return logTransition(
          {
            ...state,
            blockedReason: "Approval version mismatch — plan must be re-approved.",
          },
          "approval_version_blocked"
        );
      }
      return logTransition(
        {
          ...state,
          executionPhase: "approved_exact_version",
          approvedPlanVersion: event.approvedPlanVersion,
          blockedReason: null,
        },
        "approved_exact_version"
      );
    case "REJECT_APPROVAL":
      return logTransition(
        {
          ...state,
          executionPhase: "proposal_prepared",
          blockedReason: event.reason,
        },
        "approval_rejected"
      );
    case "HERMES_DISPATCH":
      if (state.executionPhase !== "approved_exact_version") return state;
      return logTransition(
        {
          ...state,
          executionPhase: "hermes_executing",
          executionId: event.executionId,
        },
        "hermes_executing"
      );
    case "READBACK_OBSERVED":
      if (state.executionPhase !== "hermes_executing") return state;
      return logTransition(
        {
          ...state,
          executionPhase: "source_readback",
          observedVersion: event.observedVersion,
          independentSource: event.independentSource,
        },
        "source_readback"
      );
    case "RECONCILE":
      if (state.executionPhase !== "source_readback") return state;
      return logTransition(
        {
          ...state,
          executionPhase: "reconciled",
          reconciled: event.matchesExpected,
        },
        event.matchesExpected ? "reconciled" : "reconciled_mismatch"
      );
    case "REFRESH_CONTEXT":
      if (state.executionPhase !== "reconciled" || !state.reconciled) return state;
      return logTransition(
        {
          ...state,
          executionPhase: "context_refreshed",
          contextBundleVersion: event.bundleVersion,
        },
        "context_refreshed"
      );
    case "RESUME_SESSION":
      if (state.executionPhase !== "context_refreshed") return state;
      return logTransition(
        {
          ...state,
          executionPhase: "session_resumable",
          sessionId: event.sessionId,
        },
        "session_resumable"
      );
    case "STAGE_LEARNING_CANDIDATE":
      if (state.executionPhase !== "session_resumable") return state;
      return logTransition(
        {
          ...state,
          learningPhase: "learning_candidate",
          learningCandidateId: event.candidateId,
        },
        "learning_candidate"
      );
    case "REVIEW_LEARNING":
      if (state.learningPhase !== "learning_candidate") return state;
      if (event.decision === "reject") {
        return logTransition(
          { ...state, learningPhase: null, learningCandidateId: null },
          "learning_rejected"
        );
      }
      return logTransition({ ...state, learningPhase: "learning_review" }, "learning_review");
    case "PUBLISH_ORG_MEMORY":
      if (state.learningPhase !== "learning_review") return state;
      return logTransition(
        {
          ...state,
          learningPhase: "learning_publication",
          orgPublicationId: event.publicationId,
        },
        "learning_publication"
      );
    case "PERMIT_ORG_RECALL":
      if (state.learningPhase !== "learning_publication") return state;
      return logTransition(
        {
          ...state,
          learningPhase: "org_recall_permitted",
          orgRecallScope: event.recallScope,
        },
        "org_recall_permitted"
      );
    default:
      return state;
  }
}

/** Canonical happy-path events for regression tests and demo panel. */
export function buildReferenceWorkTwinHappyPath(input: {
  evidenceVersion: string;
  sourceRef: string;
  proposalId: string;
  planVersion: string;
  approverId: string;
  executionId: string;
  observedVersion: string;
  independentSource: string;
  bundleVersion: string;
  sessionId: string;
  candidateId: string;
  reviewerId: string;
  publicationId: string;
  recallScope: string;
}): WorkTwinLoopEvent[] {
  return [
    { type: "LOAD_EVIDENCE", evidenceVersion: input.evidenceVersion, sourceRef: input.sourceRef },
    { type: "PREPARE_PROPOSAL", proposalId: input.proposalId, planVersion: input.planVersion },
    { type: "SUBMIT_FOR_APPROVAL" },
    {
      type: "APPROVE_EXACT_VERSION",
      approverId: input.approverId,
      approvedPlanVersion: input.planVersion,
    },
    { type: "HERMES_DISPATCH", executionId: input.executionId },
    {
      type: "READBACK_OBSERVED",
      observedVersion: input.observedVersion,
      independentSource: input.independentSource,
    },
    { type: "RECONCILE", matchesExpected: true },
    { type: "REFRESH_CONTEXT", bundleVersion: input.bundleVersion },
    { type: "RESUME_SESSION", sessionId: input.sessionId },
    { type: "STAGE_LEARNING_CANDIDATE", candidateId: input.candidateId },
    { type: "REVIEW_LEARNING", reviewerId: input.reviewerId, decision: "approve" },
    {
      type: "PUBLISH_ORG_MEMORY",
      publicationId: input.publicationId,
      exactVersion: input.planVersion,
    },
    { type: "PERMIT_ORG_RECALL", recallScope: input.recallScope },
  ];
}

export function runWorkTwinEventSequence(events: WorkTwinLoopEvent[]): WorkTwinLoopState {
  return events.reduce(reduceWorkTwinLoop, INITIAL_WORK_TWIN_LOOP_STATE);
}
