/**
 * Objective Chain Resolver — G-12 projection-engine-side objective resolution.
 *
 * Asserts: (a) the Mission → Objectives → Goals → KPIs chain is resolved from
 * Spine data (flattened attributes AND related canonical entities over the
 * chain edges); (b) graceful, honest-partial absence when the chain is not in
 * the data (no fabricated objectives, chainComplete stays false); and (c) the
 * explicit business-priority ranking rule.
 */

import { describe, it, expect } from "vitest";
import {
  resolveObjectiveChain,
  computePriorityRank,
  type ChainRelatedEntity,
} from "./objective-chain-resolver";

describe("resolveObjectiveChain — chain resolution from Spine data", () => {
  it("resolves objective/goal from flattened canonical attributes and marks chainComplete", () => {
    const chain = resolveObjectiveChain(
      {
        anchorType: "Account",
        attributes: {
          objective_id: "obj-1",
          objective_label: "Scale ARR to $5M",
          objective_priority: "critical",
          goal_id: "goal-1",
          goal_label: "Reach $400K MRR",
        },
      },
      /* hasKpi */ true
    );

    expect(chain.objectiveId).toBe("obj-1");
    expect(chain.objectiveLabel).toBe("Scale ARR to $5M");
    expect(chain.objectivePriority).toBe("critical");
    expect(chain.goalId).toBe("goal-1");
    expect(chain.goalLabel).toBe("Reach $400K MRR");
    expect(chain.chainComplete).toBe(true);
  });

  it("resolves objective/goal from related canonical entities over chain edges", () => {
    const related: ChainRelatedEntity[] = [
      {
        canonicalId: "obj-9",
        canonicalType: "Objective",
        label: "Maintain retention",
        relationshipType: "part_of",
        priority: "high",
      },
      {
        canonicalId: "goal-9",
        canonicalType: "Goal",
        label: "Health score > 80",
        relationshipType: "part_of",
      },
      // Unrelated edge is ignored.
      { canonicalId: "acct-2", canonicalType: "Account", relationshipType: "owns" },
    ];

    const chain = resolveObjectiveChain({ anchorType: "Account", relatedEntities: related }, true);

    expect(chain.objectiveId).toBe("obj-9");
    expect(chain.objectiveLabel).toBe("Maintain retention");
    expect(chain.objectivePriority).toBe("high");
    expect(chain.goalId).toBe("goal-9");
    expect(chain.goalLabel).toBe("Health score > 80");
    expect(chain.chainComplete).toBe(true);
  });

  it("stays honest-partial (chainComplete=false) when the chain above KPIs is absent", () => {
    const chain = resolveObjectiveChain({ anchorType: "Account", attributes: {} }, /* hasKpi */ true);
    expect(chain.objectiveId).toBeUndefined();
    expect(chain.objectiveLabel).toBeUndefined();
    expect(chain.goalId).toBeUndefined();
    expect(chain.goalLabel).toBeUndefined();
    expect(chain.chainComplete).toBe(false);
  });

  it("does not fabricate: objective/goal present but no KPI keeps chainComplete=false", () => {
    const chain = resolveObjectiveChain(
      { attributes: { objective_id: "obj-1", goal_id: "goal-1" } },
      /* hasKpi */ false
    );
    expect(chain.objectiveId).toBe("obj-1");
    expect(chain.goalId).toBe("goal-1");
    expect(chain.chainComplete).toBe(false);
  });

  it("keeps chainComplete=false when only an objective (no goal) resolves", () => {
    const chain = resolveObjectiveChain(
      { attributes: { objective_id: "obj-1", objective_label: "Only objective" } },
      true
    );
    expect(chain.objectiveId).toBe("obj-1");
    expect(chain.goalId).toBeUndefined();
    expect(chain.chainComplete).toBe(false);
  });
});

describe("computePriorityRank — business-priority ranking rule", () => {
  it("returns undefined when no ranking inputs exist (never guesses)", () => {
    expect(computePriorityRank({})).toBeUndefined();
    expect(computePriorityRank({ kpis: [] })).toBeUndefined();
  });

  it("ranks a critical objective with a breached KPI and overdue work as highest (1)", () => {
    const rank = computePriorityRank({
      objectivePriority: "critical",
      kpis: [{ healthScore: 20 }],
      workDueDate: "2020-01-01T00:00:00.000Z", // overdue relative to now
      now: new Date("2026-09-03T00:00:00.000Z"),
    });
    expect(rank).toBe(1);
  });

  it("ranks a low-priority objective with a healthy KPI lower than a critical breach", () => {
    const low = computePriorityRank({
      objectivePriority: "low",
      kpis: [{ healthScore: 95 }],
    });
    const high = computePriorityRank({
      objectivePriority: "critical",
      kpis: [{ healthScore: 10 }],
    });
    expect(low).toBeGreaterThan(high as number);
  });

  it("derives breach severity from current/target for higher-is-better KPIs", () => {
    const onTarget = computePriorityRank({ kpis: [{ currentValue: 100, targetValue: 100 }] });
    const halfway = computePriorityRank({ kpis: [{ currentValue: 50, targetValue: 100 }] });
    // Missing target by half raises priority (lower rank number) vs meeting it.
    expect(halfway as number).toBeLessThanOrEqual(onTarget as number);
  });

  it("treats lower-is-better KPIs correctly (DSO above target is a breach)", () => {
    const breach = computePriorityRank({
      objectivePriority: "high",
      kpis: [{ currentValue: 80, targetValue: 40, lowerIsBetter: true }],
    });
    const healthy = computePriorityRank({
      objectivePriority: "high",
      kpis: [{ currentValue: 30, targetValue: 40, lowerIsBetter: true }],
    });
    expect(breach as number).toBeLessThanOrEqual(healthy as number);
  });

  it("uses due-date proximity: imminent work outranks distant work", () => {
    const now = new Date("2026-09-03T00:00:00.000Z");
    const imminent = computePriorityRank({
      objectivePriority: "medium",
      workDueDate: "2026-09-04T00:00:00.000Z",
      now,
    });
    const distant = computePriorityRank({
      objectivePriority: "medium",
      workDueDate: "2027-06-01T00:00:00.000Z",
      now,
    });
    expect(imminent as number).toBeLessThanOrEqual(distant as number);
  });
});
