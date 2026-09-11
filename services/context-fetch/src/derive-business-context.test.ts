import { describe, expect, it } from "vitest";

import { deriveBusinessContext } from "./context-plan.js";

// KPI dimensions live under selectionFields.attributes (projection-engine §11.1a).
const attributes = {
  attributes: {
    health_score: 78,
    target_value: 80,
    current_value: 78,
    unit: "score",
    target_date: "2026-12-31",
  },
};

describe("deriveBusinessContext", () => {
  it("returns the KPI-only honest partial (chainComplete:false) when no chain resolves", () => {
    const alignment = deriveBusinessContext(attributes);
    expect(alignment).not.toBeNull();
    expect(alignment?.chainComplete).toBe(false);
    expect(alignment?.source).toBe("projection_engine");
    // No fabricated objective/goal/rank on the honest partial.
    expect(alignment?.objectiveId).toBeUndefined();
    expect(alignment?.objectiveLabel).toBeUndefined();
    expect(alignment?.goalId).toBeUndefined();
    expect(alignment?.goalLabel).toBeUndefined();
    expect(alignment?.priorityRank).toBeUndefined();
    expect(alignment!.kpis.length).toBeGreaterThan(0);
  });

  it("returns null when there are no KPI measures and no resolvable chain", () => {
    expect(deriveBusinessContext({ attributes: {} })).toBeNull();
    expect(deriveBusinessContext({})).toBeNull();
  });

  it("populates objective/goal + priorityRank and flips chainComplete:true when the chain resolves", () => {
    const alignment = deriveBusinessContext(attributes, {
      objectiveId: "obj-a",
      objectiveLabel: "Maintain Customer Retention",
      goalId: "goal-a",
      goalLabel: "Average health score > 80",
      priorityRank: 1,
    });
    expect(alignment).not.toBeNull();
    expect(alignment?.chainComplete).toBe(true);
    expect(alignment?.source).toBe("projection_engine");
    expect(alignment?.objectiveId).toBe("obj-a");
    expect(alignment?.objectiveLabel).toBe("Maintain Customer Retention");
    expect(alignment?.goalId).toBe("goal-a");
    expect(alignment?.goalLabel).toBe("Average health score > 80");
    expect(alignment?.priorityRank).toBe(1);
    // KPI measures are still carried alongside the resolved chain.
    expect(alignment!.kpis.length).toBeGreaterThan(0);
  });

  it("resolves the chain even for an entity that carries no KPI dimensions", () => {
    // Objective/goal anchored (e.g. via first-class KPI records) without any
    // entity-level KPI measure — the chain still completes, kpis is empty.
    const alignment = deriveBusinessContext(
      { attributes: {} },
      {
        objectiveId: "obj-a",
        objectiveLabel: "Maintain Customer Retention",
        goalId: "goal-a",
        goalLabel: "Average health score > 80",
        priorityRank: 1,
      }
    );
    expect(alignment?.chainComplete).toBe(true);
    expect(alignment?.priorityRank).toBe(1);
    expect(alignment?.kpis).toEqual([]);
  });
});
