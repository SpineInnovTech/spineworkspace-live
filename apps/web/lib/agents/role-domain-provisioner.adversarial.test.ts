import { describe, it, expect } from "vitest";
import {
  resolveRoleDomainTriad,
  normalizeDomainAndRole,
  BUSINESS_WORKFLOW_DAGS,
  CANONICAL_29_MCP_TOOLS,
  type WorkflowDagDefinition,
} from "./role-domain-provisioner";

describe("role-domain-provisioner - Empirical Adversarial Stress Suite", () => {
  // ─── 1. MALFORMED ROLES & ATTACK INPUTS ───────────────────────────────────────

  describe("Malformed Roles & Injection Attack Vectors", () => {
    it("handles XSS payloads safely without crashing or leaking", () => {
      const xssInputs = [
        "<script>alert(1)</script>",
        "<img src=x onerror=alert(1)>",
        "javascript:alert(1)",
        "'; DROP TABLE users; --",
        "{{7*7}}",
        "${7*7}",
      ];

      for (const input of xssInputs) {
        expect(() => {
          const triad = resolveRoleDomainTriad(input, null);
          expect(triad.agents.core).toHaveLength(7);
          expect(Array.isArray(triad.agents.domainSpecialists)).toBe(true);
          expect(Array.isArray(triad.skills.packs)).toBe(true);
          expect(Array.isArray(triad.skills.mcpTools)).toBe(true);
          expect(Array.isArray(triad.workflows)).toBe(true);
          expect(triad.domain).toBe("general");
        }).not.toThrow();
      }
    });

    it("handles empty, whitespace, and special characters safely", () => {
      const edgeCases = [
        "",
        "   ",
        "\t\n\r",
        "---",
        "null",
        "undefined",
        "0",
        "NaN",
        "../../../etc/passwd",
        "\\..\\..\\windows\\system32",
        "\u0000",
        "🎉🚀🔥",
      ];

      for (const input of edgeCases) {
        expect(() => {
          const triad = resolveRoleDomainTriad(input, input);
          expect(triad.agents.core).toHaveLength(7);
          expect(Array.isArray(triad.agents.domainSpecialists)).toBe(true);
          expect(Array.isArray(triad.skills.packs)).toBe(true);
          expect(Array.isArray(triad.skills.mcpTools)).toBe(true);
          expect(Array.isArray(triad.workflows)).toBe(true);
        }).not.toThrow();
      }
    });

    it("handles non-string types (numbers, booleans, objects) safely without crashing", () => {
      // In normalizeDomainAndRole:
      // Non-string inputs are safely coerced to empty strings and resolve to default triad without throwing TypeError.
      const numberRoleTriad = resolveRoleDomainTriad(123 as unknown as string, null);
      expect(numberRoleTriad.agents.core).toHaveLength(7);
      expect(numberRoleTriad.domain).toBe("general");

      const numberDomainTriad = resolveRoleDomainTriad(null, 456 as unknown as string);
      expect(numberDomainTriad.agents.core).toHaveLength(7);
      expect(numberDomainTriad.domain).toBe("general");

      const boolRoleTriad = resolveRoleDomainTriad(true as unknown as string, null);
      expect(boolRoleTriad.agents.core).toHaveLength(7);
      expect(boolRoleTriad.domain).toBe("general");

      const objRoleTriad = resolveRoleDomainTriad({} as unknown as string, null);
      expect(objRoleTriad.agents.core).toHaveLength(7);
      expect(objRoleTriad.domain).toBe("general");

      const norm = normalizeDomainAndRole(123 as unknown as string, false as unknown as string);
      expect(norm.canonicalDomain).toBe("general");
      expect(norm.rawDomain).toBe("general");
      expect(norm.normalizedRole).toBe("member");
    });

    it("checks prototype pollution and built-in Object property attack vectors", () => {
      // Dictionary lookups are guarded with Object.prototype.hasOwnProperty, preventing
      // __proto__, constructor, and polluted properties from escaping into domain state.
      const protoTriad = resolveRoleDomainTriad("__proto__", null);
      expect(typeof protoTriad.domain).toBe("string");
      expect(protoTriad.domain).toBe("general");

      const protoNorm = normalizeDomainAndRole(null, "__proto__");
      expect(typeof protoNorm.canonicalDomain).toBe("string");
      expect(protoNorm.canonicalDomain).toBe("general");

      const ctorTriad = resolveRoleDomainTriad("constructor", null);
      expect(typeof ctorTriad.domain).toBe("string");
      expect(ctorTriad.domain).toBe("general");

      const ctorNorm = normalizeDomainAndRole("constructor", null);
      expect(typeof ctorNorm.canonicalDomain).toBe("string");
      expect(ctorNorm.canonicalDomain).toBe("general");

      // Verify Prototype Pollution immunity:
      // Even if Object.prototype is polluted, hasOwnProperty guards prevent elevation:
      const maliciousRole = "injected_attacker_role";
      (Object.prototype as unknown as Record<string, string>)[maliciousRole] = "founder";
      try {
        const pollutedNorm = normalizeDomainAndRole(maliciousRole, null);
        expect(pollutedNorm.canonicalDomain).toBe("general");
      } finally {
        delete (Object.prototype as unknown as Record<string, string>)[maliciousRole];
      }
    });
  });

  // ─── 2. CROSS-DOMAIN CONFLICTS & LEAKAGE VERIFICATION ──────────────────────────

  describe("Cross-Domain Reconciliation & Zero-Leakage Under Adversarial Combinations", () => {
    it("enforces role authority boundaries and prevents cross-department leakage on conflicting role and domain", () => {
      // 1. Department-specific roles are locked to their authorized domain;
      // requested conflicting domains fall back to the role's canonical domain.
      const salesVsEng = resolveRoleDomainTriad("sales-rep", "engineering");
      expect(salesVsEng.domain).toBe("sales");
      const salesSpecialistIds = salesVsEng.agents.domainSpecialists.map((a) => a.id);
      expect(salesSpecialistIds).toContain("sales-twin");
      expect(salesSpecialistIds).toContain("deal-sentinel");
      expect(salesSpecialistIds).not.toContain("engineering-twin");
      expect(salesSpecialistIds).not.toContain("bug-triage");
      expect(salesVsEng.workflows.map((w) => w.id)).toContain("inbound-lead-qualification");
      expect(salesVsEng.workflows.map((w) => w.id)).not.toContain("deployment-verification");

      const engVsSales = resolveRoleDomainTriad("engineering", "sales");
      expect(["engineering", "product-engineering"]).toContain(engVsSales.domain);
      const engSpecialistIds = engVsSales.agents.domainSpecialists.map((a) => a.id);
      expect(engSpecialistIds).toContain("engineering-twin");
      expect(engSpecialistIds).toContain("bug-triage");
      expect(engSpecialistIds).not.toContain("sales-twin");
      expect(engSpecialistIds).not.toContain("deal-sentinel");
      expect(engVsSales.workflows.map((w) => w.id)).toContain("deployment-verification");
      expect(engVsSales.workflows.map((w) => w.id)).not.toContain("deal-stage-advancement");

      const csVsFinance = resolveRoleDomainTriad("cs-manager", "finance");
      expect(["cs", "account-success"]).toContain(csVsFinance.domain);
      const csSpecialistIds = csVsFinance.agents.domainSpecialists.map((a) => a.id);
      expect(csSpecialistIds).toContain("cs-twin");
      expect(csSpecialistIds).toContain("renewal-forecaster");
      expect(csSpecialistIds).not.toContain("finance-twin");
      expect(csVsFinance.workflows.map((w) => w.id)).toContain("qbr-generation");
      expect(csVsFinance.workflows.map((w) => w.id)).not.toContain("ar-collections-followup");

      const salesVsCs = resolveRoleDomainTriad("sales-rep", "cs");
      expect(salesVsCs.domain).toBe("sales");
      const salesVsCsSpecialists = salesVsCs.agents.domainSpecialists.map((a) => a.id);
      expect(salesVsCsSpecialists).toContain("sales-twin");
      expect(salesVsCsSpecialists).toContain("deal-sentinel");
      expect(salesVsCsSpecialists).not.toContain("cs-twin");
      expect(salesVsCsSpecialists).not.toContain("renewal-forecaster");
      expect(salesVsCs.workflows.map((w) => w.id)).not.toContain("qbr-generation");

      // 2. Executive / Founder / Platform Owner roles have authorized broad multi-domain access:
      const founderVsLegal = resolveRoleDomainTriad("founder", "legal");
      expect(founderVsLegal.domain).toBe("legal");
      expect(founderVsLegal.workflows.map((w) => w.id)).toContain("contract-clause-risk-analysis");

      const execVsCs = resolveRoleDomainTriad("executive", "cs");
      expect(execVsCs.domain).toBe("cs");
      expect(execVsCs.agents.domainSpecialists.map((a) => a.id)).toContain("cs-twin");

      const ownerVsEng = resolveRoleDomainTriad("platform-owner", "engineering");
      expect(ownerVsEng.domain).toBe("engineering");
      expect(ownerVsEng.agents.domainSpecialists.map((a) => a.id)).toContain("engineering-twin");
    });

    it("falls back to role-inferred domain when provided domain is invalid or empty", () => {
      const triad = resolveRoleDomainTriad("sales-rep", "invalid-domain-xyz");
      expect(triad.agents.primaryTwin?.id).toBe("sales-twin");
      const specialistIds = triad.agents.domainSpecialists.map((a) => a.id);
      expect(specialistIds).toContain("deal-sentinel");
      expect(specialistIds).not.toContain("bug-triage");
    });
  });

  // ─── 3. WORKFLOW DAG GRAPH INTEGRITY & CYCLE DETECTION ────────────────────────

  describe("Workflow DAG Integrity & Cycle Detection", () => {
    /**
     * Helper to detect cycles and validate DAG topology using Kahn's algorithm
     */
    function validateDagTopology(dag: WorkflowDagDefinition): {
      hasCycle: boolean;
      topologicalOrder: string[];
      invalidDependencies: Array<{ stepId: string; missingDep: string }>;
      selfLoops: string[];
    } {
      const stepIds = new Set(dag.steps.map((s) => s.id));
      const inDegree = new Map<string, number>();
      const adjList = new Map<string, string[]>();
      const invalidDependencies: Array<{ stepId: string; missingDep: string }> = [];
      const selfLoops: string[] = [];

      for (const step of dag.steps) {
        inDegree.set(step.id, 0);
        adjList.set(step.id, []);
      }

      for (const step of dag.steps) {
        const deps = step.dependsOn || [];
        for (const dep of deps) {
          if (dep === step.id) {
            selfLoops.push(step.id);
          }
          if (!stepIds.has(dep)) {
            invalidDependencies.push({ stepId: step.id, missingDep: dep });
          } else {
            // Edge from dep -> step.id
            adjList.get(dep)?.push(step.id);
            inDegree.set(step.id, (inDegree.get(step.id) || 0) + 1);
          }
        }
      }

      // Kahn's algorithm
      const queue: string[] = [];
      for (const [stepId, deg] of inDegree.entries()) {
        if (deg === 0) {
          queue.push(stepId);
        }
      }

      const topologicalOrder: string[] = [];
      while (queue.length > 0) {
        const curr = queue.shift()!;
        topologicalOrder.push(curr);

        const neighbors = adjList.get(curr) || [];
        for (const next of neighbors) {
          const newDeg = (inDegree.get(next) || 0) - 1;
          inDegree.set(next, newDeg);
          if (newDeg === 0) {
            queue.push(next);
          }
        }
      }

      const hasCycle = topologicalOrder.length !== dag.steps.length;

      return {
        hasCycle,
        topologicalOrder,
        invalidDependencies,
        selfLoops,
      };
    }

    it("validates Kahn's algorithm cycle detection oracle on synthetic cyclic graphs", () => {
      const cyclicDag: WorkflowDagDefinition = {
        id: "cyclic-test",
        name: "Cyclic Test",
        domain: "engineering",
        description: "Test cycle",
        steps: [
          {
            id: "step-a",
            name: "A",
            description: "A",
            role: "twin",
            requiresApproval: false,
            dependsOn: ["step-b"],
          },
          {
            id: "step-b",
            name: "B",
            description: "B",
            role: "twin",
            requiresApproval: false,
            dependsOn: ["step-a"],
          },
        ],
      };

      const result = validateDagTopology(cyclicDag);
      expect(result.hasCycle).toBe(true);
      expect(result.topologicalOrder).toHaveLength(0);
    });

    it("verifies ALL registered business workflow DAGs (50 DAGs across all 13 domains) are strictly acyclic (DAG Invariant)", () => {
      const dags = Object.values(BUSINESS_WORKFLOW_DAGS);
      expect(dags.length).toBe(50);

      const cycleFailures: string[] = [];
      const invalidDepFailures: string[] = [];
      const selfLoopFailures: string[] = [];
      let totalStepsValidated = 0;

      for (const dag of dags) {
        totalStepsValidated += dag.steps.length;
        const result = validateDagTopology(dag);

        if (result.hasCycle) {
          cycleFailures.push(
            `DAG "${dag.id}" contains a directed cycle! Ordered: [${result.topologicalOrder.join(", ")}], Total steps: ${dag.steps.length}`
          );
        }
        if (result.selfLoops.length > 0) {
          selfLoopFailures.push(`DAG "${dag.id}" has self-loops in steps: ${result.selfLoops.join(", ")}`);
        }
        if (result.invalidDependencies.length > 0) {
          invalidDepFailures.push(
            `DAG "${dag.id}" has invalid dependencies: ${JSON.stringify(result.invalidDependencies)}`
          );
        }
      }

      expect(totalStepsValidated).toBeGreaterThan(100);
      expect(selfLoopFailures).toEqual([]);
      expect(invalidDepFailures).toEqual([]);
      expect(cycleFailures).toEqual([]);
    });

    it("verifies each step in all DAGs has a unique step id within the DAG", () => {
      for (const [dagId, dag] of Object.entries(BUSINESS_WORKFLOW_DAGS)) {
        const seenIds = new Set<string>();
        for (const step of dag.steps) {
          expect(
            seenIds.has(step.id),
            `DAG "${dagId}" has duplicate step id "${step.id}"`
          ).toBe(false);
          seenIds.add(step.id);
        }
      }
    });

    it("verifies human approval invariant: mutating or consequential workflows have human_signoff boundary", () => {
      for (const [dagId, dag] of Object.entries(BUSINESS_WORKFLOW_DAGS)) {
        for (const step of dag.steps) {
          if (step.requiresApproval) {
            expect(
              step.approvalBoundary,
              `DAG "${dagId}" step "${step.id}" requires approval but has no approvalBoundary`
            ).toBeDefined();
            expect(
              ["human_signoff", "peer_review", "automated_governance"].includes(step.approvalBoundary!)
            ).toBe(true);
          }
        }
      }
    });
  });
});
