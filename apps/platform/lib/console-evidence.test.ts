import { describe, expect, it } from "vitest";
import { readEcosystem } from "./console-evidence";

function evidence() {
  return {
    version: "connected-ecosystem-evidence.v1",
    generatedAt: "2026-11-09T10:00:00Z",
    activation: { source: "tenant_spine_config", configVersion: "fixture-v1", routeCount: 1 },
    routes: [
      {
        capabilityId: "hubspot.company.update",
        provider: "hubspot",
        contribution: "Review company changes",
        capabilities: ["Review company changes"],
        path: ["Capability Fabric", "Governance approval", "Provider: hubspot"],
        health: { state: "connected", source: "tenant_integration_registry" },
      },
    ],
    integrations: [
      {
        provider: "hubspot",
        activatedCapabilityIds: ["hubspot.company.update"],
        health: "connected",
      },
    ],
    estate: { bindings: [{ credentialOwner: "private" }] },
    activeWorkContext: { state: "active", entity: { id: "private" } },
  };
}

describe("Console activated ecosystem projection", () => {
  it("retains actual activated routes and excludes raw host and active Work metadata", () => {
    const result = readEcosystem(evidence());
    expect(result?.routes[0].capabilityId).toBe("hubspot.company.update");
    expect(JSON.stringify(result)).not.toContain("private");
  });
  it("accepts a genuinely empty activation manifest", () => {
    const value = evidence();
    value.routes = [];
    value.integrations = [];
    value.activation.routeCount = 0;
    expect(readEcosystem(value)?.routes).toEqual([]);
  });
  it.each([
    { routes: [{}] },
    { integrations: null },
    { generatedAt: "invalid" },
    { version: "invented" },
  ])("rejects malformed evidence: %j", (bad) => {
    expect(readEcosystem({ ...evidence(), ...bad })).toBeNull();
  });
  it("rejects a route count that disagrees with the evidence", () => {
    const value = evidence();
    value.activation.routeCount = 3;
    expect(readEcosystem(value)).toBeNull();
  });
});
