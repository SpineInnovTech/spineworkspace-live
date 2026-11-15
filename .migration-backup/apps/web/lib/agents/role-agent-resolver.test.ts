import { describe, it, expect } from "vitest";
import { resolveAgentsForRole, getPrimaryTwinForRole } from "./role-agent-resolver";

describe("role-agent-resolver", () => {
  it("resolves only sales domain agents for sales-rep", () => {
    const agents = resolveAgentsForRole("sales-rep");
    const domainAgents = agents.filter((a) => a.category === "domain-twin");

    expect(domainAgents.length).toBeGreaterThan(0);
    domainAgents.forEach((agent) => {
      expect(["sales", "leads"]).toContain(agent.domain);
    });

    // Verify zero leakage from other departments
    const engineeringAgent = agents.find((a) => a.id === "engineering-twin");
    const csAgent = agents.find((a) => a.id === "cs-twin");
    expect(engineeringAgent).toBeUndefined();
    expect(csAgent).toBeUndefined();
  });

  it("resolves only cs domain agents for cs-manager", () => {
    const agents = resolveAgentsForRole("cs-manager");
    const domainAgents = agents.filter((a) => a.category === "domain-twin");

    expect(domainAgents.length).toBeGreaterThan(0);
    domainAgents.forEach((agent) => {
      expect(["cs", "account-success", "technical-account-success"]).toContain(agent.domain);
    });

    const salesAgent = agents.find((a) => a.id === "sales-twin");
    expect(salesAgent).toBeUndefined();
  });

  it("resolves primary twin for a role correctly", () => {
    const salesTwin = getPrimaryTwinForRole("sales-rep");
    expect(salesTwin?.id).toBe("sales-twin");

    const csTwin = getPrimaryTwinForRole("cs-manager");
    expect(csTwin?.id).toBe("cs-twin");

    const founderTwin = getPrimaryTwinForRole("founder");
    expect(founderTwin?.id).toBe("founder-twin");
  });
});
