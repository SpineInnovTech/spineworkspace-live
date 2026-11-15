/**
 * Onboarding state machine — pure, framework-free.
 *
 * Governs progress through the canon sequence (see ./steps.ts). Validity of a
 * step's form input is supplied by the owning UI; the machine tracks
 * completion, skips, reachability, and submission. All transitions are
 * total functions — invalid actions are ignored, never thrown.
 */

import { ONBOARDING_STEP_ORDER, onboardingStepMeta, type OnboardingStepId } from "./steps";

export interface OnboardingStepRecord {
  completed: boolean;
  skipped: boolean;
}

export interface OnboardingMachineState {
  /** Index into ONBOARDING_STEP_ORDER for the step being shown. */
  index: number;
  steps: Record<OnboardingStepId, OnboardingStepRecord>;
  /** Highest index the user has advanced to — bounds `goto`. */
  maxReachedIndex: number;
  submitted: boolean;
}

export type OnboardingAction =
  | { type: "complete"; step: OnboardingStepId }
  | { type: "skip"; step: OnboardingStepId }
  | { type: "invalidate"; step: OnboardingStepId }
  | { type: "next" }
  | { type: "back" }
  | { type: "goto"; step: OnboardingStepId }
  | { type: "restore"; state: OnboardingMachineState }
  | { type: "submit" };

function emptyRecords(): Record<OnboardingStepId, OnboardingStepRecord> {
  return ONBOARDING_STEP_ORDER.reduce(
    (acc, id) => {
      acc[id] = { completed: false, skipped: false };
      return acc;
    },
    {} as Record<OnboardingStepId, OnboardingStepRecord>
  );
}

export function createOnboardingState(): OnboardingMachineState {
  return {
    index: 0,
    steps: emptyRecords(),
    maxReachedIndex: 0,
    submitted: false,
  };
}

export function currentStepId(state: OnboardingMachineState): OnboardingStepId {
  return ONBOARDING_STEP_ORDER[state.index];
}

function stepIndex(id: OnboardingStepId): number {
  const index = ONBOARDING_STEP_ORDER.indexOf(id);
  return index === -1 ? 0 : index;
}

function isCurrentStep(state: OnboardingMachineState, step: OnboardingStepId): boolean {
  return state.index === stepIndex(step);
}

/** A step may advance when completed, or skipped when the canon allows it. */
function canAdvance(state: OnboardingMachineState, id: OnboardingStepId): boolean {
  const record = state.steps[id];
  if (!record) return false;
  return record.completed || (record.skipped && onboardingStepMeta(id).skippable);
}

export function onboardingReducer(
  state: OnboardingMachineState,
  action: OnboardingAction
): OnboardingMachineState {
  switch (action.type) {
    case "complete": {
      if (!isCurrentStep(state, action.step) || state.submitted) return state;
      return {
        ...state,
        steps: {
          ...state.steps,
          [action.step]: { completed: true, skipped: false },
        },
      };
    }

    case "skip": {
      if (!isCurrentStep(state, action.step) || state.submitted) return state;
      if (!onboardingStepMeta(action.step).skippable) return state;
      return {
        ...state,
        steps: {
          ...state.steps,
          [action.step]: { completed: false, skipped: true },
        },
      };
    }

    case "invalidate": {
      if (state.submitted) return state;
      const record = state.steps[action.step];
      if (!record || !record.completed) return state;
      return {
        ...state,
        steps: {
          ...state.steps,
          [action.step]: { completed: false, skipped: false },
        },
      };
    }

    case "next": {
      if (state.submitted) return state;
      const id = currentStepId(state);
      if (!canAdvance(state, id)) return state;
      if (state.index >= ONBOARDING_STEP_ORDER.length - 1) return state;
      const index = state.index + 1;
      return {
        ...state,
        index,
        maxReachedIndex: Math.max(state.maxReachedIndex, index),
      };
    }

    case "back": {
      if (state.submitted) return state;
      return { ...state, index: Math.max(0, state.index - 1) };
    }

    case "goto": {
      if (state.submitted) return state;
      const target = stepIndex(action.step);
      if (target > state.maxReachedIndex) return state;
      return { ...state, index: target };
    }

    case "restore": {
      // Hydrate from the persisted onboarding record (signed server state).
      // Built via resumeOnboarding, so gating fields are consistent by
      // construction; a submitted machine is never reopened.
      if (state.submitted) return state;
      return action.state;
    }

    case "submit": {
      const lastIndex = ONBOARDING_STEP_ORDER.length - 1;
      if (state.index !== lastIndex || state.submitted) return state;
      const lastId = ONBOARDING_STEP_ORDER[lastIndex];
      if (!canAdvance(state, lastId)) return state;
      return { ...state, submitted: true };
    }

    default:
      return state;
  }
}

/** Whether a stepper dot / summary row may navigate to this step. */
export function isStepUnlocked(state: OnboardingMachineState, step: OnboardingStepId): boolean {
  return stepIndex(step) <= state.maxReachedIndex && !state.submitted;
}

/**
 * Build a resumable state from persisted server-side completions (Phase 2).
 * Unknown or out-of-order ids are ignored; the flow resumes at the first
 * incomplete step.
 */
export function resumeOnboarding(completedSteps: OnboardingStepId[]): OnboardingMachineState {
  const state = createOnboardingState();
  for (const id of completedSteps) {
    if (!ONBOARDING_STEP_ORDER.includes(id)) continue;
    state.steps[id] = { completed: true, skipped: false };
  }
  // Resume at the first step that can not advance.
  const firstIncomplete = ONBOARDING_STEP_ORDER.findIndex((id) => !canAdvance(state, id));
  state.index = firstIncomplete === -1 ? ONBOARDING_STEP_ORDER.length - 1 : firstIncomplete;
  state.maxReachedIndex = state.index;
  return state;
}

export function onboardingProgress(state: OnboardingMachineState): {
  done: number;
  total: number;
} {
  const done = ONBOARDING_STEP_ORDER.filter((id) => canAdvance(state, id)).length;
  return { done, total: ONBOARDING_STEP_ORDER.length };
}
