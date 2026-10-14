/**
 * Spine Network — Agent Harness Unit & Cryptographic Verification Tests
 */

import { describe, it, expect } from "vitest";
import { createAgentHarness, canonicalJsonString, sha256Hex, hmacSign } from "./harness";

describe("Spine Network Agent Harness", () => {
  it("initializes with default customer-zero tenant and signing secret", () => {
    const harness = createAgentHarness();
    expect(harness.tenantId).toBe("iw-customer-zero");
    expect(harness.workspaceId).toBe("ws-customer-zero");
    expect(harness.receiptChain).toEqual([]);
  });

  it("Scenario 1 & 2: executes PKCE S256 host OAuth binding for ChatGPT and Claude", async () => {
    const harness = createAgentHarness();

    const chatgptBinding = await harness.bindHostOAuth({
      host: "chatgpt",
      subjectId: "usr_chatgpt_pilot_01",
      scopes: ["spine:read", "memory:read", "tenant:read"],
    });

    expect(chatgptBinding.hostType).toBe("chatgpt");
    expect(chatgptBinding.hostBindingId).toMatch(/^host_bind_chatgpt_/);
    expect(chatgptBinding.signature).toBeDefined();

    const claudeBinding = await harness.bindHostOAuth({
      host: "claude",
      subjectId: "usr_claude_pilot_01",
      scopes: ["spine:read", "memory:read", "tenant:read"],
    });

    expect(claudeBinding.hostType).toBe("claude");
    expect(claudeBinding.hostBindingId).toMatch(/^host_bind_claude_/);
    expect(claudeBinding.signature).toBeDefined();

    expect(harness.receiptChain.length).toBe(2);
  });

  it("Scenario 3: discovers capabilities matching the ratified 29 tools", async () => {
    const harness = createAgentHarness();
    const binding = await harness.bindHostOAuth({
      host: "chatgpt",
      subjectId: "usr_chatgpt_pilot_01",
    });

    const discovery = await harness.discoverCapabilities({
      hostBindingId: binding.hostBindingId,
      enableAcieRagTools: false,
    });

    expect(discovery.toolCount).toBe(29);
    expect(discovery.toolsList).toContain("get_my_continuity");
    expect(discovery.toolsList).toContain("get_active_context");
    expect(discovery.toolsList).toContain("store_in_spine");
    expect(discovery.signature).toBeDefined();
  });

  it("Scenario 4: performs Path A live host read with zero database write lag", async () => {
    const harness = createAgentHarness();
    const binding = await harness.bindHostOAuth({
      host: "chatgpt",
      subjectId: "usr_chatgpt_pilot_01",
    });

    const { data, receipt } = await harness.readLiveContext({
      hostBindingId: binding.hostBindingId,
      contextId: "ctx_q4_renewals",
    });

    expect(data.freshness).toBe("live");
    expect(data.ingestedToSpine).toBe(false);
    expect(data.contextId).toBe("ctx_q4_renewals");
    expect(receipt.action).toBe("spine.context.read");
    expect(receipt.responseHash).toBe(sha256Hex(canonicalJsonString(data)));
  });

  it("Scenario 5 & 6: executes host-mediated and Spine-managed plans with policy gating", async () => {
    const harness = createAgentHarness();
    const binding = await harness.bindHostOAuth({
      host: "chatgpt",
      subjectId: "usr_chatgpt_pilot_01",
    });

    // Host-mediated execution
    const hostMediated = await harness.executeHostMediatedPlan({
      hostBindingId: binding.hostBindingId,
      action: "salesforce.approveRenewal",
      args: { account: "Acme Corporation", amount: 45000 },
      threshold: 100000,
    });

    expect(hostMediated.policyReceipt.decision).toBe("allow");
    expect(hostMediated.providerReceipt.providerStatus).toBe(200);
    expect(hostMediated.actionReceipt.action).toBe("salesforce.approveRenewal");

    // Spine-managed execution
    const spineManaged = await harness.executeSpineManagedPlan({
      planId: "plan_acme_q4_renew",
      action: "spine.work.approve",
      args: { workItemId: "work_q4_acme" },
    });

    expect(spineManaged.policyReceipt.decision).toBe("allow");
    expect(spineManaged.actionReceipt.agent).toBe("spine-runtime-hermes");
  });

  it("Scenario 7: links sessions via Cross-Host Resume with Continuity Evidence", async () => {
    const harness = createAgentHarness();
    const chatgpt = await harness.bindHostOAuth({
      host: "chatgpt",
      subjectId: "usr_pilot_shared",
    });
    const claude = await harness.bindHostOAuth({
      host: "claude",
      subjectId: "usr_pilot_shared",
    });

    const resume = await harness.resumeCrossHost({
      originHostBindingId: chatgpt.hostBindingId,
      destinationHostBindingId: claude.hostBindingId,
      workItemId: "work_q4_acme",
      contextId: "ctx_q4_renewals",
    });

    expect(resume.evidence.continuityState).toBe("resumed");
    expect(resume.evidence.originHostBindingId).toBe(chatgpt.hostBindingId);
    expect(resume.evidence.destinationHostBindingId).toBe(claude.hostBindingId);
    expect(resume.evidence.workItemId).toBe("work_q4_acme");
    expect(resume.evidence.signature).toBeDefined();
  });

  it("Scenario 8: executes ACIE RAG ingestion and hybrid search", async () => {
    const harness = createAgentHarness({ enableAcieRagTools: true });

    const ingest = await harness.executeRagOperation({
      op: "ingest",
      document: {
        id: "doc_test_contract",
        title: "Test Contract",
        text: "Section 1: Data Sovereignty",
      },
    });

    expect(ingest.ingestionReceipt?.state).toBe("indexed");
    expect(ingest.ingestionReceipt?.contentHash).toBe(sha256Hex("Section 1: Data Sovereignty"));

    const search = await harness.executeRagOperation({
      op: "search",
      query: "Data Sovereignty",
    });

    expect(search.searchReceipt?.hitsCount).toBeGreaterThan(0);
    expect(search.searchReceipt?.hits[0].title).toBe("Frankfurt Data Sovereignty");
  });

  it("Scenario 9 & 10: enforces negative security drills (HTTP 401 & Policy Deny)", async () => {
    const harness = createAgentHarness();

    const invalidToken = await harness.executeNegativeSecurityDrill("invalid_token");
    expect(invalidToken.status).toBe("blocked");
    expect((invalidToken.receipt as any).errorType).toBe("401");

    const forbidden = await harness.executeNegativeSecurityDrill("forbidden_action");
    expect(forbidden.status).toBe("blocked");
    expect((forbidden.receipt as any).decision).toBe("deny");
  });

  it("cryptographically verifies receipt chain integrity and catches tampering", async () => {
    const harness = createAgentHarness();
    const binding = await harness.bindHostOAuth({
      host: "chatgpt",
      subjectId: "usr_pilot",
    });
    await harness.readLiveContext({
      hostBindingId: binding.hostBindingId,
      contextId: "ctx_q4_renewals",
    });
    await harness.executeHostMediatedPlan({
      hostBindingId: binding.hostBindingId,
      action: "salesforce.approveRenewal",
      args: { amount: 1000 },
    });

    // Verification on untampered chain
    const check1 = harness.verifyReceiptChainIntegrity();
    expect(check1.valid).toBe(true);
    expect(check1.verifiedReceiptsCount).toBe(3);
    expect(check1.errors).toEqual([]);

    // Tampering test: modify a receipt in the middle
    (harness.receiptChain[1] as any).decision = "deny";
    const check2 = harness.verifyReceiptChainIntegrity();
    expect(check2.valid).toBe(false);
    expect(check2.errors.length).toBeGreaterThan(0);
  });

  it("runs all 10 scenarios in sequence and generates a complete execution report", async () => {
    const harness = createAgentHarness();
    const report = await harness.runAllScenarios();

    expect(report.harnessVersion).toBe("1.2.0-s6");
    expect(report.testsTotal).toBe(10);
    expect(report.testsPassed).toBe(10);
    expect(report.testsFailed).toBe(0);
    expect(report.receiptChain.length).toBeGreaterThanOrEqual(7);
    expect(report.chainDigest).toBeDefined();

    const integrity = harness.verifyReceiptChainIntegrity();
    expect(integrity.valid).toBe(true);
  });
});
