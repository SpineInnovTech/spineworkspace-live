import { describe, expect, it } from "vitest";

import { readIntegrations } from "./estate";

/**
 * The inventory's guarantee is that it never upgrades a curated entry into a connection. These assertions are about
 * relationships inside the snapshot, not about its exact counts, so they survive regeneration but fail the moment the
 * screen starts implying something the catalog has not recorded.
 */
describe("integration inventory read model", () => {
  const read = readIntegrations();

  it("reports six KPIs, all with a state and a note", () => {
    expect(read.kpis).toHaveLength(6);
    for (const figure of read.kpis) {
      expect(figure.note.length).toBeGreaterThan(10);
      expect(["read", "declared", "not-measured"]).toContain(figure.state);
    }
  });

  it("never reports a connected count", () => {
    const connected = read.kpis.find((figure) => figure.id === "connected");
    expect(connected).toBeDefined();
    expect(connected?.state).toBe("not-measured");
    expect(connected?.value).toBeNull();
  });

  it("keeps the category composition equal to the connector total", () => {
    const summed = read.categories.reduce((total, category) => total + category.count, 0);
    expect(summed).toBe(read.connectorCount);
  });

  it("renders one row per curated connector", () => {
    expect(read.connectors).toHaveLength(read.connectorCount);
    expect(new Set(read.connectors.map((row) => row.id)).size).toBe(read.connectorCount);
  });

  it("carries the catalog's own status on every connector, never a derived one", () => {
    for (const connector of read.connectors) {
      expect(["not_connected", "connected", null]).toContain(connector.status);
    }
    expect(read.connectors.every((connector) => connector.status === "not_connected")).toBe(true);
  });

  it("counts MCP servers and host adapters from the same snapshot it renders", () => {
    const kpi = (id: string) => read.kpis.find((figure) => figure.id === id)?.value;
    expect(read.mcpServers).toHaveLength(kpi("mcp") ?? -1);
    expect(read.adapters).toHaveLength(kpi("adapters") ?? -1);
    expect(read.hosts).toHaveLength(read.hostCount);
  });

  it("states where the snapshot came from", () => {
    expect(read.sources.curatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(read.sources.hostRegistryVersion).toBeTruthy();
  });

  it("names a contract for everything not built", () => {
    expect(read.unbuilt.length).toBeGreaterThanOrEqual(3);
    for (const contract of read.unbuilt) {
      expect(contract.path).toMatch(/^(GET|POST|PUT|DELETE) \//);
      expect(contract.why.length).toBeGreaterThan(20);
    }
  });
});
