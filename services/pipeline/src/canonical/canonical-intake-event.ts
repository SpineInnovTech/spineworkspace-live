import type { CanonicalWriteResult, NeonSqlFunction } from "./canonical-writer";

export interface CanonicalIntakeEvent {
  id: string;
  hash: string;
  workspaceId: string;
}

interface PromotionDatabase {
  prepare(query: string): {
    bind(...values: unknown[]): {
      run(): Promise<unknown>;
      first(): Promise<Record<string, unknown> | null>;
    };
  };
}

export interface CanonicalIntakePayload {
  tenant_id: string;
  canonical_id: string;
  entity_type: string;
  name: unknown;
  status: string;
  domain: unknown;
  industry: unknown;
  role: unknown;
  department: unknown;
  data: Record<string, unknown>;
  canonical_fields: Record<string, unknown>;
  field_resolutions: unknown[];
  mapping_version_id: string | null;
  mapping_version_hash: string | null;
  source_connector: string | null;
  source_record_id: string | null;
  actor_id: string;
  correlation_id: string | null;
  evidence_refs: unknown[];
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/** Only the admitted-event path uses this function. One SQL statement owns every
 * canonical effect; the independently read immutable receipt repairs a lost ack.
 * D1 is a delivery cache, never the authority for whether this write committed. */
export async function writeCanonicalIntakeEvent(
  sql: NeonSqlFunction,
  db: PromotionDatabase | undefined,
  event: CanonicalIntakeEvent,
  payload: CanonicalIntakePayload
): Promise<CanonicalWriteResult> {
  if (!/^[a-f0-9]{64}$/.test(event.id) || !/^[a-f0-9]{64}$/.test(event.hash) ||
      !event.workspaceId.trim() || event.workspaceId.length > 256) {
    throw new Error("canonical_intake_identity_invalid");
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(
    JSON.stringify([payload.tenant_id, event.id])
  ));
  const outboxId = `intake-${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")}`;
  let replayed: boolean;
  try {
    const acknowledged = await sql`SELECT * FROM spine.write_canonical_intake_event(
      ${payload.tenant_id}, ${event.workspaceId}, ${event.id}, ${event.hash},
      ${outboxId}, ${JSON.stringify(payload)}::jsonb
    )`;
    if (acknowledged.length !== 1 || typeof acknowledged[0].replayed !== "boolean")
      throw new Error("canonical_intake_acknowledgement_invalid");
    replayed = acknowledged[0].replayed;
  } catch (error) {
    // PostgreSQL diagnostics can contain record contents. Return fixed categories.
    if (error instanceof Error && error.message.includes("canonical_intake_event_conflict"))
      throw new Error("canonical_intake_event_conflict");
    throw new Error("canonical_intake_commit_unconfirmed");
  }

  let receipt: Record<string, unknown> | undefined;
  try {
    // Read the actual retained versions, not just the command acknowledgement or
    // the latest projection (an older replay must not replace a newer version).
    const rows = await sql`
      SELECT r.* FROM spine.canonical_intake_events r
      JOIN public.spine_entities e ON e.id = r.entity_id
        AND e.tenant_id = r.tenant_id AND e.canonical_id = r.canonical_id
        AND e.version = r.entity_version
      JOIN public.spine_timeline t ON t.id = r.timeline_id
        AND t.tenant_id = r.tenant_id AND t.entity_canonical_id = r.canonical_id
        AND t.entity_version = r.entity_version
      JOIN spine.entities p ON p.id = r.projection_id
        AND p.tenant_id = r.tenant_id AND p.canonical_id = r.canonical_id
        AND p.version = r.projection_version
        AND p.scope ->> 'workspace_id' = r.workspace_id
      WHERE r.tenant_id = ${payload.tenant_id} AND r.workspace_id = ${event.workspaceId}
        AND r.event_id = ${event.id} AND r.event_hash = ${event.hash}
        AND r.canonical_id = ${payload.canonical_id}
    `;
    receipt = rows.length === 1 ? rows[0] : undefined;
  } catch {
    throw new Error("canonical_intake_readback_unavailable");
  }
  if (!receipt || receipt.outbox_id !== outboxId ||
      !Number.isSafeInteger(receipt.entity_version) || Number(receipt.entity_version) < 1 ||
      typeof receipt.entity_type !== "string" ||
      typeof receipt.committed_at !== "string" || !Number.isFinite(Date.parse(receipt.committed_at)) ||
      !receipt.promotion_event || typeof receipt.promotion_event !== "object") {
    throw new Error("canonical_intake_readback_unconfirmed");
  }

  if (db) {
    try {
      const serialized = JSON.stringify(receipt.promotion_event);
      // One durable delivery row per admitted event. Never reopen a sent row.
      // If this handoff fails, replay reads the same PG receipt and repairs it.
      await db.prepare(`INSERT INTO pipeline_outbox_events
        (id, tenant_id, event_type, payload, status, attempts, created_at, ready_at)
        VALUES (?, ?, 'spine.written', ?, 'ready', 0, ?, ?)
        ON CONFLICT(id) DO NOTHING`).bind(outboxId, payload.tenant_id, serialized,
          receipt.committed_at, receipt.committed_at).run();
      const saved = await db.prepare(`SELECT tenant_id, payload, status FROM pipeline_outbox_events WHERE id = ?`)
        .bind(outboxId).first();
      if (!saved || saved.tenant_id !== payload.tenant_id ||
          !["ready", "sent"].includes(String(saved.status)) ||
          typeof saved.payload !== "string" ||
          stableJson(JSON.parse(saved.payload)) !== stableJson(receipt.promotion_event)) {
        throw new Error("canonical_intake_promotion_conflict");
      }
    } catch {
      throw new Error("canonical_intake_promotion_unconfirmed");
    }
  }
  return {
    success: true,
    canonical_id: String(receipt.canonical_id),
    entity_type: receipt.entity_type,
    version: Number(receipt.entity_version),
    relationships_created: 0,
    neon_written: true,
    d1_written: false,
    outbox_id: db ? outboxId : undefined,
    input_event_id: event.id,
    input_event_replayed: replayed,
    canonical_committed_at: receipt.committed_at,
    intake_receipt_verified: true,
  };
}
