import { describe, expect, it } from "vitest";

import {
  INITIAL_WORK_TWIN_LOOP_STATE,
  buildReferenceWorkTwinHappyPath,
  reduceWorkTwinLoop,
  runWorkTwinEventSequence,
} from "./work-twin-execution-loop";

describe("work-twin-execution-loop", () => {
  it("closes execution loop through session resumption with exact-version approval", () => {
    const events = buildReferenceWorkTwinHappyPath({
      evidenceVersion: "ev-1",
      sourceRef: "source:a",
      proposalId: "p1",
      planVersion: "plan-1",
      approverId: "u1",
      executionId: "x1",
      observedVersion: "obs-1",
      independentSource: "crm",
      bundleVersion: "ctx-2",
      sessionId: "sess-1",
      candidateId: "c1",
      reviewerId: "r1",
      publicationId: "pub-1",
      recallScope: "org:playbook",
    }).slice(0, 9);

    const state = runWorkTwinEventSequence(events);
    expect(state.executionPhase).toBe("session_resumable");
    expect(state.approvedPlanVersion).toBe("plan-1");
    expect(state.reconciled).toBe(true);
    expect(state.transitionLog).toContain("hermes_executing");
    expect(state.transitionLog).toContain("source_readback");
  });

  it("blocks dispatch when approved plan version differs from proposal", () => {
    let state = INITIAL_WORK_TWIN_LOOP_STATE;
    state = reduceWorkTwinLoop(state, {
      type: "LOAD_EVIDENCE",
      evidenceVersion: "ev-1",
      sourceRef: "s",
    });
    state = reduceWorkTwinLoop(state, {
      type: "PREPARE_PROPOSAL",
      proposalId: "p1",
      planVersion: "plan-1",
    });
    state = reduceWorkTwinLoop(state, { type: "SUBMIT_FOR_APPROVAL" });
    state = reduceWorkTwinLoop(state, {
      type: "APPROVE_EXACT_VERSION",
      approverId: "u1",
      approvedPlanVersion: "plan-2",
    });
    expect(state.executionPhase).toBe("awaiting_exact_version_approval");
    expect(state.blockedReason).toMatch(/version mismatch/i);
  });

  it("runs learning candidate through permitted organizational recall", () => {
    const state = runWorkTwinEventSequence(
      buildReferenceWorkTwinHappyPath({
        evidenceVersion: "ev-1",
        sourceRef: "source:a",
        proposalId: "p1",
        planVersion: "plan-1",
        approverId: "u1",
        executionId: "x1",
        observedVersion: "obs-1",
        independentSource: "crm",
        bundleVersion: "ctx-2",
        sessionId: "sess-1",
        candidateId: "c1",
        reviewerId: "r1",
        publicationId: "pub-1",
        recallScope: "org:playbook",
      })
    );
    expect(state.learningPhase).toBe("org_recall_permitted");
    expect(state.orgPublicationId).toBe("pub-1");
    expect(state.orgRecallScope).toBe("org:playbook");
  });
});
