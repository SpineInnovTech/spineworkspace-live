import { describe, expect, it } from "vitest";
import {
  planViewProjections,
  executeFederatedProjection,
  coordinateParallelWork,
  planGovernedExecutionRoute,
  DUAL_PATH_CAPABILITY_ROUTES,
} from "./federated-projection";
import type {
  ProjectionRequest,
  ParallelWorkItemContext,
  WorkContribution,
} from "@spineworkspace/contracts";

describe("Federated Projection Engine & Multi-Path Execution", () => {
  describe("planViewProjections & executeFederatedProjection", () => {
    it("composes communications.inbox from live host capability (Path A) and persistent Fabric context (Path B) without mandatory ingestion", async () => {
      const request: ProjectionRequest = {
        viewId: "communications.inbox",
        resourceType: "email.message",
        context: {
          tenantId: "tenant_test",
          workspaceId: "ws_test",
          subjectId: "user_test",
        },
        execution: {
          strategy: "hybrid",
          concurrency: "parallel",
        },
      };

      const plan = planViewProjections(request);
      expect(plan).toHaveLength(2);

      const liveSlice = plan.find((s) => s.source === "host_capability");
      expect(liveSlice).toBeDefined();
      expect(liveSlice?.requiresFabricWrite).toBe(false);

      const fabricSlice = plan.find((s) => s.source === "spine_fabric");
      expect(fabricSlice).toBeDefined();

      const response = await executeFederatedProjection(request);
      expect(response.viewId).toBe("communications.inbox");
      expect(response.completeness).toBe("partial");
      expect(response.slices).toHaveLength(2);

      const liveRes = response.slices.find((s) => s.source === "host_capability");
      expect(liveRes?.freshness).toBe("live");
      expect(liveRes?.requiresFabricWrite).toBe(false);
      expect(Array.isArray(liveRes?.data)).toBe(true);

      const fabricRes = response.slices.find((s) => s.source === "spine_fabric");
      expect(fabricRes?.freshness).toBe("canonical_reconciled");
      // Rule R11: Unbound by default with zero fabricated records
      expect((fabricRes?.data as any)?.status).toBe("unbound");
      expect(fabricRes?.verified).toBe(false);

      // Verify bound projection resolution when slice resolvers are provided
      const boundResponse = await executeFederatedProjection(request, {
        sliceResolvers: {
          slice_fabric_account_anchor: async () => ({
            accountId: "acct_live_01",
            accountName: "Verified Live Corp",
          }),
        },
      });
      expect(boundResponse.completeness).toBe("complete");
      const boundFabricRes = boundResponse.slices.find((s) => s.source === "spine_fabric");
      expect(boundFabricRes?.verified).toBe(true);
      expect((boundFabricRes?.data as any)?.accountId).toBe("acct_live_01");
    });

    it("composes Account 360 view from Path A (Live CRM), Path B (Fabric Master & Commitments), and Path C (ACIE Knowledge RAG)", async () => {
      const request: ProjectionRequest = {
        viewId: "account.360",
        resourceType: "crm.account",
        context: {
          tenantId: "tenant_test",
          workspaceId: "ws_test",
          subjectId: "user_test",
        },
        execution: {
          strategy: "adaptive",
          concurrency: "parallel",
        },
      };

      const response = await executeFederatedProjection(request, {
        sliceResolvers: {
          slice_fabric_account_master: async () => ({ accountId: "acct_01", status: "active" }),
          slice_live_crm_opportunity: async () => ({ opportunityId: "opp_01", stage: "commit" }),
          slice_acie_risk_synthesis: async () => ({ confidence: 0.95, keyRisks: ["Clause 14"] }),
          slice_fabric_commitments: async () => [],
        },
      });
      expect(response.completeness).toBe("complete");
      expect(response.slices).toHaveLength(4);

      // Verify all 3 operating paths exist in the composed operational view
      const sources = response.slices.map((s) => s.source);
      expect(sources).toContain("host_capability");
      expect(sources).toContain("spine_fabric");
      expect(sources).toContain("context_retrieval");

      const acieSlice = response.slices.find((s) => s.source === "context_retrieval");
      expect(acieSlice?.componentKey).toBe("contract_analysis");
      expect((acieSlice?.data as any)?.confidence).toBeGreaterThan(0.9);
    });

    it("handles slice failure gracefully with partial completeness without crashing whole view", async () => {
      const failingRequest: ProjectionRequest = {
        viewId: "communications.inbox",
        resourceType: "email.message",
        context: {
          tenantId: "tenant_test",
          workspaceId: "ws_test",
          subjectId: "user_test",
        },
        execution: {
          strategy: "live",
          concurrency: "parallel",
        },
      };

      const failingResolver = async () => {
        throw new Error("Host route rate-limited");
      };

      const response = await executeFederatedProjection(failingRequest, failingResolver);
      expect(response.completeness).toBe("partial");
      const errorSlice = response.slices.find((s) => s.error);
      expect(errorSlice?.error).toContain("Host route rate-limited");
      expect(errorSlice?.verified).toBe(false);
    });
  });

  describe("coordinateParallelWork (Multi-Host Parallelism)", () => {
    const baseContext: ParallelWorkItemContext = {
      workItemId: "work_acme_renewal",
      title: "Acme Q4 Renewal",
      status: "active",
      baseVersion: 1,
      currentVersion: 1,
      participants: [
        {
          participantId: "part_chatgpt",
          participantType: "ai_host",
          name: "ChatGPT",
          hostType: "chatgpt",
          authorizedScope: ["email.read"],
          status: "idle",
        },
        {
          participantId: "part_claude",
          participantType: "ai_host",
          name: "Claude",
          hostType: "claude",
          authorizedScope: ["contracts.read"],
          status: "idle",
        },
      ],
      contributions: [],
      conflictResolutionPolicy: "merge_compatible",
    };

    it("applies sequential contribution on currentVersion cleanly", () => {
      const contribution: WorkContribution = {
        contributionId: "cb_01",
        participantId: "part_chatgpt",
        participantName: "ChatGPT",
        timestamp: new Date().toISOString(),
        patch: { customerSentiment: "positive", recentTopic: "SLA expansion" },
        summary: "Extracted customer email sentiment",
        evidenceRefs: ["msg_live_01"],
        concurrencyVersion: 1,
      };

      const result = coordinateParallelWork(baseContext, contribution);
      expect(result.success).toBe(true);
      expect(result.updatedContext.currentVersion).toBe(2);
      expect(result.updatedContext.contributions).toHaveLength(1);
    });

    it("auto-merges compatible non-overlapping concurrent contributions from multiple AI hosts", () => {
      // First contribution bumps version to 2
      const firstContribution: WorkContribution = {
        contributionId: "cb_01",
        participantId: "part_chatgpt",
        participantName: "ChatGPT",
        timestamp: new Date().toISOString(),
        patch: { customerSentiment: "positive" },
        summary: "Emails analyzed",
        evidenceRefs: ["msg_01"],
        concurrencyVersion: 1,
      };
      const seq1 = coordinateParallelWork(baseContext, firstContribution);
      expect(seq1.success).toBe(true);

      // Second contribution was prepared concurrently on stale version 1 by Claude, but modifies different field
      const concurrentClaudeContribution: WorkContribution = {
        contributionId: "cb_02",
        participantId: "part_claude",
        participantName: "Claude",
        timestamp: new Date().toISOString(),
        patch: { contractTerms: "Data sovereignty Clause 14 confirmed" },
        summary: "Contract terms evaluated",
        evidenceRefs: ["doc_contract"],
        concurrencyVersion: 1, // Stale!
      };

      const seq2 = coordinateParallelWork(seq1.updatedContext, concurrentClaudeContribution);
      expect(seq2.success).toBe(true);
      expect(seq2.updatedContext.currentVersion).toBe(3);
      expect(seq2.updatedContext.contributions).toHaveLength(2);
    });

    it("detects field collision on concurrent updates and halts without silent overwrite", () => {
      const firstContribution: WorkContribution = {
        contributionId: "cb_01",
        participantId: "part_chatgpt",
        participantName: "ChatGPT",
        timestamp: new Date().toISOString(),
        patch: { targetRenewalDate: "2026-11-15" },
        summary: "Proposed earlier renewal date",
        evidenceRefs: ["msg_01"],
        concurrencyVersion: 1,
      };
      const seq1 = coordinateParallelWork(baseContext, firstContribution);

      // Concurrent contribution also modifies targetRenewalDate on stale version 1
      const conflictingContribution: WorkContribution = {
        contributionId: "cb_02",
        participantId: "part_claude",
        participantName: "Claude",
        timestamp: new Date().toISOString(),
        patch: { targetRenewalDate: "2026-12-31" }, // Collision!
        summary: "Proposed extended renewal date based on legal review",
        evidenceRefs: ["doc_legal"],
        concurrencyVersion: 1,
      };

      const seq2 = coordinateParallelWork(seq1.updatedContext, conflictingContribution);
      expect(seq2.success).toBe(false);
      expect(seq2.conflict).toBeDefined();
      expect(seq2.conflict?.fieldPaths).toContain("targetRenewalDate");
      expect(seq2.updatedContext.unresolvedConflicts).toHaveLength(1);
    });
  });

  describe("planGovernedExecutionRoute (Dual-Path Routing)", () => {
    it("selects Route A (Host-Mediated) when capability permits delegation and host exposes tool", () => {
      const plan = planGovernedExecutionRoute(
        "crm.account.update",
        { accountId: "acct_123", stage: "Closed Won" },
        {
          preferredHost: "chatgpt",
          hostExposesTool: true,
          governanceApprovalId: "gov_app_123",
        }
      );

      expect(plan.routeType).toBe("host_mediated");
      if (plan.routeType === "host_mediated") {
        expect(plan.targetHost).toBe("chatgpt");
        expect(plan.observationRequired).toBe(true);
        expect(plan.reconciliationTarget).toBe("spine_fabric");
      }
    });

    it("selects Route B (Spine-Managed via Hermes) when host does not expose tool", () => {
      const plan = planGovernedExecutionRoute(
        "crm.account.update",
        { accountId: "acct_123", stage: "Closed Won" },
        {
          preferredHost: "chatgpt",
          hostExposesTool: false, // Host lacks private tool
        }
      );

      expect(plan.routeType).toBe("spine_managed");
      if (plan.routeType === "spine_managed") {
        expect(plan.hermesAdapterId).toBe("adapter_crm");
        expect(plan.sourceReadbackRequired).toBe(true);
        expect(plan.reconciliationTarget).toBe("spine_fabric");
      }
    });

    it("selects Route B for canary probe spine.proof.echo (not delegatable to host)", () => {
      const plan = planGovernedExecutionRoute("spine.proof.echo", { message: "ping" });
      expect(plan.routeType).toBe("spine_managed");
    });
  });
});
