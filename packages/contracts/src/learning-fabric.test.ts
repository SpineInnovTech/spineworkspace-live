import { expect, it } from "vitest";
import {
  LEARNING_AUTHORITIES,
  LEARNING_FABRIC_PHRASE,
  acceptLearningSignal,
  judgeLearnedChange,
  rankCapabilityRoutes,
  rankProjectionSections,
  signalFromPerformance,
  type AgentPerformanceRecord,
  type CapabilityRouteObservation,
} from "./learning-fabric";

const verified = {
  outcomeId: "out_renewal_1",
  source: "verified_outcome" as const,
  reconciled: true,
  verified: true,
};

it("keeps truth, permission, capability, and usefulness as separate authorities", () => {
  expect(LEARNING_FABRIC_PHRASE).toContain("Governance decides what may change");
  expect(new Set(Object.values(LEARNING_AUTHORITIES)).size).toBe(4);
});

it("accepts only a reconciled Spine outcome", () => {
  expect(acceptLearningSignal(verified).accepted).toBe(true);
  expect(acceptLearningSignal({ ...verified, source: "agent_scratchpad" }).accepted).toBe(false);
  expect(acceptLearningSignal({ ...verified, source: "provider_response" }).accepted).toBe(false);
  expect(acceptLearningSignal({ ...verified, reconciled: false, verified: false }).accepted).toBe(false);
  expect(acceptLearningSignal({ ...verified, outcomeId: "demo_out", demo: true }).accepted).toBe(false);
});

it("can recommend a policy change and cannot apply one", () => {
  expect(
    judgeLearnedChange({
      target: "approval_requirement",
      effect: "recommend",
      speed: "medium",
      governanceApproved: false,
    }).allowed
  ).toBe(true);
  expect(
    judgeLearnedChange({
      target: "approval_requirement",
      effect: "deploy_model",
      speed: "slow",
      governanceApproved: true,
    }).allowed
  ).toBe(false);
  expect(
    judgeLearnedChange({
      target: "canonical_spine_record",
      effect: "adapt_session",
      speed: "fast",
      governanceApproved: true,
    }).allowed
  ).toBe(false);
});

it("refuses online weight updates and unapproved model deployment", () => {
  expect(
    judgeLearnedChange({
      target: "routing",
      effect: "recommend",
      speed: "online_weight_update",
      governanceApproved: true,
    }).allowed
  ).toBe(false);
  expect(
    judgeLearnedChange({
      target: "routing",
      effect: "deploy_model",
      speed: "medium",
      governanceApproved: false,
    }).allowed
  ).toBe(false);
  expect(
    judgeLearnedChange({
      target: "routing",
      effect: "deploy_model",
      speed: "medium",
      governanceApproved: true,
    }).allowed
  ).toBe(true);
});

it("lets a session retune ranking and keeps route selection a recommendation", () => {
  expect(
    judgeLearnedChange({
      target: "ranking",
      effect: "adapt_session",
      speed: "fast",
      governanceApproved: false,
    }).allowed
  ).toBe(true);
  expect(
    judgeLearnedChange({
      target: "routing",
      effect: "adapt_session",
      speed: "fast",
      governanceApproved: true,
    }).allowed
  ).toBe(false);
});

it("ranks authorized capability routes and does not execute the winner", () => {
  const routes: CapabilityRouteObservation[] = [
    {
      id: "salesforce",
      capability: "crm.account.update",
      authorized: true,
      success: 0.4,
      latencyMs: 80,
      cost: 1,
      reconciliationQuality: 0.4,
      failureRate: 0.4,
      tenantPreference: 0.2,
    },
    {
      id: "mcp",
      capability: "crm.account.update",
      authorized: false,
      success: 0.99,
      latencyMs: 10,
      cost: 0,
      reconciliationQuality: 1,
      failureRate: 0,
      tenantPreference: 1,
    },
    {
      id: "hubspot",
      capability: "crm.account.update",
      authorized: true,
      success: 0.9,
      latencyMs: 200,
      cost: 1,
      reconciliationQuality: 0.9,
      failureRate: 0.1,
      tenantPreference: 0.8,
    },
  ];
  const ranked = rankCapabilityRoutes(routes);
  expect(ranked.recommended?.id).toBe("hubspot");
  expect(ranked.recommended?.executable).toBe(false);
  expect(ranked.excluded).toEqual(["mcp"]);
  expect(rankCapabilityRoutes(routes.filter((route) => !route.authorized)).recommended).toBeNull();
});

it("reorders authorized projection sections and keeps every authorized section", () => {
  const ranked = rankProjectionSections([
    { id: "usage", authorized: true, usefulness: 0.2 },
    { id: "secrets", authorized: false, usefulness: 1 },
    { id: "renewal", authorized: true, usefulness: 0.9 },
  ]);
  expect(ranked.map((section) => section.id)).toEqual(["renewal", "usage"]);
});

it("turns a reconciled agent record into a learning signal and holds a pending one", () => {
  const record: AgentPerformanceRecord = {
    agentId: "agent-a",
    taskType: "enterprise-renewal",
    capability: "crm.account.update",
    model: "model-y",
    tools: ["crm", "support"],
    route: "hubspot",
    cost: 2,
    latencyMs: 400,
    success: true,
    humanCorrections: 1,
    reconciliation: "matched",
    businessOutcome: "accepted",
  };
  expect(acceptLearningSignal(signalFromPerformance(record)).accepted).toBe(true);
  expect(
    acceptLearningSignal(signalFromPerformance({ ...record, reconciliation: "pending" })).accepted
  ).toBe(false);
  expect(
    acceptLearningSignal(signalFromPerformance({ ...record, agentId: "demo_agent" })).accepted
  ).toBe(false);
});
