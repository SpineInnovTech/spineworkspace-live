import { describe, expect, it } from "vitest";

import { readControlPlane, type ControlPlaneInput } from "./control-plane";

/**
 * The read model's guarantee is internal consistency over whatever inventory it is given — not the counts in today's
 * snapshot. Fixtures prove the frame holds; a regenerated inventory cannot break these tests, and a figure that stops
 * adding up cannot pass them.
 */
const fixture: ControlPlaneInput = {
  services: [
    {
      id: "gateway",
      worker: "spineworkspace-gateway",
      config: "services/gateway/wrangler.toml",
      environments: ["test", "prod"],
      bindings: { total: 7, service: 2 },
      releaseUnit: true,
    },
    {
      id: "pipeline",
      worker: "spineworkspace-pipeline",
      config: "services/pipeline/wrangler.toml",
      environments: [],
      bindings: { total: 3, service: 0 },
      releaseUnit: false,
    },
  ],
  summary: { total: 2, releaseUnits: 1, outsideRelease: 1 },
  capabilities: [
    { domain: "integration", approval: true },
    { domain: "integration", approval: false },
    { domain: "context", approval: false },
  ],
  hosts: [
    { speaksMcp: true, skills: true },
    { speaksMcp: false, plugins: true },
    { speaksMcp: true, agents: true },
  ],
  mcpServers: [
    { state: "available", transport: "http" },
    { state: "available", transport: "stdio" },
    { state: "degraded", transport: "http" },
  ],
};

const read = readControlPlane(fixture);

describe("control plane read model (headless)", () => {
  it("reports six KPIs, each with a state and a note", () => {
    expect(read.kpis).toHaveLength(6);
    for (const figure of read.kpis) {
      expect(figure.label.length).toBeGreaterThan(0);
      expect(figure.note.length).toBeGreaterThan(0);
      expect(["read", "declared", "not-measured"]).toContain(figure.state);
    }
  });

  it("renders an em dash only where the contract is missing, never a zero", () => {
    for (const figure of read.kpis) {
      if (figure.state === "not-measured") expect(figure.value).toBeNull();
      else expect(typeof figure.value).toBe("number");
    }
  });

  it("shows every service exactly once and keeps the declared rung equal to the inventory", () => {
    const ids = read.services.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(read.services).toHaveLength(read.rungs.find((rung) => rung.id === "declared")?.count ?? -1);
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

  it("splits MCP by transport and counts every state", () => {
    expect(read.mcp.http + read.mcp.stdio).toBe(read.mcp.total);
    expect(read.mcp.states.reduce((total, state) => total + state.count, 0)).toBe(read.mcp.total);
  });

  it("counts host traits independently, because a host may speak MCP without plugins", () => {
    expect(read.hosts.total).toBe(3);
    expect(read.hosts.speakingMcp).toBe(2);
    expect(read.hosts.withPlugins).toBe(1);
  });

  it("names the contract behind every unmeasured figure", () => {
    expect(read.unbuilt.length).toBeGreaterThan(0);
    for (const entry of read.unbuilt) {
      expect(entry.path).toMatch(/^(GET|POST) \/api\/v1\//);
      expect(entry.why.length).toBeGreaterThan(20);
    }
  });

  it("is a pure function: the same input yields the same output", () => {
    expect(readControlPlane(fixture)).toEqual(read);
  });
});
