import { describe, expect, it, vi } from "vitest";

import {
  CANONICAL_WRITE_SCOPE,
  type FieldContribution,
  type PromotionCandidate,
  type ProjectionInvalidationEvent,
  type SourceConflict,
  type TruthWriteActor,
} from "@spineworkspace/projection-contracts";
import {
  ProjectionInvalidationCoordinator,
  type ProjectionStateRecord,
  type ProjectionStateStore,
} from "@spineworkspace/projection-engine";

import {
  CanonicalWriteBoundary,
  type CanonicalWriteRecord,
  type CanonicalWriteRequest,
  type CanonicalWriterPort,
  type CanonicalWriterResult,
  type ConflictStorePort,
  type ProjectionInvalidationPort,
} from "./canonical-write-boundary";

const TENANT = "tenant-a";
const CANONICAL_ID = "acct_1";
const NOW = new Date("2026-11-05T12:00:00.000Z");

/** Isolated fixture store — never a production persistence path. */
class FixtureStore implements ProjectionStateStore {
  private readonly records = new Map<string, ProjectionStateRecord>();

  async get(projectionId: string): Promise<ProjectionStateRecord | null> {
    return this.records.get(projectionId) ?? null;
  }

  async put(record: ProjectionStateRecord): Promise<void> {
    this.records.set(record.descriptor.projectionId, record);
  }

  async listByTenant(tenantId: string): Promise<ProjectionStateRecord[]> {
    return [...this.records.values()].filter(
      (record) => record.descriptor.tenantId === tenantId
    );
  }
}

class FixtureConflictStore implements ConflictStorePort {
  readonly recorded: SourceConflict[] = [];

  async record(conflict: SourceConflict): Promise<void> {
    this.recorded.push(conflict);
  }
}

function serviceActor(overrides: Partial<TruthWriteActor> = {}): TruthWriteActor {
  return {
    kind: "service",
    id: "pipeline",
    grant: {
      id: "grant-1",
      scope: CANONICAL_WRITE_SCOPE,
      expiresAt: "2026-11-05T13:00:00.000Z",
    },
    ...overrides,
  };
}

function record(overrides: Partial<CanonicalWriteRecord> = {}): CanonicalWriteRecord {
  return {
    id: "rec_1",
    tenant_id: TENANT,
    type: "account",
    data: { name: "Acme" },
    source_tool: "salesforce",
    source_id: "001",
    field_sources: {
      name: {
        source_connector: "salesforce",
        source_field: "Name",
        extracted_at: "2026-11-05T11:00:00.000Z",
        confidence: 0.95,
      },
    },
    ...overrides,
  };
}

function writerResult(overrides: Partial<CanonicalWriterResult> = {}): CanonicalWriterResult {
  return {
    success: true,
    canonical_id: CANONICAL_ID,
    entity_type: "Account",
    version: 3,
    relationships_created: 0,
    neon_written: true,
    d1_written: false,
    mapping_resolved: true,
    mapping_version_id: "mv_1",
    ...overrides,
  };
}

function fakeWriter(result: CanonicalWriterResult = writerResult()) {
  const write = vi.fn(async () => result);
  const port: CanonicalWriterPort = { write };
  return { port, write };
}

function promotion(overrides: Partial<PromotionCandidate> = {}): PromotionCandidate {
  return {
    promotionId: "prm_1",
    tenantId: TENANT,
    scope: "organizational",
    candidateType: "fact",
    sourceRef: "salesforce:001",
    entityRefs: [CANONICAL_ID],
    workRefs: [],
    candidateRef: "cand_1",
    evidenceRefs: ["ev_1"],
    confidence: 0.9,
    freshness: "current",
    contradictionState: "no_contradiction",
    classification: "internal",
    authorityRequired: null,
    state: "approved",
    authorityBasis: "human",
    authorityRef: "reviewer-1",
    capture: {
      captureId: "cap_1",
      payloadHash: "a".repeat(64),
      sourceEventId: "evt_1",
      idempotencyKey: "idem_1",
      capturedAt: "2026-11-05T11:00:00.000Z",
    },
    identity: { traceId: "trace-1", correlationId: "corr-1", causationId: "cause-1", workId: "work-1" },
    createdAt: "2026-11-05T11:00:00.000Z",
    updatedAt: "2026-11-05T11:30:00.000Z",
    ...overrides,
  };
}

function request(overrides: Partial<CanonicalWriteRequest> = {}): CanonicalWriteRequest {
  return {
    actor: serviceActor(),
    record: record(),
    canonicalId: CANONICAL_ID,
    correlationId: "corr-1",
    traceId: "trace-1",
    promotion: promotion(),
    workspaceId: "ws-1",
    now: NOW,
    ...overrides,
  };
}

function contribution(overrides: Partial<FieldContribution> = {}): FieldContribution {
  return {
    field: "name",
    sourceConnector: "salesforce",
    sourceRecordId: "001",
    value: "Acme",
    observedAt: "2026-11-05T11:00:00.000Z",
    confidence: 0.95,
    ...overrides,
  };
}

describe("CanonicalWriteBoundary — write authority", () => {
  it.each(["browser", "model", "agent", "host-mcp"] as const)(
    "denies a %s actor and never reaches the writer",
    async (kind) => {
      const { port, write } = fakeWriter();
      const boundary = new CanonicalWriteBoundary({ writer: port });

      const outcome = await boundary.commit(
        request({ actor: { kind, id: `${kind}-1`, grant: { id: "g", scope: CANONICAL_WRITE_SCOPE } } })
      );

      expect(outcome.status).toBe("denied");
      if (outcome.status !== "denied") throw new Error("expected denial");
      expect(outcome.code).toBe("ACTOR_NOT_PERMITTED");
      expect(write).not.toHaveBeenCalled();
    }
  );

  it("denies a service with no canonical write grant", async () => {
    const { port, write } = fakeWriter();
    const boundary = new CanonicalWriteBoundary({ writer: port });

    const outcome = await boundary.commit(
      request({ actor: { kind: "service", id: "pipeline" } })
    );

    expect(outcome.status).toBe("denied");
    if (outcome.status !== "denied") throw new Error("expected denial");
    expect(outcome.code).toBe("GRANT_REQUIRED");
    expect(write).not.toHaveBeenCalled();
  });
});

describe("CanonicalWriteBoundary — conflicts", () => {
  it("surfaces a conflicting source value instead of overwriting it", async () => {
    const { port, write } = fakeWriter();
    const conflicts = new FixtureConflictStore();
    const boundary = new CanonicalWriteBoundary({ writer: port, conflicts });

    const outcome = await boundary.commit(
      request({
        contributions: [
          contribution({ sourceConnector: "salesforce", value: "Acme" }),
          contribution({ sourceConnector: "hubspot", sourceRecordId: "9", value: "Acme Inc" }),
        ],
      })
    );

    expect(outcome.status).toBe("conflict");
    if (outcome.status !== "conflict") throw new Error("expected conflict");
    expect(outcome.code).toBe("SOURCE_CONFLICT");
    expect(outcome.conflicts).toHaveLength(1);
    expect(outcome.conflicts[0].field).toBe("name");
    expect(conflicts.recorded).toHaveLength(1);
    expect(write).not.toHaveBeenCalled();
  });

  it("refuses the write when a conflict is detected and no conflict store is bound", async () => {
    const { port, write } = fakeWriter();
    const boundary = new CanonicalWriteBoundary({ writer: port });

    const outcome = await boundary.commit(
      request({
        contributions: [
          contribution({ sourceConnector: "salesforce", value: "Acme" }),
          contribution({ sourceConnector: "hubspot", sourceRecordId: "9", value: "Acme Inc" }),
        ],
      })
    );

    expect(outcome.status).toBe("rejected");
    if (outcome.status !== "rejected") throw new Error("expected rejection");
    expect(outcome.code).toBe("CONFLICT_STORE_UNAVAILABLE");
    expect(write).not.toHaveBeenCalled();
  });

  it("surfaces a mapping-plane source conflict before writing", async () => {
    const { port, write } = fakeWriter();
    const conflicts = new FixtureConflictStore();
    const boundary = new CanonicalWriteBoundary({ writer: port, conflicts });

    const outcome = await boundary.commit(
      request({
        mappingResolutions: [
          {
            canonicalField: "industry",
            state: "source_conflict",
            stateReason: "consensus not reached (1/2)",
            contributions: [
              contribution({ field: "industry", sourceConnector: "salesforce", value: "SaaS" }),
              contribution({
                field: "industry",
                sourceConnector: "hubspot",
                sourceRecordId: "9",
                value: "Fintech",
              }),
            ],
          },
        ],
      })
    );

    expect(outcome.status).toBe("conflict");
    if (outcome.status !== "conflict") throw new Error("expected conflict");
    expect(outcome.conflicts[0].field).toBe("industry");
    expect(write).not.toHaveBeenCalled();
  });
});

describe("CanonicalWriteBoundary — committed write refreshes the projection", () => {
  it("returns lineage and marks the affected projection stale with an as-of stamp", async () => {
    const { port } = fakeWriter();
    const store = new FixtureStore();
    const coordinator = new ProjectionInvalidationCoordinator(store);
    await coordinator.register({
      projectionId: "proj-account-1",
      tenantId: TENANT,
      workspaceId: "ws-1",
      entityIds: [CANONICAL_ID],
      entityTypes: ["Account"],
      ttlMs: null,
    });
    await coordinator.markRefreshed("proj-account-1", {
      composedAt: "2026-11-05T10:00:00.000Z",
      lineage: null,
    });

    const invalidations: ProjectionInvalidationEvent[] = [];
    const projections: ProjectionInvalidationPort = {
      async invalidate(event) {
        invalidations.push(event);
        const outcome = await coordinator.invalidate(event);
        return { affectedProjectionIds: outcome.affectedProjectionIds, keys: outcome.keys };
      },
    };

    const boundary = new CanonicalWriteBoundary({
      writer: port,
      projections,
      conflicts: new FixtureConflictStore(),
    });

    const outcome = await boundary.commit(request());

    expect(outcome.status).toBe("committed");
    if (outcome.status !== "committed") throw new Error("expected commit");

    expect(outcome.lineage).toMatchObject({
      canonicalId: CANONICAL_ID,
      entityType: "Account",
      entityVersion: 3,
      mappingVersionId: "mv_1",
      sourceConnector: "salesforce",
      sourceRecordId: "001",
      traceId: "trace-1",
    });
    expect(outcome.lineage.evidenceRefs).toEqual([
      {
        field: "name",
        sourceConnector: "salesforce",
        sourceField: "Name",
        extractedAt: "2026-11-05T11:00:00.000Z",
        confidence: 0.95,
      },
    ]);

    expect(invalidations).toHaveLength(1);
    expect(invalidations[0].cause).toBe("canonical-write");
    expect(invalidations[0].canonicalId).toBe(CANONICAL_ID);
    expect(outcome.invalidation.affectedProjectionIds).toEqual(["proj-account-1"]);
    expect(outcome.invalidation.skipped).toBeUndefined();

    const freshness = await coordinator.freshness("proj-account-1", NOW);
    expect(freshness.state).toBe("stale");
    expect(freshness.asOf).toBe("2026-11-05T10:00:00.000Z");
    expect(freshness.invalidatedAt).toBe(NOW.toISOString());
    expect(freshness.invalidatedBy).toBe("canonical-write");
  });

  it("reports a skipped invalidation rather than claiming a refreshed projection", async () => {
    const { port } = fakeWriter();
    const boundary = new CanonicalWriteBoundary({ writer: port });

    const outcome = await boundary.commit(request());

    expect(outcome.status).toBe("committed");
    if (outcome.status !== "committed") throw new Error("expected commit");
    expect(outcome.invalidation.skipped).toBe("PROJECTION_INVALIDATION_UNAVAILABLE");
    expect(outcome.invalidation.affectedCount).toBe(0);
  });

  it("reports a failed invalidation without discarding the committed write", async () => {
    const { port } = fakeWriter();
    const boundary = new CanonicalWriteBoundary({
      writer: port,
      projections: {
        async invalidate() {
          throw new Error("projection plane unreachable");
        },
      },
    });

    const outcome = await boundary.commit(request());

    expect(outcome.status).toBe("committed");
    if (outcome.status !== "committed") throw new Error("expected commit");
    expect(outcome.invalidation.skipped).toContain("PROJECTION_INVALIDATION_FAILED");
  });
});

describe("CanonicalWriteBoundary — writer refusal", () => {
  it("reports the writer's refusal code", async () => {
    const { port } = fakeWriter(
      writerResult({
        success: false,
        canonical_id: "",
        version: 0,
        code: "UNMAPPED_TYPE",
        error: "No canonical mapping for source type",
      })
    );
    const boundary = new CanonicalWriteBoundary({ writer: port });

    const outcome = await boundary.commit(request());

    expect(outcome.status).toBe("rejected");
    if (outcome.status !== "rejected") throw new Error("expected rejection");
    expect(outcome.code).toBe("UNMAPPED_TYPE");
  });
});

describe("CanonicalWriteBoundary — promotion gate", () => {
  it.each([
    ["a human-scope candidate", { scope: "human" as const }, "SCOPE_NOT_ORGANIZATIONAL"],
    ["an AI-scope candidate", { scope: "ai" as const }, "SCOPE_NOT_ORGANIZATIONAL"],
    ["a candidate still awaiting review", { state: "awaiting_review" as const }, "STATE_NOT_PROMOTABLE"],
    ["a candidate nobody approved", { authorityBasis: "none" as const, authorityRef: null }, "AUTHORITY_NOT_GRANTED"],
    ["a candidate with no evidence", { evidenceRefs: [] }, "EVIDENCE_MISSING"],
    ["a contradicted candidate", { contradictionState: "contradicted" as const }, "CONTRADICTED"],
    ["a candidate with no raw capture hash", { capture: { ...promotion().capture, payloadHash: "" } }, "CAPTURE_PAYLOAD_HASH_INVALID"],
    ["a candidate with no causation id", { identity: { ...promotion().identity, causationId: "" } }, "IDENTITY_INCOMPLETE"],
    ["another tenant's candidate", { tenantId: "tenant-b" }, "TENANT_MISMATCH"],
  ])("does not write %s even for a granted service", async (_label, override, code) => {
    const { port, write } = fakeWriter();
    const boundary = new CanonicalWriteBoundary({ writer: port });

    const outcome = await boundary.commit(request({ promotion: promotion(override) }));

    expect(outcome.status).toBe("not_promoted");
    if (outcome.status !== "not_promoted") throw new Error("expected not_promoted");
    expect(outcome.code).toBe(code);
    expect(write).not.toHaveBeenCalled();
  });

  it("writes an approved organizational candidate", async () => {
    const { port, write } = fakeWriter();
    const boundary = new CanonicalWriteBoundary({ writer: port });
    const outcome = await boundary.commit(request());
    expect(outcome.status).toBe("committed");
    expect(write).toHaveBeenCalledOnce();
  });
});
