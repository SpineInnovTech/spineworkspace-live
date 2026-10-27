import { describe, expect, it } from "vitest";

import {
  ACTIVE_CONTEXT_CONTRACT_VERSION,
  allocateActiveContextBudget,
  buildContextAssemblyReceipt,
  parseConfigSha,
  redactBeforeInference,
  renderInferenceContextFromBundle,
  resolveConfigPin,
  type ActiveContextBundle,
} from "./active-context.js";

describe("ActiveContextBundle", () => {
  it("publishes the bounded contract version from its canonical package", () => {
    expect(ACTIVE_CONTEXT_CONTRACT_VERSION).toBe("active-context.v1");
  });
});

describe("EffectiveConfig pin on the context receipt", () => {
  it("accepts a 64-character hex SHA and rejects anything else", () => {
    expect(parseConfigSha("A".repeat(64))).toBe("a".repeat(64));
    expect(parseConfigSha("not-a-sha")).toBeNull();
    expect(parseConfigSha("")).toBeNull();
    expect(parseConfigSha(undefined)).toBeNull();
  });

  it("never invents a SHA when the pin is missing or malformed", () => {
    expect(resolveConfigPin(undefined, "compiled")).toEqual({
      configSha: null,
      configAuthority: "unknown",
    });
    expect(resolveConfigPin("zzz", "legacy")).toEqual({
      configSha: null,
      configAuthority: "unknown",
    });
    const sha = "b".repeat(64);
    expect(resolveConfigPin(sha, "compiled")).toEqual({
      configSha: sha,
      configAuthority: "compiled",
    });
  });

  it("forces receipt authority unknown when SHA is absent", () => {
    const receipt = buildContextAssemblyReceipt({
      pin: { configSha: null, configAuthority: "compiled" },
      policyId: "policy-1",
      policyVersion: "1",
      assembledAt: "2026-08-09T10:00:00.000Z",
      sourceRefs: ["crm:account-1", "crm:account-1"],
    });
    expect(receipt.configSha).toBeNull();
    expect(receipt.configAuthority).toBe("unknown");
    expect(receipt.sourceRefs).toEqual(["crm:account-1"]);
  });
});

describe("Typed ActiveContextBundle budget allocation & pre-inference redaction", () => {
  it("redacts secrets, tokens, SSNs, and policy-specified fields before inference", () => {
    const sample = {
      tenantId: "t-acme",
      api_key: "sk-live-abcdef1234567890abcdef",
      nested: {
        note: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sig and SSN 123-45-6789",
        compensation_band: "$240,000",
      },
    };
    const res = redactBeforeInference(sample, ["compensation_band"]);
    expect(res.redacted.api_key).toBe("[REDACTED_CREDENTIAL]");
    expect(res.redacted.nested.compensation_band).toBe("[REDACTED_CREDENTIAL]");
    expect(res.redacted.nested.note).toContain("[REDACTED_CREDENTIAL]");
    expect(res.redacted.nested.note).toContain("[REDACTED_SSN]");
    expect(res.redactionCount).toBeGreaterThanOrEqual(3);
  });

  it("allocates budgets across all 6 typed sections while preserving sourceRefs and filtering unbound AI outputs", () => {
    const mockBundle: ActiveContextBundle = {
      contractVersion: ACTIVE_CONTEXT_CONTRACT_VERSION,
      contextId: "ctx-1",
      tenantId: "tenant-alpha",
      selection: {
        domain: "revenue",
        view: "pipeline",
        entityType: "account",
        entityId: "acc-100",
        workId: "work-200",
      },
      entityContext: {
        entityType: "account",
        entityId: "acc-100",
        label: "GlobalTech Ltd",
        status: "healthy",
        owner: "user-sales-1",
        updatedAt: "2026-10-17T00:00:00.000Z",
        summary: { arr: 120000, api_secret: "should-be-redacted" },
      },
      entity360: {
        account: null,
        subscription: null,
        contacts: [],
        deals: [],
        tickets: [],
        activities: [],
        signals: [],
        situations: [],
        healthComponents: null,
        EmptyStateReason: null,
      },
      canonicalSpine: {
        entityType: "account",
        entityId: "acc-100",
        source: "neon",
        degradedReason: null,
        account: { id: "acc-100" },
        deals: [],
        tickets: [],
        contacts: [],
        renewals: [],
        health: null,
      },
      workRoot: {
        workId: "work-200",
        workType: "deal_acceleration",
        title: "Close Q4 Expansion",
        status: "in_progress",
        priority: "high",
        ownerType: "human",
        ownerId: "user-sales-1",
        accountId: "acc-100",
        entityType: "account",
        entityId: "acc-100",
        goalId: "goal-rev-q4",
        kpiIds: ["kpi-nrr", "kpi-arr"],
        signalId: "sig-expansion-1",
        approvalState: "not_required",
        verificationState: "pending",
        evidenceRefs: ["crm:deal-55"],
        updatedAt: "2026-10-17T00:00:00.000Z",
      },
      businessContext: {
        objectiveId: "obj-growth",
        objectiveTitle: "Net Retention > 120%",
        goalId: "goal-rev-q4",
        goalTitle: "Q4 Enterprise Expansion",
        kpis: [
          {
            kpiId: "kpi-nrr",
            name: "Net Revenue Retention",
            unit: "%",
            currentValue: 118,
            targetValue: 120,
            status: "at_risk",
            trend: "up",
            updatedAt: "2026-10-17T00:00:00.000Z",
          },
          {
            kpiId: "kpi-arr",
            name: "ARR",
            unit: "USD",
            currentValue: 120000,
            targetValue: 150000,
            status: "on_track",
            trend: "up",
            updatedAt: "2026-10-17T00:00:00.000Z",
          },
        ],
        valueHypothesis: "Expand 50 seats",
      },
      ranking: {
        strategy: "work_kpi_freshness_v1",
        totalCandidates: 2,
        selectedCount: 2,
        contributions: [
          {
            itemId: "ev-1",
            itemType: "signal",
            score: 0.95,
            factors: {
              entityMatch: 1,
              workLinkage: 1,
              kpiImpact: 0.9,
              freshness: 1,
              authority: 0.9,
              roleRelevance: 1,
            },
            evidenceRefs: ["sig:sig-expansion-1"],
          },
        ],
      },
      knowledge: {
        items: [
          {
            knowledgeId: "kn-1",
            title: "Enterprise Pricing Playbook",
            kind: "playbook",
            summary: "Volume discount tiers for >50 seats",
            sourceRefs: ["kb:pricing-v2"],
            updatedAt: "2026-10-17T00:00:00.000Z",
            freshness: "live",
          },
        ],
        completeness: "complete",
        missingSources: [],
      },
      memory: {
        work: [],
        entity: [
          {
            memoryId: "mem-1",
            scope: "entity",
            summary: "Champion prefers annual billing",
            confidence: 0.92,
            sourceRefs: ["call:transcript-88"],
            updatedAt: "2026-10-17T00:00:00.000Z",
          },
        ],
        organization: [],
        user: [],
        session: [],
      },
      evidence: {
        items: [
          {
            evidenceId: "ev-stale",
            kind: "metric",
            label: "Old usage snapshot",
            sourceRef: "usage:2025",
            observedAt: "2025-01-01T00:00:00.000Z",
            freshness: "historical",
          },
          {
            evidenceId: "ev-live",
            kind: "signal",
            label: "Seat utilization crossed 95%",
            sourceRef: "sig:sig-expansion-1",
            observedAt: "2026-10-17T00:00:00.000Z",
            freshness: "live",
          },
        ],
        aiOutputs: [
          {
            outputId: "out-valid",
            kind: "recommendation",
            text: "Propose 50-seat expansion tier",
            evidenceIds: ["ev-live"],
            confidence: 0.91,
          },
          {
            outputId: "out-dropped",
            kind: "insight",
            text: "Historical trend note",
            evidenceIds: ["ev-stale"],
            confidence: 0.6,
          },
        ],
      },
      capabilities: [
        {
          capabilityKey: "crm.deal.update",
          connectorType: "hubspot",
          mode: "read_write",
          plane: "Spine",
          scopes: ["deals.write"],
          approvalRequired: true,
          status: "available",
        },
      ],
      policy: {
        policyId: "pol-1",
        policyVersion: "1.0",
        role: "Account Executive",
        department: "Sales",
        allowedPlanes: ["Spine", "Know", "Mem", "Act", "Gov"],
        redactedFields: [],
        approvalRequiredCapabilities: ["crm.deal.update"],
      },
      freshness: {
        overall: "live",
        assembledAt: "2026-10-17T00:00:00.000Z",
        sources: [
          {
            sourceRef: "sig:sig-expansion-1",
            plane: "Spine",
            observedAt: "2026-10-17T00:00:00.000Z",
            freshness: "live",
          },
        ],
      },
      uncertainty: {
        items: [],
        unresolvedLinkCount: 0,
      },
      receipt: buildContextAssemblyReceipt({
        pin: { configSha: "c".repeat(64), configAuthority: "compiled" },
        policyId: "pol-1",
        policyVersion: "1.0",
        assembledAt: "2026-10-17T00:00:00.000Z",
        sourceRefs: ["sig:sig-expansion-1", "kb:pricing-v2"],
      }),
    };

    const selection = allocateActiveContextBudget(mockBundle, {
      maxKpis: 1,
      maxSignalsAndEvidence: 1,
    });

    expect(selection.workAndObjectives.businessContext?.kpis).toHaveLength(1);
    expect(selection.workAndObjectives.businessContext?.kpis[0].kpiId).toBe("kpi-nrr");
    expect(selection.signalsAndKpiEvidence.items).toHaveLength(1);
    expect(selection.signalsAndKpiEvidence.items[0].evidenceId).toBe("ev-live");
    // AI output referencing evicted evidence is filtered out
    expect(selection.signalsAndKpiEvidence.aiOutputs).toHaveLength(1);
    expect(selection.signalsAndKpiEvidence.aiOutputs[0].outputId).toBe("out-valid");
    // Pre-inference redaction caught api_secret
    expect(selection.canonicalEntities.entityContext.summary.api_secret).toBe("[REDACTED_CREDENTIAL]");
    expect(selection.provenanceAndUncertainty.redactionsApplied).toBe(1);

    const rendered = renderInferenceContextFromBundle(selection);
    expect(rendered).toContain("=== 1. CURRENT WORK & OBJECTIVE CHAIN ===");
    expect(rendered).toContain("=== 6. PROVENANCE, FRESHNESS & UNCERTAINTY ===");
    expect(rendered).not.toContain("should-be-redacted");
  });

  it("preserves goalsContext in workAndObjectives during allocateActiveContextBudget", () => {
    const bundleWithGoals: ActiveContextBundle = {
      contractVersion: ACTIVE_CONTEXT_CONTRACT_VERSION,
      contextId: "ctx-goals-1",
      tenantId: "tenant-goals",
      selection: {
        domain: "account_success",
        view: "dashboard",
      },
      goalsContext: {
        contract_version: "goals-canvas.v1",
        operating_profile_ref: {
          profile_id: "opp_1",
          version: 1,
          primary_category: "product",
          active_categories: ["product"],
        },
        evaluations: [
          {
            evaluation_id: "eval-1",
            goal_title: "Reduce Time to Initial Customer Value",
            progress: 0.85,
            result: "on_track",
          },
        ],
      },
    };

    const allocated = allocateActiveContextBudget(bundleWithGoals);
    expect(allocated.workAndObjectives.goalsContext).toBeDefined();
    expect(allocated.workAndObjectives.goalsContext?.operating_profile_ref?.primary_category).toBe("product");
    expect(allocated.workAndObjectives.goalsContext?.evaluations).toHaveLength(1);

    const prompt = renderInferenceContextFromBundle(allocated);
    expect(prompt).toContain("Reduce Time to Initial Customer Value");
  });
});
