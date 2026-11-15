import { describe, expect, it } from "vitest";

import { parseActiveContextBundle } from "./projection-runtime-contract";

function activeContextBody() {
  const uncertainty = {
    code: "missing_owner",
    summary: "Owner has not been resolved.",
    sourceRefs: ["salesforce:opp-1"],
  };
  const anchor = {
    canonicalId: "opportunity-1",
    canonicalType: "opportunity",
    lifecycleState: "active",
    externalIdentities: [{ source: "salesforce", externalId: "opp-1" }],
    provenance: [{ sourceRef: "salesforce:opp-1", observedAt: "2026-08-09T07:55:00.000Z" }],
    freshness: 0.95,
    evidence: [
      {
        sourceRef: "salesforce:opp-1",
        observedAt: "2026-08-09T07:55:00.000Z",
        summary: "Stage changed to review.",
      },
    ],
    knownRelationships: [],
    unresolvedLinks: [],
    uncertainties: [uncertainty],
  };
  return {
    contextId: "context-1",
    tenantId: "tenant-1",
    principal: {
      principalId: "principal-1",
      sessionId: "session-1",
      workspaceId: "workspace-1",
      roles: ["sales"],
      permissions: ["context:read"],
    },
    projection: {
      projectionId: "sales",
      viewId: "pipeline",
      requestedScopes: ["entity", "evidence", "capabilities"],
      relationshipTraversal: { requested: 1, applied: 1, maximum: 2 },
    },
    selection: {
      entityId: "opportunity-1",
      entityType: "opportunity",
      fields: { stage: "review" },
    },
    entityContext: {
      anchor,
      resolvedRelatedEntities: [],
      coverage: 0.7,
      freshness: 0.95,
      confidence: 0.8,
      evidence: anchor.evidence,
      provenance: anchor.provenance,
      knownRelationships: [],
      unresolvedLinks: [],
      uncertainties: [uncertainty],
    },
    entity360: null,
    formation: {
      state: "partial",
      anchorEntityId: "opportunity-1",
      resolvedRelatedEntityCount: 0,
      requiredRelationshipGroups: [],
      satisfiedRelationshipGroups: [],
      missingRelationshipGroups: [],
      requiredRelationshipClasses: [],
      satisfiedRelationshipClasses: [],
      missingRelationshipClasses: [],
      unresolvedLinks: [],
      uncertainties: [uncertainty],
      coverage: 0.7,
      freshness: 0.95,
      confidence: 0.8,
      evidenceCount: 1,
      evaluatedAt: "2026-08-09T08:00:00.000Z",
      policyVersion: "formation.v1",
    },
    knowledge: { items: [], completeness: "partial", missingSources: ["meeting-notes"] },
    memory: { session: [], user: [], work: [], entity: [], organization: [] },
    evidence: {
      items: [
        {
          evidenceId: "evidence-1",
          sourceRef: "salesforce:opp-1",
          observedAt: "2026-08-09T07:55:00.000Z",
          freshness: "recent",
          authority: "system_of_record",
          summary: "Stage changed to review.",
          redacted: false,
        },
      ],
      aiOutputs: [],
    },
    capabilities: [
      {
        capabilityId: "sales.follow-up.prepare",
        allowed: true,
        reason: "Permitted for this context.",
        requiresApproval: true,
      },
    ],
    policy: {
      policyId: "policy-1",
      version: "1",
      evaluatedAt: "2026-08-09T08:00:00.000Z",
      maximumRelationshipDepth: 2,
      redactedFields: [],
      allowDegradedEntity360: true,
      allowedScopes: ["entity", "evidence", "capabilities"],
    },
    freshness: {
      status: "recent",
      sources: [
        {
          sourceRef: "salesforce:opp-1",
          observedAt: "2026-08-09T07:55:00.000Z",
          status: "recent",
        },
      ],
    },
    uncertainty: { items: [uncertainty], unresolvedLinkCount: 0 },
    returnState: {
      route: "/pipeline",
      projectionId: "sales",
      selectionId: "opportunity-1",
      owner: { kind: "record", id: "opportunity-1" },
    },
    assemblyIntent: { purpose: "workbench_view" },
    receipt: {
      configSha: null,
      configAuthority: "unknown",
      policyId: "policy-1",
      policyVersion: "1",
      assembledAt: "2026-08-09T08:00:00.000Z",
      sourceRefs: [],
    },
    expiresAt: "2026-08-09T09:00:00.000Z",
  };
}

describe("projection runtime Active Context parser", () => {
  it("accepts a deeply valid Active Context bundle", () => {
    expect(parseActiveContextBundle(activeContextBody())).not.toBeNull();
  });


  it.each([undefined, null])("accepts absent business alignment (%s) without fabricating KPIs", (businessContext) => {
    const body = { ...activeContextBody(), businessContext };
    const parsed = parseActiveContextBundle(body);
    expect(parsed).not.toBeNull();
    expect(parsed?.businessContext).toBe(businessContext);
  });

  it("preserves zero and unavailable measurements in valid business alignment", () => {
    const businessContext = {
      chainComplete: false,
      source: "projection_engine",
      kpis: [
        { dimension: "open_issues", label: "Open issues", currentValue: 0, targetValue: 0 },
        { dimension: "health_score", label: "Health", unit: "%" },
      ],
    };
    expect(parseActiveContextBundle({ ...activeContextBody(), businessContext })?.businessContext)
      .toEqual(businessContext);
    expect(parseActiveContextBundle({ ...activeContextBody(), businessContext: {
      chainComplete: false, source: "unavailable", kpis: [],
    } })).not.toBeNull();
  });

  it.each([
    ["non-object alignment", []],
    ["missing KPI collection", { chainComplete: false, source: "projection_engine" }],
    ["null KPI collection", { chainComplete: false, source: "projection_engine", kpis: null }],
    ["object KPI collection", { chainComplete: false, source: "projection_engine", kpis: {} }],
    ["null KPI", { chainComplete: false, source: "projection_engine", kpis: [null] }],
    ["missing metric key", { chainComplete: false, source: "projection_engine", kpis: [{ label: "Health" }] }],
    ["non-renderable label", { chainComplete: false, source: "projection_engine", kpis: [{ dimension: "health", label: {} }] }],
    ["non-finite measurement", { chainComplete: false, source: "projection_engine", kpis: [{ dimension: "health", label: "Health", currentValue: Number.NaN }] }],
    ["coerced measurement", { chainComplete: false, source: "projection_engine", kpis: [{ dimension: "health", label: "Health", currentValue: "72" }] }],
    ["invalid completeness", { chainComplete: "false", source: "projection_engine", kpis: [] }],
    ["unknown authority", { chainComplete: false, source: "browser", kpis: [] }],
  ])("rejects malformed business alignment: %s", (_label, businessContext) => {
    expect(parseActiveContextBundle({ ...activeContextBody(), businessContext })).toBeNull();
  });

  type ActiveContextFixture = ReturnType<typeof activeContextBody>;
  type ActiveContextMutation = (body: ActiveContextFixture) => void;
  const malformedMembers: Array<[string, ActiveContextMutation]> = [
    [
      "relationship traversal",
      (body) => ((body.projection.relationshipTraversal as { requested: unknown }).requested = "1"),
    ],
    [
      "entity context",
      (body) =>
        ((body.entityContext.anchor.externalIdentities[0] as { externalId: unknown }).externalId =
          7),
    ],
    [
      "Entity 360",
      (body) => ((body as { entity360: unknown }).entity360 = { entityContext: {}, formation: {} }),
    ],
    ["formation", (body) => (body.formation.state = "ready")],
    ["knowledge", (body) => (body.knowledge.items as unknown[]).push({ knowledgeId: "bad" })],
    ["memory", (body) => (body.memory.session as unknown[]).push({ memoryId: "bad" })],
    ["AI evidence", (body) => (body.evidence.aiOutputs as unknown[]).push({ outputId: "bad" })],
    ["policy", (body) => (body.policy.allowedScopes = ["browser_authority"])],
    [
      "freshness source",
      (body) => ((body.freshness.sources[0] as { observedAt: unknown }).observedAt = 7),
    ],
    [
      "uncertainty",
      (body) => ((body.uncertainty.items[0] as { sourceRefs: unknown }).sourceRefs = [7]),
    ],
    [
      "principal workspace",
      (body) => ((body.principal as { workspaceId: unknown }).workspaceId = 7),
    ],
    ["return owner", (body) => ((body.returnState.owner as { id: unknown }).id = 7)],
  ];

  it.each(malformedMembers)("rejects a malformed nested %s member", (_label, mutate) => {
    const body = activeContextBody();
    mutate(body);

    expect(parseActiveContextBundle(body)).toBeNull();
  });

  it("accepts a ranking explanation when present", () => {
    const body = activeContextBody() as Record<string, unknown>;
    body.ranking = {
      rank: 3,
      score: 26,
      workId: "work-renewal-1",
      configSha: null,
      contributions: [],
      missing: [],
      conflicts: [],
      bounded: {
        relatedEntitiesConsidered: 0,
        relatedEntitiesCapped: false,
        signalsConsidered: 0,
        signalsCapped: false,
        evidenceConsidered: 0,
        evidenceCapped: false,
        relationshipDepthApplied: 0,
        relationshipDepthCapped: false,
      },
      evaluatedAt: "2026-08-09T08:00:00.000Z",
    };
    expect(parseActiveContextBundle(body)).not.toBeNull();
  });

  it("rejects a malformed ranking member", () => {
    const body = activeContextBody() as Record<string, unknown>;
    body.ranking = { score: "high" };
    expect(parseActiveContextBundle(body)).toBeNull();
  });
});
