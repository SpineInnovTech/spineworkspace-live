import { describe, expect, it } from "vitest";

import { ONBOARDING_STEP_ORDER } from "./steps";
import {
  createOnboardingState,
  currentStepId,
  isStepUnlocked,
  onboardingProgress,
  onboardingReducer,
  resumeOnboarding,
  type OnboardingMachineState,
} from "./state-machine";

function completeUpTo(state: OnboardingMachineState, stepId: string): OnboardingMachineState {
  // Advance through every step before `stepId`, completing each.
  let next = state;
  for (const id of ONBOARDING_STEP_ORDER) {
    if (id === stepId) break;
    next = onboardingReducer(next, { type: "complete", step: id });
    next = onboardingReducer(next, { type: "next" });
  }
  return next;
}

describe("onboarding state machine", () => {
  it("starts at identity with no completions", () => {
    const state = createOnboardingState();
    expect(currentStepId(state)).toBe("identity");
    expect(state.index).toBe(0);
    expect(state.submitted).toBe(false);
  });

  it("advances only when the current step is completed", () => {
    let state = createOnboardingState();
    // next without completion is a no-op
    const blocked = onboardingReducer(state, { type: "next" });
    expect(blocked).toBe(state);

    state = onboardingReducer(state, { type: "complete", step: "identity" });
    state = onboardingReducer(state, { type: "next" });
    expect(currentStepId(state)).toBe("organization");
    expect(state.maxReachedIndex).toBe(1);
  });

  it("allows skipping only skippable steps", () => {
    let state = completeUpTo(createOnboardingState(), "connect");
    expect(currentStepId(state)).toBe("connect");

    state = onboardingReducer(state, { type: "skip", step: "connect" });
    state = onboardingReducer(state, { type: "next" });
    expect(currentStepId(state)).toBe("resolve");

    // identity is not skippable — completing up to it keeps us on identity,
    // and a skip attempt is a no-op there.
    let identityState = createOnboardingState();
    identityState = onboardingReducer(identityState, { type: "skip", step: "identity" });
    expect(identityState.steps.identity.skipped).toBe(false);
    expect(onboardingReducer(identityState, { type: "next" })).toBe(identityState);
  });

  it("rejects actions for non-current steps", () => {
    let state = createOnboardingState();
    state = onboardingReducer(state, { type: "complete", step: "workspace-ready" });
    expect(state.steps["workspace-ready"].completed).toBe(false);
  });

  it("goes back and allows goto within reached range only", () => {
    let state = completeUpTo(createOnboardingState(), "connect");
    state = onboardingReducer(state, { type: "complete", step: "connect" });
    state = onboardingReducer(state, { type: "next" }); // discover

    const back = onboardingReducer(state, { type: "back" });
    expect(currentStepId(back)).toBe("connect");

    // goto to a reached step works
    const gotoOrg = onboardingReducer(back, { type: "goto", step: "organization" });
    expect(currentStepId(gotoOrg)).toBe("organization");

    // goto beyond reached range is ignored
    const gotoFuture = onboardingReducer(gotoOrg, { type: "goto", step: "workspace-ready" });
    expect(gotoFuture).toBe(gotoOrg);
  });

  it("invalidates a completed step for edits", () => {
    let state = completeUpTo(createOnboardingState(), "connect");
    state = onboardingReducer(state, { type: "invalidate", step: "identity" });
    expect(state.steps.identity.completed).toBe(false);
  });

  it("submits only on the last completed step and locks afterwards", () => {
    let state = createOnboardingState();
    // submit early is a no-op
    expect(onboardingReducer(state, { type: "submit" })).toBe(state);

    // complete everything
    for (const id of ONBOARDING_STEP_ORDER) {
      state = onboardingReducer(state, { type: "complete", step: id });
      if (currentStepId(state) !== id) continue; // already advanced below
      if (ONBOARDING_STEP_ORDER.indexOf(id) < ONBOARDING_STEP_ORDER.length - 1) {
        state = onboardingReducer(state, { type: "next" });
      }
    }
    expect(currentStepId(state)).toBe("workspace-ready");

    const submitted = onboardingReducer(state, { type: "submit" });
    expect(submitted.submitted).toBe(true);

    // post-submit everything is locked
    expect(onboardingReducer(submitted, { type: "next" })).toBe(submitted);
    expect(onboardingReducer(submitted, { type: "goto", step: "identity" })).toBe(submitted);
  });

  it("reports progress and step unlocking", () => {
    const state = completeUpTo(createOnboardingState(), "connect");
    // identity, organization, work-profile, and connect completed
    expect(onboardingProgress(state)).toEqual({ done: 4, total: 10 });
    expect(isStepUnlocked(state, "identity")).toBe(true);
    expect(isStepUnlocked(state, "organization")).toBe(true);
    expect(isStepUnlocked(state, "workspace-ready")).toBe(false);
  });

  it("resumes at the first incomplete step from persisted completions", () => {
    const state = resumeOnboarding(["identity", "organization"]);
    expect(currentStepId(state)).toBe("work-profile");
    expect(state.maxReachedIndex).toBe(2);

    // all completed → resume at last step
    const allState = resumeOnboarding([...ONBOARDING_STEP_ORDER]);
    expect(currentStepId(allState)).toBe("workspace-ready");

    // unknown ids are ignored
    const withJunk = resumeOnboarding(["identity", "bogus-step" as never]);
    expect(currentStepId(withJunk)).toBe("organization");
  });
});
