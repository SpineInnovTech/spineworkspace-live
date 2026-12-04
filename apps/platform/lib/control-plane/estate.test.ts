import { describe, expect, it } from "vitest";

import { readControlPlane } from "./estate";

/**
 * The control-plane read model's only real guarantee is internal consistency: everything it reports must trace back to
 * one committed inventory, and nothing may be invented. These assertions are about relationships, not about the exact
 * counts in the snapshot, so the test survives a regenerated inventory but fails the moment a figure stops adding up.
 */
describe("control plane read model", () => {
  const read = readControlPlane();

  it("reports six KPIs, each with a state and a note", () => {
    expect(read.kpis).toHaveLength(6);
    for (const figure of read.kpis) {
      expect(figure.label.length).toBeGreaterThan(0);
      expect(figure.note.length).toBeGreaterThan(0);
      expect(["read", "declared", "not-measured"]).toContain(figure.state);
    }
  });

  it("renders an em dash only where the contract is missing", () => {
    for (const figure of read.kpis) {
      if (figure.state === "not-measured") expect(figure.value).toBeNull();
      else expect(typeof figure.value).toBe("number");
    }
  });

  it("shows every service in the inventory exactly once", () => {
    const ids = read.services.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(read.services.length).toBe(read.rungs.find((rung) => rung.id === "declared")?.count);
  });

  it("never claims a rung it cannot prove", () => {
    const unprovable = read.rungs.filter((rung) => rung.count === null).map((rung) => rung.id);
    expect(unprovable).toEqual(["authenticated", "executable", "verified"]);
  });

  it("keeps the capability composition equal to the total", () => {
    const summed = read.capabilities.domains.reduce((total, domain) => total + domain.count, 0);
    expect(summed).toBe(read.capabilities.total);
    expect(read.capabilities.approvable).toBeLessThanOrEqual(read.capabilities.total);
  });

  it("keeps the transport split equal to the MCP total", () => {
    expect(read.mcp.http + read.mcp.stdio).toBe(read.mcp.total);
    const states = read.mcp.states.reduce((total, entry) => total + entry.count, 0);
    expect(states).toBe(read.mcp.total);
  });

  it("keeps the host flags within the host total", () => {
    for (const count of [read.hosts.speakingMcp, read.hosts.withSkills, read.hosts.withPlugins, read.hosts.withAgents]) {
      expect(count).toBeLessThanOrEqual(read.hosts.total);
    }
  });

  it("names a contract for every unbuilt capability it mentions", () => {
    expect(read.unbuilt.length).toBeGreaterThan(0);
    for (const contract of read.unbuilt) {
      expect(contract.path).toMatch(/^(GET|POST|PUT|DELETE) \//);
      expect(contract.why.length).toBeGreaterThan(20);
    }
  });
});
