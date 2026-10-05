import { describe, expect, it } from "vitest";

import {
  assertNoForeignEvidenceRefs,
  deriveAgentRunOutcome,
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
    ).toBe("succeeded");
  });
});
