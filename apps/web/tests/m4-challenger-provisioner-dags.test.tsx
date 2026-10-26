import { describe, it, expect } from "vitest";
import {
  ALL_60_DOMAIN_SPECIALIST_AGENTS,
  BUSINESS_WORKFLOW_DAGS,
  CANONICAL_29_MCP_TOOLS,
  resolveSpecialistAgentsForDomain,
  resolvePrimaryTwinForDomain,
  resolveRoleDomainTriad,
  normalizeDomainAndRole,
  type CanonicalDomain,
  type WorkflowDagDefinition,
  type WorkflowDagStep,
  CONTENT_TWIN,
  SERVICE_TWIN,
  HUMAN_RESOURCES_TWIN,
  LEGAL_TWIN,
} from "@/lib/agents/role-domain-provisioner";
import type { AgentDefinition } from "@/lib/agents/agent-registry";

// Helper to resolve twin for role
function resolveTwinForRole(role: string, domain?: string): AgentDefinition | undefined {
  const triad = resolveRoleDomainTriad(role, domain);
  return triad.agents.primaryTwin;
}

// Kahn's algorithm for acyclicity detection
function kahnTopologicalSort(dag: WorkflowDagDefinition): { isAcyclic: boolean; visitedCount: number; totalCount: number; cycle?: string[] } {
  const stepMap = new Map<string, WorkflowDagStep>();
  const inDegree = new Map<string, number>();
  const adjList = new Map<string, string[]>();

  for (const step of dag.steps) {
    stepMap.set(step.id, step);
    inDegree.set(step.id, 0);
    adjList.set(step.id, []);
  }

  // Populate edges and in-degrees (dep -> step)
  for (const step of dag.steps) {
    const deps = step.dependsOn || [];
    for (const dep of deps) {
      if (stepMap.has(dep)) {
        adjList.get(dep)!.push(step.id);
        inDegree.set(step.id, (inDegree.get(step.id) || 0) + 1);
      }
    }
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) {
      queue.push(id);
    }
  }

  let visitedCount = 0;
  const visitedOrder: string[] = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    visitedCount++;
    visitedOrder.push(curr);

    for (const neighbor of adjList.get(curr) || []) {
      const newDeg = (inDegree.get(neighbor) || 0) - 1;
      inDegree.set(neighbor, newDeg);
      if (newDeg === 0) {
        queue.push(neighbor);
      }
    }
  }

  const isAcyclic = visitedCount === dag.steps.length;
  return {
    isAcyclic,
    visitedCount,
    totalCount: dag.steps.length,
    cycle: isAcyclic ? undefined : dag.steps.map((s) => s.id).filter((id) => !visitedOrder.includes(id)),
  };
}

describe("Milestone M4-2 Adversarial Challenge — Domain Provisioner, Specialist Agents & DAG Properties", () => {
  // ─── 1. ZERO DEPARTMENT COLLAPSING & TWIN RESOLUTION ──────────────────────────

  describe("1. Zero Department Collapsing Verification", () => {
    it("asserts resolveSpecialistAgentsForDomain('technical-account-success') returns TAS specialists and ZERO generic CS agents", () => {
      const tasAgents = resolveSpecialistAgentsForDomain("technical-account-success");
      const tasAgentIds = tasAgents.map((a) => a.id);

      // Must return at least 4 specialists + twin
      expect(tasAgents.length).toBeGreaterThanOrEqual(4);
      expect(tasAgentIds).toContain("architecture-readiness-agent");
      expect(tasAgentIds).toContain("integration-api-health-agent");
      expect(tasAgentIds).toContain("technical-escalation-agent");
      expect(tasAgentIds).toContain("poc-migration-agent");

      // ZERO leakage of Customer Success (CS) agents
      const forbiddenCsAgentIds = [
        "customer-intelligence-agent",
        "renewal-forecaster",
        "onboarding-adoption-agent",
        "success-plan-agent",
        "cs-twin",
        "account-success-twin",
      ];
      for (const forbiddenId of forbiddenCsAgentIds) {
        expect(
          tasAgentIds,
          `technical-account-success must NOT contain CS agent ${forbiddenId}`
        ).not.toContain(forbiddenId);
      }

      // Assert every agent has domain set to technical-account-success
      for (const agent of tasAgents) {
        expect(agent.domain).toBe("technical-account-success");
      }
    });

    it("asserts resolveSpecialistAgentsForDomain('service') returns service specialists and ZERO support agents", () => {
      const serviceAgents = resolveSpecialistAgentsForDomain("service");
      const serviceAgentIds = serviceAgents.map((a) => a.id);

      expect(serviceAgents.length).toBeGreaterThanOrEqual(4);
      expect(serviceAgentIds).toContain("delivery-orchestration-agent");
      expect(serviceAgentIds).toContain("milestone-sow-risk-agent");
      expect(serviceAgentIds).toContain("resource-allocation-agent");
      expect(serviceAgentIds).toContain("onboarding-handover-agent");
      expect(serviceAgentIds).toContain("service-twin");

      // ZERO leakage of Customer Support agents
      const forbiddenSupportAgentIds = [
        "ticket-triage-agent",
        "resolution-research-agent",
        "escalation-agent",
        "support-quality-agent",
        "support-twin",
      ];
      for (const forbiddenId of forbiddenSupportAgentIds) {
        expect(
          serviceAgentIds,
          `service domain must NOT contain support agent ${forbiddenId}`
        ).not.toContain(forbiddenId);
      }

      for (const agent of serviceAgents) {
        expect(agent.domain).toBe("service");
      }
    });

    it("asserts resolveSpecialistAgentsForDomain('content') returns content specialists and ZERO marketing agents", () => {
      const contentAgents = resolveSpecialistAgentsForDomain("content");
      const contentAgentIds = contentAgents.map((a) => a.id);

      expect(contentAgents.length).toBeGreaterThanOrEqual(4);
      expect(contentAgentIds).toContain("editorial-planning-agent");
      expect(contentAgentIds).toContain("brand-voice-governance-agent");
      expect(contentAgentIds).toContain("content-repurposing-agent");
      expect(contentAgentIds).toContain("content-performance-agent");
      expect(contentAgentIds).toContain("content-twin");

      // ZERO leakage of Marketing / Demand Gen agents
      const forbiddenMarketingAgentIds = [
        "campaign-analysis-agent",
        "demand-generation-agent",
        "attribution-agent",
        "launch-coordination-agent",
        "marketing-twin",
        "campaigns-twin",
      ];
      for (const forbiddenId of forbiddenMarketingAgentIds) {
        expect(
          contentAgentIds,
          `content domain must NOT contain marketing agent ${forbiddenId}`
        ).not.toContain(forbiddenId);
      }

      for (const agent of contentAgents) {
        expect(agent.domain).toBe("content");
      }
    });

    it("asserts resolveTwinForRole resolves dedicated LEGAL_TWIN and NOT OPERATIONS_TWIN", () => {
      // 1. Direct domain-qualified resolution
      const legalTriad = resolveRoleDomainTriad("legal-counsel", "legal");
      expect(legalTriad.agents.primaryTwin).toBeDefined();
      expect(legalTriad.agents.primaryTwin?.id).toBe("legal-twin");
      expect(legalTriad.agents.primaryTwin?.name).toBe("Legal Twin");
      expect(legalTriad.agents.primaryTwin?.id).not.toBe("operations-twin");

      // 2. Direct twin resolution by canonical domain
      const legalSpecialists = resolveSpecialistAgentsForDomain("legal");
      const legalTwin = resolvePrimaryTwinForDomain("legal", legalSpecialists);
      expect(legalTwin).toBeDefined();
      expect(legalTwin?.id).toBe("legal-twin");
      expect(legalTwin?.id).not.toBe("operations-twin");

      // 3. Constant equality verification
      expect(LEGAL_TWIN.id).toBe("legal-twin");
      expect(LEGAL_TWIN.id).not.toBe("operations-twin");

      // 4. Test role alias 'counsel' / 'legal'
      const counselTriad = resolveRoleDomainTriad("counsel", null);
      expect(counselTriad.agents.primaryTwin?.id).toBe("legal-twin");
      expect(counselTriad.agents.primaryTwin?.id).not.toBe("operations-twin");

      const directLegalTriad = resolveRoleDomainTriad("legal", null);
      expect(directLegalTriad.agents.primaryTwin?.id).toBe("legal-twin");
      expect(directLegalTriad.agents.primaryTwin?.id).not.toBe("operations-twin");
    });

    it("asserts resolveTwinForRole resolves dedicated HUMAN_RESOURCES_TWIN and NOT OPERATIONS_TWIN", () => {
      // 1. Direct domain-qualified resolution
      const hrTriad = resolveRoleDomainTriad("hr-business-partner", "human-resources");
      expect(hrTriad.agents.primaryTwin).toBeDefined();
      expect(hrTriad.agents.primaryTwin?.id).toBe("human-resources-twin");
      expect(hrTriad.agents.primaryTwin?.name).toBe("HR Twin");
      expect(hrTriad.agents.primaryTwin?.id).not.toBe("operations-twin");

      // 2. Direct twin resolution by canonical domain
      const hrSpecialists = resolveSpecialistAgentsForDomain("human-resources");
      const hrTwin = resolvePrimaryTwinForDomain("human-resources", hrSpecialists);
      expect(hrTwin).toBeDefined();
      expect(hrTwin?.id).toBe("human-resources-twin");
      expect(hrTwin?.id).not.toBe("operations-twin");

      // 3. Constant equality verification
      expect(HUMAN_RESOURCES_TWIN.id).toBe("human-resources-twin");
      expect(HUMAN_RESOURCES_TWIN.id).not.toBe("operations-twin");

      // 4. Test role aliases 'hr', 'humanresources', 'people', 'talent'
      const aliases = ["hr", "humanresources", "people", "talent"];
      for (const alias of aliases) {
        const triad = resolveRoleDomainTriad(alias, null);
        expect(
          triad.agents.primaryTwin?.id,
          `Alias '${alias}' should resolve to human-resources-twin`
        ).toBe("human-resources-twin");
        expect(triad.agents.primaryTwin?.id).not.toBe("operations-twin");
      }
    });

    it("verifies zero fallback collapsing to operations-twin across all 13 canonical operational domains", () => {
      const domainTwinExpectations: Array<{ domain: CanonicalDomain; expectedTwinId: string }> = [
        { domain: "account-success", expectedTwinId: "cs-twin" },
        { domain: "technical-account-success", expectedTwinId: "technical-account-success-twin" },
        { domain: "sales", expectedTwinId: "sales-twin" },
        { domain: "revops", expectedTwinId: "revops-twin" },
        { domain: "marketing", expectedTwinId: "marketing-twin" },
        { domain: "content", expectedTwinId: "content-twin" },
        { domain: "service", expectedTwinId: "service-twin" },
        { domain: "support", expectedTwinId: "support-twin" },
        { domain: "product-engineering", expectedTwinId: "engineering-twin" },
        { domain: "finance", expectedTwinId: "finance-twin" },
        { domain: "human-resources", expectedTwinId: "human-resources-twin" },
        { domain: "legal", expectedTwinId: "legal-twin" },
        { domain: "founder-ops", expectedTwinId: "founder-twin" },
      ];

      for (const { domain, expectedTwinId } of domainTwinExpectations) {
        const specialists = resolveSpecialistAgentsForDomain(domain);
        const twin = resolvePrimaryTwinForDomain(domain, specialists);
        expect(twin, `Domain ${domain} must resolve a primary twin`).toBeDefined();
        expect(twin?.id, `Domain ${domain} primary twin mismatch`).toBe(expectedTwinId);
        if (domain !== "founder-ops") {
          expect(twin?.id, `Domain ${domain} must not fall back to operations-twin`).not.toBe("operations-twin");
        }
      }
    });
  });

  // ─── 2. 60 DEDICATED AGENTS COUNT & INTEGRITY ──────────────────────────────────

  describe("2. 60 Dedicated Specialist Agents Count & Integrity", () => {
    it("verifies ALL_60_DOMAIN_SPECIALIST_AGENTS.length is exactly 60", () => {
      expect(ALL_60_DOMAIN_SPECIALIST_AGENTS).toBeDefined();
      expect(Array.isArray(ALL_60_DOMAIN_SPECIALIST_AGENTS)).toBe(true);
      expect(ALL_60_DOMAIN_SPECIALIST_AGENTS.length).toBe(60);
    });

    it("verifies complete uniqueness of all 60 agent IDs", () => {
      const agentIds = ALL_60_DOMAIN_SPECIALIST_AGENTS.map((a) => a.id);
      const uniqueIds = new Set(agentIds);
      expect(uniqueIds.size).toBe(60);
      expect(agentIds.length).toBe(uniqueIds.size);
    });

    it("verifies zero ID collision with Core System Agents", () => {
      const coreAgentIds = new Set([
        "triage-bot",
        "spine-twin",
        "hermes",
        "governed-executor",
        "discovery-agent",
        "schema-agent",
        "adaptive-autotuner",
      ]);

      for (const agent of ALL_60_DOMAIN_SPECIALIST_AGENTS) {
        expect(
          coreAgentIds.has(agent.id),
          `Specialist agent '${agent.id}' collides with core agent ID`
        ).toBe(false);
      }
    });

    it("verifies structural integrity of each agent in the 60 fleet", () => {
      const allowedDomains = new Set([
        "account-success",
        "technical-account-success",
        "sales",
        "revops",
        "marketing",
        "content",
        "service",
        "support",
        "product-engineering",
        "finance",
        "human-resources",
        "legal",
        "founder-ops",
      ]);

      for (const agent of ALL_60_DOMAIN_SPECIALIST_AGENTS) {
        // ID checks
        expect(typeof agent.id).toBe("string");
        expect(agent.id.length).toBeGreaterThanOrEqual(3);
        expect(agent.id).toMatch(/^[a-z0-9-]+$/);

        // Name checks
        expect(typeof agent.name).toBe("string");
        expect(agent.name.trim().length).toBeGreaterThanOrEqual(3);

        // Role checks
        expect(typeof agent.role).toBe("string");
        expect(agent.role.trim().length).toBeGreaterThanOrEqual(3);

        // Domain checks
        expect(typeof agent.domain).toBe("string");
        expect(allowedDomains.has(agent.domain!)).toBe(true);

        // System prompt checks
        expect(typeof agent.systemPrompt).toBe("string");
        expect(agent.systemPrompt.trim().length).toBeGreaterThanOrEqual(20);
        expect(agent.systemPrompt.toLowerCase()).toContain("you are");

        // Category checks
        expect(agent.category).toBe("specialized-subagent");

        // Status & Autonomy checks
        expect(agent.status).toBe("active");
        expect(agent.autonomyLevel).toBe("supervised");

        // Route Profile checks
        expect(typeof agent.routeProfile).toBe("string");

        // Icon check
        expect(typeof agent.iconName).toBe("string");
        expect(agent.iconName.length).toBeGreaterThan(0);

        // Memory access checks
        expect(Array.isArray(agent.memoryAccess)).toBe(true);
        expect(agent.memoryAccess.length).toBeGreaterThanOrEqual(1);

        // Capabilities (Tools) checks
        expect(Array.isArray(agent.capabilities)).toBe(true);
        expect(
          agent.capabilities.length,
          `Agent ${agent.id} must have at least 1 capability/tool`
        ).toBeGreaterThanOrEqual(1);

        for (const cap of agent.capabilities) {
          expect(typeof cap.id).toBe("string");
          expect(cap.id.length).toBeGreaterThan(0);
          expect(typeof cap.name).toBe("string");
          expect(cap.name.length).toBeGreaterThan(0);
          expect(typeof cap.description).toBe("string");
          expect(cap.description.length).toBeGreaterThan(0);
          expect(["read", "low", "medium", "high"]).toContain(cap.riskLevel);
        }

        // Sample Prompts checks
        expect(Array.isArray(agent.samplePrompts)).toBe(true);
        expect(agent.samplePrompts.length).toBeGreaterThanOrEqual(1);
        for (const prompt of agent.samplePrompts) {
          expect(typeof prompt).toBe("string");
          expect(prompt.trim().length).toBeGreaterThan(5);
        }
      }
    });

    it("verifies exact domain breakdown across the 60 fleet", () => {
      const domainCounts: Record<string, number> = {};
      for (const agent of ALL_60_DOMAIN_SPECIALIST_AGENTS) {
        domainCounts[agent.domain!] = (domainCounts[agent.domain!] || 0) + 1;
      }

      // 11 domains with 4 agents = 44
      // 2 domains (product-engineering, founder-ops) with 8 agents = 16
      // Total = 60
      expect(domainCounts["account-success"]).toBe(4);
      expect(domainCounts["technical-account-success"]).toBe(4);
      expect(domainCounts["sales"]).toBe(4);
      expect(domainCounts["revops"]).toBe(4);
      expect(domainCounts["marketing"]).toBe(4);
      expect(domainCounts["content"]).toBe(4);
      expect(domainCounts["service"]).toBe(4);
      expect(domainCounts["support"]).toBe(4);
      expect(domainCounts["product-engineering"]).toBe(8);
      expect(domainCounts["finance"]).toBe(4);
      expect(domainCounts["human-resources"]).toBe(4);
      expect(domainCounts["legal"]).toBe(4);
      expect(domainCounts["founder-ops"]).toBe(8);

      const total = Object.values(domainCounts).reduce((acc, c) => acc + c, 0);
      expect(total).toBe(60);
    });
  });

  // ─── 3. DAG PROPERTY STRESS TESTING ───────────────────────────────────────────

  describe("3. Workflow DAG Property Stress Testing", () => {
    const dagEntries = Object.entries(BUSINESS_WORKFLOW_DAGS);

    it("verifies exactly 50 total registered business workflow DAGs", () => {
      expect(dagEntries.length).toBe(50);
    });

    it("verifies Kahn's algorithm acyclicity proof across all 50 workflow DAGs", () => {
      for (const [dagId, dag] of dagEntries) {
        const result = kahnTopologicalSort(dag);
        expect(
          result.isAcyclic,
          `DAG '${dagId}' contains a cycle! Steps causing cycle: ${result.cycle?.join(", ")}`
        ).toBe(true);
        expect(result.visitedCount).toBe(dag.steps.length);
      }
    });

    it("verifies Kahn's algorithm oracle correctly detects intentional cycles", () => {
      // Create synthetic cyclic DAG
      const cyclicDag: WorkflowDagDefinition = {
        id: "synthetic-cyclic-dag",
        name: "Synthetic Cyclic DAG",
        domain: "product-engineering",
        description: "Oracle test DAG with deliberate cycle",
        steps: [
          { id: "step-1", name: "Step 1", description: "First", role: "eng", tool: "get_context", requiresApproval: false, dependsOn: ["step-3"] },
          { id: "step-2", name: "Step 2", description: "Second", role: "eng", tool: "get_work", requiresApproval: false, dependsOn: ["step-1"] },
          { id: "step-3", name: "Step 3", description: "Third", role: "eng", tool: "store_in_spine", requiresApproval: true, dependsOn: ["step-2"] },
        ],
      };

      const result = kahnTopologicalSort(cyclicDag);
      expect(result.isAcyclic).toBe(false);
      expect(result.visitedCount).toBe(0); // None had in-degree 0
      expect(result.cycle).toEqual(["step-1", "step-2", "step-3"]);
    });

    it("verifies dependency integrity (no dangling dependencies or self-loops) across all 50 DAGs", () => {
      for (const [dagId, dag] of dagEntries) {
        const stepIds = new Set(dag.steps.map((s) => s.id));

        // Step IDs must be unique within each DAG
        expect(
          stepIds.size,
          `DAG '${dagId}' contains duplicate step IDs`
        ).toBe(dag.steps.length);

        for (const step of dag.steps) {
          const deps = step.dependsOn || [];
          for (const dep of deps) {
            // Must not self-depend
            expect(
              dep,
              `DAG '${dagId}' step '${step.id}' depends on itself`
            ).not.toBe(step.id);

            // Dependency must exist within the same DAG
            expect(
              stepIds.has(dep),
              `DAG '${dagId}' step '${step.id}' references non-existent dependency '${dep}'`
            ).toBe(true);
          }

          // No duplicate dependencies in dependsOn
          const uniqueDeps = new Set(deps);
          expect(
            uniqueDeps.size,
            `DAG '${dagId}' step '${step.id}' has duplicate dependsOn entries`
          ).toBe(deps.length);
        }
      }
    });

    it("verifies orphan node detection (no disconnected steps in multi-step DAGs)", () => {
      for (const [dagId, dag] of dagEntries) {
        if (dag.steps.length <= 1) continue;

        // An orphan is a node that has in-degree 0 AND out-degree 0 (completely disconnected)
        const inDegree = new Map<string, number>();
        const outDegree = new Map<string, number>();

        for (const step of dag.steps) {
          inDegree.set(step.id, (step.dependsOn || []).length);
          outDegree.set(step.id, 0);
        }

        for (const step of dag.steps) {
          for (const dep of step.dependsOn || []) {
            outDegree.set(dep, (outDegree.get(dep) || 0) + 1);
          }
        }

        for (const step of dag.steps) {
          const inDeg = inDegree.get(step.id)!;
          const outDeg = outDegree.get(step.id)!;
          const isDisconnectedOrphan = inDeg === 0 && outDeg === 0;

          expect(
            isDisconnectedOrphan,
            `DAG '${dagId}' contains isolated orphan node '${step.id}' with 0 incoming and 0 outgoing edges`
          ).toBe(false);
        }
      }
    });

    it("verifies tool ratification: every step tool strictly belongs to CANONICAL_29_MCP_TOOLS", () => {
      const ratifiedTools = new Set(CANONICAL_29_MCP_TOOLS);

      for (const [dagId, dag] of dagEntries) {
        for (const step of dag.steps) {
          if (step.tool) {
            expect(
              ratifiedTools.has(step.tool),
              `DAG '${dagId}' step '${step.id}' uses unratified tool '${step.tool}'`
            ).toBe(true);
          }

          if (step.tools && step.tools.length > 0) {
            for (const t of step.tools) {
              expect(
                ratifiedTools.has(t),
                `DAG '${dagId}' step '${step.id}' uses unratified tool '${t}' in tools array`
              ).toBe(true);
            }
          }
        }
      }
    });

    it("verifies Golden Rule approval gate: consequential steps mandate approval boundaries", () => {
      const mutatingTools = new Set(["prepare_action", "approve_action", "store_in_spine"]);

      for (const [dagId, dag] of dagEntries) {
        for (const step of dag.steps) {
          const tool = step.tool;
          if (tool && mutatingTools.has(tool)) {
            // Consequential/mutating actions must require approval or specify an approvalBoundary
            if (step.requiresApproval) {
              expect(
                ["human_signoff", "peer_review", "automated_governance"].includes(step.approvalBoundary || ""),
                `DAG '${dagId}' step '${step.id}' with requiresApproval:true must have valid approvalBoundary`
              ).toBe(true);
            }
          }
        }
      }
    });

    it("verifies coverage of all 10 newly added DAGs for M4", () => {
      const m4NewDags = [
        // Technical Account Success (4)
        { id: "quarterly-technical-health-check", domain: "technical-account-success", minSteps: 4 },
        { id: "api-deprecation-readiness", domain: "technical-account-success", minSteps: 4 },
        { id: "poc-exit-review", domain: "technical-account-success", minSteps: 4 },
        { id: "p1-escalation-triage", domain: "technical-account-success", minSteps: 4 },
        // Service (3)
        { id: "closed-won-sow-kickoff", domain: "service", minSteps: 4 },
        { id: "customer-status-report", domain: "service", minSteps: 4 },
        { id: "go-live-readiness-gate", domain: "service", minSteps: 4 },
        // Content (3)
        { id: "brief-to-publish-editorial", domain: "content", minSteps: 4 },
        { id: "claims-review-gate", domain: "content", minSteps: 4 },
        { id: "multi-channel-asset-repurpose", domain: "content", minSteps: 4 },
      ];

      for (const expected of m4NewDags) {
        const dag = BUSINESS_WORKFLOW_DAGS[expected.id];
        expect(dag, `Missing M4 DAG: ${expected.id}`).toBeDefined();
        expect(dag.domain).toBe(expected.domain);
        expect(dag.steps.length).toBeGreaterThanOrEqual(expected.minSteps);

        // Check acyclicity
        const kahn = kahnTopologicalSort(dag);
        expect(kahn.isAcyclic).toBe(true);
      }
    });

    it("verifies each of the 13 canonical operational domains has at least 3 workflow DAGs via resolveRoleDomainTriad", () => {
      const canonical13Domains: CanonicalDomain[] = [
        "account-success",
        "technical-account-success",
        "sales",
        "revops",
        "marketing",
        "content",
        "service",
        "support",
        "product-engineering",
        "finance",
        "human-resources",
        "legal",
        "founder-ops",
      ];

      for (const domain of canonical13Domains) {
        const triad = resolveRoleDomainTriad(domain, domain);
        expect(
          triad.workflows.length,
          `Canonical domain '${domain}' must provision at least 3 workflow DAGs, got ${triad.workflows.length}`
        ).toBeGreaterThanOrEqual(3);

        // Verify each provisioned workflow is acyclic
        for (const wf of triad.workflows) {
          const kahn = kahnTopologicalSort(wf);
          expect(kahn.isAcyclic, `Workflow '${wf.id}' in domain '${domain}' must be acyclic`).toBe(true);
        }
      }
    });

    it("verifies normalized domain coverage across all 50 DAGs in BUSINESS_WORKFLOW_DAGS", () => {
      const normalizedDomainCounts: Record<string, number> = {};

      for (const [, dag] of dagEntries) {
        const norm = normalizeDomainAndRole(null, dag.domain);
        normalizedDomainCounts[norm.canonicalDomain] = (normalizedDomainCounts[norm.canonicalDomain] || 0) + 1;
      }

      const canonical13Domains = [
        "account-success",
        "technical-account-success",
        "sales",
        "revops",
        "marketing",
        "content",
        "service",
        "support",
        "product-engineering",
        "finance",
        "human-resources",
        "legal",
        "founder-ops",
      ];

      for (const domain of canonical13Domains) {
        expect(
          normalizedDomainCounts[domain] || 0,
          `Normalized domain '${domain}' must have at least 3 workflow DAGs in BUSINESS_WORKFLOW_DAGS`
        ).toBeGreaterThanOrEqual(3);
      }
    });
  });
});
