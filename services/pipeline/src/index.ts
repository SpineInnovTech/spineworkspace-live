/**
 * Consolidated Pipeline Worker (v3.6 Architecture)
 * Merges: normalizer + spine-v2
 *
 * SECURITY: This is the ONLY service with Spine write credentials.
 * No other worker may write to the Spine SSOT.
 *
 * Handles:
 * - 8-stage pipeline processing (normalizer)
 * - Spine SSOT reads/writes (spine-v2)
 *
 * Queue consumers: pipeline.process, accelerator.trigger
 */
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PipelineQueueMessage } from "@integratewise/types";
import normalizerWorker from "../../normalizer/src/index";
import spineWorker, {
  getSpineTarget,
  resolveEntityType,
  type SpineTarget,
} from "../../spine-v2/src/index";

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SPINE: Fetcher;
  PIPELINE_QUEUE: Queue;
  KNOWLEDGE_QUEUE: Queue;
  ACCELERATOR_QUEUE: Queue;
  INTELLIGENCE_QUEUE: Queue;
  DLQ_QUEUE: Queue;
  SIGNAL_QUEUE: Queue;
  CACHE_DB: D1Database;
  /**
   * Normalizer historically expects `env.D1`.
   * In the consolidated pipeline we bind it as `CACHE_DB`, so we alias it at runtime.
   */
  D1?: D1Database;
  CACHE: KVNamespace;
  SIGNAL_CACHE: KVNamespace;
  METRICS: KVNamespace;
  ENABLE_SIGNALS?: string;
  SYNC_SECRET?: string;
  TRIAGE_BOT_API_KEY?: string; // Triage Bot is the sole writer to memory
  SPINE_STORAGE: R2Bucket;
}

type AnySupabaseClient = SupabaseClient<any, any, any, any, any>;
type PrimitiveFilter = string | number | boolean;
type FilterValue = PrimitiveFilter | PrimitiveFilter[];
type FilterMap = Record<string, FilterValue>;

interface SchemaFieldRecord {
  field_key?: string;
  field_path?: string;
  data_type?: string;
  occurrence_count?: number;
  last_seen_at?: string;
}

const RESERVED_QUERY_KEYS = new Set(["type", "limit", "offset", "page", "filters"]);
function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return new Response(JSON.stringify(data), { ...init, headers });
}

function getSupabase(env: Env, tenantId: string, schema = "public"): AnySupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    global: { headers: { "x-tenant-id": tenantId } },
    db: { schema },
  });
}

// ─── Edge Mirroring (Supabase → Cloudflare D1) ───────────────────────────────
//
// After every canonical Supabase write, the pipeline mirrors the record to D1.
// D1 = the external Edge Spine. External AI, MCP tools, and read-heavy workloads
// hit D1 — never Supabase directly.
//
// Pattern: fire-and-forget via ctx.waitUntil() so it never blocks the primary path.

interface EdgeEntity {
  id: string;
  tenant_id: string;
  type: string;
  source_tool: string;
  source_id: string;
  data: string; // JSON string
  version: number;
  updated_at: string;
}

interface EdgeSignal {
  id: string;
  tenant_id: string;
  signal_type: string;
  severity: string;
  entity_id: string | null;
  data: string; // JSON string
  updated_at: string;
}

/**
 * Mirror a canonical entity record into the D1 edge cache.
 * Called after every successful Supabase entity upsert.
 */
async function syncToEdge(db: D1Database, entity: EdgeEntity): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO entity_cache (id, tenant_id, type, source_tool, source_id, data, version, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
         ON CONFLICT(id) DO UPDATE SET
           data = excluded.data,
           version = excluded.version,
           updated_at = excluded.updated_at`
      )
      .bind(
        entity.id,
        entity.tenant_id,
        entity.type,
        entity.source_tool,
        entity.source_id,
        entity.data,
        entity.version,
        entity.updated_at
      )
      .run();
  } catch (err: any) {
    // Non-fatal: D1 mirror failure must never block the Supabase write.
    console.error(`[EdgeSync:entity] Failed to mirror ${entity.id}: ${err.message}`);
  }
}

/**
 * Mirror a signal record into the D1 edge signal cache.
 * Called after every successful signal write.
 */
export async function syncSignalToEdge(db: D1Database, signal: EdgeSignal): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO signal_cache (id, tenant_id, signal_type, severity, entity_id, data, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT(id) DO UPDATE SET
           data = excluded.data,
           severity = excluded.severity,
           entity_id = excluded.entity_id,
           updated_at = excluded.updated_at`
      )
      .bind(
        signal.id,
        signal.tenant_id,
        signal.signal_type,
        signal.severity,
        signal.entity_id ?? null,
        signal.data,
        signal.updated_at
      )
      .run();
  } catch (err: any) {
    console.error(`[EdgeSync:signal] Failed to mirror ${signal.id}: ${err.message}`);
  }
}

/**
 * Build an EdgeEntity payload from a raw Supabase entity row.
 * This is the canonical shape that D1 stores.
 */
function toEdgeEntity(row: Record<string, any>): EdgeEntity {
  return {
    id: row.id,
    tenant_id: row.tenant_id,
    type: row.type || row.entity_type || "unknown",
    source_tool: row.source_tool || row.source || "unknown",
    source_id: row.source_id || row.id,
    data: JSON.stringify(row.data ?? {}),
    version: row.version ?? 1,
    updated_at: row.updated_at || new Date().toISOString(),
  };
}



function parseScalar(raw: string): PrimitiveFilter {
  const value = raw.trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return raw;
}

function toFilterValue(value: unknown): FilterValue | null {
  if (value == null) return null;
  if (Array.isArray(value)) {
    const values = value
      .map((entry) => toFilterValue(entry))
      .flatMap((entry) => (Array.isArray(entry) ? entry : entry == null ? [] : [entry]));
    return values.length > 0 ? values : null;
  }
  if (typeof value === "string") return parseScalar(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  return String(value);
}

function extractFilters(url: URL): FilterMap {
  const filters: FilterMap = {};
  const rawFilters = url.searchParams.get("filters");
  if (rawFilters) {
    try {
      const parsed = JSON.parse(rawFilters) as Record<string, unknown>;
      for (const [key, value] of Object.entries(parsed)) {
        const normalized = toFilterValue(value);
        if (normalized != null) filters[key] = normalized;
      }
    } catch {
      // Ignore invalid filter blobs and fall back to direct query params.
    }
  }

  for (const [key, value] of url.searchParams.entries()) {
    if (RESERVED_QUERY_KEYS.has(key) || key in filters) continue;
    const normalized = toFilterValue(value);
    if (normalized != null) filters[key] = normalized;
  }

  return filters;
}

function getPagination(url: URL): { limit: number; offset: number } {
  const limit = Math.min(
    Math.max(parseInt(url.searchParams.get("limit") || "50", 10) || 50, 1),
    500
  );
  const explicitOffset = url.searchParams.get("offset");
  if (explicitOffset != null) {
    return {
      limit,
      offset: Math.max(parseInt(explicitOffset, 10) || 0, 0),
    };
  }

  const page = Math.max(parseInt(url.searchParams.get("page") || "1", 10) || 1, 1);
  return { limit, offset: (page - 1) * limit };
}

function rewriteRequest(request: Request, pathname: string, search?: URLSearchParams): Request {
  const url = new URL(request.url);
  url.pathname = pathname;
  url.search = search?.toString() || "";
  return new Request(url.toString(), request);
}

function valueMatches(actual: unknown, expected: PrimitiveFilter): boolean {
  if (actual == null) return false;
  if (typeof expected === "number") return Number(actual) === expected;
  if (typeof expected === "boolean") return String(actual).toLowerCase() === String(expected);
  return String(actual) === expected;
}

function matchesFilters(
  row: Record<string, any>,
  filters: FilterMap,
  target: SpineTarget | null
): boolean {
  const data = row.data && typeof row.data === "object" && !Array.isArray(row.data) ? row.data : {};

  return Object.entries(filters).every(([key, expected]) => {
    const candidates: unknown[] = [];
    if (key === "id" && target?.pk && row[target.pk] != null) {
      candidates.push(row[target.pk]);
    }
    if (row[key] != null) {
      candidates.push(row[key]);
    }
    if (data[key] != null) {
      candidates.push(data[key]);
    }

    if (candidates.length === 0) {
      return false;
    }

    if (Array.isArray(expected)) {
      return expected.some((entry) =>
        candidates.some((candidate) => valueMatches(candidate, entry))
      );
    }

    return candidates.some((candidate) => valueMatches(candidate, expected));
  });
}

function extractEntityData(
  row: Record<string, any>,
  target: SpineTarget | null
): Record<string, any> {
  const data =
    row.data && typeof row.data === "object" && !Array.isArray(row.data)
      ? { ...row.data }
      : ({} as Record<string, any>);

  const ignoredKeys = new Set([
    "id",
    "tenant_id",
    "created_at",
    "updated_at",
    "last_synced_at",
    "version",
    "completeness_score",
    "fields_present",
    "fields_expected",
  ]);
  if (target?.pk) ignoredKeys.add(target.pk);

  for (const [key, value] of Object.entries(row)) {
    if (ignoredKeys.has(key) || value == null || key in data) continue;
    data[key] = value;
  }

  return data;
}

function buildCompleteness(
  data: Record<string, any>,
  schemaFields: SchemaFieldRecord[]
): {
  completeness_score: number;
  fields_present: number;
  fields_expected: number;
  missing_fields: string[];
  missing_expected: string[];
  missing_required: string[];
} {
  const expectedFields = Array.from(
    new Set(
      schemaFields
        .map((field) => field.field_path || field.field_key)
        .filter((field): field is string => Boolean(field))
    )
  );
  const presentFields = Object.entries(data)
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([key]) => key);

  const fieldsExpected = expectedFields.length || presentFields.length;
  const fieldsPresent = expectedFields.length
    ? expectedFields.filter((field) => presentFields.includes(field)).length
    : presentFields.length;
  const missingFields = expectedFields.filter((field) => !presentFields.includes(field));
  const completeness_score =
    fieldsExpected > 0 ? Math.round((fieldsPresent / fieldsExpected) * 100) : 0;

  return {
    completeness_score,
    fields_present: fieldsPresent,
    fields_expected: fieldsExpected,
    missing_fields: missingFields,
    missing_expected: missingFields,
    missing_required: [],
  };
}

async function fetchSchemaFields(
  env: Env,
  tenantId: string,
  entityType: string
): Promise<SchemaFieldRecord[]> {
  try {
    const supabase = getSupabase(env, tenantId);
    const { data, error } = await supabase
      .from("spine_schema_registry")
      .select("field_key, field_path, data_type, occurrence_count, last_seen_at")
      .eq("tenant_id", tenantId)
      .eq("entity_type", entityType)
      .order("occurrence_count", { ascending: false });

    if (error) return [];
    return (data || []) as SchemaFieldRecord[];
  } catch {
    return [];
  }
}

function normalizeSpineEntity(
  row: Record<string, any>,
  entityType: string,
  target: SpineTarget | null,
  schemaFields: SchemaFieldRecord[] = []
): Record<string, any> {
  const data = extractEntityData(row, target);
  const completeness = buildCompleteness(data, schemaFields);
  const id = row.id || (target?.pk ? row[target.pk] : null) || row.source_id || null;

  return {
    id,
    object_type: entityType,
    entity_type: entityType,
    tenant_id: row.tenant_id,
    data,
    version: row.version ?? 1,
    created_at: row.created_at || row.updated_at || new Date().toISOString(),
    updated_at: row.updated_at || row.created_at || new Date().toISOString(),
    ...completeness,
  };
}

async function fetchTypedSpineRows(
  env: Env,
  tenantId: string,
  entityType: string,
  filters: FilterMap,
  pagination: { limit: number; offset: number }
): Promise<{
  rows: Record<string, any>[];
  total: number;
  source: string;
  entityType: string;
  target: SpineTarget | null;
}> {
  const resolvedType = resolveEntityType(entityType);
  const target = getSpineTarget(resolvedType);
  const hasFilters = Object.keys(filters).length > 0;

  if (target) {
    const schemaClient = getSupabase(env, tenantId, target.schema);

    if (hasFilters) {
      try {
        let query: any = schemaClient
          .from(target.table)
          .select("*", { count: "exact" })
          .eq("tenant_id", tenantId)
          .order("updated_at", { ascending: false });

        for (const [key, value] of Object.entries(filters)) {
          const field = key === "id" ? target.pk : key;
          query = Array.isArray(value) ? query.in(field, value as any[]) : query.eq(field, value);
        }

        const { data, error, count } = await query.range(
          pagination.offset,
          pagination.offset + pagination.limit - 1
        );
        if (!error) {
          return {
            rows: (data || []) as Record<string, any>[],
            total: count || 0,
            source: `${target.schema}.${target.table}`,
            entityType: resolvedType,
            target,
          };
        }
      } catch {
        // Fall through to a broader fetch + in-memory filter.
      }
    }

    const windowSize = hasFilters
      ? Math.max(pagination.offset + pagination.limit, 500)
      : pagination.limit;
    const rangeStart = hasFilters ? 0 : pagination.offset;
    const rangeEnd = hasFilters
      ? Math.max(windowSize - 1, 0)
      : pagination.offset + pagination.limit - 1;

    const { data, error, count } = await schemaClient
      .from(target.table)
      .select("*", { count: "exact" })
      .eq("tenant_id", tenantId)
      .order("updated_at", { ascending: false })
      .range(rangeStart, rangeEnd);

    if (!error) {
      const source = `${target.schema}.${target.table}`;
      const rows = (data || []) as Record<string, any>[];
      if (!hasFilters) {
        return {
          rows,
          total: count || rows.length,
          source,
          entityType: resolvedType,
          target,
        };
      }

      const filtered = rows.filter((row) => matchesFilters(row, filters, target));
      return {
        rows: filtered.slice(pagination.offset, pagination.offset + pagination.limit),
        total: filtered.length,
        source,
        entityType: resolvedType,
        target,
      };
    }
  }

  const publicClient = getSupabase(env, tenantId);
  const windowSize = hasFilters
    ? Math.max(pagination.offset + pagination.limit, 500)
    : pagination.limit;
  const rangeStart = hasFilters ? 0 : pagination.offset;
  const rangeEnd = hasFilters
    ? Math.max(windowSize - 1, 0)
    : pagination.offset + pagination.limit - 1;

  let query: any = publicClient
    .from("entities")
    .select("*", { count: "exact" })
    .eq("tenant_id", tenantId)
    .order("updated_at", { ascending: false });

  if (resolvedType) {
    query = query.eq("entity_type", resolvedType);
  }

  const { data, error, count } = await query.range(rangeStart, rangeEnd);
  if (error) {
    throw new Error(error.message);
  }

  const rows = (data || []) as Record<string, any>[];
  if (!hasFilters) {
    return {
      rows,
      total: count || rows.length,
      source: "public.entities",
      entityType: resolvedType,
      target: null,
    };
  }

  const filtered = rows.filter((row) => matchesFilters(row, filters, null));
  return {
    rows: filtered.slice(pagination.offset, pagination.offset + pagination.limit),
    total: filtered.length,
    source: "public.entities",
    entityType: resolvedType,
    target: null,
  };
}

async function fetchSingleSpineRow(
  env: Env,
  tenantId: string,
  entityType: string,
  id: string
): Promise<{ row: Record<string, any>; entityType: string; target: SpineTarget | null }> {
  const resolvedType = resolveEntityType(entityType);
  const target = getSpineTarget(resolvedType);

  if (target) {
    const schemaClient = getSupabase(env, tenantId, target.schema);
    const { data, error } = await schemaClient
      .from(target.table)
      .select("*")
      .eq("tenant_id", tenantId)
      .eq(target.pk, id)
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      return {
        row: data as Record<string, any>,
        entityType: resolvedType,
        target,
      };
    }
  }

  const publicClient = getSupabase(env, tenantId);
  const byId = await publicClient
    .from("entities")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("entity_type", resolvedType)
    .eq("id", id)
    .limit(1)
    .maybeSingle();

  if (!byId.error && byId.data) {
    return {
      row: byId.data as Record<string, any>,
      entityType: resolvedType,
      target: null,
    };
  }

  const bySourceId = await publicClient
    .from("entities")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("entity_type", resolvedType)
    .eq("source_id", id)
    .limit(1)
    .maybeSingle();

  if (!bySourceId.error && bySourceId.data) {
    return {
      row: bySourceId.data as Record<string, any>,
      entityType: resolvedType,
      target: null,
    };
  }

  throw new Error("Entity not found");
}

async function handleCompatSpineRoutes(request: Request, env: Env): Promise<Response | null> {
  if (request.method !== "GET") return null;

  const url = new URL(request.url);
  const compatPrefix = "/api/v1/pipeline/spine/";
  const requiresTenantContext =
    url.pathname === "/api/v1/cognitive/spine/entities" ||
    url.pathname === "/v1/spine/entities" ||
    url.pathname.startsWith(compatPrefix);

  const tenantId = request.headers.get("x-tenant-id") || "";
  if (requiresTenantContext && !tenantId) {
    return json({ error: "Missing tenant context" }, { status: 400 });
  }

  if (url.pathname === "/api/v1/cognitive/spine/entities") {
    const requestedType = url.searchParams.get("type");
    if (!requestedType) {
      return spineWorker.fetch(rewriteRequest(request, "/api/entities", url.searchParams), env);
    }

    const result = await fetchTypedSpineRows(
      env,
      tenantId,
      requestedType,
      extractFilters(url),
      getPagination(url)
    );

    return json({
      entities: result.rows.map((row) =>
        normalizeSpineEntity(row, result.entityType, result.target)
      ),
      total: result.total,
      source: result.source,
    });
  }

  if (url.pathname === "/v1/spine/entities") {
    const requestedType = url.searchParams.get("type");
    if (!requestedType) {
      const response = await spineWorker.fetch(
        rewriteRequest(request, "/api/entities", url.searchParams),
        env
      );
      if (!response.ok) return response;
      const payload = (await response.json()) as any;
      return json({
        items: payload.entities || payload.data || [],
        total: payload.total || 0,
        source: payload.source || "public.entities",
      });
    }

    const result = await fetchTypedSpineRows(
      env,
      tenantId,
      requestedType,
      extractFilters(url),
      getPagination(url)
    );

    return json({
      items: result.rows,
      total: result.total,
      source: result.source,
    });
  }

  if (url.pathname.startsWith(compatPrefix)) {
    const segments = url.pathname.slice(compatPrefix.length).split("/").filter(Boolean);

    if (segments.length === 0) {
      return json({ error: "Entity type required" }, { status: 400 });
    }

    const [entityType, second, third] = segments;

    if (segments.length === 1) {
      const result = await fetchTypedSpineRows(
        env,
        tenantId,
        entityType,
        extractFilters(url),
        getPagination(url)
      );

      return json(
        result.rows.map((row) => normalizeSpineEntity(row, result.entityType, result.target))
      );
    }

    if (segments.length === 2 && second === "schema") {
      const resolvedType = resolveEntityType(entityType);
      const fields = await fetchSchemaFields(env, tenantId, resolvedType);
      return json(
        fields.map((field) => ({
          name: field.field_path || field.field_key,
          field_key: field.field_key || field.field_path,
          type: field.data_type || "string",
          data_type: field.data_type || "string",
          status: "observed",
          occurrence_count: field.occurrence_count || 0,
          last_seen_at: field.last_seen_at,
        }))
      );
    }

    if (segments.length === 3 && third === "completeness") {
      try {
        const entity = await fetchSingleSpineRow(env, tenantId, entityType, second);
        const fields = await fetchSchemaFields(env, tenantId, entity.entityType);
        const data = extractEntityData(entity.row, entity.target);
        return json(buildCompleteness(data, fields));
      } catch (error: any) {
        return json({ error: error.message || "Entity not found" }, { status: 404 });
      }
    }

    if (segments.length === 2) {
      try {
        const entity = await fetchSingleSpineRow(env, tenantId, entityType, second);
        const fields = await fetchSchemaFields(env, tenantId, entity.entityType);
        return json(normalizeSpineEntity(entity.row, entity.entityType, entity.target, fields));
      } catch (error: any) {
        return json({ error: error.message || "Entity not found" }, { status: 404 });
      }
    }

    return json({ error: "Unsupported Spine compatibility route" }, { status: 404 });
  }

  return null;
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check for consolidated worker
    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "pipeline",
          components: ["normalizer", "spine-v2"],
          ts: Date.now(),
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // Entity 360: rewrite Gateway paths to spine-v2 internal paths
    if (
      url.pathname.startsWith("/api/v1/entity360") ||
      url.pathname.startsWith("/api/v1/cognitive/entity360")
    ) {
      const rewrittenPath = url.pathname
        .replace("/api/v1/cognitive/entity360", "/api/entity360")
        .replace("/api/v1/entity360", "/api/entity360");
      return spineWorker.fetch(rewriteRequest(request, rewrittenPath, url.searchParams), env);
    }

    const compatResponse = await handleCompatSpineRoutes(request, env);
    if (compatResponse) {
      return compatResponse;
    }

    // ── Spine WRITE paths: intercept, delegate to spine-v2, then mirror to D1 edge ──
    const isSpineWrite =
      (url.pathname === "/api/write" && request.method === "POST") ||
      (url.pathname.startsWith("/v1/spine/") && request.method === "POST");

    if (isSpineWrite) {
      // Clone the request body before spine-v2 consumes it
      const clonedRequest = request.clone();
      const spineResponse = await spineWorker.fetch(request, env);

      // Mirror to D1 edge cache — non-blocking, never delays the response
      if (spineResponse.ok && env.CACHE_DB) {
        _ctx.waitUntil(
          (async () => {
            try {
              const tenantId = clonedRequest.headers.get("x-tenant-id") || "";
              const body = await clonedRequest.json() as {
                tenant_id?: string;
                entities?: Array<{
                  entity_type?: string;
                  source?: string;
                  source_id?: string;
                  data?: Record<string, any>;
                }>;
              };
              const tid = body.tenant_id || tenantId;
              // Parse spine response to get written IDs
              const responseClone = spineResponse.clone();
              const written = await responseClone.json() as {
                results?: Array<{ target: string; id: string | null; fallback: boolean }>;
              };

              const entities = body.entities || [];
              const results = written.results || [];

              for (let i = 0; i < entities.length; i++) {
                const entity = entities[i];
                const result = results[i];
                if (!result?.id) continue;

                await syncToEdge(env.CACHE_DB, toEdgeEntity({
                  id: result.id,
                  tenant_id: tid,
                  entity_type: entity.entity_type || "unknown",
                  source: entity.source || "unknown",
                  source_id: entity.source_id || result.id,
                  data: entity.data ?? {},
                  version: 1,
                  updated_at: new Date().toISOString(),
                }));
              }
            } catch (err: any) {
              console.error(`[Pipeline:EdgeSync] Batch mirror failed: ${err.message}`);
            }
          })()
        );
      }

      return spineResponse;
    }

    // Spine routes: entity reads, dashboard, signals
    if (
      url.pathname === "/api/entities" ||
      url.pathname.startsWith("/api/entities/") ||
      url.pathname === "/api/entity" ||
      url.pathname.startsWith("/api/entity/") ||
      url.pathname === "/api/signals" ||
      url.pathname.startsWith("/api/signals/") ||
      url.pathname === "/api/dashboard" ||
      url.pathname.startsWith("/api/dashboard/") ||
      url.pathname === "/v1/spine/entities" ||
      url.pathname.startsWith("/v1/spine/") ||
      url.pathname === "/spine" ||
      url.pathname.startsWith("/spine/") ||
      url.pathname === "/api/v1/memory" ||
      url.pathname.startsWith("/api/v1/memory/")
    ) {
      return spineWorker.fetch(request, env);
    }

    // Default: normalizer handles pipeline status/monitoring
    return normalizerWorker.fetch(request, env);
  },


  /**
   * Queue consumer handles two queue bindings:
   *  - "pipeline-process": PipelineQueueMessage records for the 8-stage normalizer
   *  - "accelerator-trigger": lightweight spine_write events for metric computation
   *
   * Both are routed through the same handler — the queue name discriminator
   * determines which path executes.
   */
  async queue(
    batch: MessageBatch<PipelineQueueMessage | Record<string, unknown>>,
    env: Env
  ): Promise<void> {
    const queueName = (batch as any).queue;

    // Accelerator triggers: compute domain metrics from spine data
    if (queueName === "accelerator-trigger") {
      for (const msg of batch.messages) {
        const body = msg.body as any;
        try {
          // Fetch recent spine data for this tenant
          const spineRes = await spineWorker.fetch(
            new Request(`http://spine/api/entities?limit=100`, {
              headers: { "x-tenant-id": body.tenant_id || "" },
            }),
            env
          );
          const spineData = spineRes.ok ? ((await spineRes.json()) as any) : { entities: [] };
          const entities = spineData.entities || spineData.data || [];

          // Compute accelerator metrics and emit as intelligence signals
          if (entities.length > 0 && env.INTELLIGENCE_QUEUE) {
            await env.INTELLIGENCE_QUEUE.send({
              type: "accelerator_result",
              tenant_id: body.tenant_id,
              entity_count: entities.length,
              computed_at: new Date().toISOString(),
              metrics: {
                total_entities: entities.length,
                by_type: entities.reduce((acc: Record<string, number>, e: any) => {
                  const t = e.entity_type || e.object_type || "unknown";
                  acc[t] = (acc[t] || 0) + 1;
                  return acc;
                }, {}),
              },
              trace_id: body.trace_id,
            });
          }
          msg.ack();
        } catch (err: any) {
          console.error(`[Pipeline:Accelerator] Failed: ${err.message}`);
          msg.retry();
        }
      }
      return;
    }

    // Standard pipeline processing (normalizer)
    // Env cast needed: pipeline Env binds D1 as CACHE_DB, normalizer expects D1
    const normalizerEnv: Env = {
      ...env,
      D1: env.CACHE_DB,
    };
    return normalizerWorker.queue(
      batch as MessageBatch<PipelineQueueMessage>,
      normalizerEnv as any
    );
  },
};
