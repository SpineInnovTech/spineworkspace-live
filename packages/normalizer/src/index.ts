/**
 * @integratewise/normalizer — Data Normalization Kernel
 *
 * The 6-stage normalizer that transforms raw API data into LLM-readable format.
 * Without this, the entire capability system is just a shell.
 *
 * Stages:
 *   NA0: Schema Detector (Tool → SSOT Entity)
 *   NA1: Canonical Transformer (Traits mapping)
 *   NA2: SSOT Binder (ID registry)
 *   NA3: Lineage Manager (Evidence refs & Correlation)
 *   NA4: Relation Binder (Canonical Edge mapping)
 *   NA5: Spine Publisher (Final Commit)
 */

// ─── Types ─────────────────────────────────────────────────────────────────

export interface NormalizerConfig {
  tenant_id: string;
  schema_version: string;
  allowed_entity_types: string[];
  canonical_fields: Record<string, string[]>;
}

export interface NormalizerContext {
  tenant_id: string;
  entity_type: string;
  source: string;
  category?: string;
  user_id?: string;
  account_id?: string;
  team_id?: string;
  user_role?: string;
  resolved_schema?: ResolvedSchema | null;
}

export interface ResolvedSchema {
  entity_type: string;
  allowed_fields: Set<string>;
  canonical_mapping: Record<string, string>;
  schema_bound: boolean;
}

export interface NormalizedEntity {
  id: string;
  canonical_id: string;
  entity_type: string;
  tenant_id: string;
  source: string;
  source_id: string;
  name: string;
  attributes: Record<string, unknown>;
  lineage: LineageRef[];
  relationships: Relationship[];
  metadata: EntityMetadata;
  created_at: string;
  updated_at: string;
}

export interface LineageRef {
  source: string;
  source_id: string;
  event_id: string;
  timestamp: string;
}

export interface Relationship {
  target_id: string;
  target_type: string;
  relation_type: string;
  confidence: number;
}

export interface EntityMetadata {
  schema_version: string;
  normalization_version: string;
  flow_type: "A" | "B" | "C";
  pipeline_stage: string;
  provenance: ProvenanceRef;
}

export interface ProvenanceRef {
  source_connector: string;
  source_record_id: string;
  lineage: string[];
  reconciliation_state: "none" | "read" | "write" | "bidirectional";
}

// ─── Normalizer Pipeline ───────────────────────────────────────────────────

export async function normalize(
  data: Record<string, unknown>,
  ctx: NormalizerContext,
  config: NormalizerConfig
): Promise<NormalizedEntity> {
  let current = data;

  // NA0: Schema Detector (Tool → SSOT Entity)
  current = await stageNA0_SchemaDetector(current, ctx, config);

  // NA1: Canonical Transformer (Traits mapping)
  current = await stageNA1_CanonicalTransformer(current, ctx, config);

  // NA2: SSOT Binder (ID registry)
  current = await stageNA2_SSOTBinder(current, ctx);

  // NA3: Lineage Manager (Evidence refs & Correlation)
  current = await stageNA3_LineageManager(current, ctx);

  // NA4: Relation Binder (Canonical Edge mapping)
  current = await stageNA4_RelationBinder(current, ctx);

  // NA5: Spine Publisher (Final Commit)
  const normalized = await stageNA5_SpinePublisher(current, ctx, config);

  return normalized;
}

// ─── Stage NA0: Schema Detector ────────────────────────────────────────────

async function stageNA0_SchemaDetector(
  data: Record<string, unknown>,
  ctx: NormalizerContext,
  config: NormalizerConfig
): Promise<Record<string, unknown>> {
  const allowedFields = config.canonical_fields[ctx.entity_type] || [];

  return {
    ...data,
    _adaptive_schema: {
      entity_type: ctx.entity_type,
      allowed_fields: allowedFields,
      schema_bound: allowedFields.length > 0,
    },
  };
}

// ─── Stage NA1: Canonical Transformer ──────────────────────────────────────

async function stageNA1_CanonicalTransformer(
  data: Record<string, unknown>,
  ctx: NormalizerContext,
  config: NormalizerConfig
): Promise<Record<string, unknown>> {
  const allowedFields = config.canonical_fields[ctx.entity_type] || [];
  if (allowedFields.length === 0) return data;

  // Prune fields not in allowed set
  const pruned: Record<string, unknown> = {};
  const droppedFields: string[] = [];

  for (const [key, value] of Object.entries(data)) {
    if (allowedFields.includes(key) || key.startsWith("_")) {
      pruned[key] = value;
    } else {
      droppedFields.push(key);
    }
  }

  if (droppedFields.length > 0) {
    pruned._schema_pruned_fields = droppedFields;
  }

  return pruned;
}

// ─── Stage NA2: SSOT Binder ───────────────────────────────────────────────

async function stageNA2_SSOTBinder(
  data: Record<string, unknown>,
  ctx: NormalizerContext
): Promise<Record<string, unknown>> {
  // Ensure stable UUID
  if (!data.id) {
    data.id = crypto.randomUUID();
  }

  // Generate canonical_id from source + source_id
  const sourceId = data.source_id || data.id;
  data.canonical_id = `${ctx.source}:${ctx.entity_type}:${sourceId}`;

  return data;
}

// ─── Stage NA3: Lineage Manager ────────────────────────────────────────────

async function stageNA3_LineageManager(
  data: Record<string, unknown>,
  ctx: NormalizerContext
): Promise<Record<string, unknown>> {
  // Create lineage metadata
  const lineage = Array.isArray(data.lineage) ? data.lineage : [];
  lineage.push({
    source: ctx.source,
    source_id: data.source_id || data.id,
    event_id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  });

  data.lineage = lineage;
  return data;
}

// ─── Stage NA4: Relation Binder ────────────────────────────────────────────

async function stageNA4_RelationBinder(
  data: Record<string, unknown>,
  ctx: NormalizerContext
): Promise<Record<string, unknown>> {
  // Map relationships based on entity type
  const relationships = Array.isArray(data.relationships) ? data.relationships : [];

  // Example: If this is a contact, relate to account
  if (ctx.entity_type === "contact" && data.account_id) {
    relationships.push({
      target_id: `hubspot:account:${data.account_id}`,
      target_type: "account",
      relation_type: "belongs_to",
      confidence: 1.0,
    });
  }

  data.relationships = relationships;
  return data;
}

// ─── Stage NA5: Spine Publisher ────────────────────────────────────────────

async function stageNA5_SpinePublisher(
  data: Record<string, unknown>,
  ctx: NormalizerContext,
  config: NormalizerConfig
): Promise<NormalizedEntity> {
  const now = new Date().toISOString();

  return {
    id: String(data.id || crypto.randomUUID()),
    canonical_id: String(
      data.canonical_id || `${ctx.source}:${ctx.entity_type}:${data.source_id || data.id}`
    ),
    entity_type: ctx.entity_type,
    tenant_id: ctx.tenant_id,
    source: ctx.source,
    source_id: String(data.source_id || data.id || ""),
    name: String(data.name || data.title || "Untitled"),
    attributes: data as Record<string, unknown>,
    lineage: (data.lineage || []) as LineageRef[],
    relationships: (data.relationships || []) as Relationship[],
    metadata: {
      schema_version: config.schema_version,
      normalization_version: "1.0.0",
      flow_type: "A",
      pipeline_stage: "normalized",
      provenance: {
        source_connector: ctx.source,
        source_record_id: String(data.source_id || data.id || ""),
        lineage: [],
        reconciliation_state: "bidirectional",
      },
    },
    created_at: now,
    updated_at: now,
  };
}

// ─── Factory ───────────────────────────────────────────────────────────────

export function createNormalizer(config: NormalizerConfig) {
  return {
    normalize: (data: Record<string, unknown>, ctx: NormalizerContext) =>
      normalize(data, ctx, config),
  };
}

export default createNormalizer;
