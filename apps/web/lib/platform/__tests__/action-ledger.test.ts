import { describe, expect, it } from "vitest";
import { deriveLedgerStage, type ActionLedgerEntry } from "../action-ledger";

const NOW = "2026-09-02T12:00:00.000Z";

function entry(overrides: Partial<ActionLedgerEntry> = {}): ActionLedgerEntry {
  return {
    operationId: "op-1",
    actor: { principalId: "user-1", tenantId: "tenant-cz", workspaceId: "ws-1", role: "operator" },
    proposal: {
      id: "prop-1",
      version: "v1",
      title: "Update deal stage",
      relatedSignals: [],
      evidenceRefs: ["ev-1"],
      createdAt: "2026-09-02T11:00:00.000Z",
      expiresAt: "2026-09-02T13:00:00.000Z",
    },
    policy: {
      decision: "approval_required",
      policyRefs: ["pol-1"],
      riskLevel: "medium",
    },
    ...overrides,
  };
}

describe("Action Ledger stage derivation (failure-mode matrix)", () => {
  it("awaits approval when policy requires it and no decision exists", () => {
    const r = deriveLedgerStage(entry(), NOW);
    expect(r.stage).toBe("awaiting_approval");
    expect(r.terminal).toBe(false);
    expect(r.guidance).toBe("review_and_decide");
  });

  it("policy-blocked proposals can never execute (terminal)", () => {
    const r = deriveLedgerStage(
      entry({
        policy: { decision: "blocked", policyRefs: ["pol-1"], riskLevel: "high" },
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
      }),
      NOW
    );
    expect(r.stage).toBe("blocked");
    expect(r.terminal).toBe(true);
  });

  it("human rejection is durable and terminal — no execution record", () => {
    const r = deriveLedgerStage(
      entry({
        decision: {
          status: "rejected",
          decidedBy: "user-2",
          decidedAt: NOW,
          comment: "wrong target",
        },
      }),
      NOW
    );
    expect(r.stage).toBe("rejected");
    expect(r.terminal).toBe(true);
  });

  it("expired proposal blocks execution even with prior approval pending", () => {
    const r = deriveLedgerStage(
      entry({ proposal: { ...entry().proposal, expiresAt: "2026-09-02T11:30:00.000Z" } }),
      NOW
    );
    expect(r.stage).toBe("expired");
    expect(r.terminal).toBe(true);
  });

  it("unexpired proposal with approval in window is not expired", () => {
    const r = deriveLedgerStage(
      entry({
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
      }),
      NOW
    );
    expect(r.stage).toBe("approved_not_executed");
    expect(r.terminal).toBe(false);
  });

  it("execution failure without retry is terminal and demands investigation", () => {
    const r = deriveLedgerStage(
      entry({
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
        execution: {
          status: "failed",
          evidenceRefs: ["exec-1"],
          idempotencyKey: "idem-1",
          retryCount: 0,
          retryable: false,
        },
      }),
      NOW
    );
    expect(r.stage).toBe("failed");
    expect(r.terminal).toBe(true);
    expect(r.guidance).toBe("investigate_failure");
  });

  it("execution failure with retry budget enters retrying (non-terminal)", () => {
    const r = deriveLedgerStage(
      entry({
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
        execution: {
          status: "failed",
          evidenceRefs: [],
          retryCount: 1,
          retryable: true,
        },
      }),
      NOW
    );
    expect(r.stage).toBe("retrying");
    expect(r.terminal).toBe(false);
  });

  it("successful execution with pending reconciliation never claims completion", () => {
    const r = deriveLedgerStage(
      entry({
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
        execution: {
          status: "succeeded",
          evidenceRefs: ["receipt-1"],
          reconciliationStatus: "pending",
        },
      }),
      NOW
    );
    expect(r.stage).toBe("awaiting_reconciliation");
    expect(r.terminal).toBe(false);
    expect(r.guidance).toBe("await_reconciliation");
  });

  it("reconciliation mismatch is terminal and flags investigation", () => {
    const r = deriveLedgerStage(
      entry({
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
        execution: { status: "succeeded", evidenceRefs: ["receipt-1"] },
        reconciliation: { status: "mismatch" },
      }),
      NOW
    );
    expect(r.stage).toBe("reconciliation_mismatch");
    expect(r.terminal).toBe(true);
    expect(r.guidance).toBe("investigate_mismatch");
  });

  it("reconciled outcome is the terminal success state", () => {
    const r = deriveLedgerStage(
      entry({
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
        execution: { status: "succeeded", evidenceRefs: ["receipt-1"] },
        reconciliation: { status: "reconciled", spineRevision: "rev-456", resolvedAt: NOW },
      }),
      NOW
    );
    expect(r.stage).toBe("reconciled");
    expect(r.terminal).toBe(true);
    expect(r.guidance).toBe("no_action_required");
  });

  it("queued/running execution is non-terminal", () => {
    for (const status of ["queued", "running"] as const) {
      const r = deriveLedgerStage(
        entry({
          decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
          execution: { status, evidenceRefs: [] },
        }),
        NOW
      );
      expect(r.stage).toBe("executing");
      expect(r.terminal).toBe(false);
    }
  });

  it("blocked policy outranks a prior human approval (safest-first precedence)", () => {
    const r = deriveLedgerStage(
      entry({
        policy: { decision: "blocked", policyRefs: [], riskLevel: "high" },
        decision: { status: "approved", decidedBy: "user-2", decidedAt: NOW },
        execution: { status: "succeeded", evidenceRefs: [] },
        reconciliation: { status: "reconciled" },
      }),
      NOW
    );
    expect(r.stage).toBe("blocked");
  });
});
