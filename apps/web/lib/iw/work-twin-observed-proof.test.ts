import { describe, expect, it } from "vitest";

import { runObservedWorkTwinProof } from "./work-twin-observed-proof";

describe("runObservedWorkTwinProof", () => {
  it("submits handoff prepare when gateway returns requires_approval", async () => {
    let prepareCalled = false;
    const result = await runObservedWorkTwinProof({
      workId: "work:1",
      fetchPropose: async () => ({
        ok: true,
        status: 200,
        body: {
          proposal: {
            proposal_id: "prop-live-1",
            governance: { approval: "requires_approval" },
            prepare_body: { package_id: "pkg-1" },
          },
        },
      }),
      submitPrepare: async () => {
        prepareCalled = true;
        return { ok: true, status: 200 };
      },
    });

    expect(prepareCalled).toBe(true);
    expect(result.handoffSubmitted).toBe(true);
    expect(result.loopState.learningPhase).toBe("org_recall_permitted");
    expect(result.gatewayNote).toMatch(/prop-live-1/);
  });

  it("closes reference loop when gateway is unauthorized", async () => {
    const result = await runObservedWorkTwinProof({
      workId: "work:1",
      fetchPropose: async () => ({ ok: false, status: 401, body: { error: "authentication_required" } }),
    });
    expect(result.loopState.executionPhase).toBe("session_resumable");
    expect(result.gatewayNote).toMatch(/authentication_required/);
  });
});
