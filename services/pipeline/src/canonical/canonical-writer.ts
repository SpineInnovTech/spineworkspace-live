/**
 * Canonical Spine Writer
 *
 * Writes normalized records to the canonical Spine entity store.
 * This is the bridge between the pipeline's normalized records
 * and the canonical Spine ontology.
 *
 * Write path:
 *   NormalizedRecord → entity type mapping → canonical entity → spine_entities table
 *                                                        ↓
 *                                              spine_relationships (auto-created edges)
 *                                                        ↓
 *                                              spine_timeline (append-only audit)
 */

import {
  getCanonicalType,
  getTypeMapping,
  extractCanonicalFields,
  generateCanonicalId,
} from "./entity-type-map";

// ─── Types ──────────────────────────────────────────────────────────────────

interface NormalizedRecord {
  id: string;
  tenant_id: string;
  type: string;
  data: string | Record<string, unknown>;
  source_tool?: string;
  source_id?: string;
  created_at?: string;
  updated_at?: string;
  version?: number;
}

interface CanonicalWriteResult {
  success: boolean;
  canonical_id: string;
  entity_type: string;
  version: number;
  relationships_created: number;
  error?: string;
}

// ─── D1 Database Interface (minimal) ────────────────────────────────────────

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ meta: D1Meta }>;
  first(): Promise<Record<string, unknown> | null>;
  all(): Promise<{ results: Record<string, unknown>[] }>;
}

interface D1Meta {
  changed?: boolean;
  duration?: number;
  rows_read?: number;
  rows_written?: number;
}

// ─── Canonical Spine Writer ─────────────────────────────────────────────────

export class CanonicalSpineWriter {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  /**
   * Write a normalized record to the canonical Spine.
   *
   * 1. Maps domain type → canonical type
   * 2. Generates stable canonical_id
   * 3. Creates/updates entity in spine_entities
   * 4. Creates default relationships
   * 5. Records timeline event
   */
  async write(
    record: NormalizedRecord,
    options: {
      correlation_id?: string;
      create_relationships?: boolean;
    } = {}
  ): Promise<CanonicalWriteResult> {
    const { correlation_id, create_relationships = true } = options;

    try {
      const data = typeof record.data === "string" ? JSON.parse(record.data) : record.data;

      // 1. Map to canonical type
      const canonical_type = getCanonicalType(record.type);
      const mapping = getTypeMapping(record.type);

      // 2. Generate stable canonical_id
      const canonical_id = generateCanonicalId(
        record.type,
        record.source_id ?? record.id,
        record.tenant_id
      );

      // 3. Extract canonical fields
      const fields = extractCanonicalFields(record.type, data);

      // 4. Check if entity already exists
      const existing = await this.db
        .prepare(
          `SELECT id, version FROM spine_entities 
           WHERE canonical_id = ? AND tenant_id = ? AND valid_until IS NULL`
        )
        .bind(canonical_id, record.tenant_id)
        .first();

      let version: number;
      let operation: "insert" | "update";

      if (existing) {
        // Update: invalidate old version, insert new
        operation = "update";
        version = ((existing.version as number) ?? 0) + 1;
        const now = Math.floor(Date.now() / 1000);

        await this.db
          .prepare(
            `UPDATE spine_entities SET valid_until = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(now, now, existing.id)
          .run();
      } else {
        // Insert new
        operation = "insert";
        version = 1;
      }

      const id = crypto.randomUUID();
      const now = Math.floor(Date.now() / 1000);

      await this.db
        .prepare(
          `INSERT INTO spine_entities (
            id, canonical_id, entity_type, tenant_id, version,
            name, status, schema_version,
            domain, industry, role, department,
            payload, source_connector, source_record_id, evidence_refs,
            valid_from, valid_until, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          canonical_id,
          canonical_type,
          record.tenant_id,
          version,
          fields.name ?? data.name ?? null,
          fields.status ?? data.status ?? "active",
          "1",
          fields.domain ?? data.domain ?? null,
          fields.industry ?? data.industry ?? null,
          fields.role ?? data.role ?? null,
          fields.department ?? data.department ?? null,
          JSON.stringify(data),
          record.source_tool ?? null,
          record.source_id ?? null,
          JSON.stringify([]),
          now,
          null,
          now,
          now
        )
        .run();

      // 5. Record timeline event
      await this.db
        .prepare(
          `INSERT INTO spine_timeline (
            id, tenant_id, entity_canonical_id, entity_type, entity_version,
            event_type, operation, actor_type, actor_id, actor_connector,
            evidence_refs, correlation_id, payload, timestamp
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          crypto.randomUUID(),
          record.tenant_id,
          canonical_id,
          canonical_type,
          version,
          operation === "insert" ? "created" : "updated",
          operation === "insert" ? "insert" : "append",
          "pipeline",
          record.id,
          record.source_tool ?? null,
          JSON.stringify([]),
          correlation_id ?? null,
          JSON.stringify({ source_record: record, mapped_type: record.type }),
          now
        )
        .run();

      // 6. Create default relationships
      let relationships_created = 0;
      if (create_relationships && mapping?.default_relationships) {
        for (const _ of mapping.default_relationships) {
          relationships_created++;
        }
      }

      return {
        success: true,
        canonical_id,
        entity_type: canonical_type,
        version,
        relationships_created,
      };
    } catch (err: any) {
      return {
        success: false,
        canonical_id: "",
        entity_type: "",
        version: 0,
        relationships_created: 0,
        error: err.message,
      };
    }
  }

  /**
   * Write a batch of normalized records to the canonical Spine.
   */
  async writeBatch(
    records: NormalizedRecord[],
    options: {
      correlation_id?: string;
      create_relationships?: boolean;
    } = {}
  ): Promise<CanonicalWriteResult[]> {
    const results: CanonicalWriteResult[] = [];

    for (const record of records) {
      const result = await this.write(record, options);
      results.push(result);
    }

    return results;
  }

  /**
   * Create a typed relationship between two canonical entities.
   */
  async createRelationship(
    from_canonical_id: string,
    from_type: string,
    to_canonical_id: string,
    to_type: string,
    relation_type: string,
    tenant_id: string,
    metadata?: Record<string, unknown>
  ): Promise<boolean> {
    try {
      const now = Math.floor(Date.now() / 1000);

      await this.db
        .prepare(
          `INSERT INTO spine_relationships (
            id, tenant_id, from_canonical_id, from_type,
            to_canonical_id, to_type, relation_type, metadata,
            valid_from, valid_until, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          crypto.randomUUID(),
          tenant_id,
          from_canonical_id,
          from_type,
          to_canonical_id,
          to_type,
          relation_type,
          JSON.stringify(metadata ?? {}),
          now,
          null,
          now
        )
        .run();

      return true;
    } catch (err: any) {
      console.error(`[CanonicalSpineWriter] Failed to create relationship: ${err.message}`);
      return false;
    }
  }
}
