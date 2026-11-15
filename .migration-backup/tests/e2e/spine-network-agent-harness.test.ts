/**
 * End-to-End Test Suite: Spine Network Agent Harness
 *
 * Exercises all 10 acceptance criteria defined in the Agent Harness Specification:
 * 1. Host OAuth Binding (ChatGPT)
 * 2. Host OAuth Binding (Claude)
 * 3. Capability Discovery (ChatGPT)
 * 4. Live Host Context Read (Path A)
 * 5. ApprovePlan (Host-mediated Path A)
 * 6. ApprovePlan (Spine-managed Path B)
 * 7. Cross-Host Resume (ChatGPT -> Claude)
 * 8. RAG Ingestion & Hybrid Search (ACIE Path C)
 * 9. Negative: Invalid Token (HTTP 401)
 * 10. Negative: Forbidden Action (Policy Deny)
 */

import { describe, it, expect } from "vitest";
import { createAgentHarness } from "../../packages/spine-network/src/harness";

describe("E2E: Spine Network Agent Harness", () => {
  it("executes all 10 live acceptance scenarios and generates unforgeable receipt chain", async () => {
    const harness = createAgentHarness({
      tenantId: "iw-customer-zero",
      workspaceId: "ws-customer-zero",
      enableAcieRagTools: true,
    });

    const report = await harness.runAllScenarios();

    expect(report.harnessVersion).toBe("1.2.0-s6");
    expect(report.testsTotal).toBe(10);
    expect(report.testsPassed).toBe(10);
    expect(report.testsFailed).toBe(0);

    // Cryptographic audit of receipt chain
    const integrity = harness.verifyReceiptChainIntegrity();
    expect(integrity.valid).toBe(true);
    expect(integrity.verifiedReceiptsCount).toBe(9);
    expect(integrity.errors).toEqual([]);
    expect(report.chainDigest).toBeDefined();
  });
});
