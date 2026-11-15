/**
 * Canonical Spine Entity Store — EDGE PLANE
 *
 * Cloudflare D1-backed entity store for the 16 root concepts + 7 operational primitives.
 * Implements append-only versioning, typed edges, and entity resolution.
 *
 * STORAGE AUTHORITY (ADR-2026-09-15-01): this D1 store is the edge entity
 * plane of the Business Context Spine — the serving substrate behind
 * entity-read surfaces. It is NOT the canonical authority on its own:
 * governed canonical commits land in Neon `spine_entities`/`spine_timeline`
 * (see services/pipeline canonical-writer); this store holds the
 * edge-serving copy the runtime reads.
 *
 * Design: hybrid — typed metadata columns + JSON payload for provider-specific attributes.
 */

import type { D1Database } from "@cloudflare/workers-types";

// ─── Types ──────────────────────────────────────────────────────────────────

export type EntityType =
  // 16 Root Concepts (Business Ontology)
  | "Organization"
  | "Workspace"
  | "Person"
  | "Team"
  | "Process"
  | "Project"
  | "Objective"
  | "Outcome"
  | "Asset"
  | "Knowledge"
  | "Decision"
  | "Policy"
  | "Capability"
  | "Signal"
  | "Memory"
  | "Conversation"
  // 7 Operational Primitives
  | "Tenant"
  | "Entity"
  | "Relationship"
  | "Timeline"
  | "Activity"
  | "Evidence"
  | "Provenance";

export type RelationType =
  | "owns"
  | "belongs_to"
  | "depends_on"
  | "reports_to"
  | "assigned_to"
  | "produces"
  | "uses"
  | "part_of"
  | "measured_by"
  | "governs"
  | "constrained_by"
  | "informs"
  | "reinforces"
  | "generates"
  | "promotes_to"
  | "derived_from"
  | "supersedes"
  | "contested_by";

export type EventType =
  | "created"
  | "updated"
  | "relationship_added"
  | "relationship_removed"
  | "promoted"
  | "archived"
  | "merged"
  | "split"
  | "reconciled";

export type ActorType = "pipeline" | "user" | "twin" | "system" | "connector";

export interface SpineEntity {
  id: string;
  canonical_id: string;
  entity_type: EntityType;
  tenant_id: string;
  version: number;

  // Core typed fields
  name: string | null;
  status: string;
  schema_version: string;

  // Domain-specific typed fields
  domain: string | null;
  industry: string | null;
  role: string | null;
  department: string | null;

  // Business payload
  payload: string; // JSON

  // Provenance
  source_connector: string | null;
  source_record_id: string | null;
  evidence_refs: string; // JSON array

  // Temporal
  valid_from: number;
  valid_until: number | null;
  created_at: number;
  updated_at: number;
}

export interface SpineRelationship {
  id: string;
  tenant_id: string;

  from_canonical_id: string;
  from_type: EntityType;
  to_canonical_id: string;
  to_type: EntityType;

  relation_type: RelationType;
  metadata: string; // JSON

  valid_from: number;
  valid_until: number | null;
  created_at: number;
}

export interface SpineTimelineEvent {
  id: string;
  tenant_id: string;

  entity_canonical_id: string;
  entity_type: EntityType;
  entity_version: number;

  event_type: EventType;
  operation: string;

  actor_type: ActorType;
  actor_id: string | null;
  actor_connector: string | null;

  evidence_refs: string; // JSON array
  correlation_id: string | null;

  payload: string; // JSON

  timestamp: number;
}

export interface EntityResolution {
  id: string;
  tenant_id: string;

  canonical_id: string;
  entity_type: EntityType;

  provider: string;
  external_id: string;
  external_type: string | null;

  confidence: number;
  resolution_method: string;

  created_at: number;
  updated_at: number;
}

export interface CreateEntityInput {
  canonical_id: string;
  entity_type: EntityType;
  tenant_id: string;
  name?: string;
  status?: string;
  domain?: string;
  industry?: string;
  role?: string;
  department?: string;
  payload?: Record<string, unknown>;
  source_connector?: string;
  source_record_id?: string;
  evidence_refs?: string[];
  correlation_id?: string;
  actor_type?: ActorType;
  actor_id?: string;
}

export interface UpdateEntityInput {
  name?: string;
  status?: string;
  domain?: string;
  industry?: string;
  role?: string;
  department?: string;
  payload?: Record<string, unknown>;
  evidence_refs?: string[];
  correlation_id?: string;
  actor_type?: ActorType;
  actor_id?: string;
}

export interface CreateRelationshipInput {
  from_canonical_id: string;
  from_type: EntityType;
  to_canonical_id: string;
  to_type: EntityType;
  relation_type: RelationType;
  metadata?: Record<string, unknown>;
  tenant_id: string;
  correlation_id?: string;
  actor_type?: ActorType;
  actor_id?: string;
}

export interface EntityFilter {
  entity_type?: EntityType;
  status?: string;
  domain?: string;
  industry?: string;
  name?: string;
}

export interface PaginationOptions {
  limit?: number;
  offset?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

// ─── Entity Store ───────────────────────────────────────────────────────────

export class CanonicalSpineStore {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // ── Entity CRUD ─────────────────────────────────────────────────────────

  /**
   * Create a new entity. Appends a new version (v1).
   */
  async createEntity(input: CreateEntityInput): Promise<SpineEntity> {
    const id = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    const version = 1;

    const entity: SpineEntity = {
      id,
      canonical_id: input.canonical_id,
      entity_type: input.entity_type,
      tenant_id: input.tenant_id,
      version,

      name: input.name ?? null,
      status: input.status ?? "active",
      schema_version: "1",

      domain: input.domain ?? null,
      industry: input.industry ?? null,
      role: input.role ?? null,
      department: input.department ?? null,

      payload: JSON.stringify(input.payload ?? {}),
      source_connector: input.source_connector ?? null,
      source_record_id: input.source_record_id ?? null,
      evidence_refs: JSON.stringify(input.evidence_refs ?? []),

      valid_from: now,
      valid_until: null,
      created_at: now,
      updated_at: now,
    };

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
        entity.id,
        entity.canonical_id,
        entity.entity_type,
        entity.tenant_id,
        entity.version,
        entity.name,
        entity.status,
        entity.schema_version,
        entity.domain,
        entity.industry,
        entity.role,
        entity.department,
        entity.payload,
        entity.source_connector,
        entity.source_record_id,
        entity.evidence_refs,
        entity.valid_from,
        entity.valid_until,
        entity.created_at,
        entity.updated_at
      )
      .run();

    // Record timeline event
    await this.recordTimeline({
      entity_canonical_id: input.canonical_id,
      entity_type: input.entity_type,
      entity_version: version,
      event_type: "created",
      operation: "insert",
      actor_type: input.actor_type ?? "pipeline",
      actor_id: input.actor_id ?? null,
      actor_connector: input.source_connector ?? null,
      evidence_refs: input.evidence_refs ?? [],
      correlation_id: input.correlation_id ?? null,
      payload: { before: null, after: entity },
      tenant_id: input.tenant_id,
    });

    return entity;
  }

  /**
   * Update an entity. Invalidates current version, appends new version.
   */
  async updateEntity(
    canonical_id: string,
    tenant_id: string,
    input: UpdateEntityInput
  ): Promise<SpineEntity> {
    const current = await this.getCurrentEntity(canonical_id, tenant_id);
    if (!current) {
      throw new Error(`Entity not found: ${canonical_id}`);
    }

    const now = Math.floor(Date.now() / 1000);
    const newVersion = current.version + 1;

    // Invalidate current version
    await this.db
      .prepare(
        `UPDATE spine_entities SET valid_until = ?, updated_at = ? 
         WHERE id = ?`
      )
      .bind(now, now, current.id)
      .run();

    // Create new version
    const updated: SpineEntity = {
      ...current,
      version: newVersion,
      name: input.name ?? current.name,
      status: input.status ?? current.status,
      domain: input.domain ?? current.domain,
      industry: input.industry ?? current.industry,
      role: input.role ?? current.role,
      department: input.department ?? current.department,
      payload: input.payload ? JSON.stringify(input.payload) : current.payload,
      evidence_refs: input.evidence_refs
        ? JSON.stringify(input.evidence_refs)
        : current.evidence_refs,
      valid_from: now,
      valid_until: null,
      updated_at: now,
    };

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
        updated.id,
        updated.canonical_id,
        updated.entity_type,
        updated.tenant_id,
        updated.version,
        updated.name,
        updated.status,
        updated.schema_version,
        updated.domain,
        updated.industry,
        updated.role,
        updated.department,
        updated.payload,
        updated.source_connector,
        updated.source_record_id,
        updated.evidence_refs,
        updated.valid_from,
        updated.valid_until,
        updated.created_at,
        updated.updated_at
      )
      .run();

    // Record timeline event
    await this.recordTimeline({
      entity_canonical_id: canonical_id,
      entity_type: current.entity_type,
      entity_version: newVersion,
      event_type: "updated",
      operation: "append",
      actor_type: input.actor_type ?? "pipeline",
      actor_id: input.actor_id ?? null,
      actor_connector: current.source_connector,
      evidence_refs: input.evidence_refs ?? [],
      correlation_id: input.correlation_id ?? null,
      payload: { before: current, after: updated, delta: input },
      tenant_id,
    });

    return updated;
  }

  /**
   * Get current version of an entity.
   */
  async getCurrentEntity(canonical_id: string, tenant_id: string): Promise<SpineEntity | null> {
    const row = await this.db
      .prepare(
        `SELECT * FROM spine_entities 
         WHERE canonical_id = ? AND tenant_id = ? AND valid_until IS NULL
         LIMIT 1`
      )
      .bind(canonical_id, tenant_id)
      .first();

    return row ? (row as unknown as SpineEntity) : null;
  }

  /**
   * Get entity at a specific version.
   */
  async getEntityVersion(
    canonical_id: string,
    tenant_id: string,
    version: number
  ): Promise<SpineEntity | null> {
    const row = await this.db
      .prepare(
        `SELECT * FROM spine_entities 
         WHERE canonical_id = ? AND tenant_id = ? AND version = ?
         LIMIT 1`
      )
      .bind(canonical_id, tenant_id, version)
      .first();

    return row ? (row as unknown as SpineEntity) : null;
  }

  /**
   * Get full version history of an entity.
   */
  async getEntityHistory(canonical_id: string, tenant_id: string): Promise<SpineEntity[]> {
    const results = await this.db
      .prepare(
        `SELECT * FROM spine_entities 
         WHERE canonical_id = ? AND tenant_id = ?
         ORDER BY version DESC`
      )
      .bind(canonical_id, tenant_id)
      .all();

    return (results.results ?? []) as unknown as SpineEntity[];
  }

  /**
   * List entities with filtering and pagination.
   */
  async listEntities(
    tenant_id: string,
    filter: EntityFilter = {},
    pagination: PaginationOptions = {}
  ): Promise<PaginatedResult<SpineEntity>> {
    const conditions = ["tenant_id = ?", "valid_until IS NULL"];
    const params: unknown[] = [tenant_id];

    if (filter.entity_type) {
      conditions.push("entity_type = ?");
      params.push(filter.entity_type);
    }
    if (filter.status) {
      conditions.push("status = ?");
      params.push(filter.status);
    }
    if (filter.domain) {
      conditions.push("domain = ?");
      params.push(filter.domain);
    }
    if (filter.industry) {
      conditions.push("industry = ?");
      params.push(filter.industry);
    }
    if (filter.name) {
      conditions.push("name LIKE ?");
      params.push(`%${filter.name}%`);
    }

    const where = conditions.join(" AND ");
    const limit = pagination.limit ?? 50;
    const offset = pagination.offset ?? 0;

    // Count
    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM spine_entities WHERE ${where}`)
      .bind(...params)
      .first();
    const total = (countResult as any)?.count ?? 0;

    // Fetch
    const results = await this.db
      .prepare(
        `SELECT * FROM spine_entities WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
      )
      .bind(...params, limit, offset)
      .all();

    return {
      items: (results.results ?? []) as unknown as SpineEntity[],
      total,
      limit,
      offset,
    };
  }

  // ── Relationship CRUD ───────────────────────────────────────────────────

  /**
   * Create a typed edge between two entities.
   */
  async createRelationship(input: CreateRelationshipInput): Promise<SpineRelationship> {
    const id = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);

    const rel: SpineRelationship = {
      id,
      tenant_id: input.tenant_id,
      from_canonical_id: input.from_canonical_id,
      from_type: input.from_type,
      to_canonical_id: input.to_canonical_id,
      to_type: input.to_type,
      relation_type: input.relation_type,
      metadata: JSON.stringify(input.metadata ?? {}),
      valid_from: now,
      valid_until: null,
      created_at: now,
    };

    await this.db
      .prepare(
        `INSERT INTO spine_relationships (
          id, tenant_id, from_canonical_id, from_type,
          to_canonical_id, to_type, relation_type, metadata,
          valid_from, valid_until, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        rel.id,
        rel.tenant_id,
        rel.from_canonical_id,
        rel.from_type,
        rel.to_canonical_id,
        rel.to_type,
        rel.relation_type,
        rel.metadata,
        rel.valid_from,
        rel.valid_until,
        rel.created_at
      )
      .run();

    // Record timeline event
    await this.recordTimeline({
      entity_canonical_id: input.from_canonical_id,
      entity_type: input.from_type,
      entity_version: 0, // Relationships don't have entity versions
      event_type: "relationship_added",
      operation: "insert",
      actor_type: input.actor_type ?? "pipeline",
      actor_id: input.actor_id ?? null,
      actor_connector: null,
      evidence_refs: [],
      correlation_id: input.correlation_id ?? null,
      payload: { relationship: rel },
      tenant_id: input.tenant_id,
    });

    return rel;
  }

  /**
   * Invalidate a relationship (soft delete).
   */
  async invalidateRelationship(
    relationship_id: string,
    tenant_id: string,
    actor_type: ActorType = "pipeline",
    actor_id?: string
  ): Promise<void> {
    const now = Math.floor(Date.now() / 1000);

    await this.db
      .prepare(
        `UPDATE spine_relationships SET valid_until = ? 
         WHERE id = ? AND tenant_id = ?`
      )
      .bind(now, relationship_id, tenant_id)
      .run();

    // Record timeline event
    const rel = await this.db
      .prepare(`SELECT * FROM spine_relationships WHERE id = ? AND tenant_id = ?`)
      .bind(relationship_id, tenant_id)
      .first();

    if (rel) {
      await this.recordTimeline({
        entity_canonical_id: (rel as any).from_canonical_id,
        entity_type: (rel as any).from_type,
        entity_version: 0,
        event_type: "relationship_removed",
        operation: "delete",
        actor_type,
        actor_id: actor_id ?? null,
        actor_connector: null,
        evidence_refs: [],
        correlation_id: null,
        payload: { relationship: rel },
        tenant_id,
      });
    }
  }

  /**
   * Get current outgoing relationships from an entity.
   */
  async getOutgoingRelationships(
    canonical_id: string,
    tenant_id: string,
    relation_type?: RelationType
  ): Promise<SpineRelationship[]> {
    let query = `SELECT * FROM spine_relationships 
                 WHERE from_canonical_id = ? AND tenant_id = ? AND valid_until IS NULL`;
    const params: unknown[] = [canonical_id, tenant_id];

    if (relation_type) {
      query += ` AND relation_type = ?`;
      params.push(relation_type);
    }

    const results = await this.db
      .prepare(query)
      .bind(...params)
      .all();
    return (results.results ?? []) as unknown as SpineRelationship[];
  }

  /**
   * Get current incoming relationships to an entity.
   */
  async getIncomingRelationships(
    canonical_id: string,
    tenant_id: string,
    relation_type?: RelationType
  ): Promise<SpineRelationship[]> {
    let query = `SELECT * FROM spine_relationships 
                 WHERE to_canonical_id = ? AND tenant_id = ? AND valid_until IS NULL`;
    const params: unknown[] = [canonical_id, tenant_id];

    if (relation_type) {
      query += ` AND relation_type = ?`;
      params.push(relation_type);
    }

    const results = await this.db
      .prepare(query)
      .bind(...params)
      .all();
    return (results.results ?? []) as unknown as SpineRelationship[];
  }

  /**
   * Get full entity graph (entity + all relationships).
   */
  async getEntityGraph(
    canonical_id: string,
    tenant_id: string
  ): Promise<{
    entity: SpineEntity | null;
    outgoing: SpineRelationship[];
    incoming: SpineRelationship[];
  }> {
    const [entity, outgoing, incoming] = await Promise.all([
      this.getCurrentEntity(canonical_id, tenant_id),
      this.getOutgoingRelationships(canonical_id, tenant_id),
      this.getIncomingRelationships(canonical_id, tenant_id),
    ]);

    return { entity, outgoing, incoming };
  }

  // ── Entity Resolution ───────────────────────────────────────────────────

  /**
   * Resolve an external provider ID to a canonical ID.
   */
  async resolveExternalId(
    provider: string,
    external_id: string,
    tenant_id: string
  ): Promise<{ canonical_id: string; entity_type: EntityType } | null> {
    const row = await this.db
      .prepare(
        `SELECT canonical_id, entity_type FROM spine_entity_resolution 
         WHERE provider = ? AND external_id = ? AND tenant_id = ?
         LIMIT 1`
      )
      .bind(provider, external_id, tenant_id)
      .first();

    return row
      ? {
          canonical_id: (row as any).canonical_id,
          entity_type: (row as any).entity_type,
        }
      : null;
  }

  /**
   * Register an external ID mapping.
   */
  async registerExternalId(
    canonical_id: string,
    entity_type: EntityType,
    provider: string,
    external_id: string,
    tenant_id: string,
    external_type?: string,
    confidence: number = 1.0,
    resolution_method: string = "exact"
  ): Promise<EntityResolution> {
    const id = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);

    const resolution: EntityResolution = {
      id,
      tenant_id,
      canonical_id,
      entity_type,
      provider,
      external_id,
      external_type: external_type ?? null,
      confidence,
      resolution_method,
      created_at: now,
      updated_at: now,
    };

    await this.db
      .prepare(
        `INSERT INTO spine_entity_resolution (
          id, tenant_id, canonical_id, entity_type,
          provider, external_id, external_type,
          confidence, resolution_method,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        resolution.id,
        resolution.tenant_id,
        resolution.canonical_id,
        resolution.entity_type,
        resolution.provider,
        resolution.external_id,
        resolution.external_type,
        resolution.confidence,
        resolution.resolution_method,
        resolution.created_at,
        resolution.updated_at
      )
      .run();

    return resolution;
  }

  // ── Timeline ────────────────────────────────────────────────────────────

  /**
   * Record a timeline event (append-only).
   */
  async recordTimeline(
    event: Omit<SpineTimelineEvent, "id" | "timestamp" | "evidence_refs" | "payload"> & {
      timestamp?: number;
      evidence_refs?: string | string[];
      payload?: string | Record<string, unknown>;
    }
  ): Promise<SpineTimelineEvent> {
    const id = crypto.randomUUID();
    const timestamp = event.timestamp ?? Math.floor(Date.now() / 1000);

    const timelineEvent: SpineTimelineEvent = {
      id,
      tenant_id: event.tenant_id,
      entity_canonical_id: event.entity_canonical_id,
      entity_type: event.entity_type,
      entity_version: event.entity_version,
      event_type: event.event_type,
      operation: event.operation,
      actor_type: event.actor_type,
      actor_id: event.actor_id,
      actor_connector: event.actor_connector,
      evidence_refs:
        typeof event.evidence_refs === "string"
          ? event.evidence_refs
          : JSON.stringify(event.evidence_refs ?? []),
      correlation_id: event.correlation_id,
      payload:
        typeof event.payload === "string" ? event.payload : JSON.stringify(event.payload ?? {}),
      timestamp,
    };

    await this.db
      .prepare(
        `INSERT INTO spine_timeline (
          id, tenant_id, entity_canonical_id, entity_type, entity_version,
          event_type, operation, actor_type, actor_id, actor_connector,
          evidence_refs, correlation_id, payload, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        timelineEvent.id,
        timelineEvent.tenant_id,
        timelineEvent.entity_canonical_id,
        timelineEvent.entity_type,
        timelineEvent.entity_version,
        timelineEvent.event_type,
        timelineEvent.operation,
        timelineEvent.actor_type,
        timelineEvent.actor_id,
        timelineEvent.actor_connector,
        timelineEvent.evidence_refs,
        timelineEvent.correlation_id,
        timelineEvent.payload,
        timelineEvent.timestamp
      )
      .run();

    return timelineEvent;
  }

  /**
   * Get timeline for an entity.
   */
  async getEntityTimeline(
    canonical_id: string,
    tenant_id: string,
    limit: number = 50
  ): Promise<SpineTimelineEvent[]> {
    const results = await this.db
      .prepare(
        `SELECT * FROM spine_timeline 
         WHERE entity_canonical_id = ? AND tenant_id = ?
         ORDER BY timestamp DESC
         LIMIT ?`
      )
      .bind(canonical_id, tenant_id, limit)
      .all();

    return (results.results ?? []) as unknown as SpineTimelineEvent[];
  }

  // ── Tenant Config ───────────────────────────────────────────────────────

  /**
   * Get tenant spine configuration.
   */
  async getTenantConfig(tenant_id: string): Promise<Record<string, unknown> | null> {
    const row = await this.db
      .prepare(`SELECT * FROM spine_tenant_config WHERE tenant_id = ?`)
      .bind(tenant_id)
      .first();

    return row ? (row as Record<string, unknown>) : null;
  }

  /**
   * Update tenant spine configuration.
   */
  async updateTenantConfig(
    tenant_id: string,
    config: Partial<{
      industry: string;
      org_type: string;
      domains: string[];
      schema_version: string;
      depth_matrix: Record<string, unknown>;
      connected_connectors: string[];
      entity_types: string[];
      signal_types: string[];
      memory_categories: string[];
      connector_priorities: string[];
    }>
  ): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const existing = await this.getTenantConfig(tenant_id);

    if (!existing) {
      // Insert new config
      await this.db
        .prepare(
          `INSERT INTO spine_tenant_config (
            tenant_id, industry, org_type, domains, schema_version,
            depth_matrix, connected_connectors,
            entity_types, signal_types, memory_categories, connector_priorities,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          tenant_id,
          config.industry ?? null,
          config.org_type ?? null,
          JSON.stringify(config.domains ?? []),
          config.schema_version ?? "1",
          JSON.stringify(config.depth_matrix ?? {}),
          JSON.stringify(config.connected_connectors ?? []),
          JSON.stringify(config.entity_types ?? []),
          JSON.stringify(config.signal_types ?? []),
          JSON.stringify(config.memory_categories ?? []),
          JSON.stringify(config.connector_priorities ?? []),
          now,
          now
        )
        .run();
    } else {
      // Update existing
      const updates: string[] = [];
      const params: unknown[] = [];

      if (config.industry !== undefined) {
        updates.push("industry = ?");
        params.push(config.industry);
      }
      if (config.org_type !== undefined) {
        updates.push("org_type = ?");
        params.push(config.org_type);
      }
      if (config.domains !== undefined) {
        updates.push("domains = ?");
        params.push(JSON.stringify(config.domains));
      }
      if (config.entity_types !== undefined) {
        updates.push("entity_types = ?");
        params.push(JSON.stringify(config.entity_types));
      }
      if (config.signal_types !== undefined) {
        updates.push("signal_types = ?");
        params.push(JSON.stringify(config.signal_types));
      }
      if (config.memory_categories !== undefined) {
        updates.push("memory_categories = ?");
        params.push(JSON.stringify(config.memory_categories));
      }
      if (config.connector_priorities !== undefined) {
        updates.push("connector_priorities = ?");
        params.push(JSON.stringify(config.connector_priorities));
      }

      if (updates.length > 0) {
        updates.push("updated_at = ?");
        params.push(now);
        params.push(tenant_id);

        await this.db
          .prepare(`UPDATE spine_tenant_config SET ${updates.join(", ")} WHERE tenant_id = ?`)
          .bind(...params)
          .run();
      }
    }
  }
}
