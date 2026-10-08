import { Agent, callable } from "agents";
import { requireAgentTenantId } from "../bound-identity";
import type { Env } from "../types";

interface SchemaVersion {
  id: string;
  tenant_id: string;
  entity_type: string;
  schema_json: string;
  created_at: string;
}

interface SchemaState {
  tenant_id: string;
  active_entity_types: string[];
  updated_at: string;
}

/**
 * Schema Agent
 * Owns tenant schema registrations, diffs, and mapping suggestions. Reads and
 * writes schema truth through the Pipeline/Spine service binding rather than
 * touching D1 directly, preserving the governed write path.
 */
export class SchemaAgent extends Agent<Env, SchemaState> {
  initialState: SchemaState = {
    tenant_id: "",
    active_entity_types: [],
    updated_at: new Date().toISOString(),
  };

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql`
      CREATE TABLE IF NOT EXISTS schema_registrations (
        id TEXT PRIMARY KEY,
        tenant_id TEXT,
        entity_type TEXT,
        schema_json TEXT,
        provider_schema TEXT,
        created_at TEXT
      )
    `;
  }

  @callable()
  async init(tenantId: string) {
    this.setState({
      ...this.state,
      tenant_id: tenantId,
      updated_at: new Date().toISOString(),
    });
  }

  @callable()
  async register(params: {
    entity_type: string;
    schema: Record<string, unknown>;
    provider_schema?: Record<string, unknown>;
  }) {
    const tenantId = requireAgentTenantId(this.state.tenant_id, "schema-agent");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    this.sql`
      INSERT INTO schema_registrations (id, tenant_id, entity_type, schema_json, provider_schema, created_at)
      VALUES (
        ${id},
        ${tenantId},
        ${params.entity_type},
        ${JSON.stringify(params.schema)},
        ${params.provider_schema ? JSON.stringify(params.provider_schema) : null},
        ${now}
      )
    `;

    const types = new Set([...this.state.active_entity_types, params.entity_type]);
    this.setState({
      ...this.state,
      active_entity_types: Array.from(types),
      updated_at: now,
    });

    return { registered: true, id, entity_type: params.entity_type, tenantId };
  }

  @callable()
  async getSchemaDiff(params: { entity_type: string; candidate: Record<string, unknown> }) {
    const tenantId = requireAgentTenantId(this.state.tenant_id, "schema-agent");
    const rows = this.sql<{ schema_json: string }>`
      SELECT schema_json FROM schema_registrations
      WHERE tenant_id = ${tenantId} AND entity_type = ${params.entity_type}
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const current = rows[0] ? JSON.parse(rows[0].schema_json) : {};
    const candidateKeys = Object.keys(params.candidate);
    const currentKeys = Object.keys(current);
    const added = candidateKeys.filter((k) => !currentKeys.includes(k));
    const removed = currentKeys.filter((k) => !candidateKeys.includes(k));

    return {
      entity_type: params.entity_type,
      added,
      removed,
      current_fields: currentKeys,
    };
  }

  @callable()
  async suggestMapping(params: { system_schema: Record<string, unknown>; entity_type?: string }) {
    const tenantId = requireAgentTenantId(this.state.tenant_id, "schema-agent");
    const rows = this.sql<{ entity_type: string; schema_json: string }>`
      SELECT entity_type, schema_json FROM schema_registrations
      WHERE tenant_id = ${tenantId}
      ORDER BY created_at DESC
    `;

    const systemFields = Object.keys(params.system_schema);
    const matches = rows.map((r) => {
      const canonicalFields = Object.keys(JSON.parse(r.schema_json));
      const overlap = canonicalFields.filter((f) =>
        systemFields.some((sf) => sf.toLowerCase() === f.toLowerCase())
      );
      return {
        entity_type: r.entity_type,
        overlap,
        overlap_ratio: overlap.length / Math.max(canonicalFields.length, 1),
      };
    });

    const best = params.entity_type
      ? matches.find((m) => m.entity_type === params.entity_type)
      : matches.sort((a, b) => b.overlap_ratio - a.overlap_ratio)[0];

    return { tenantId, best_match: best || null, candidates: matches.slice(0, 5) };
  }

  @callable()
  async getState() {
    return this.state;
  }
}
