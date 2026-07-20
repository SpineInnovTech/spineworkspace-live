import { describe, it, expect } from "vitest";

describe("Projection Engine", () => {
  it("exports ProjectionEngine class", async () => {
    const { ProjectionEngine } = await import("./projection-engine");
    expect(ProjectionEngine).toBeDefined();
  });

  it("exports SharedWorkbench type contract", async () => {
    const types = await import("./types");
    // SharedWorkbench is a type-only export, verify the module loads
    expect(types).toBeDefined();
  });

  it("exports all resolvers and enrichers", async () => {
    const mod = await import("./index");
    expect(mod.ProjectionEngine).toBeDefined();
    expect(mod.EntityAssembler).toBeDefined();
    expect(mod.RelationshipResolver).toBeDefined();
    expect(mod.CapabilityResolver).toBeDefined();
    expect(mod.ReadinessCalculator).toBeDefined();
    expect(mod.KnowledgeEnricher).toBeDefined();
    expect(mod.SignalEnricher).toBeDefined();
    expect(mod.GovernanceEvaluator).toBeDefined();
  });
});
