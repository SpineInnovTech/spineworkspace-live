import { describe, it, expect } from "vitest";
import {
  resolveRoleDomainTriad,
  normalizeDomainAndRole,
  CANONICAL_29_MCP_TOOLS,
  BUSINESS_WORKFLOW_DAGS,
  RENEWAL_FORECASTER_AGENT,
  DEAL_SENTINEL_AGENT,
  BUG_TRIAGE_AGENT,
} from "./role-domain-provisioner";

describe("role-domain-provisioner", () => {
  // ─── 1. CORE SYSTEM AGENTS INVARIANT ──────────────────────────────────────────

  describe("Core System Agents Universality", () => {
    const expectedCoreAgentIds = [
      "triage-bot",
      "spine-twin",
      "hermes",
      "governed-executor",
      "discovery-agent",
      "schema-agent",
      "adaptive-autotuner",
    ];

    it("universally includes all 7 core system agents for any role or domain", () => {
      const testCases = [
        { role: "sales-rep", domain: "sales" },
        { role: "cs-manager", domain: "cs" },
        { role: "engineering", domain: "engineering" },
        { role: "founder", domain: "founder" },
        { role: "revops", domain: "revops" },
        { role: "finance", domain: "finance" },
        { role: null, domain: null },
      ];

      for (const tc of testCases) {
        const triad = resolveRoleDomainTriad(tc.role, tc.domain);
        expect(triad.agents.core).toHaveLength(7);
        const actualCoreIds = triad.agents.core.map((a) => a.id);
        expect(actualCoreIds).toEqual(expect.arrayContaining(expectedCoreAgentIds));
      }
    });
  });

  // ─── 2. DOMAIN SPECIALIST RESOLUTION & ZERO-LEAKAGE ───────────────────────────

  describe("Domain Specialist Resolution & Zero Cross-Department Leakage", () => {
    it("resolves sales-twin and deal-sentinel for sales-rep with ZERO CS or Eng leakage", () => {
      const triad = resolveRoleDomainTriad("sales-rep", "sales");

      expect(triad.role).toBe("sales-rep");
      expect(triad.domain).toBe("sales");
      expect(triad.agents.primaryTwin?.id).toBe("sales-twin");

      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("sales-twin");
      expect(specialistIds).toContain("deal-sentinel");

      // Verify ZERO leakage of CS or Engineering specialists
      expect(specialistIds).not.toContain("cs-twin");
      expect(specialistIds).not.toContain("account-success-twin");
      expect(specialistIds).not.toContain("renewal-forecaster");
      expect(specialistIds).not.toContain("engineering-twin");
      expect(specialistIds).not.toContain("product-twin");
      expect(specialistIds).not.toContain("bug-triage");

      // Verify ZERO leakage of CS or Engineering workflow DAGs
      const workflowIds = triad.workflows.map((w) => w.id);
      expect(workflowIds).toContain("inbound-lead-qualification");
      expect(workflowIds).toContain("deal-stage-advancement");
      expect(workflowIds).not.toContain("qbr-generation");
      expect(workflowIds).not.toContain("red-account-triage");
      expect(workflowIds).not.toContain("deployment-verification");
    });

    it("resolves cs-twin, account-success-twin, and renewal-forecaster for cs-manager with ZERO Sales or Eng leakage", () => {
      const triad = resolveRoleDomainTriad("cs-manager", "cs");

      expect(triad.role).toBe("cs-manager");
      expect(triad.domain).toBe("cs");
      expect(triad.agents.primaryTwin?.id).toBe("cs-twin");

      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("cs-twin");
      expect(specialistIds).toContain("account-success-twin");
      expect(specialistIds).toContain("renewal-forecaster");

      // Verify ZERO leakage of Sales or Engineering specialists
      expect(specialistIds).not.toContain("sales-twin");
      expect(specialistIds).not.toContain("deal-sentinel");
      expect(specialistIds).not.toContain("engineering-twin");
      expect(specialistIds).not.toContain("product-twin");
      expect(specialistIds).not.toContain("bug-triage");

      // Verify ZERO leakage of Sales or Engineering workflow DAGs
      const workflowIds = triad.workflows.map((w) => w.id);
      expect(workflowIds).toContain("qbr-generation");
      expect(workflowIds).toContain("red-account-triage");
      expect(workflowIds).toContain("contract-renewal");
      expect(workflowIds).not.toContain("inbound-lead-qualification");
      expect(workflowIds).not.toContain("deployment-verification");
    });

    it("resolves engineering-twin, product-twin, and bug-triage for engineering with ZERO Sales or CS leakage", () => {
      const triad = resolveRoleDomainTriad("engineering", "productengineering");

      expect(triad.role).toBe("engineering");
      expect(triad.agents.primaryTwin?.id).toBe("engineering-twin");

      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("engineering-twin");
      expect(specialistIds).toContain("product-twin");
      expect(specialistIds).toContain("bug-triage");

      // Verify ZERO leakage of Sales or CS specialists
      expect(specialistIds).not.toContain("sales-twin");
      expect(specialistIds).not.toContain("deal-sentinel");
      expect(specialistIds).not.toContain("cs-twin");
      expect(specialistIds).not.toContain("renewal-forecaster");

      // Verify ZERO leakage of Sales or CS workflows
      const workflowIds = triad.workflows.map((w) => w.id);
      expect(workflowIds).toContain("deployment-verification");
      expect(workflowIds).toContain("incident-postmortem-rca");
      expect(workflowIds).not.toContain("qbr-generation");
      expect(workflowIds).not.toContain("deal-stage-advancement");
    });

    it("resolves founder-twin and business-intelligence-twin for founder/executive", () => {
      const triad = resolveRoleDomainTriad("founder", "founderops");

      expect(triad.agents.primaryTwin?.id).toBe("founder-twin");
      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("founder-twin");
      expect(specialistIds).toContain("business-intelligence-twin");
      expect(specialistIds).not.toContain("sales-twin");
      expect(specialistIds).not.toContain("engineering-twin");

      const workflowIds = triad.workflows.map((w) => w.id);
      expect(workflowIds).toContain("strategic-okr-alignment");
      expect(workflowIds).toContain("investor-update-assembly");
      expect(workflowIds).toContain("runway-burn-forecaster");
      expect(workflowIds).toContain("cross-dept-health-audit");
    });

    it("resolves revops-twin and business-intelligence-twin for revops", () => {
      const triad = resolveRoleDomainTriad("revops", "revops");

      expect(triad.agents.primaryTwin?.id).toBe("revops-twin");
      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("revops-twin");
      expect(specialistIds).toContain("business-intelligence-twin");

      const workflowIds = triad.workflows.map((w) => w.id);
      expect(workflowIds).toContain("funnel-leakage-analysis");
      expect(workflowIds).toContain("commission-quota-simulation");
      expect(workflowIds).toContain("crm-data-quality-audit");
    });

    it("resolves finance-twin and financial workflows for finance", () => {
      const triad = resolveRoleDomainTriad("finance", "finance");

      expect(triad.agents.primaryTwin?.id).toBe("finance-twin");
      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("finance-twin");
      expect(specialistIds).toContain("reconciliation-agent");

      const workflowIds = triad.workflows.map((w) => w.id);
      expect(workflowIds).toContain("ar-collections-followup");
      expect(workflowIds).toContain("rev-rec-audit-asc606");
      expect(workflowIds).toContain("invoice-threeway-matching");
    });
  });

  // ─── 3. DEDICATED SPECIALIST DESCRIPTORS ──────────────────────────────────────

  describe("Dedicated Specialist Descriptors", () => {
    it("has properly configured RENEWAL_FORECASTER_AGENT", () => {
      expect(RENEWAL_FORECASTER_AGENT.id).toBe("renewal-forecaster");
      expect(RENEWAL_FORECASTER_AGENT.category).toBe("specialized-subagent");
      expect(RENEWAL_FORECASTER_AGENT.domain).toBe("account-success");
      expect(RENEWAL_FORECASTER_AGENT.capabilities.length).toBeGreaterThanOrEqual(2);
      expect(RENEWAL_FORECASTER_AGENT.memoryAccess).toContain("signals");
    });

    it("has properly configured DEAL_SENTINEL_AGENT", () => {
      expect(DEAL_SENTINEL_AGENT.id).toBe("deal-sentinel");
      expect(DEAL_SENTINEL_AGENT.category).toBe("specialized-subagent");
      expect(DEAL_SENTINEL_AGENT.domain).toBe("sales");
      expect(DEAL_SENTINEL_AGENT.capabilities.length).toBeGreaterThanOrEqual(2);
      expect(DEAL_SENTINEL_AGENT.memoryAccess).toContain("signals");
    });

    it("has properly configured BUG_TRIAGE_AGENT", () => {
      expect(BUG_TRIAGE_AGENT.id).toBe("bug-triage");
      expect(BUG_TRIAGE_AGENT.category).toBe("specialized-subagent");
      expect(["engineering", "product-engineering"]).toContain(BUG_TRIAGE_AGENT.domain);
      expect(BUG_TRIAGE_AGENT.capabilities.length).toBeGreaterThanOrEqual(2);
      expect(BUG_TRIAGE_AGENT.memoryAccess).toContain("signals");
    });
  });

  // ─── 4. INPUT NORMALIZATION & FALLBACK ────────────────────────────────────────

  describe("Input Normalization & Fallbacks", () => {
    it("normalizes alias variants for CS / Account Success correctly and keeps Technical Account Success un-collapsed", () => {
      const aliases = ["cs", "customersuccess", "customer-success", "account-success"];
      for (const alias of aliases) {
        const norm = normalizeDomainAndRole(null, alias);
        expect(norm.canonicalDomain).toBe("account-success");
      }

      // Verify Technical Account Success is strictly un-collapsed from CS
      const tasNorm = normalizeDomainAndRole(null, "technical-account-success");
      expect(tasNorm.canonicalDomain).toBe("technical-account-success");
    });

    it("normalizes alias variants for Engineering correctly", () => {
      const aliases = ["engineering", "productengineering", "product-engineering", "devops"];
      for (const alias of aliases) {
        const norm = normalizeDomainAndRole(null, alias);
        expect(norm.canonicalDomain).toBe("product-engineering");
      }
    });

    it("infers canonical domain from role when domain is null or undefined", () => {
      const salesTriad = resolveRoleDomainTriad("sales-rep", null);
      expect(salesTriad.domain).toBe("sales");
      expect(salesTriad.agents.domainSpecialists.map((a) => a.id)).toContain("sales-twin");

      const csTriad = resolveRoleDomainTriad("cs-manager", undefined);
      expect(["cs", "account-success"]).toContain(csTriad.domain);
      expect(csTriad.agents.domainSpecialists.map((a) => a.id)).toContain("cs-twin");
    });

    it("falls back to safe default with zero leakage when role and domain are null", () => {
      const triad = resolveRoleDomainTriad(null, null);

      expect(triad.agents.core).toHaveLength(7);
      expect(triad.agents.domainSpecialists).toEqual([]);
      expect(triad.agents.primaryTwin).toBeUndefined();
      expect(triad.workflows).toEqual([]);
      expect(triad.skills.packs).toContain("@spineworkspace/skill-pack-core");
    });

    it("falls back to safe default with zero leakage when role and domain are unknown", () => {
      const triad = resolveRoleDomainTriad("astronaut", "outerspace");

      expect(triad.agents.core).toHaveLength(7);
      expect(triad.agents.domainSpecialists).toEqual([]);
      expect(triad.agents.primaryTwin).toBeUndefined();
      expect(triad.workflows).toEqual([]);
    });

    it("safely handles non-string inputs without throwing TypeError (Defect C)", () => {
      expect(() => normalizeDomainAndRole(123 as unknown as string, null)).not.toThrow();
      expect(() => normalizeDomainAndRole(null, false as unknown as string)).not.toThrow();
      expect(() => resolveRoleDomainTriad({} as unknown as string, [] as unknown as string)).not.toThrow();

      const triad = resolveRoleDomainTriad(123 as unknown as string, true as unknown as string);
      expect(triad.domain).toBe("general");
      expect(triad.agents.core).toHaveLength(7);
      expect(triad.agents.domainSpecialists).toEqual([]);
    });

    it("guards dictionary lookups against prototype pollution and object property collision (Defect B)", () => {
      const protoNorm = normalizeDomainAndRole(null, "__proto__");
      expect(protoNorm.canonicalDomain).toBe("general");
      expect(typeof protoNorm.canonicalDomain).toBe("string");

      const ctorNorm = normalizeDomainAndRole("constructor", null);
      expect(ctorNorm.canonicalDomain).toBe("general");
      expect(typeof ctorNorm.canonicalDomain).toBe("string");

      const protoTriad = resolveRoleDomainTriad("__proto__", null);
      expect(protoTriad.domain).toBe("general");
      expect(typeof protoTriad.domain).toBe("string");
    });

    it("prevents cross-department authority leakage when role and domain conflict (Defect A)", () => {
      // Sales rep requesting CS must NOT receive CS specialists or workflows
      const salesVsCs = resolveRoleDomainTriad("sales-rep", "cs");
      expect(salesVsCs.domain).toBe("sales");
      const salesSpecialistIds = salesVsCs.agents.domainSpecialists.map((a) => a.id);
      expect(salesSpecialistIds).toContain("sales-twin");
      expect(salesSpecialistIds).toContain("deal-sentinel");
      expect(salesSpecialistIds).not.toContain("cs-twin");
      expect(salesSpecialistIds).not.toContain("renewal-forecaster");
      expect(salesVsCs.workflows.map((w) => w.id)).not.toContain("qbr-generation");

      // CS manager requesting Sales must NOT receive Sales specialists or workflows
      const csVsSales = resolveRoleDomainTriad("cs-manager", "sales");
      expect(["cs", "account-success"]).toContain(csVsSales.domain);
      const csSpecialistIds = csVsSales.agents.domainSpecialists.map((a) => a.id);
      expect(csSpecialistIds).toContain("cs-twin");
      expect(csSpecialistIds).toContain("renewal-forecaster");
      expect(csSpecialistIds).not.toContain("sales-twin");
      expect(csSpecialistIds).not.toContain("deal-sentinel");
      expect(csVsSales.workflows.map((w) => w.id)).not.toContain("deal-stage-advancement");

      // Founder / Executive has broad multi-domain access
      const founderVsCs = resolveRoleDomainTriad("founder", "cs");
      expect(founderVsCs.domain).toBe("cs");
      expect(founderVsCs.agents.domainSpecialists.map((a) => a.id)).toContain("cs-twin");
    });
  });

  // ─── 5. CANONICAL 4 BUSINESS WORKFLOW DAGS ────────────────────────────────────

  describe("Pre-Wired Canonical 4 Business Workflow DAGs", () => {
    it("validates qbr-generation DAG structure and approval boundary", () => {
      const dag = BUSINESS_WORKFLOW_DAGS["qbr-generation"];
      expect(dag).toBeDefined();
      expect(dag.domain).toBe("cs");
      expect(dag.steps).toHaveLength(5);

      const stepNames = dag.steps.map((s) => s.name);
      expect(stepNames).toEqual([
        "Data Aggregation",
        "KPI ROI Calculation",
        "Executive Deck Draft",
        "Review & Approval",
        "Distribution",
      ]);

      // Approval Gate inspection
      const approvalStep = dag.steps.find((s) => s.id === "review_and_approval");
      expect(approvalStep).toBeDefined();
      expect(approvalStep?.requiresApproval).toBe(true);
      expect(approvalStep?.approvalBoundary).toBe("human_signoff");
      expect(approvalStep?.role).toBe("cs-manager");
    });

    it("validates red-account-triage DAG structure and approval boundary", () => {
      const dag = BUSINESS_WORKFLOW_DAGS["red-account-triage"];
      expect(dag).toBeDefined();
      expect(dag.domain).toBe("cs");
      expect(dag.steps).toHaveLength(5);

      const stepNames = dag.steps.map((s) => s.name);
      expect(stepNames).toEqual([
        "Telemetry Signal Ingestion",
        "Churn Risk Scoring",
        "Root Cause Identification",
        "Mitigation Proposal",
        "Human Signoff",
      ]);

      const signoffStep = dag.steps.find((s) => s.id === "human_signoff");
      expect(signoffStep).toBeDefined();
      expect(signoffStep?.requiresApproval).toBe(true);
      expect(signoffStep?.approvalBoundary).toBe("human_signoff");
      expect(signoffStep?.role).toBe("cs-manager");
    });

    it("validates contract-renewal DAG structure and approval boundary", () => {
      const dag = BUSINESS_WORKFLOW_DAGS["contract-renewal"];
      expect(dag).toBeDefined();
      expect(dag.domain).toBe("cs");
      expect(dag.steps).toHaveLength(5);

      const stepNames = dag.steps.map((s) => s.name);
      expect(stepNames).toEqual([
        "Usage Telemetry Audit",
        "Margin & Discount Governance",
        "Renewal Terms Drafting",
        "CPQ Plan Generation",
        "Approval Gate",
      ]);

      const gateStep = dag.steps.find((s) => s.id === "approval_gate");
      expect(gateStep).toBeDefined();
      expect(gateStep?.requiresApproval).toBe(true);
      expect(gateStep?.approvalBoundary).toBe("human_signoff");
      expect(gateStep?.role).toBe("sales-manager");
    });

    it("validates deployment-verification DAG structure and approval boundary", () => {
      const dag = BUSINESS_WORKFLOW_DAGS["deployment-verification"];
      expect(dag).toBeDefined();
      expect(dag.domain).toBe("engineering");
      expect(dag.steps).toHaveLength(4);

      const stepNames = dag.steps.map((s) => s.name);
      expect(stepNames).toEqual([
        "Release Artifact Inspection",
        "DORA Metric Check",
        "Synthetic Canary Probe",
        "Hermes Execution Receipt Verification",
      ]);

      const receiptStep = dag.steps.find((s) => s.id === "hermes_receipt_verification");
      expect(receiptStep).toBeDefined();
      expect(receiptStep?.requiresApproval).toBe(true);
      expect(receiptStep?.approvalBoundary).toBe("human_signoff");
      expect(receiptStep?.role).toBe("governed-executor");
    });
  });

  // ─── 6. COMPREHENSIVE MULTI-DOMAIN WORKFLOW COVERAGE ──────────────────────────

  describe("Comprehensive Multi-Domain Workflow Coverage", () => {
    const expectedDomainWorkflows: Record<string, string[]> = {
      founder: [
        "strategic-okr-alignment",
        "investor-update-assembly",
        "runway-burn-forecaster",
        "cross-dept-health-audit",
      ],
      sales: [
        "inbound-lead-qualification",
        "deal-stage-advancement",
        "pipeline-velocity-forecast",
        "win-loss-synthesis",
      ],
      cs: [
        "qbr-generation",
        "red-account-triage",
        "contract-renewal",
        "tech-architecture-review",
      ],
      revops: [
        "funnel-leakage-analysis",
        "commission-quota-simulation",
        "crm-data-quality-audit",
      ],
      engineering: [
        "deployment-verification",
        "incident-postmortem-rca",
        "feature-prd-synthesis",
        "sprint-backlog-triage",
      ],
      support: [
        "ticket-escalation-triage",
        "csat-sentiment-drift",
        "incident-kb-synthesis",
      ],
      marketing: [
        "campaign-optimization-attribution",
        "content-calendar-seo",
        "lead-magnet-nurture",
      ],
      finance: [
        "ar-collections-followup",
        "rev-rec-audit-asc606",
        "invoice-threeway-matching",
      ],
      operations: ["vendor-spend-optimization"],
      ops: [
        "data-pipeline-freshness-audit",
        "soc2-compliance-drift-audit",
      ],
      humanresources: [
        "employee-onboarding-provisioning",
        "performance-review-coordination",
        "team-engagement-attrition-pulse",
      ],
      legal: [
        "contract-clause-risk-analysis",
        "nda-msa-compliance-review",
        "regulatory-obligation-tracking",
      ],
      personal: [
        "daily-morning-briefing",
        "calendar-focus-optimization",
        "action-item-delegation",
      ],
    };

    for (const [domain, expectedDags] of Object.entries(expectedDomainWorkflows)) {
      it(`provisions full suite of workflows for domain: ${domain}`, () => {
        const triad = resolveRoleDomainTriad(domain, domain);
        const actualDags = triad.workflows.map((w) => w.id);

        for (const expectedDag of expectedDags) {
          expect(actualDags).toContain(expectedDag);
          const dagDef = BUSINESS_WORKFLOW_DAGS[expectedDag];
          expect(dagDef).toBeDefined();
          expect(dagDef.steps.length).toBeGreaterThan(0);
        }
      });
    }
  });

  // ─── 7. SEMANTIC MCP TOOLS CONFORMANCE ────────────────────────────────────────

  describe("Semantic MCP Tools Conformance", () => {
    it("ensures all provisioned MCP tools belong to the canonical 29 semantic tools", () => {
      const canonicalSet = new Set(CANONICAL_29_MCP_TOOLS);

      // Verify the canonical list has exactly 29 tools
      expect(CANONICAL_29_MCP_TOOLS).toHaveLength(29);

      const domains = [
        "sales",
        "cs",
        "engineering",
        "founder",
        "revops",
        "support",
        "marketing",
        "finance",
        "operations",
        "humanresources",
        "legal",
        "personal",
      ];

      for (const domain of domains) {
        const triad = resolveRoleDomainTriad(domain, domain);
        for (const tool of triad.skills.mcpTools) {
          expect(canonicalSet.has(tool)).toBe(true);
        }
      }
    });

    it("ensures all DAG step tool references belong to the canonical 29 semantic tools", () => {
      const canonicalSet = new Set(CANONICAL_29_MCP_TOOLS);

      for (const [dagId, dag] of Object.entries(BUSINESS_WORKFLOW_DAGS)) {
        for (const step of dag.steps) {
          if (step.tool) {
            expect(
              canonicalSet.has(step.tool),
              `DAG '${dagId}' step '${step.id}' references unapproved tool '${step.tool}'`
            ).toBe(true);
          }
        }
      }
    });
  });
});

describe("separate operations Twins", () => {
  it.each([
    ["operations", "businessops", "operations-twin"],
    ["ops", "ops", "ops-twin"],
    ["founder", "founderops", "founder-twin"],
  ])("keeps %s on its own specialist", (role, domain, expectedTwin) => {
    const result = resolveRoleDomainTriad(role, domain);
    const ids = result.agents.domainSpecialists.map((agent) => agent.id);
    expect(ids).toContain(expectedTwin);
    for (const other of ["operations-twin", "ops-twin", "founder-twin"].filter((id) => id !== expectedTwin)) {
      expect(ids).not.toContain(other);
    }
  });
});
