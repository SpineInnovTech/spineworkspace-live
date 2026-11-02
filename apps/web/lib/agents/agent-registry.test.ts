import { describe, expect, it } from "vitest";
import {
  CORE_SYSTEM_AGENTS,
  DOMAIN_SPECIALIZED_AGENTS,
  SPECIALIZED_SUBAGENTS,
  getAgentById,
  getAgentsForDomain,
  evaluateAgentActivationState,
  executeAgentTaskMock,
} from "./agent-registry";

describe("SpineWorkspace Agent Registry & Activation", () => {
  it("registers all canonical core system agents", () => {
    expect(CORE_SYSTEM_AGENTS.length).toBe(7);
    const agentIds = CORE_SYSTEM_AGENTS.map((a) => a.id);
    expect(agentIds).toContain("triage-bot");
    expect(agentIds).toContain("spine-twin");
    expect(agentIds).toContain("hermes");
    expect(agentIds).toContain("governed-executor");
    expect(agentIds).toContain("discovery-agent");
    expect(agentIds).toContain("schema-agent");
    expect(agentIds).toContain("adaptive-autotuner");
  });

  it("registers all 18 domain-specific specialized twins", () => {
    expect(DOMAIN_SPECIALIZED_AGENTS.length).toBe(18);
    const domainTwins = DOMAIN_SPECIALIZED_AGENTS.map((a) => a.id);
    expect(domainTwins).toContain("founder-twin");
    expect(domainTwins).toContain("sales-twin");
    expect(domainTwins).toContain("cs-twin");
    expect(domainTwins).toContain("marketing-twin");
    expect(domainTwins).toContain("finance-twin");
    expect(domainTwins).toContain("operations-twin");
    expect(domainTwins).toContain("product-twin");
    expect(domainTwins).toContain("engineering-twin");
    expect(domainTwins).toContain("account-success-twin");
    expect(domainTwins).toContain("technical-account-success-twin");
    expect(domainTwins).toContain("business-intelligence-twin");
    expect(domainTwins).toContain("campaigns-twin");
    expect(domainTwins).toContain("knowledge-management-twin");
    expect(domainTwins).toContain("revops-twin");
    expect(domainTwins).toContain("support-twin");
    expect(domainTwins).toContain("brandstore-twin");
    expect(domainTwins).toContain("book-of-records-twin");
    expect(domainTwins).toContain("ops-twin");
  });

  it("registers specialized task subagents", () => {
    expect(SPECIALIZED_SUBAGENTS.length).toBe(4);
    const subagentIds = SPECIALIZED_SUBAGENTS.map((a) => a.id);
    expect(subagentIds).toContain("research");
    expect(subagentIds).toContain("reconciliation");
    expect(subagentIds).toContain("synthesizer");
    expect(subagentIds).toContain("policy-enforcer");
  });

  it("correctly maps primary domain twins for subdomain routing", () => {
    const salesFleet = getAgentsForDomain("sales");
    expect(salesFleet.primaryDomainTwin?.id).toBe("sales-twin");
    expect(salesFleet.primaryDomainTwin?.name).toBe("Sales Twin");
    expect(salesFleet.systemAgents.length).toBe(7);
    expect(salesFleet.specializedSubagents.length).toBe(4);

    const founderFleet = getAgentsForDomain("founder");
    expect(founderFleet.primaryDomainTwin?.id).toBe("founder-twin");

    const csFleet = getAgentsForDomain("cs");
    expect(csFleet.primaryDomainTwin?.id).toBe("cs-twin");
  });

  it("evaluates agent activation state based on continuity memory formation", () => {
    const twin = getAgentById("sales-twin")!;

    // Incomplete continuity (0 memories)
    const formingState = evaluateAgentActivationState(twin, {
      totalMemories: 1,
      signalsAvailable: 0,
      creamyComplete: false,
      degraded: false,
      source: "persisted",
    });
    expect(formingState.isActivated).toBe(false);
    expect(formingState.reasons.length).toBeGreaterThanOrEqual(1);

    // Complete continuity (18 memories, 4 signals, creamy complete)
    const activatedState = evaluateAgentActivationState(twin, {
      totalMemories: 18,
      signalsAvailable: 4,
      creamyComplete: true,
      degraded: false,
      source: "persisted",
    });
    expect(activatedState.isActivated).toBe(true);
    expect(activatedState.badgeText).toBe("Ready to propose");
  });

  it("does not activate a zero-threshold agent when context is unavailable", () => {
    const state = evaluateAgentActivationState(getAgentById("triage-bot")!, {
      totalMemories: 0,
      signalsAvailable: 0,
      creamyComplete: false,
      degraded: true,
      source: "unavailable",
    });
    expect(state.isActivated).toBe(false);
    expect(state.badgeText).toBe("Context unavailable");
    expect(state.reasons.join(" ")).toContain("Business Context is unavailable");
  });

  it("does not activate on partial context even when count thresholds pass", () => {
    const state = evaluateAgentActivationState(getAgentById("sales-twin")!, {
      totalMemories: 100,
      signalsAvailable: 100,
      creamyComplete: true,
      degraded: true,
      source: "persisted",
    });
    expect(state.isActivated).toBe(false);
    expect(state.badgeText).toBe("Partial context");
  });

  it.each(["standby", "training", "maintenance"] as const)(
    "honors %s status even when context is ready",
    (status) => {
      const agent = { ...getAgentById("sales-twin")!, status };
      const state = evaluateAgentActivationState(agent, {
        totalMemories: 100,
        signalsAvailable: 100,
        creamyComplete: true,
        degraded: false,
        source: "persisted",
      });
      expect(state.isActivated).toBe(false);
      expect(state.reasons).toContain(`${agent.name} is ${status}.`);
    }
  );

  it("keeps bootstrap agents usable with authorized empty context", () => {
    const state = evaluateAgentActivationState(getAgentById("triage-bot")!, {
      totalMemories: 0,
      signalsAvailable: 0,
      creamyComplete: false,
      degraded: false,
      source: "persisted",
    });
    expect(state.isActivated).toBe(true);
  });

  it("executes agent task following deterministic OODA loop and generates actionable proposal", async () => {
    const result = await executeAgentTaskMock({
      agentId: "sales-twin",
      tenantId: "tenant-123",
      domain: "sales",
      prompt: "Evaluate deal risk for Acme Corp renewal",
      entityId: "opp_acme_2026",
      dryRun: true,
    });

    expect(result.status).toBe("proposal_generated");
    expect(result.reasoningChain.length).toBe(4);

    // Check OODA phases
    const phases = result.reasoningChain.map((s) => s.phase);
    expect(phases).toEqual(["Observe", "Orient", "Decide", "Act"]);

    // Check proposal structure
    expect(result.proposal).toBeDefined();
    expect(result.proposal?.requiresApproval).toBe(true);
    expect(result.proposal?.oodaAffordance).toBe("approve_action");
    expect(result.proposal?.recommendedAction.operation).toBe("execute_governed_proposal");
    expect(result.tokensUsed).toBeGreaterThan(0);
  });

  it("routes and executes tool calls through OmniRouter", async () => {
    // GATE-13: canonical surfaces call the ToolRuntimePort (`executeTool`);
    // OmniRoute is the bound adapter behind it. Without connector
    // credentials the port must fail closed with a typed refusal — which is
    // also the proof that the call routed to the salesforce connector.
    const { executeTool } = await import("./agent-registry");
    const res = await executeTool(
      "salesforce.query",
      { soql: "SELECT Id, Name FROM Account LIMIT 5" },
      "sales-twin",
      "user_founder_01",
      "tenant_customer_zero"
    );
    expect(res).toBeDefined();
    expect(res.ok).toBe(false);
    expect(res.error?.code).toBe("CREDENTIALS_MISSING");
    expect(res.error?.message).toContain("salesforce");
  });
});
