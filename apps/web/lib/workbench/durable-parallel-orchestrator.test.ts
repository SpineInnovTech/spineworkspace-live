import { describe, expect, it } from "vitest";
import {
  DurableParallelOrchestrator,
  executeMultiPathAccountSuccessWorkflow,
} from "./durable-parallel-orchestrator";

describe("DurableParallelOrchestrator & Milestone S6 Multi-Path Verification", () => {
  it("manages participant leases, heartbeats, and tolerates agent disconnection/timeout", () => {
    const orchestrator = new DurableParallelOrchestrator("work_renewal_01", "tenant_alpha");

    // Grant 100ms lease to ChatGPT agent
    const lease = orchestrator.grantLease("chatgpt_agent", 100, 20);
    expect(lease.status).toBe("active");
    expect(orchestrator.getState().status).toBe("executing");

    // Heartbeat extends lease
    const heartbeatOk = orchestrator.recordHeartbeat("chatgpt_agent", 500);
    expect(heartbeatOk).toBe(true);

    // Simulate time elapsed past expiration
    const now = Date.now() + 1000;
    const disconnected = orchestrator.checkAndHandleDisconnections(now);
    expect(disconnected).toContain("chatgpt_agent");

    const state = orchestrator.getState();
    expect(state.leases["chatgpt_agent"].status).toBe("expired");
    expect(state.status).toBe("paused");
    expect(state.resilienceAuditLog.some((e) => e.kind === "disconnection_tolerated")).toBe(true);
  });

  it("recovers from host session expiration without resetting work version or context", () => {
    const orchestrator = new DurableParallelOrchestrator("work_renewal_02", "tenant_alpha", {
      initialData: "preserved",
    });
    orchestrator.grantLease("claude_agent");

    // Apply contribution to advance version to 2
    orchestrator.applyContribution({
      contributionId: "c1",
      participantId: "claude_agent",
      participantName: "Claude",
      timestamp: new Date().toISOString(),
      patch: { clause14Approved: true },
      summary: "Approved clause 14",
      evidenceRefs: ["ref_1"],
      concurrencyVersion: 1,
    });
    expect(orchestrator.getState().currentVersion).toBe(2);

    // Host session expires -> recover with refreshed token
    const recovery = orchestrator.recoverHostSessionExpiration("claude_agent", "new_oauth_session_token_xyz");
    expect(recovery.recovered).toBe(true);
    expect(recovery.currentVersion).toBe(2); // Invariant: Version preserved

    const state = orchestrator.getState();
    expect(state.leases["claude_agent"].status).toBe("active");
    expect(state.resilienceAuditLog.some((e) => e.kind === "session_refreshed")).toBe(true);
  });

  it("enforces idempotency on execution requests and prevents duplicate execution", async () => {
    const orchestrator = new DurableParallelOrchestrator("work_renewal_03", "tenant_alpha");
    let executionCount = 0;

    const executeOnce = async () => {
      return orchestrator.executeWithIdempotency("key_crm_update_acme", async () => {
        executionCount += 1;
        return { success: true, updatedField: "stage" };
      });
    };

    // First call executes function
    const firstRun = await executeOnce();
    expect(firstRun.deduplicated).toBe(false);
    expect(executionCount).toBe(1);

    // Second call with same idempotency key deduplicates and returns existing receipt
    const secondRun = await executeOnce();
    expect(secondRun.deduplicated).toBe(true);
    expect(secondRun.receiptId).toBe(firstRun.receiptId);
    expect(executionCount).toBe(1); // Invariant: Function was NOT called twice
    expect(orchestrator.getState().resilienceAuditLog.some((e) => e.kind === "duplicate_deduplicated")).toBe(true);
  });

  it("quarantines conflicting writes with rollback snapshots while auto-merging non-overlapping patches", () => {
    const orchestrator = new DurableParallelOrchestrator("work_renewal_04", "tenant_alpha", {
      healthScore: 84,
      slaStatus: "pending",
    });

    // 1. Non-overlapping patch based on version 1 merges safely
    const cleanContribution = orchestrator.applyContribution({
      contributionId: "c_email",
      participantId: "chatgpt_agent",
      participantName: "ChatGPT",
      timestamp: new Date().toISOString(),
      patch: { emailConfirmation: "received" }, // New key
      summary: "Email confirmation verified",
      evidenceRefs: ["email_01"],
      concurrencyVersion: 1,
    });
    expect(cleanContribution.success).toBe(true);
    expect(orchestrator.getEntityState().emailConfirmation).toBe("received");
    expect(orchestrator.getState().currentVersion).toBe(2);

    // 2. Conflicting patch: competing write to `healthScore` based on stale version 1
    const collidingContribution = orchestrator.applyContribution({
      contributionId: "c_collision",
      participantId: "external_agent",
      participantName: "External Agent",
      timestamp: new Date().toISOString(),
      patch: { healthScore: 99 }, // Conflicting key!
      summary: "Override health score to 99",
      evidenceRefs: ["ref_stale"],
      concurrencyVersion: 1, // Stale version!
    });

    expect(collidingContribution.success).toBe(false);
    expect(collidingContribution.quarantined).toBe(true);
    expect(collidingContribution.conflictId).toBeTruthy();

    // Invariant: Entity state is NOT corrupted; remains 84
    expect(orchestrator.getEntityState().healthScore).toBe(84);
    expect(orchestrator.getState().quarantinedConflicts.length).toBe(1);
    expect(orchestrator.getState().quarantinedConflicts[0].fieldPaths).toContain("healthScore");
    expect(orchestrator.getState().quarantinedConflicts[0].rollbackSnapshot.healthScore).toBe(84);
  });

  it("survives Workbench refresh and rehydrates full state, leases, and audit logs", () => {
    const orchestrator = new DurableParallelOrchestrator("work_renewal_05", "tenant_alpha", {
      renewalTerms: "24-month multi-seat",
    });
    orchestrator.grantLease("chatgpt_agent");
    orchestrator.recordAuditEvent("disconnection_tolerated", { detail: "test" });

    // Serialize state (as would be stored in session / KV before page reload)
    const serialized = orchestrator.serializeState();
    expect(typeof serialized).toBe("string");

    // Fresh orchestrator instance after page refresh
    const freshOrchestrator = new DurableParallelOrchestrator("work_renewal_05", "tenant_alpha");
    const hydrated = freshOrchestrator.hydrateFromSerialized(serialized);
    expect(hydrated).toBe(true);

    const rehydratedState = freshOrchestrator.getState();
    expect(rehydratedState.workItemId).toBe("work_renewal_05");
    expect(rehydratedState.leases["chatgpt_agent"]).toBeDefined();
    expect(freshOrchestrator.getEntityState().renewalTerms).toBe("24-month multi-seat");
    expect(rehydratedState.resilienceAuditLog.some((e) => e.kind === "state_hydrated_from_refresh")).toBe(true);
  });

  it("executes complete S6 Account Success multi-path workflow with Spine Twin synthesis and cross-host continuation", async () => {
    const result = await executeMultiPathAccountSuccessWorkflow({
      tenantId: "tenant_acme_prod",
      accountId: "acct_acme_master",
    });

    // 1. Path A (Live Host): Live communications without Fabric ingestion
    expect(result.operations.pathA_liveHost.status).toBe("success");
    expect(result.operations.pathA_liveHost.ingestedToSpine).toBe(false); // Invariant
    expect(result.operations.pathA_liveHost.hostType).toBe("chatgpt");

    // 2. Path B (Fabric): Historical context & commitments
    expect(result.operations.pathB_fabricContext.status).toBe("success");
    expect(result.operations.pathB_fabricContext.historicalCommitments).toBeDefined();

    // 3. Path C (ACIE): Contract risk analysis & citations
    expect(result.operations.pathC_acieRetrieval.status).toBe("success");
    expect(result.operations.pathC_acieRetrieval.confidence).toBeGreaterThan(0.9);
    expect(result.operations.pathC_acieRetrieval.evidenceCitations.length).toBeGreaterThan(0);

    // 4. Path D (Governed Execution): Cryptographic receipt & Spine reconciliation
    expect(result.operations.pathD_governedExecution.status).toBe("reconciled");
    expect(result.operations.pathD_governedExecution.reconciledToSpine).toBe(true); // Invariant
    expect(result.operations.pathD_governedExecution.cryptographicReceipt).toMatch(/^rcpt_/);

    // 5. Spine Twin Synthesis
    expect(result.twinSynthesis.compositeHealthScore).toBe(88);
    expect(result.twinSynthesis.incrementalUpdateCount).toBe(2);

    // 6. Cross-Host Continuation (ChatGPT -> Claude)
    expect(result.crossHostContinuity.originHost).toBe("chatgpt");
    expect(result.crossHostContinuity.targetHost).toBe("claude");
    expect(result.crossHostContinuity.continuityToken.resumeTraceId).toMatch(/^trace_handoff_/);
    expect(result.crossHostContinuity.resumedSuccessfully).toBe(true);

    // 7. Resilience guarantees
    expect(result.resilienceChecklist.agentDisconnectionTolerated).toBe(true);
    expect(result.resilienceChecklist.hostSessionExpirationRecovered).toBe(true);
    expect(result.resilienceChecklist.duplicateExecutionDeduplicated).toBe(true);
    expect(result.resilienceChecklist.conflictingWritesQuarantined).toBe(true);
    expect(result.resilienceChecklist.workbenchRefreshSurvives).toBe(true);
  });

  it("isolates partial capability failure on Path A without failing the overall workflow or other paths", async () => {
    const result = await executeMultiPathAccountSuccessWorkflow({
      tenantId: "tenant_acme_prod",
      accountId: "acct_acme_master",
      simulatePartialFailurePathA: true, // Simulate host tool network failure
    });

    // Path A degraded gracefully
    expect(result.operations.pathA_liveHost.status).toBe("degraded");
    expect((result.operations.pathA_liveHost.data as any).degraded).toBe(true);

    // Other paths continued uninterrupted
    expect(result.operations.pathB_fabricContext.status).toBe("success");
    expect(result.operations.pathC_acieRetrieval.status).toBe("success");
    expect(result.operations.pathD_governedExecution.status).toBe("reconciled");
    expect(result.crossHostContinuity.resumedSuccessfully).toBe(true);
  });
});
