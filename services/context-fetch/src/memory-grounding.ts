/**
 * G50 — runtime re-grounding when Business Context or goals move.
 *
 * Pure reassessment uses `@spineworkspace/spine-schema` (`assessGrounding`).
 * Callers persist stale `groundingState` back to D1 and withhold stale memory
 * from the active context bundle (historical items are not treated as fresh).
 */

import type { BusinessContextAlignment, MemoryItem, MemoryScopes } from "@spineworkspace/context-contracts";
import type { EntityContextUncertainty } from "@spineworkspace/types";
import {
  assessGrounding,
  type BusinessContextRef,
  type CurrentBusinessContext,
  type GroundingState,
} from "@spineworkspace/spine-schema";

export interface MemoryGroundingSource {
  memoryId: string;
  businessContextRef?: BusinessContextRef;
  contentRecord: Record<string, unknown>;
}

export interface MemoryGroundingPersistUpdate {
  memoryId: string;
  contentJson: string;
}

export interface MemoryGroundingReassessResult {
  memory: MemoryScopes;
  persistUpdates: MemoryGroundingPersistUpdate[];
  uncertainties: EntityContextUncertainty[];
  staleMemoryIds: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isBusinessContextRef(value: unknown): value is BusinessContextRef {
  if (!isRecord(value)) return false;
  return typeof value.formedAgainstAt === "string";
}

function isGroundingState(value: unknown): value is GroundingState {
  if (!isRecord(value)) return false;
  return typeof value.stale === "boolean" && typeof value.chainComplete === "boolean";
}

export function parseGroundingFromContent(content: unknown): {
  businessContextRef?: BusinessContextRef;
  groundingState?: GroundingState;
  contentRecord: Record<string, unknown>;
} {
  const contentRecord = isRecord(content) ? { ...content } : {};
  const ref = contentRecord.businessContextRef;
  const groundingState = contentRecord.groundingState;
  return {
    businessContextRef: isBusinessContextRef(ref) ? ref : undefined,
    groundingState: isGroundingState(groundingState) ? groundingState : undefined,
    contentRecord,
  };
}

/** Map bundle business-context alignment to the grounding identity slice. */
export function alignmentToCurrentContext(
  alignment: BusinessContextAlignment | null | undefined,
  contextSnapshotId?: string
): CurrentBusinessContext | null {
  if (!alignment) return null;
  const kpiRefs =
    alignment.kpis.length > 0 ? alignment.kpis.map((kpi) => kpi.dimension) : undefined;
  return {
    objectiveId: alignment.objectiveId,
    goalId: alignment.goalId,
    kpiRefs,
    contextSnapshotId,
    chainComplete: alignment.chainComplete,
    freshness: alignment.chainComplete ? "live" : "unknown",
  };
}

function reassessItem(
  item: MemoryItem,
  source: MemoryGroundingSource | undefined,
  current: CurrentBusinessContext,
  assessedAt: string
): {
  item: MemoryItem | null;
  persistUpdate?: MemoryGroundingPersistUpdate;
  uncertainty?: EntityContextUncertainty;
} {
  const ref = source?.businessContextRef;
  if (!ref) {
    return { item };
  }

  const assessment = assessGrounding(ref, current);
  const nextState = assessment.state;

  if (!nextState.stale) {
    return { item };
  }

  const contentRecord = { ...source!.contentRecord, groundingState: nextState };
  const persistUpdate: MemoryGroundingPersistUpdate = {
    memoryId: item.memoryId,
    contentJson: JSON.stringify(contentRecord),
  };
  const uncertainty: EntityContextUncertainty = {
    code: "memory_grounding_stale",
    summary:
      `Memory ${item.memoryId} withheld: business context moved ` +
      `(${assessment.reasons.join(", ")}) at ${assessedAt}.`,
    sourceRefs: [`memory:${item.memoryId}`, ...item.sourceRefs],
  };

  return { item: null, persistUpdate, uncertainty };
}

/**
 * Re-assess every memory item that carries a `businessContextRef`. Stale items
 * are removed from the outbound bundle; their updated `groundingState` is queued
 * for persistence.
 */
export function reassessMemoryGrounding(
  memory: MemoryScopes,
  sources: Map<string, MemoryGroundingSource>,
  current: CurrentBusinessContext | null,
  assessedAt: string
): MemoryGroundingReassessResult {
  if (!current) {
    return { memory, persistUpdates: [], uncertainties: [], staleMemoryIds: [] };
  }

  const persistUpdates: MemoryGroundingPersistUpdate[] = [];
  const uncertainties: EntityContextUncertainty[] = [];
  const staleMemoryIds: string[] = [];
  const reassessed: MemoryScopes = {
    session: [],
    user: [],
    work: [],
    entity: [],
    organization: [],
  };

  for (const scope of Object.keys(memory) as Array<keyof MemoryScopes>) {
    for (const item of memory[scope]) {
      const outcome = reassessItem(item, sources.get(item.memoryId), current, assessedAt);
      if (outcome.item) {
        reassessed[scope].push(outcome.item);
      } else {
        staleMemoryIds.push(item.memoryId);
      }
      if (outcome.persistUpdate) persistUpdates.push(outcome.persistUpdate);
      if (outcome.uncertainty) uncertainties.push(outcome.uncertainty);
    }
  }

  return { memory: reassessed, persistUpdates, uncertainties, staleMemoryIds };
}

export async function persistMemoryGroundingUpdates(
  db: D1Database,
  tenantId: string,
  updates: MemoryGroundingPersistUpdate[]
): Promise<void> {
  if (updates.length === 0) return;
  const now = new Date().toISOString();
  const statements = updates.map((update) =>
    db
      .prepare(
        `UPDATE memory_entries
            SET content_json = ?1, updated_at = ?2
          WHERE memory_id = ?3 AND tenant_id = ?4`
      )
      .bind(update.contentJson, now, update.memoryId, tenantId)
  );
  await db.batch(statements);
}
