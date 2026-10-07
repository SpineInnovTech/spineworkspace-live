import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchParticipation, fetchWork } = vi.hoisted(() => ({
  fetchParticipation: vi.fn(),
  fetchWork: vi.fn(),
}));

vi.mock("@/lib/agents/agent-durable-gateway", () => ({
  fetchAgentParticipationFromBrain: fetchParticipation,
}));

vi.mock("@/lib/spine-work-write", () => ({
  fetchSpineWorkRow: fetchWork,
}));

import {
  assertNoForeignEvidenceRefs,
  deriveAgentRunOutcome,
  resolveStagingOutcomeStatus,
  verifyParticipationForSession,
} from "./agent-staging-authority";

describe("agent-staging-authority", () => {
  it("rejects client evidence refs", () => {
    expect(assertNoForeignEvidenceRefs({ evidence_refs: ["memory:foreign"] }).ok).toBe(false);
    expect(assertNoForeignEvidenceRefs({ evidence_ref: "x" }).ok).toBe(false);
    expect(assertNoForeignEvidenceRefs({}).ok).toBe(true);
  });

  it("derives failed/partial/succeeded outcomes", () => {
    expect(
      deriveAgentRunOutcome({
        proposalPresent: false,
        prepareError: "gateway",
        durableRegistrationOk: null,
        memoryStageError: null,
      })
    ).toBe("failed");

    expect(
      deriveAgentRunOutcome({
        proposalPresent: true,
        prepareError: "handoff",
        durableRegistrationOk: true,
        memoryStageError: null,
      })
    ).toBe("partial");

    expect(
      deriveAgentRunOutcome({
        proposalPresent: true,
        prepareError: null,
        durableRegistrationOk: true,
        memoryStageError: null,
      })
    ).toBe("partial");
  });

  it("does not treat forged client outcome as verified staging status", () => {
    const resolved = resolveStagingOutcomeStatus({
      clientAsserted: "succeeded",
      derived: null,
    });
    expect(resolved.outcomeStatus).toBe("partial");
    expect(resolved.userAssertedOutcome).toBe("succeeded");
  });

  describe("verifyParticipationForSession", () => {
    beforeEach(() => {
      fetchParticipation.mockReset();
      fetchWork.mockReset();
    });

    it("rejects participation owned by a different actor", async () => {
      fetchParticipation.mockResolvedValue({
        ok: true,
        status: 200,
        record: {
          participation: { actorId: "usr_owner", workId: "work-1" },
          durable_objects: { tenantBrainInstanceKey: "tnt_1" },
        },
      });
      fetchWork.mockResolvedValue({
        status: 200,
        tenantId: "tnt_1",
        row: { tenant_id: "tnt_1" },
      });

      const result = await verifyParticipationForSession({
        bearer: "Bearer tok",
        tenantId: "tnt_1",
        userId: "usr_other",
        correlationId: "corr",
        participationId: "part-1",
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe("participation_actor_mismatch");
      }
    });
  });
});
