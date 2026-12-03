import { describe, expect, it } from "vitest";

import { readSpineFabric } from "./estate";

/**
 * The store page's guarantee is negative: it must not invent a store. These assertions prove the figures trace to the
 * service inventory and the provisioned catalog, that design coverage is counted honestly, and that every store-level
 * fact stays unmeasured until its contract exists.
 */
describe("spine fabric store read model", () => {
  const read = readSpineFabric();

  it("reports six KPIs with a state and a note each", () => {
    expect(read.kpis).toHaveLength(6);
    for (const figure of read.kpis) {
      expect(figure.note.length).toBeGreaterThan(10);
      expect(["read", "declared", "not-measured"]).toContain(figure.state);
    }
  });

  it("leaves every store-level fact unmeasured", () => {
    const unmeasured = read.kpis.filter((figure) => figure.state === "not-measured").map((figure) => figure.id);
    expect(unmeasured).toEqual(["records", "entities", "indexes"]);
    for (const id of unmeasured) {
      expect(read.kpis.find((figure) => figure.id === id)?.value).toBeNull();
    }
  });

  it("counts store services from the real inventory and keeps them distinct", () => {
    expect(read.serviceCount).toBeGreaterThan(0);
    expect(read.services).toHaveLength(read.serviceCount);
    expect(new Set(read.services.map((service) => service.id)).size).toBe(read.serviceCount);
    expect(read.kpis.find((figure) => figure.id === "services")?.value).toBe(read.serviceCount);
  });

  it("carries all fifteen approved surfaces, once each, with their design ids", () => {
    expect(read.surfaces).toHaveLength(15);
    expect(new Set(read.surfaces.map((surface) => surface.code)).size).toBe(15);
    expect(new Set(read.surfaces.map((surface) => surface.designId)).size).toBe(15);
    for (const surface of read.surfaces) {
      expect(surface.code).toMatch(/^PLT-SFS-\d{3}$/);
      expect(surface.built).toBe(false);
    }
  });

  it("names a contract for every unmeasured fact", () => {
    expect(read.unmeasured.length).toBeGreaterThanOrEqual(5);
    for (const item of read.unmeasured) {
      expect(item.contract).toMatch(/^GET \/api\/v1\/fabric\//);
    }
  });

  it("keeps the context capability count within the provisioned catalog", () => {
    expect(read.contextCapabilities).toBeGreaterThan(0);
    expect(read.kpis.find((figure) => figure.id === "capabilities")?.value).toBe(read.contextCapabilities);
  });
});
