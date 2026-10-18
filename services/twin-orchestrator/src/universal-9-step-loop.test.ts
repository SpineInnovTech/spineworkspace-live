import { describe, expect, it, vi } from "vitest";
import { buildTwinContext } from "./context";
import { reasonAboutContext } from "./reasoning";
import { generateProposals } from "./proposals";
import { coordinateDomainAgents, dispatchApproved } from "./coordination";
import type { Env } from "./types";
import { normalizeSchema } from "../../schema-ai/src/normalizer";
import {
  computeSemanticSchemaAlignment,
  evaluateSemanticTriage,
  synthesizeCollaborationBrief,
  synthesizeLearnedProfilePatch,
} from "../../iw-agent-runtime/src/agents/adaptive-intelligence-core";
import {
  buildMemoryContent,
  scoreForPromotion,
  translatePromotionMessage,
} from "../../pipeline/src/memory-promoter";
import { recordContextInvalidationReceipt } from "../../hermes/src/promotion";

interface PersonaScenario {
  tenantId: string;
  userId: string;
  role: string;
  department: string;
  industry: string;
  allowedDomains: string[];
  entityId: string;
  workId: string;
  goalId: string;
  kpiId: string;
  capabilityId: string;
  signalLabel: string;
  expectedDomainAgent: string;
  feedbackText: string;
  expectedFormat: "concise_bullet_brief" | "table_matrix" | "narrative_memo" | "balanced";
}

const PERSONA_SCENARIOS: PersonaScenario[] = [
  {
    tenantId: "tenant-saas-sales",
    userId: "usr-ae-91",
    role: "Account Executive",
    department: "Sales",
    industry: "saas",
    allowedDomains: ["revenue", "account_success"],
    entityId: "acc-globaltech",
    workId: "work-q4-deal",
    goalId: "goal-new-logo-arr",
    kpiId: "kpi-win-rate",
    capabilityId: "crm.opportunity.update",
    signalLabel: "Enterprise deal pipeline expansion opportunity on account:acc-globaltech",
    expectedDomainAgent: "domain:revenue",
    feedbackText: "Use concise bullet brief format with executive bottom-line ARR numbers",
    expectedFormat: "concise_bullet_brief",
  },
  {
    tenantId: "tenant-healthcare-cs",
    userId: "usr-csm-44",
    role: "Customer Success Director",
    department: "Customer Success",
    industry: "healthcare",
    allowedDomains: ["account_success", "product_service"],
    entityId: "acc-metro-health",
    workId: "work-renewal-q1",
    goalId: "goal-net-retention",
    kpiId: "kpi-nrr",
    capabilityId: "cs.renewal.escalate",
    signalLabel: "Signal alert: renewal health_score drop and churn risk on account:acc-metro-health",
    expectedDomainAgent: "domain:account_success",
    feedbackText: "Show comparison table matrix of clinical adoption metrics",
    expectedFormat: "table_matrix",
  },
  {
    tenantId: "tenant-fintech-eng",
    userId: "usr-sre-12",
    role: "Staff Engineer",
    department: "Engineering",
    industry: "fintech",
    allowedDomains: ["product_service", "operations"],
    entityId: "acc-paycore",
    workId: "work-inc-mitigation",
    goalId: "goal-sla-uptime",
    kpiId: "kpi-mttr",
    capabilityId: "eng.incident.resolve",
    signalLabel: "Critical incident latency spike and SLA breach on account:acc-paycore",
    expectedDomainAgent: "domain:product_service",
    feedbackText: "Provide detailed narrative memo with root-cause evidence",
    expectedFormat: "narrative_memo",
  },
];

describe("Universal 9-Step Product Loop — Multi-Tenant, Multi-Role, Zero-Hardcoding Certification", () => {
  for (const scenario of PERSONA_SCENARIOS) {
    it(`executes the complete governed 9-step loop for ${scenario.role} (${scenario.department} / ${scenario.industry}) in tenant ${scenario.tenantId}`, async () => {
      // ── Step 1 & 2: Provider-agnostic Schema Normalization & BridgeKey Alignment ──
      const normalizedSchema = normalizeSchema("custom-provider", {
        connectorId: "custom-provider",
        schemaType: "openapi",
        schema: {
          components: {
            schemas: {
              CustomerRecord: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  CustomerId: { type: "string" },
                  opportunity_id: { type: "string" },
                  acv_cents: { type: "integer" },
                  api_key: { type: "string", description: "sk-live-secret9999999999999999" },
                },
              },
            },
          },
        },
      });
      expect(normalizedSchema.entities[0].governanceState).toBe("staging");
      expect(normalizedSchema.entities[0].bridgeKeyMappings).toEqual({
        CustomerId: "account_id",
        opportunity_id: "linked_deal_id",
      });
      expect(normalizedSchema.entities[0].redactionsApplied).toBeGreaterThanOrEqual(1);

      const alignment = computeSemanticSchemaAlignment(
        ["CustomerId", "opportunity_id", "acv_cents"],
        ["account_id", "linked_deal_id", "arr"]
      );
      expect(alignment.overlapRatio).toBe(1);

      // ── Step 3: Context Assembly & Typed 6-Section Budget Allocation ──
      const coordSend = vi.fn();
      const proposalSend = vi.fn();
      const actSend = vi.fn();
      const metaPut = vi.fn();

      const env: Env = {
        TWIN_STATE: {} as Env["TWIN_STATE"],
        TWIN_SERVICE_PRINCIPAL_ID: "svc:twin-orchestrator",
        GATEWAY_CONNECTOR_AUTH_SECRET: "gw-secret",
        GATEWAY: {
          fetch: vi.fn(async () =>
            new Response(
              JSON.stringify({
                contextId: `ctx-${scenario.tenantId}`,
                tenantId: scenario.tenantId,
                selection: {
                  domain: scenario.allowedDomains[0],
                  view: "active_work",
                  entityType: "account",
                  entityId: scenario.entityId,
                  workId: scenario.workId,
                },
                entityContext: {
                  entityType: "account",
                  entityId: scenario.entityId,
                  label: scenario.entityId,
                  status: "at_risk",
                  updatedAt: "2026-10-17T12:00:00.000Z",
                  summary: { arr: 180000, client_secret: "must-not-leak-to-model" },
                },
                workRoot: {
                  workId: scenario.workId,
                  workType: "operational_execution",
                  title: "Execute Governed Work",
                  status: "in_progress",
                  priority: "high",
                  ownerType: "human",
                  ownerId: scenario.userId,
                  accountId: scenario.entityId,
                  entityType: "account",
                  entityId: scenario.entityId,
                  goalId: scenario.goalId,
                  kpiIds: [scenario.kpiId],
                  signalId: "sig-1",
                  approvalState: "pending",
                  verificationState: "pending",
                  evidenceRefs: [`account:${scenario.entityId}`],
                  updatedAt: "2026-10-17T12:00:00.000Z",
                },
                businessContext: {
                  objectiveId: "obj-1",
                  objectiveTitle: "Strategic Objective",
                  goalId: scenario.goalId,
                  goalTitle: "Quarterly Goal",
                  kpis: [
                    {
                      kpiId: scenario.kpiId,
                      name: scenario.kpiId,
                      unit: "%",
                      currentValue: 88,
                      targetValue: 95,
                      status: "at_risk",
                      trend: "down",
                      updatedAt: "2026-10-17T12:00:00.000Z",
                    },
                  ],
                  valueHypothesis: "Recover KPI target",
                },
                evidence: {
                  signals: [{ id: "sig-1", label: scenario.signalLabel }],
                },
                policy: {
                  policyId: `pol-${scenario.tenantId}`,
                  policyVersion: "1.0",
                  role: scenario.role,
                  department: scenario.department,
                  allowedPlanes: ["Spine", "Know", "Mem", "Act", "Gov"],
                  redactedFields: [],
                  approvalRequiredCapabilities: [scenario.capabilityId],
                },
                capabilities: [
                  {
                    capabilityKey: scenario.capabilityId,
                    connectorType: "crm",
                    mode: "read_write",
                    plane: "Act",
                    scopes: ["write"],
                    approvalRequired: true,
                    status: "available",
                  },
                ],
                knowledge: { items: [] },
                memory: { entity: [] },
                freshness: { status: "fresh", overall: "live" },
              })
            )
          ),
        } as unknown as Fetcher,
        INTELLIGENCE: {
          fetch: vi.fn(async () =>
            new Response(
              JSON.stringify({
                content: JSON.stringify({
                  observations: [`Observed ${scenario.signalLabel}`],
                  risks: ["KPI target at risk"],
                  suggestedActions: [
                    {
                      type: "act_dispatch",
                      target: scenario.capabilityId,
                      capabilityId: scenario.capabilityId,
                      workId: scenario.workId,
                      goalId: scenario.goalId,
                      kpiId: scenario.kpiId,
                      accountId: scenario.entityId,
                      reasoning: "Mitigate KPI risk on account",
                      impact: "Restore KPI to target",
                      risk: "Low",
                      requiresApproval: true,
                      suggestedApprover: "founder",
                    },
                  ],
                  priority: "high",
                }),
              })
            )
          ),
        } as unknown as Fetcher,
        GOVERN: {
          fetch: vi.fn(async () =>
            new Response(
              JSON.stringify({
                planId: `gov-plan-${scenario.tenantId}`,
                verdict: "require_approval",
              })
            )
          ),
        } as unknown as Fetcher,
        MCP_CONNECTOR: {
          fetch: vi.fn(async () => new Response(JSON.stringify({ status: "ok" }))),
        } as unknown as Fetcher,
        PIPELINE: { fetch: vi.fn() } as unknown as Fetcher,
        CONTINUITY: { fetch: vi.fn() } as unknown as Fetcher,
        COORDINATION_QUEUE: { send: coordSend } as unknown as Queue,
        PROPOSAL_QUEUE: { send: proposalSend } as unknown as Queue,
        ACT_QUEUE: { send: actSend } as unknown as Queue,
        CACHE: { get: vi.fn(async () => null), put: vi.fn() } as unknown as KVNamespace,
        D1: {} as D1Database,
      };

      const context = await buildTwinContext(env, scenario.tenantId);
      expect(context.renderedInferenceContext).toBeDefined();
      expect(context.renderedInferenceContext).not.toContain("must-not-leak-to-model");
      expect(context.renderedInferenceContext).toContain("[REDACTED_CREDENTIAL]");

      // ── Step 4: 5D Semantic Triage & BridgeKey Extraction ──
      const triageResult = evaluateSemanticTriage(scenario.signalLabel, {
        account_id: scenario.entityId,
      });
      expect(triageResult.bridgeKeys.account_id).toBe(scenario.entityId);
      expect(triageResult.dimensions.entityLinkage).toBeGreaterThan(0.5);

      // ── Step 5: Dynamic Domain-Agent Activation & Collaboration Brief ──
      const activations = await coordinateDomainAgents(context, env, scenario.tenantId, {
        allowedDomains: scenario.allowedDomains,
      });
      expect(activations.some((a) => a.domainAgentId === scenario.expectedDomainAgent)).toBe(true);
      expect(coordSend).toHaveBeenCalled();

      const collabBrief = synthesizeCollaborationBrief(`Coordination for ${scenario.workId}`, [
        {
          from: scenario.expectedDomainAgent,
          to: "twin-orchestrator",
          message: `We agreed to execute ${scenario.capabilityId} for account:${scenario.entityId} and kpi:${scenario.kpiId}. Team will verify outcome by tomorrow.`,
          sent_at: "2026-10-17T12:05:00.000Z",
        },
      ]);
      expect(collabBrief.decisions).toHaveLength(1);
      expect(collabBrief.commitments).toHaveLength(1);
      expect(collabBrief.evidence_refs).toContain(`account:${scenario.entityId}`);

      // ── Step 6: Twin Reasoning & Single-Authority Govern Preparation ──
      const reasoning = await reasonAboutContext(context, env, scenario.tenantId);
      const proposals = await generateProposals(reasoning, env, scenario.tenantId);
      expect(proposals).toHaveLength(1);
      expect(proposals[0].id).toBe(`gov-plan-${scenario.tenantId}`);
      expect(proposals[0].authority).toBe("govern");
      expect(proposals[0].status).toBe("pending");
      expect(proposals[0].action.workId).toBe(scenario.workId);
      expect(proposals[0].action.goalId).toBe(scenario.goalId);
      expect(proposals[0].action.kpiId).toBe(scenario.kpiId);

      // ── Step 7: Human Approval & Hermes Dispatch ──
      const unapprovedDispatch = await dispatchApproved(proposals, env);
      expect(unapprovedDispatch).toHaveLength(0);

      proposals[0].status = "approved";
      proposals[0].approvedBy = scenario.userId;
      proposals[0].approvedAt = "2026-10-17T12:10:00.000Z";

      const approvedDispatch = await dispatchApproved(proposals, env);
      expect(approvedDispatch).toEqual([`gov-plan-${scenario.tenantId}`]);
      expect(actSend).toHaveBeenCalledWith(
        expect.objectContaining({
          proposal_id: `gov-plan-${scenario.tenantId}`,
          govern_plan_id: `gov-plan-${scenario.tenantId}`,
          work_id: scenario.workId,
          goal_id: scenario.goalId,
          kpi_id: scenario.kpiId,
          capability_id: scenario.capabilityId,
        })
      );

      // ── Step 8: Outcome Promotion, BridgeKey Preservation & Context Invalidation ──
      const invalidationReceipt = await recordContextInvalidationReceipt(
        scenario.tenantId,
        `corr-${scenario.workId}`,
        [`tenant:${scenario.tenantId}:entity:${scenario.entityId}`, `tenant:${scenario.tenantId}:work:${scenario.workId}`],
        { EXECUTION_META: { put: metaPut } as unknown as KVNamespace }
      );
      expect(invalidationReceipt.invalidationKeys).toHaveLength(2);
      expect(metaPut).toHaveBeenCalledOnce();

      const outcomeEvent = translatePromotionMessage({
        type: "execution_memory",
        proposal_id: proposals[0].id,
        handoff_id: `handoff-${scenario.workId}`,
        outcome_status: "verified",
        evidence: {
          summary: `Verified ${scenario.capabilityId} completion`,
          account_id: scenario.entityId,
          work_id: scenario.workId,
          goal_id: scenario.goalId,
          kpi_id: scenario.kpiId,
        },
        tenant_id: scenario.tenantId,
        emitted_at: "2026-10-17T12:15:00.000Z",
      })!;
      const promoScore = scoreForPromotion(outcomeEvent, {
        memoryCategories: ["decision", "risk", "account_context"],
        governanceDefaults: { autoPromote: true, requiresApproval: ["decision", "risk"] },
      });
      expect(promoScore.promote).toBe(true);
      expect(promoScore.governanceState).toBe("staging");
      const memoryContent = buildMemoryContent(outcomeEvent, promoScore);
      expect(memoryContent).toContain(`account_id=${scenario.entityId}`);
      expect(memoryContent).toContain(`work_id=${scenario.workId}`);
      expect(memoryContent).toContain(`kpi_id=${scenario.kpiId}`);

      // ── Step 9: Observational Outcome Evaluation & Versioned Profile Learning ──
      const learnedPatch = synthesizeLearnedProfilePatch({
        tenantId: scenario.tenantId,
        userId: scenario.userId,
        target: "profile",
        currentVersion: 1,
        runs: [
          {
            id: `run-${scenario.workId}`,
            tenant_id: scenario.tenantId,
            user_id: scenario.userId,
            target: "profile",
            feedback: scenario.feedbackText,
            outcome: "better",
            observational_evidence: {
              work_id: scenario.workId,
              kpi_id: scenario.kpiId,
              before_value: 88,
              after_value: 95,
              observed_delta: 7,
              evidence_class: "observational_verified",
            },
            applied_at: "2026-10-17T12:20:00.000Z",
          },
        ],
      });
      expect(learnedPatch.version).toBe(2);
      expect(learnedPatch.previous_version).toBe(1);
      expect(learnedPatch.governance_state).toBe("staging");
      expect(learnedPatch.evidence_class).toBe("observational_verified");
      expect(learnedPatch.preferred_format).toBe(scenario.expectedFormat);
    });
  }
});
