/**
 * Canonical write boundary — the single door into canonical truth.
 *
 * Every canonical write passes through here, and this boundary is what makes
 * the four guarantees the Spine store owes its read models:
 *
 *   1. Authority — only a platform service holding an unexpired
 *      `spine:canonical:write` grant may write. Browsers, models, agents and
 *      host MCP tools are denied by name, not by the absence of a route.
 *   2. Conflicts — a disagreement between sources is recorded and surfaced,
 *      never resolved by silently overwriting the previous value.
 *   3. Lineage — a committed write returns the provenance of the version it
 *      produced, so a projection can say which canonical version it shows.
 *   4. Invalidation — a committed write emits an invalidation event, so every
 *      projection that embeds the entity is marked stale and queued execution
 *      is re-evaluated.
 *
 * The durable write itself is delegated to the existing canonical writer
 * (`services/pipeline/src/canonical/canonical-writer.ts`) through a port. This
 * boundary adds the guarantees; it does not re-implement the write.
 */

import {
  deriveProjectionInvalidationKeys,
  detectSourceConflicts,
  conflictsFromMappingResolutions,
  evaluateTruthWriteAuthority,
  evaluatePromotionForCanonicalWrite,
  type FieldContribution,
  type MappingFieldResolutionInput,
  type PromotionCandidate,
  type PromotionGateCode,
  type ProjectionInvalidationEvent,
  type ProjectionLineage,
  type ProjectionLineageEvidence,
  type SourceConflict,
  type TruthWriteActor,
  type TruthWriteDenialCode,
} from "@spineworkspace/projection-contracts";

// ---------------------------------------------------------------------------
// Ports
// ---------------------------------------------------------------------------

/** Field-level provenance, structurally identical to the pipeline's FieldSource. */
export interface CanonicalFieldSource {
  source_connector: string;
  source_field: string;
  extracted_at: string;
  confidence?: number;
  transforms?: string[];
}

/**
 * A normalized record on its way to canonical truth. Structurally identical to
 * the pipeline's `NormalizedRecord`, so the existing writer satisfies the port
 * without an adapter.
 */
export interface CanonicalWriteRecord {
  id: string;
  tenant_id: string;
  type: string;
  data: string | Record<string, unknown>;
  source_tool?: string;
  source_id?: string;
  created_at?: string;
  updated_at?: string;
  version?: number;
  field_sources?: Record<string, CanonicalFieldSource>;
}

/** Structurally identical to the pipeline's `CanonicalWriteResult`. */
export interface CanonicalWriterResult {
  success: boolean;
  canonical_id: string;
  entity_type: string;
  version: number;
  relationships_created: number;
  neon_written: boolean;
  d1_written: boolean;
  outbox_id?: string;
  error?: string;
  code?: string;
  mapping_resolved?: boolean;
  mapping_version_id?: string;
  record_state?: string;
}

export interface CanonicalWriterPort {
  write(
    record: CanonicalWriteRecord,
    options?: {
      correlation_id?: string;
      create_relationships?: boolean;
      skipD1?: boolean;
    }
  ): Promise<CanonicalWriterResult>;
}

export interface ProjectionInvalidationPort {
  invalidate(event: ProjectionInvalidationEvent): Promise<{
    affectedProjectionIds: string[];
    keys: string[];
  }>;
}

export interface ConflictStorePort {
  record(conflict: SourceConflict): Promise<void>;
}

// ---------------------------------------------------------------------------
// Request / outcome
// ---------------------------------------------------------------------------

export interface CanonicalWriteRequest {
  actor: TruthWriteActor;
  record: CanonicalWriteRecord;
  /**
   * The canonical id this record resolves to. Must be the same id the writer
   * produces (the pipeline's `generateCanonicalId`), so a conflict recorded
   * before the write and the committed version share one identity.
   */
  canonicalId: string;
  correlationId: string;
  traceId: string;
  /**
   * The approved promotion candidate this write realizes. A service grant alone
   * is not enough: only an organizational candidate that a human or policy
   * approved, with evidence and a raw capture, may reach canonical truth.
   */
  promotion: PromotionCandidate;
  workspaceId?: string;
  /** Every source's claim about the record's canonical fields. */
  contributions?: readonly FieldContribution[];
  /** The mapping plane's per-field verdict, when a mapping resolved the record. */
  mappingResolutions?: readonly MappingFieldResolutionInput[];
  mappingVersionHash?: string;
  createRelationships?: boolean;
  skipD1?: boolean;
  now?: Date;
}

export interface CanonicalInvalidationOutcome {
  eventId: string;
  keys: string[];
  affectedProjectionIds: string[];
  affectedCount: number;
  occurredAt: string;
  /**
   * Set when the invalidation did not reach the projection plane. A committed
   * write with a skipped invalidation is reported as such — never as a
   * refreshed projection.
   */
  skipped?: string;
}

export type CanonicalCommitOutcome =
  | {
      status: "denied";
      code: TruthWriteDenialCode;
      reason: string;
      traceId: string;
    }
  | {
      status: "not_promoted";
      code: PromotionGateCode;
      reason: string;
      traceId: string;
    }
  | {
      status: "conflict";
      code: "SOURCE_CONFLICT";
      reason: string;
      conflicts: SourceConflict[];
      traceId: string;
    }
  | {
      status: "rejected";
      code: string;
      reason: string;
      traceId: string;
    }
  | {
      status: "committed";
      lineage: ProjectionLineage;
      invalidation: CanonicalInvalidationOutcome;
      result: CanonicalWriterResult;
      traceId: string;
    };

// ---------------------------------------------------------------------------
// Boundary
// ---------------------------------------------------------------------------

export interface CanonicalWriteBoundaryDeps {
  writer: CanonicalWriterPort;
  /** Absent means invalidation cannot be delivered; the outcome says so. */
  projections?: ProjectionInvalidationPort;
  /** Absent means a detected conflict cannot be persisted; the write is refused. */
  conflicts?: ConflictStorePort;
}

function buildEvidenceRefs(
  record: CanonicalWriteRecord,
  contributions: readonly FieldContribution[]
): ProjectionLineageEvidence[] {
  if (record.field_sources) {
    return Object.entries(record.field_sources)
      .map(([field, source]) => ({
        field,
        sourceConnector: source.source_connector,
        sourceField: source.source_field,
        extractedAt: source.extracted_at,
        ...(source.confidence === undefined ? {} : { confidence: source.confidence }),
      }))
      .sort((left, right) => left.field.localeCompare(right.field));
  }

  return contributions
    .map((contribution) => ({
      field: contribution.field,
      sourceConnector: contribution.sourceConnector,
      sourceField: contribution.field,
      extractedAt: contribution.observedAt,
      ...(contribution.confidence === null ? {} : { confidence: contribution.confidence }),
    }))
    .sort((left, right) => left.field.localeCompare(right.field));
}

function dedupeConflicts(conflicts: readonly SourceConflict[]): SourceConflict[] {
  const byId = new Map<string, SourceConflict>();
  for (const conflict of conflicts) {
    if (!byId.has(conflict.conflictId)) byId.set(conflict.conflictId, conflict);
  }
  return [...byId.values()].sort((left, right) => left.field.localeCompare(right.field));
}

export class CanonicalWriteBoundary {
  private readonly writer: CanonicalWriterPort;
  private readonly projections?: ProjectionInvalidationPort;
  private readonly conflicts?: ConflictStorePort;

  constructor(deps: CanonicalWriteBoundaryDeps) {
    this.writer = deps.writer;
    this.projections = deps.projections;
    this.conflicts = deps.conflicts;
  }

  async commit(request: CanonicalWriteRequest): Promise<CanonicalCommitOutcome> {
    const now = request.now ?? new Date();
    const nowIso = now.toISOString();
    const { record, traceId } = request;

    // 1. Authority — resolved on the server, never from the caller's claim.
    const authority = evaluateTruthWriteAuthority(request.actor, now);
    if (!authority.allowed) {
      return {
        status: "denied",
        code: authority.code ?? "ACTOR_NOT_PERMITTED",
        reason: authority.reason,
        traceId,
      };
    }

    // 1b. Promotion — authority to write is not authority to promote. Raw
    // capture, execution identity, scope, approval and evidence must all hold.
    const gate = evaluatePromotionForCanonicalWrite(request.promotion, record.tenant_id);
    if (!gate.allowed) {
      return {
        status: "not_promoted",
        code: gate.code ?? "STATE_NOT_PROMOTABLE",
        reason: gate.reason,
        traceId,
      };
    }

    // 2. Conflicts — detected before the write, so nothing is overwritten.
    const detected = dedupeConflicts([
      ...detectSourceConflicts({
        tenantId: record.tenant_id,
        canonicalId: request.canonicalId,
        entityType: record.type,
        contributions: request.contributions ?? [],
        detectedAt: nowIso,
        traceId,
      }),
      ...conflictsFromMappingResolutions({
        tenantId: record.tenant_id,
        canonicalId: request.canonicalId,
        entityType: record.type,
        resolutions: request.mappingResolutions ?? [],
        detectedAt: nowIso,
        traceId,
      }),
    ]);

    if (detected.length > 0) {
      if (!this.conflicts) {
        return {
          status: "rejected",
          code: "CONFLICT_STORE_UNAVAILABLE",
          reason: `refusing to write ${request.canonicalId}: ${detected.length} source conflict(s) detected and no conflict store is bound to record them`,
          traceId,
        };
      }
      try {
        for (const conflict of detected) {
          await this.conflicts.record(conflict);
        }
      } catch (error) {
        return {
          status: "rejected",
          code: "CONFLICT_STORE_FAILED",
          reason: `refusing to write ${request.canonicalId}: conflict record could not be persisted (${
            error instanceof Error ? error.message : String(error)
          })`,
          traceId,
        };
      }
      return {
        status: "conflict",
        code: "SOURCE_CONFLICT",
        reason: `${detected.length} source conflict(s) on ${detected
          .map((conflict) => conflict.field)
          .join(", ")}; held for review instead of overwriting`,
        conflicts: detected,
        traceId,
      };
    }

    // 3. Durable write — delegated to the canonical writer.
    const result = await this.writer.write(record, {
      correlation_id: request.correlationId,
      create_relationships: request.createRelationships ?? true,
      skipD1: request.skipD1 ?? false,
    });

    if (!result.success) {
      return {
        status: "rejected",
        code: result.code ?? "CANONICAL_WRITE_FAILED",
        reason: result.error ?? "canonical writer refused the record",
        traceId,
      };
    }

    // 4. Lineage — the provenance of the version just committed.
    const lineage: ProjectionLineage = {
      canonicalId: result.canonical_id || request.canonicalId,
      entityType: result.entity_type,
      entityVersion: result.version,
      mappingVersionId: result.mapping_version_id ?? null,
      mappingVersionHash: request.mappingVersionHash ?? null,
      sourceConnector: record.source_tool ?? null,
      sourceRecordId: record.source_id ?? null,
      evidenceRefs: buildEvidenceRefs(record, request.contributions ?? []),
      writtenAt: nowIso,
      traceId,
    };

    // 5. Invalidation — every projection embedding this entity is now stale.
    const event: ProjectionInvalidationEvent = {
      eventId: `inv_${crypto.randomUUID()}`,
      tenantId: record.tenant_id,
      ...(request.workspaceId ? { workspaceId: request.workspaceId } : {}),
      cause: "canonical-write",
      entityType: lineage.entityType,
      entityId: lineage.canonicalId,
      canonicalId: lineage.canonicalId,
      entityVersion: lineage.entityVersion,
      ...(lineage.mappingVersionId ? { mappingVersionId: lineage.mappingVersionId } : {}),
      occurredAt: nowIso,
      traceId,
      lineage,
    };

    const invalidation = await this.emitInvalidation(event);

    return { status: "committed", lineage, invalidation, result, traceId };
  }

  private async emitInvalidation(
    event: ProjectionInvalidationEvent
  ): Promise<CanonicalInvalidationOutcome> {
    const keys = deriveProjectionInvalidationKeys(event);
    const base = {
      eventId: event.eventId,
      keys,
      occurredAt: event.occurredAt,
    };

    if (!this.projections) {
      return {
        ...base,
        affectedProjectionIds: [],
        affectedCount: 0,
        skipped: "PROJECTION_INVALIDATION_UNAVAILABLE",
      };
    }

    try {
      const outcome = await this.projections.invalidate(event);
      return {
        ...base,
        keys: outcome.keys.length > 0 ? outcome.keys : keys,
        affectedProjectionIds: outcome.affectedProjectionIds,
        affectedCount: outcome.affectedProjectionIds.length,
      };
    } catch (error) {
      return {
        ...base,
        affectedProjectionIds: [],
        affectedCount: 0,
        skipped: `PROJECTION_INVALIDATION_FAILED: ${
          error instanceof Error ? error.message : String(error)
        }`,
      };
    }
  }
}
