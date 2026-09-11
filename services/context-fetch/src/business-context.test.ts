/**
 * deriveBusinessContext — G-12 objective/goal chain + business-priority ranking.
 *
 * Asserts the honest-partial discipline at the bundle-assembly boundary:
 *   - KPI-only entities keep chainComplete=false (current behaviour preserved).
 *   - chainComplete flips true ONLY when the full Mission → Objectives → Goals →
 *     KPIs chain is present for the entity.
 *   - objective/goal fields are populated from Spine data (flattened attributes
 *     or related canonical entities), never fabricated.
 *   - priorityRank is set only when business-priority inputs exist.
 */

import { describe, it, expect } from "vitest";
import type { Entity360FormationInput } from "@integratewise/types";

import {
  deriveBusinessContext,
  chainRelatedEntitiesFromInput,
} from "./context-plan.js";

const NOW = new Date("2026-09-03T00:00:00.000Z");

function selection(attributes: Record<string, unknown>): Record<string, unknown> {
  return {
    entityId: "acct-1",
    canonicalType: "Account",
    displayLabel: "Acme",
    attributes,
  };
}

describe("deriveBusinessContext — KPI-only partial (current behaviour)", () => {
  it("returns null when no KPI dimensions are present", () => {
    expect(deriveBusinessContext(selection({}))).toBeNull();
  });

  it("surfaces KPIs but keeps chainComplete=false when the chain above KPIs is absent", () => {
    const result = deriveBusinessContext(selection({ health_score: 72 }), [], NOW);
    expect(result).not.toBeNull();
    expect(result!.kpis.some((k) => k.dimension === "health_score")).toBe(true);
    expect(result!.chainComplete).toBe(false);
    expect(result!.objectiveId).toBeUndefined();
    expect(result!.goalId).toBeUndefined();
    expect(result!.source).toBe("projection_engine");
  });
});

describe("deriveBusinessContext — full chain present", () => {
  it("populates objective/goal and sets chainComplete=true from flattened attributes", () => {
    const result = deriveBusinessContext(
      selection({
        health_score: 40,
        objective_id: "obj-1",
        objective_label: "Retention above 95%",
        objective_priority: "critical",
        goal_id: "goal-1",
        goal_label: "Health score > 80",
      }),
      [],
      NOW
    );

    expect(result).not.toBeNull();
    expect(result!.objectiveId).toBe("obj-1");
    expect(result!.objectiveLabel).toBe("Retention above 95%");
    expect(result!.goalId).toBe("goal-1");
    expect(result!.goalLabel).toBe("Health score > 80");
    expect(result!.chainComplete).toBe(true);
  });

  it("resolves the chain from related canonical entities over chain edges", () => {
    const related = [
      {
        canonicalId: "obj-9",
        canonicalType: "Objective",
        relationshipType: "part_of",
      },
      {
        canonicalId: "goal-9",
        canonicalType: "Goal",
        relationshipType: "part_of",
      },
    ];
    const result = deriveBusinessContext(selection({ current_value: 10 }), related, NOW);

    expect(result!.objectiveId).toBe("obj-9");
    expect(result!.goalId).toBe("goal-9");
    expect(result!.chainComplete).toBe(true);
  });
});

describe("deriveBusinessContext — priorityRank", () => {
  it("is set when business-priority inputs exist (objective priority + breached KPI)", () => {
    const result = deriveBusinessContext(
      selection({
        health_score: 15,
        objective_id: "obj-1",
        goal_id: "goal-1",
        objective_priority: "critical",
      }),
      [],
      NOW
    );
    expect(typeof result!.priorityRank).toBe("number");
    expect(result!.priorityRank).toBe(1);
  });

  it("is left undefined when no priority inputs exist (bare KPI value, no objective/target/due)", () => {
    // A KPI with a value but no target, no objective priority and no due date has
    // no business-priority signal, so the rank must not be guessed.
    const result = deriveBusinessContext(selection({ probability: 60 }), [], NOW);
    expect(result).not.toBeNull();
    expect(result!.priorityRank).toBeUndefined();
  });
});

describe("chainRelatedEntitiesFromInput", () => {
  it("maps resolved related entities to the objective-chain shape", () => {
    const input: Entity360FormationInput = {
      anchor: {
        canonicalId: "acct-1",
        canonicalType: "Account",
        lifecycleState: "active",
        externalIdentities: [],
        provenance: [],
        freshness: 1,
        evidence: [],
        knownRelationships: [],
        unresolvedLinks: [],
        uncertainties: [],
      },
      resolvedRelatedEntities: [
        {
          canonicalId: "obj-1",
          canonicalType: "Objective",
          lifecycleState: "active",
          externalIdentities: [],
          provenance: [],
          freshness: 1,
          evidence: [],
          knownRelationships: [],
          unresolvedLinks: [],
          uncertainties: [],
          relationship: {
            relationshipType: "part_of",
            relationshipClass: "governance",
          },
        },
      ],
      coverage: 1,
      freshness: 1,
      confidence: 1,
      evaluatedAt: NOW.toISOString(),
      policy: {
        version: "v1",
        minimumResolvedRelatedEntities: 1,
        minimumEvidenceCount: 0,
        minimumCoverage: 0,
        minimumFreshness: 0,
        minimumConfidence: 0,
      },
    };

    const chain = chainRelatedEntitiesFromInput(input);
    expect(chain).toEqual([
      { canonicalId: "obj-1", canonicalType: "Objective", relationshipType: "part_of" },
    ]);
  });
});
