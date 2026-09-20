/**
 * Work & ContinuityRun Canonical Writer Tests — G-20
 *
 * Tests the first-class Work, Decision, Commitment and ContinuityRun write paths.
 */

import { describe, it, expect } from "vitest";
import {
  WorkCanonicalWriter,
  DecisionCanonicalWriter,
  CommitmentCanonicalWriter,
  ContinuityRunCanonicalWriter,
} from "./work-continuity-writer";
import type {
  CanonicalWorkRecord,
  CanonicalDecisionRecord,
  CanonicalCommitmentRecord,
  CanonicalContinuityRun,
} from "./work-continuity-writer";

function makeNeonSql() {
  const handler = (strings: TemplateStringsArray, ...values: unknown[]) => {
    return Promise.resolve([] as any[]);
  };
  return handler as any;
}

function sampleWork(overrides?: Partial<CanonicalWorkRecord>): CanonicalWorkRecord {
  return {
    work_id: "work-renewal-001",
    tenant_id: "tenant-abc",
    work_type: "renewal_intervention",
    title: "Acme Corp Renewal Review",
    objective: "Ensure successful renewal of Acme Corp contract",
    status: "in_progress",
    priority: "high",
    owner_id: "user-cs-lead",
    initiator: "system-signal-engine",
    human_participants: ["user-cs-lead", "user-cs-manager"],
    ai_participants: ["cs-twin"],
    assigned_agent_ids: ["agent-renewal-specialist"],
    related_entity_ids: ["Account:acct-acme", "Subscription:sub-acme-001"],
    related_kpi_ids: ["kpi-nrr-001"],
    context_contract: {
      tenant_id: "tenant-abc",
      workspace_id: "cs-workspace",
      work_id: "work-renewal-001",
      role: "customer_success",
      department: "cs",
      entities_in_scope: [{ entity_type: "Account", entity_id: "acct-acme" }],
      kpis_in_scope: ["kpi-nrr-001"],
      signals_in_scope: ["sig-renewal-risk-001"],
      allowed_capabilities: ["prepare_renewal_brief", "send_followup"],
      authority_boundary: "proposal_only",
      sensitivity_level: "confidential",
      snapshot_timestamp: new Date().toISOString(),
    },
    current_holder: "cs-twin",
    handoff_state: "delegated_to_twin",
    ...overrides,
  };
}

function sampleDecision(overrides?: Partial<CanonicalDecisionRecord>): CanonicalDecisionRecord {
  return {
    decision_id: "decision-001",
    tenant_id: "tenant-abc",
    title: "Renewal Strategy Decision",
    question: "Should we offer a discount to retain Acme Corp?",
    decision: "Offer 10% discount with 2-year commitment",
    rationale: "Customer health score dropped; champion left; competitor offering 15% discount",
    alternatives: ["No discount", "15% discount", "Switch to annual billing"],
    decided_by: "user-cs-manager",
    authority_basis: "CS Manager discount authority up to 15%",
    decided_at: new Date().toISOString(),
    work_id: "work-renewal-001",
    ...overrides,
  };
}

function sampleCommitment(
  overrides?: Partial<CanonicalCommitmentRecord>
): CanonicalCommitmentRecord {
  return {
    commitment_id: "commitment-001",
    tenant_id: "tenant-abc",
    statement: "Schedule renewal review meeting with Acme Corp by Friday",
    committed_by: "cs-twin",
    committed_to: "user-cs-lead",
    due_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    owner_id: "user-cs-lead",
    ...overrides,
  };
}

function sampleContinuityRun(overrides?: Partial<CanonicalContinuityRun>): CanonicalContinuityRun {
  return {
    run_id: "run-001",
    tenant_id: "tenant-abc",
    work_id: "work-renewal-001",
    trace_id: "trace-001",
    correlation_id: "corr-001",
    intent_source: "signal-engine",
    intent_description: "Renewal risk signal triggered for Acme Corp",
    ...overrides,
  };
}

describe("WorkCanonicalWriter", () => {
  it("writes a Work record successfully", async () => {
    const writer = new WorkCanonicalWriter(makeNeonSql());
    const result = await writer.write(sampleWork());

    expect(result.success).toBe(true);
    expect(result.record_type).toBe("work");
    expect(result.record_id).toBe("work-renewal-001");
    expect(result.neon_written).toBe(true);
  });

  it("handles write failure gracefully", async () => {
    const failSql = (() => {
      throw new Error("DB connection failed");
    }) as any;
    const writer = new WorkCanonicalWriter(failSql);
    const result = await writer.write(sampleWork());

    expect(result.success).toBe(false);
    expect(result.error).toBe("DB connection failed");
  });
});

describe("DecisionCanonicalWriter", () => {
  it("writes a Decision record successfully", async () => {
    const writer = new DecisionCanonicalWriter(makeNeonSql());
    const result = await writer.write(sampleDecision());

    expect(result.success).toBe(true);
    expect(result.record_type).toBe("decision");
    expect(result.record_id).toBe("decision-001");
    expect(result.neon_written).toBe(true);
  });

  it("handles write failure gracefully", async () => {
    const failSql = (() => {
      throw new Error("DB connection failed");
    }) as any;
    const writer = new DecisionCanonicalWriter(failSql);
    const result = await writer.write(sampleDecision());

    expect(result.success).toBe(false);
    expect(result.error).toBe("DB connection failed");
  });
});

describe("CommitmentCanonicalWriter", () => {
  it("writes a Commitment record successfully", async () => {
    const writer = new CommitmentCanonicalWriter(makeNeonSql());
    const result = await writer.write(sampleCommitment());

    expect(result.success).toBe(true);
    expect(result.record_type).toBe("commitment");
    expect(result.record_id).toBe("commitment-001");
    expect(result.neon_written).toBe(true);
  });

  it("handles write failure gracefully", async () => {
    const failSql = (() => {
      throw new Error("DB connection failed");
    }) as any;
    const writer = new CommitmentCanonicalWriter(failSql);
    const result = await writer.write(sampleCommitment());

    expect(result.success).toBe(false);
    expect(result.error).toBe("DB connection failed");
  });
});

describe("ContinuityRunCanonicalWriter", () => {
  it("writes a ContinuityRun record successfully", async () => {
    const writer = new ContinuityRunCanonicalWriter(makeNeonSql());
    const result = await writer.write(sampleContinuityRun());

    expect(result.success).toBe(true);
    expect(result.record_type).toBe("continuity_run");
    expect(result.record_id).toBe("run-001");
    expect(result.neon_written).toBe(true);
  });

  it("handles write failure gracefully", async () => {
    const failSql = (() => {
      throw new Error("DB connection failed");
    }) as any;
    const writer = new ContinuityRunCanonicalWriter(failSql);
    const result = await writer.write(sampleContinuityRun());

    expect(result.success).toBe(false);
    expect(result.error).toBe("DB connection failed");
  });

  it("appends stage transition", async () => {
    const writer = new ContinuityRunCanonicalWriter(makeNeonSql());
    // Should not throw
    await writer.appendStage("run-001", "governance", "governance-engine", "allowed");
  });

  it("returns false when the run_id does not exist (fail-closed)", async () => {
    const writer = new ContinuityRunCanonicalWriter(makeNeonSql());
    const advanced = await writer.appendStage(
      "run-missing",
      "governance",
      "governance-engine",
      "allowed"
    );
    expect(advanced).toBe(false);
  });

  it("returns true when a run row matched", async () => {
    const hitSql = (() => Promise.resolve([{ run_id: "run-001" }])) as any;
    const writer = new ContinuityRunCanonicalWriter(hitSql);
    const advanced = await writer.appendStage(
      "run-001",
      "governance",
      "governance-engine",
      "allowed"
    );
    expect(advanced).toBe(true);
  });
});
