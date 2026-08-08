import { describe, expect, it } from "vitest";

import {
  assembleEntity360,
  assessEntity360Formation,
  type Entity360FormationInput,
} from "./entity360-formation.js";

const policy = {
  version: "entity360-policy.v1",
  minimumResolvedRelatedEntities: 2,
  requiredRelationshipGroups: ["stakeholder", "work"],
  minimumEvidenceCount: 2,
  minimumCoverage: 1,
  minimumFreshness: 0.8,
  minimumConfidence: 0.8,
};

function fixture(overrides: Partial<Entity360FormationInput> = {}): Entity360FormationInput {
  return {
    anchor: {
      canonicalId: "org_anchor",
      canonicalType: "Organization",
      lifecycleState: "active",
      externalIdentities: [{ source: "crm", externalId: "account-1" }],
      provenance: [{ sourceRef: "crm:account-1", observedAt: "2026-08-09T00:00:00.000Z" }],
      freshness: 1,
      evidence: [
        { sourceRef: "crm:account-1", observedAt: "2026-08-09T00:00:00.000Z" },
        { sourceRef: "billing:customer-1", observedAt: "2026-08-09T00:00:00.000Z" },
      ],
      knownRelationships: [],
      unresolvedLinks: [],
    },
    resolvedRelatedEntities: [
      {
        canonicalId: "usr_alex",
        canonicalType: "Person",
        lifecycleState: "active",
        externalIdentities: [],
        provenance: [{ sourceRef: "crm:contact-1", observedAt: "2026-08-09T00:00:00.000Z" }],
        freshness: 1,
        evidence: [],
        knownRelationships: [],
        unresolvedLinks: [],
        relationship: { relationshipType: "sponsors", relationshipGroup: "stakeholder" },
      },
      {
        canonicalId: "prj_launch",
        canonicalType: "Project",
        lifecycleState: "active",
        externalIdentities: [],
        provenance: [{ sourceRef: "pm:project-1", observedAt: "2026-08-09T00:00:00.000Z" }],
        freshness: 1,
        evidence: [],
        knownRelationships: [],
        unresolvedLinks: [],
        relationship: { relationshipType: "has_project", relationshipGroup: "work" },
      },
    ],
    coverage: 1,
    freshness: 1,
    confidence: 1,
    evaluatedAt: "2026-08-09T00:00:00.000Z",
    policy,
    ...overrides,
  };
}

describe("Entity 360 formation", () => {
  it("reports not_formed for an anchor-only live entity and never projects a 360", () => {
    const input = fixture({ resolvedRelatedEntities: [] });

    expect(assessEntity360Formation(input).state).toBe("not_formed");
    expect(assembleEntity360(input)).toBeNull();
  });

  it("reports forming with exactly one resolved related canonical entity", () => {
    const input = fixture({
      resolvedRelatedEntities: fixture().resolvedRelatedEntities.slice(0, 1),
    });

    const assessment = assessEntity360Formation(input);

    expect(assessment.state).toBe("forming");
    expect(assessment.resolvedRelatedEntityCount).toBe(1);
    expect(assessment.missingRelationshipGroups).toEqual(["work"]);
  });

  it("reports partial when multiple entities do not meet the evidence threshold", () => {
    const input = fixture({
      anchor: { ...fixture().anchor, evidence: fixture().anchor.evidence.slice(0, 1) },
    });

    const assessment = assessEntity360Formation(input);

    expect(assessment.state).toBe("partial");
    expect(assessment.evidenceCount).toBe(1);
    expect(assembleEntity360(input)).toBeNull();
  });

  it("reports formed at every policy threshold and builds a derived projection", () => {
    const input = fixture({
      coverage: policy.minimumCoverage,
      freshness: policy.minimumFreshness,
      confidence: policy.minimumConfidence,
    });

    const projection = assembleEntity360(input);

    expect(assessEntity360Formation(input).state).toBe("formed");
    expect(projection?.formation.state).toBe("formed");
    expect(projection?.entityContext.anchor.canonicalId).toBe("org_anchor");
  });

  it("reports degraded and withholds a projection when a previously formed graph is stale", () => {
    const input = fixture({ previouslyFormed: true, freshness: 0.79 });

    expect(assessEntity360Formation(input).state).toBe("degraded");
    expect(assembleEntity360(input)).toBeNull();
  });

  it("counts distinct non-anchor related canonical entities rather than relationship rows", () => {
    const related = fixture().resolvedRelatedEntities;
    const input = fixture({
      resolvedRelatedEntities: [
        related[0],
        { ...related[0], relationship: { relationshipType: "owns", relationshipGroup: "work" } },
        { ...related[1], canonicalId: "org_anchor" },
      ],
    });

    const assessment = assessEntity360Formation(input);

    expect(assessment.resolvedRelatedEntityCount).toBe(1);
    expect(assessment.state).toBe("forming");
  });

  it("discloses unresolved links and missing relationship groups before formation", () => {
    const input = fixture({
      resolvedRelatedEntities: fixture().resolvedRelatedEntities.slice(0, 1),
      unresolvedLinks: [{ sourceRef: "crm:contact-unknown", reason: "No canonical match" }],
    });

    const assessment = assessEntity360Formation(input);

    expect(assessment.unresolvedLinks).toEqual([
      { sourceRef: "crm:contact-unknown", reason: "No canonical match" },
    ]);
    expect(assessment.missingRelationshipGroups).toEqual(["work"]);
  });

  it("does not hide distinct unresolved reasons that originate from the same source record", () => {
    const input = fixture({
      unresolvedLinks: [
        { sourceRef: "source:unmatched-1", reason: "No canonical match" },
        { sourceRef: "source:unmatched-1", reason: "Relationship type is unknown" },
      ],
    });

    expect(assessEntity360Formation(input).unresolvedLinks).toEqual(input.unresolvedLinks);
  });
});
