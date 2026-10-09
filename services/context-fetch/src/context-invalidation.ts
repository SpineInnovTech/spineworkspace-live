import {
  deriveContextCacheKeys,
  matchesContextCacheTarget,
  parseContextInvalidationEvent,
  type ContextCacheTarget,
  type ContextInvalidationEvent,
  type ContextInvalidationResult,
} from "@spineworkspace/context-contracts";

interface SnapshotRow {
  context_id: string;
  workspace_id: string | null;
  principal_id: string;
  selected_spine_id: string | null;
  context_bundle_json: string;
}

interface Entity360Row {
  projection_snapshot_id: string;
  anchor_spine_id: string;
}

function workIdFromBundleJson(json: string): string | null {
  try {
    const parsed = JSON.parse(json) as { assemblyIntent?: { workId?: unknown } };
    return typeof parsed.assemblyIntent?.workId === "string" && parsed.assemblyIntent.workId
      ? parsed.assemblyIntent.workId
      : null;
  } catch {
    return null;
  }
}

function configShaFromBundleJson(json: string): string | null {
  try {
    const parsed = JSON.parse(json) as { receipt?: { configSha?: unknown } };
    return typeof parsed.receipt?.configSha === "string" ? parsed.receipt.configSha : null;
  } catch {
    return null;
  }
}

function snapshotTarget(tenantId: string, row: SnapshotRow): ContextCacheTarget {
  return {
    tenantId,
    workspaceId: row.workspace_id,
    principalId: row.principal_id,
    entityId: row.selected_spine_id,
    workId: workIdFromBundleJson(row.context_bundle_json),
    configSha: configShaFromBundleJson(row.context_bundle_json),
  };
}

/** D1 bind-variable budget per statement (leave room for tenant_id). */
const D1_IN_CHUNK = 80;

function placeholders(count: number, start: number): string {
  return Array.from({ length: count }, (_, index) => `?${start + index}`).join(", ");
}

function chunkIds(ids: string[]): string[][] {
  const chunks: string[][] = [];
  for (let index = 0; index < ids.length; index += D1_IN_CHUNK) {
    chunks.push(ids.slice(index, index + D1_IN_CHUNK));
  }
  return chunks;
}

export async function applyContextInvalidation(
  db: D1Database,
  rawEvent: unknown,
  now: Date = new Date()
): Promise<ContextInvalidationResult | { error: string; status: number }> {
  const parsed = parseContextInvalidationEvent(rawEvent);
  if ("error" in parsed) {
    return { error: parsed.error, status: 400 };
  }
  const event: ContextInvalidationEvent = parsed;
  const keys = deriveContextCacheKeys(event);

  const snapshots = await db
    .prepare(
      `SELECT context_id, workspace_id, principal_id, selected_spine_id, context_bundle_json
         FROM view_context_snapshots
        WHERE tenant_id = ?1`
    )
    .bind(event.tenantId)
    .all<SnapshotRow>();

  const matchedSnapshots = (snapshots.results ?? []).filter((row) =>
    matchesContextCacheTarget(event, snapshotTarget(event.tenantId, row))
  );
  const deletedSnapshotIds = matchedSnapshots.map((row) => row.context_id);
  const entityIds = new Set<string>();
  if (
    event.entityId &&
    (event.cause === "source" || event.cause === "approval" || event.cause === "work")
  ) {
    entityIds.add(event.entityId);
  }
  for (const row of matchedSnapshots) {
    if (row.selected_spine_id) entityIds.add(row.selected_spine_id);
  }

  const entity360 = await db
    .prepare(
      `SELECT projection_snapshot_id, anchor_spine_id
         FROM entity360_projection_snapshots
        WHERE tenant_id = ?1`
    )
    .bind(event.tenantId)
    .all<Entity360Row>();

  const matched360 = (entity360.results ?? []).filter((row) => {
    if (event.cause === "config" && !event.workspaceId) return true;
    return entityIds.has(row.anchor_spine_id);
  });
  const deletedEntity360Anchors = [
    ...new Set(matched360.map((row) => row.anchor_spine_id)),
  ].sort();

  const statements: D1PreparedStatement[] = [];
  for (const ids of chunkIds(deletedSnapshotIds)) {
    statements.push(
      db
        .prepare(
          `DELETE FROM view_context_snapshots
            WHERE tenant_id = ?1 AND context_id IN (${placeholders(ids.length, 2)})`
        )
        .bind(event.tenantId, ...ids)
    );
  }
  if (matched360.length) {
    const snapshotIds = matched360.map((row) => row.projection_snapshot_id);
    for (const ids of chunkIds(snapshotIds)) {
      statements.push(
        db
          .prepare(
            `DELETE FROM entity360_projection_snapshots
              WHERE tenant_id = ?1 AND projection_snapshot_id IN (${placeholders(ids.length, 2)})`
          )
          .bind(event.tenantId, ...ids)
      );
    }
  }
  statements.push(
    db
      .prepare(
        `INSERT INTO context_invalidation_events (
           event_id, tenant_id, workspace_id, cause, work_id, entity_id, principal_id,
           config_sha, keys_json, deleted_snapshot_ids_json, deleted_entity360_anchors_json, created_at
         ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
      )
      .bind(
        crypto.randomUUID(),
        event.tenantId,
        event.workspaceId ?? null,
        event.cause,
        event.workId ?? null,
        event.entityId ?? null,
        event.principalId ?? null,
        event.configSha ?? null,
        JSON.stringify(keys),
        JSON.stringify(deletedSnapshotIds),
        JSON.stringify(deletedEntity360Anchors),
        now.toISOString()
      )
  );
  await db.batch(statements);

  return {
    tenantId: event.tenantId,
    cause: event.cause,
    keys,
    deletedSnapshotIds,
    deletedEntity360Anchors,
    isolated: true,
  };
}
