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

export interface InvalidationQuery {
  sql: string;
  binds: unknown[];
}

function workIdFromBundleJson(json: string): string | null {
  try {
    const parsed = JSON.parse(json) as {
      assemblyIntent?: { workId?: unknown };
      workRoot?: { workId?: unknown };
    };
    const fromIntent =
      typeof parsed.assemblyIntent?.workId === "string" ? parsed.assemblyIntent.workId : "";
    if (fromIntent) return fromIntent;
    const fromRoot = typeof parsed.workRoot?.workId === "string" ? parsed.workRoot.workId : "";
    return fromRoot || null;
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

/**
 * CTX-01: push tenant / workspace / cause facets into SQL so invalidation
 * never materializes the whole tenant snapshot table.
 */
export function buildInvalidationSnapshotQuery(
  event: ContextInvalidationEvent
): InvalidationQuery {
  const clauses = ["tenant_id = ?1"];
  const binds: unknown[] = [event.tenantId];
  let next = 2;

  if (event.workspaceId) {
    clauses.push(`workspace_id = ?${next}`);
    binds.push(event.workspaceId);
    next += 1;
  }

  switch (event.cause) {
    case "source":
      clauses.push(`selected_spine_id = ?${next}`);
      binds.push(event.entityId);
      next += 1;
      break;
    case "permission":
      clauses.push(`principal_id = ?${next}`);
      binds.push(event.principalId);
      next += 1;
      break;
    case "work":
      clauses.push(
        `(json_extract(context_bundle_json, '$.assemblyIntent.workId') = ?${next} OR json_extract(context_bundle_json, '$.workRoot.workId') = ?${next})`
      );
      binds.push(event.workId);
      next += 1;
      break;
    case "approval": {
      const parts: string[] = [];
      if (event.entityId) {
        parts.push(`selected_spine_id = ?${next}`);
        binds.push(event.entityId);
        next += 1;
      }
      if (event.workId) {
        parts.push(
          `(json_extract(context_bundle_json, '$.assemblyIntent.workId') = ?${next} OR json_extract(context_bundle_json, '$.workRoot.workId') = ?${next})`
        );
        binds.push(event.workId);
        next += 1;
      }
      if (parts.length) clauses.push(`(${parts.join(" OR ")})`);
      break;
    }
    case "config":
      break;
  }

  return {
    sql: `SELECT context_id, workspace_id, principal_id, selected_spine_id, context_bundle_json
            FROM view_context_snapshots
           WHERE ${clauses.join(" AND ")}
           LIMIT ?${next}`,
    binds: [...binds, D1_IN_CHUNK],
  };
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

  const deletedSnapshotIds: string[] = [];
  const entityIds = new Set<string>();
  if (
    event.entityId &&
    (event.cause === "source" || event.cause === "approval" || event.cause === "work")
  ) {
    entityIds.add(event.entityId);
  }

  while (true) {
    const query = buildInvalidationSnapshotQuery(event);
    const page = await db.prepare(query.sql).bind(...query.binds).all<SnapshotRow>();
    const rows = page.results ?? [];
    if (!rows.length) break;
    const matched = rows.filter((row) =>
      matchesContextCacheTarget(event, snapshotTarget(event.tenantId, row))
    );
    if (!matched.length) break;
    const ids = matched.map((row) => row.context_id);
    for (const row of matched) {
      deletedSnapshotIds.push(row.context_id);
      if (row.selected_spine_id) entityIds.add(row.selected_spine_id);
    }
    for (const chunk of chunkIds(ids)) {
      await db
        .prepare(
          `DELETE FROM view_context_snapshots
            WHERE tenant_id = ?1 AND context_id IN (${placeholders(chunk.length, 2)})`
        )
        .bind(event.tenantId, ...chunk)
        .run();
    }
  }

  const deletedEntity360Anchors = new Set<string>();
  const tenantWide360 = event.cause === "config" && !event.workspaceId;
  if (tenantWide360) {
    while (true) {
      const page = await db
        .prepare(
          `SELECT projection_snapshot_id, anchor_spine_id
             FROM entity360_projection_snapshots
            WHERE tenant_id = ?1
            LIMIT ?2`
        )
        .bind(event.tenantId, D1_IN_CHUNK)
        .all<Entity360Row>();
      const rows = page.results ?? [];
      if (!rows.length) break;
      for (const row of rows) deletedEntity360Anchors.add(row.anchor_spine_id);
      const snapshotIds = rows.map((row) => row.projection_snapshot_id);
      for (const chunk of chunkIds(snapshotIds)) {
        await db
          .prepare(
            `DELETE FROM entity360_projection_snapshots
              WHERE tenant_id = ?1 AND projection_snapshot_id IN (${placeholders(chunk.length, 2)})`
          )
          .bind(event.tenantId, ...chunk)
          .run();
      }
    }
  } else {
    for (const chunk of chunkIds([...entityIds])) {
      if (!chunk.length) continue;
      const page = await db
        .prepare(
          `SELECT projection_snapshot_id, anchor_spine_id
             FROM entity360_projection_snapshots
            WHERE tenant_id = ?1 AND anchor_spine_id IN (${placeholders(chunk.length, 2)})`
        )
        .bind(event.tenantId, ...chunk)
        .all<Entity360Row>();
      const rows = page.results ?? [];
      if (!rows.length) continue;
      for (const row of rows) deletedEntity360Anchors.add(row.anchor_spine_id);
      const snapshotIds = rows.map((row) => row.projection_snapshot_id);
      for (const idChunk of chunkIds(snapshotIds)) {
        await db
          .prepare(
            `DELETE FROM entity360_projection_snapshots
              WHERE tenant_id = ?1 AND projection_snapshot_id IN (${placeholders(idChunk.length, 2)})`
          )
          .bind(event.tenantId, ...idChunk)
          .run();
      }
    }
  }

  const sortedAnchors = [...deletedEntity360Anchors].sort();
  await db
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
      JSON.stringify(sortedAnchors),
      now.toISOString()
    )
    .run();

  return {
    tenantId: event.tenantId,
    cause: event.cause,
    keys,
    deletedSnapshotIds,
    deletedEntity360Anchors: sortedAnchors,
    isolated: true,
  };
}
