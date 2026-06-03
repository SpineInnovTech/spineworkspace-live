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
import spineWorker, { resolveEntityType, type SpineTarget } from "../../spine-v2/src/index";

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
  AI_SEARCH: any; // Cloudflare AI Search Namespace binding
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

/**
 * Uploads a formatted Markdown continuity event to Cloudflare AI Search via the Items API.
 * This acts as the First-Class Continuity Operator for the Twin.
 */
async function uploadContinuityEvent(env: Env, payload: any, tenantId: string): Promise<string> {
  if (!env.AI_SEARCH) {
    throw new Error("AI_SEARCH binding is not configured. Cannot write continuity event.");
  }

  // Use the specific instance we have configured
  const instance = env.AI_SEARCH.get("integratewise-knowledge");

  const timestamp = payload.timestamp || new Date().toISOString();
  const type = payload.type || "event";
  const agent = payload.agent || "system";
  const entityId = payload.entity_id || "none";
  const summary = payload.summary || "No summary provided";

  const id = `continuity-${timestamp.replace(/[:.]/g, "-")}-${Math.random().toString(36).substring(2, 9)}`;

  // The markdown body gets indexed and embedded by AI Search automatically
  const markdownContent = `
# ${type.toUpperCase()}: ${summary}
- Type: ${type}
- Agent: ${agent}
- Timestamp: ${timestamp}
- Entity ID: ${entityId}
- Tenant ID: ${tenantId}

${payload.details || payload.rationale || payload.payload ? JSON.stringify(payload.details || payload.rationale || payload.payload, null, 2) : "No additional details."}
`.trim();

  // Upload to the built-in storage (fast indexing)
  await instance.items.upload(`${id}.md`, markdownContent, {
    metadata: {
      type,
      agent,
      timestamp,
      tenant_id: tenantId,
      entity_id: entityId,
    },
  });

  return id;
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

export interface NormalizedRecord {
  id: string;
  tenant_id: string;
  type: string;
  source_tool: string;
  source_id: string;
  data: Record<string, any> | string;
  version?: number;
  created_at?: string;
  updated_at?: string;
}

/**
 * Determine the specific Edge Spine domain table for a given entity type.
 */
export function getDomainForType(type: string): "decide" | "build" | "grow" | "run" | "cross" {
  const t = type.toLowerCase();
  if (
    ["okr", "strategic_objective", "business_context", "kpi", "decision", "commitment"].includes(t)
  ) {
    return "decide";
  }
  if (["task", "workflow", "document", "blocker", "calendar_event"].includes(t)) {
    return "build";
  }
  if (["account", "contact", "opportunity", "ticket", "renewal", "risk"].includes(t)) {
    return "grow";
  }
  if (["ops_metric", "ops_metrics"].includes(t)) {
    return "run";
  }
  // Default to cross-surface data (signals, episodes, learnings, generic insights)
  return "cross";
}

/**
 * Extract SQLite-native queryable columns from a generic record data blob based on domain rules.
 */
export function extractTypedFields(domain: string, data: Record<string, any>): Record<string, any> {
  const res: Record<string, any> = {};
  const getStr = (k: string) =>
    data[k] !== undefined && data[k] !== null ? String(data[k]) : null;
  const getNum = (k: string) => {
    if (data[k] === undefined || data[k] === null) return null;
    const val = Number(data[k]);
    return isNaN(val) ? null : val;
  };
  const getBoolInt = (k: string) => {
    if (data[k] === undefined || data[k] === null) return null;
    if (typeof data[k] === "boolean") return data[k] ? 1 : 0;
    if (data[k] === "true" || data[k] === 1 || data[k] === "1") return 1;
    if (data[k] === "false" || data[k] === 0 || data[k] === "0") return 0;
    return null;
  };

  if (domain === "decide") {
    res.owner = getStr("owner");
    res.due_date = getStr("due_date");
    res.progress = getNum("progress");
    res.category = getStr("category");
    res.investment = getNum("investment");
    res.revenue = getNum("revenue");
    res.roi_pct = getNum("roi_pct");
    res.effort = getStr("effort");
    res.decided_by = getStr("decided_by");
    res.decided_at = getStr("decided_at");
    res.committed_to = getStr("committed_to");
    res.fulfilled = getBoolInt("fulfilled") ?? 0;
  } else if (domain === "build") {
    res.priority = getStr("priority");
    res.assignee = getStr("assignee");
    res.due_date = getStr("due_date");
    res.overdue = getBoolInt("overdue") ?? 0;
    res.source = getStr("source");
    res.doc_type = getStr("doc_type");
    res.success_rate = getNum("success_rate");
    res.trigger_type = getStr("trigger_type");
    res.event_type = getStr("event_type");
    res.event_date = getStr("event_date");
    res.event_time = getStr("event_time");
    res.blocked_by = getStr("blocked_by");
    res.age_days = getNum("age_days");
    res.escalated = getBoolInt("escalated") ?? 0;
  } else if (domain === "grow") {
    res.health = getStr("health");
    res.health_score = getNum("health_score");
    res.arr = getNum("arr");
    res.mrr = getNum("mrr");
    res.arr_growth_pct = getNum("arr_growth_pct");
    res.industry = getStr("industry");
    res.region = getStr("region");
    res.tier = getStr("tier");
    res.csm = getStr("csm");
    res.owner = getStr("owner");
    res.stage = getStr("stage");
    res.value = getNum("value");
    res.probability = getNum("probability");
    res.close_date = getStr("close_date");
    res.renewal_date = getStr("renewal_date");
    res.renewal_days_remaining = getNum("renewal_days_remaining");
    res.churn_risk = getStr("churn_risk");
    res.churn_probability = getNum("churn_probability");
    res.severity = getStr("severity");
    res.priority = getStr("priority");
    res.score = getNum("score");
    res.nps = getNum("nps");
    res.last_activity = getStr("last_activity");
    res.last_qbr = getStr("last_qbr");
    res.champion_active = getBoolInt("champion_active") ?? 1;
    res.open_tickets = getNum("open_tickets") ?? 0;
    res.p1_tickets = getNum("p1_tickets") ?? 0;
  } else if (domain === "run") {
    res.metric_value = getStr("metric_value");
    res.unit = getStr("unit");
    res.change_pct = getNum("change_pct");
    res.direction = getStr("direction");
    res.metric_source = getStr("metric_source");
    res.period = getStr("period");
    res.priority = getStr("priority");
    res.insight_module = getStr("insight_module");
    res.recommendation = getStr("recommendation");
  } else if (domain === "cross") {
    res.priority = getStr("priority");
    res.source_surface = getStr("source_surface");
    res.routed_to =
      typeof data.routed_to === "object" ? JSON.stringify(data.routed_to) : getStr("routed_to");
    res.severity = getStr("severity");
    res.domain = getStr("domain");
    res.primary_surface = getStr("primary_surface");
    res.confidence = getNum("confidence");
    res.category = getStr("category");
  }
  return res;
}

/**
 * Return list of known SQLite-native columns for dynamic D1 filter mappings.
 */
export function getKnownColumnsForDomain(domain: string): string[] {
  if (domain === "decide") {
    return [
      "owner",
      "due_date",
      "progress",
      "category",
      "investment",
      "revenue",
      "roi_pct",
      "effort",
      "decided_by",
      "decided_at",
      "committed_to",
      "fulfilled",
      "status",
    ];
  }
  if (domain === "build") {
    return [
      "priority",
      "assignee",
      "due_date",
      "overdue",
      "source",
      "doc_type",
      "success_rate",
      "trigger_type",
      "event_type",
      "event_date",
      "event_time",
      "blocked_by",
      "age_days",
      "escalated",
      "status",
    ];
  }
  if (domain === "grow") {
    return [
      "health",
      "health_score",
      "arr",
      "mrr",
      "arr_growth_pct",
      "industry",
      "region",
      "tier",
      "csm",
      "owner",
      "stage",
      "value",
      "probability",
      "close_date",
      "renewal_date",
      "renewal_days_remaining",
      "churn_risk",
      "churn_probability",
      "severity",
      "priority",
      "score",
      "nps",
      "last_activity",
      "last_qbr",
      "champion_active",
      "open_tickets",
      "p1_tickets",
      "status",
    ];
  }
  if (domain === "run") {
    return [
      "metric_value",
      "unit",
      "change_pct",
      "direction",
      "metric_source",
      "period",
      "priority",
      "insight_module",
      "recommendation",
      "status",
    ];
  }
  if (domain === "cross") {
    return [
      "priority",
      "source_surface",
      "routed_to",
      "severity",
      "domain",
      "primary_surface",
      "confidence",
      "category",
      "status",
    ];
  }
  return [];
}

/**
 * Core write/upsert logic into the domain-partitioned D1 tables, invalidating KV cache.
 * Bypasses Supabase completely.
 */
export async function writeToEntityCache(
  db: D1Database,
  kv: KVNamespace,
  record: NormalizedRecord
): Promise<void> {
  const now = new Date().toISOString();
  const createdAt = record.created_at || now;
  const updatedAt = record.updated_at || now;
  const version = record.version || 1;

  const rawData = typeof record.data === "string" ? JSON.parse(record.data) : record.data || {};
  const dataStr = JSON.stringify(rawData);

  const domain = getDomainForType(record.type);
  const tableName = `${domain}_data`;

  // Extract typed fields for query optimizations
  const typedFields = extractTypedFields(domain, rawData);

  // Base fields common to all domain tables
  const baseCols = [
    "id",
    "type",
    "name",
    "status",
    "data",
    "source_tool",
    "source_id",
    "created_at",
    "updated_at",
  ];
  const baseVals = [
    record.id,
    record.type,
    rawData.name || record.type,
    rawData.status || null,
    dataStr,
    record.source_tool || "unknown",
    record.source_id || record.id,
    createdAt,
    updatedAt,
  ];

  const typedKeys = Object.keys(typedFields);
  const typedVals = Object.values(typedFields);

  const allCols = [...baseCols, ...typedKeys];
  const allVals = [...baseVals, ...typedVals];

  const placeholders = allCols.map((_, i) => `?${i + 1}`).join(", ");

  const updateClauses = ["data = excluded.data", "updated_at = excluded.updated_at"];
  if (rawData.name) updateClauses.push("name = excluded.name");
  if (rawData.status !== undefined) updateClauses.push("status = excluded.status");
  for (const k of typedKeys) {
    updateClauses.push(`${k} = excluded.${k}`);
  }

  const query = `
    INSERT INTO ${tableName} (${allCols.join(", ")})
    VALUES (${placeholders})
    ON CONFLICT(id) DO UPDATE SET
      ${updateClauses.join(", ")}
  `;

  try {
    // 1. Write to domain table in D1
    await db
      .prepare(query)
      .bind(...allVals)
      .run();

    // 2. Cache in KV namespace with TTL 300 seconds
    const kvKey = `entity:${record.tenant_id}:${record.type}:${record.id}`;
    const cacheValue = JSON.stringify({
      id: record.id,
      tenant_id: record.tenant_id,
      type: record.type,
      source_tool: record.source_tool,
      source_id: record.source_id,
      data: rawData,
      version,
      created_at: createdAt,
      updated_at: updatedAt,
    });
    await kv.put(kvKey, cacheValue, { expirationTtl: 300 });
  } catch (err: any) {
    console.error(
      `[writeToEntityCache] Failed to cache entity ${record.id} in domain ${domain}: ${err.message}`
    );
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

export interface NormalizedSignal {
  id: string;
  tenant_id: string;
  signal_type: string;
  severity: "low" | "medium" | "high" | "critical";
  entity_type?: string;
  entity_id?: string;
  title: string;
  description?: string;
  data: Record<string, any> | string;
  status?: "active" | "acknowledged" | "resolved";
  created_at?: string;
  updated_at?: string;
}

/**
 * Core write/upsert logic into the D1 signal_data table AND the cross_data domain table, invalidating KV.
 */
export async function writeToSignalCache(
  db: D1Database,
  kv: KVNamespace,
  signal: NormalizedSignal
): Promise<void> {
  const now = new Date().toISOString();
  const createdAt = signal.created_at || now;
  const updatedAt = signal.updated_at || now;
  const status = signal.status || "active";
  const dataStr = typeof signal.data === "string" ? signal.data : JSON.stringify(signal.data);

  try {
    // 1. Write to legacy signal_cache table (if it exists and is bound)
    await db
      .prepare(
        `INSERT INTO signal_cache (id, tenant_id, signal_type, severity, entity_id, data, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT(id) DO UPDATE SET
           severity = excluded.severity,
           entity_id = excluded.entity_id,
           data = excluded.data,
           updated_at = excluded.updated_at`
      )
      .bind(
        signal.id,
        signal.tenant_id,
        signal.signal_type,
        signal.severity,
        signal.entity_id ?? null,
        dataStr,
        updatedAt
      )
      .run();

    // 2. Also write to new partitioned 'cross_data' table (under signal type)
    const crossFields = {
      priority: signal.severity,
      source_surface: signal.entity_type || "intelligence",
      routed_to: "[]",
      severity: signal.severity,
      domain: signal.entity_type || "intelligence",
      primary_surface: "cross",
      confidence: 1.0,
      category: "signal",
    };

    const crossCols = [
      "id",
      "type",
      "name",
      "status",
      "data",
      "source_tool",
      "source_id",
      "created_at",
      "updated_at",
      ...Object.keys(crossFields),
    ];
    const crossVals = [
      signal.id,
      "signal",
      signal.title,
      status,
      dataStr,
      "system",
      signal.entity_id || signal.id,
      createdAt,
      updatedAt,
      ...Object.values(crossFields),
    ];

    const placeholders = crossCols.map((_, i) => `?${i + 1}`).join(", ");
    const updateClauses = [
      "data = excluded.data",
      "updated_at = excluded.updated_at",
      "name = excluded.name",
      "status = excluded.status",
      "priority = excluded.priority",
      "severity = excluded.severity",
    ];

    await db
      .prepare(
        `
      INSERT INTO cross_data (${crossCols.join(", ")})
      VALUES (${placeholders})
      ON CONFLICT(id) DO UPDATE SET
        ${updateClauses.join(", ")}
    `
      )
      .bind(...crossVals)
      .run();

    // 3. Cache in KV namespace with TTL 60 seconds
    const kvKey = `signal:${signal.tenant_id}:${signal.id}`;
    const cacheValue = JSON.stringify({
      id: signal.id,
      tenant_id: signal.tenant_id,
      signal_type: signal.signal_type,
      severity: signal.severity,
      entity_type: signal.entity_type,
      entity_id: signal.entity_id,
      title: signal.title,
      description: signal.description,
      data: typeof signal.data === "string" ? JSON.parse(signal.data) : signal.data,
      status,
      created_at: createdAt,
      updated_at: updatedAt,
    });
    await kv.put(kvKey, cacheValue, { expirationTtl: 60 });
  } catch (err: any) {
    console.error(`[writeToSignalCache] Failed to cache signal ${signal.id}: ${err.message}`);
  }
}

/**
 * Fetch domain-partitioned rows from D1. Bypasses Supabase completely.
 */
export async function fetchTypedSpineRowsFromD1(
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
  const domain = getDomainForType(entityType);
  const tableName = `${domain}_data`;

  let baseQuery = `FROM ${tableName} WHERE type = ? AND tenant_id = ?`;
  const params: any[] = [entityType, tenantId];

  const knownCols = getKnownColumnsForDomain(domain);

  for (const [key, value] of Object.entries(filters)) {
    if (knownCols.includes(key)) {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          const placeholders = value.map(() => "?").join(", ");
          baseQuery += ` AND ${key} IN (${placeholders})`;
          params.push(...value);
        }
      } else {
        baseQuery += ` AND ${key} = ?`;
        params.push(value);
      }
    }
  }

  // Count total
  const countRes = await env.CACHE_DB.prepare(`SELECT COUNT(*) as total ${baseQuery}`)
    .bind(...params)
    .first<{ total: number }>();
  const total = countRes?.total || 0;

  // Fetch paginated results
  const dataQuery = `SELECT * ${baseQuery} ORDER BY updated_at DESC LIMIT ? OFFSET ?`;
  const dataParams = [...params, pagination.limit, pagination.offset];

  const d1Rows = await env.CACHE_DB.prepare(dataQuery)
    .bind(...dataParams)
    .all();
  const rows = (d1Rows.results || []).map((row: any) => {
    let dataObj = {};
    try {
      dataObj = typeof row.data === "string" ? JSON.parse(row.data) : row.data || {};
    } catch {}

    return {
      ...row,
      data: dataObj,
    };
  });

  return {
    rows,
    total,
    source: `D1.${tableName}`,
    entityType,
    target: null,
  };
}

/**
 * Fetch a single domain-partitioned row by ID. Bypasses Supabase completely.
 */
export async function fetchSingleSpineRowFromD1(
  env: Env,
  tenantId: string,
  entityType: string,
  id: string
): Promise<{ row: Record<string, any>; entityType: string; target: SpineTarget | null }> {
  const domain = getDomainForType(entityType);
  const tableName = `${domain}_data`;

  // 1. Try checking KV cache first
  if (env.CACHE) {
    const kvKey = `entity:${tenantId}:${entityType}:${id}`;
    const kvVal = await env.CACHE.get(kvKey);
    if (kvVal) {
      try {
        const cached = JSON.parse(kvVal);
        return {
          row: cached,
          entityType,
          target: null,
        };
      } catch {}
    }
  }

  // 2. Query D1 domain table
  const query = `SELECT * FROM ${tableName} WHERE id = ? AND tenant_id = ? LIMIT 1`;
  const row = await env.CACHE_DB.prepare(query).bind(id, tenantId).first<any>();

  if (row) {
    let dataObj = {};
    try {
      dataObj = typeof row.data === "string" ? JSON.parse(row.data) : row.data || {};
    } catch {}

    const parsedRow = {
      ...row,
      data: dataObj,
    };

    // Cache back in KV
    if (env.CACHE) {
      const kvKey = `entity:${tenantId}:${entityType}:${id}`;
      await env.CACHE.put(kvKey, JSON.stringify(parsedRow), { expirationTtl: 300 });
    }

    return {
      row: parsedRow,
      entityType,
      target: null,
    };
  }

  throw new Error(`Entity ${id} of type ${entityType} not found in Edge Spine ${domain}`);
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
  return fetchTypedSpineRowsFromD1(env, tenantId, entityType, filters, pagination);
}

async function fetchSingleSpineRow(
  env: Env,
  tenantId: string,
  entityType: string,
  id: string
): Promise<{ row: Record<string, any>; entityType: string; target: SpineTarget | null }> {
  return fetchSingleSpineRowFromD1(env, tenantId, entityType, id);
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

    // ── STRICT TENANT BOUNDARY GUARD ──
    // The pipeline is the exclusive gateway to the Supabase SSOT.
    // Except for internal system routes, EVERY request MUST have a valid tenant context.
    const isInternalSystemRoute =
      url.pathname.startsWith("/api/v1/memory") || url.pathname.startsWith("/api/v1/governance/");

    if (!isInternalSystemRoute) {
      const tenantId = request.headers.get("x-tenant-id");
      if (!tenantId) {
        return new Response(
          JSON.stringify({
            error:
              "Missing x-tenant-id header. Pipeline boundary strictly requires tenant isolation.",
          }),
          { status: 401, headers: { "Content-Type": "application/json" } }
        );
      }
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

    // --- PIPELINE READ PATHS (Supabase-Bypassing Edge Spine) ---
    if (url.pathname === "/api/v1/pipeline/entities" && request.method === "GET") {
      const tenantId = request.headers.get("x-tenant-id") || "";
      if (!tenantId) return json({ error: "Missing tenant context" }, { status: 400 });

      const requestedType = url.searchParams.get("type");
      if (!requestedType) return json({ error: "Entity type parameter required" }, { status: 400 });

      try {
        const result = await fetchTypedSpineRowsFromD1(
          env,
          tenantId,
          requestedType,
          extractFilters(url),
          getPagination(url)
        );
        return json({
          entities: result.rows,
          total: result.total,
          source: result.source,
        });
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    if (url.pathname === "/api/v1/pipeline/entities/batch" && request.method === "POST") {
      const tenantId = request.headers.get("x-tenant-id") || "";
      if (!tenantId) return json({ error: "Missing tenant context" }, { status: 400 });

      try {
        const body = (await request.json()) as {
          types?: string[];
          filters?: Record<string, any>;
          limit?: number;
          offset?: number;
        };
        const types = body.types || [];
        const filters = body.filters || {};
        const limit = body.limit || 50;
        const offset = body.offset || 0;

        const results: Record<string, any[]> = {};
        for (const type of types) {
          const res = await fetchTypedSpineRowsFromD1(env, tenantId, type, filters, {
            limit,
            offset,
          });
          results[type] = res.rows;
        }

        return json({ results });
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    if (url.pathname === "/api/v1/pipeline/entities/counts" && request.method === "GET") {
      const tenantId = request.headers.get("x-tenant-id") || "";
      if (!tenantId) return json({ error: "Missing tenant context" }, { status: 400 });

      const typesCsv = url.searchParams.get("types") || "";
      const types = typesCsv
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      try {
        const counts: Record<string, number> = {};
        for (const type of types) {
          const domain = getDomainForType(type);
          const tableName = `${domain}_data`;
          const countRes = await env.CACHE_DB.prepare(
            `SELECT COUNT(*) as total FROM ${tableName} WHERE type = ? AND tenant_id = ?`
          )
            .bind(type, tenantId)
            .first<{ total: number }>();
          counts[type] = countRes?.total || 0;
        }
        return json({ counts });
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    if (url.pathname === "/api/v1/pipeline/links" && request.method === "GET") {
      const sourceId = url.searchParams.get("source_id");
      const targetId = url.searchParams.get("target_id");
      const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 200);

      let query = "SELECT * FROM link_data WHERE 1=1";
      const params: string[] = [];

      if (sourceId) {
        query += " AND source_id = ?";
        params.push(sourceId);
      }
      if (targetId) {
        query += " AND target_id = ?";
        params.push(targetId);
      }

      query += " ORDER BY created_at DESC LIMIT ?";
      params.push(String(limit));

      try {
        const result = await env.CACHE_DB.prepare(query)
          .bind(...params)
          .all();
        return json({ success: true, data: result.results });
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    if (url.pathname === "/api/v1/pipeline/links" && request.method === "POST") {
      try {
        const body = (await request.json()) as {
          source_id: string;
          source_domain: string;
          target_id: string;
          target_domain: string;
          relationship_type: string;
          data?: Record<string, any>;
        };

        if (
          !body.source_id ||
          !body.source_domain ||
          !body.target_id ||
          !body.target_domain ||
          !body.relationship_type
        ) {
          return json({ error: "Missing required fields for relationship link" }, { status: 400 });
        }

        const id = `${body.source_id}:${body.target_id}:${body.relationship_type}`;
        const now = new Date().toISOString();

        await env.CACHE_DB.prepare(
          `INSERT INTO link_data (id, source_id, source_domain, target_id, target_domain, relationship_type, data, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             data = excluded.data`
        )
          .bind(
            id,
            body.source_id,
            body.source_domain,
            body.target_id,
            body.target_domain,
            body.relationship_type,
            JSON.stringify(body.data || {}),
            now
          )
          .run();

        return json({ success: true, id });
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    const compatResponse = await handleCompatSpineRoutes(request, env);
    if (compatResponse) {
      return compatResponse;
    }

    // ── Continuity Ledger (AI Search) ──
    if (url.pathname === "/api/v1/continuity/ingest" && request.method === "POST") {
      const tenantId = request.headers.get("x-tenant-id") || "";
      if (!tenantId) return json({ error: "Missing tenant context" }, { status: 400 });

      try {
        const body = await request.json();
        const id = await uploadContinuityEvent(env, body, tenantId);
        return json({
          success: true,
          id,
          message: "Continuity event successfully uploaded to AI Search index.",
        });
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    // ── Supabase PostgREST DB Proxy (Zero Trust) ──
    if (url.pathname === "/api/v1/db-proxy" && request.method === "POST") {
      try {
        const body = (await request.json()) as {
          table: string;
          method?: "GET" | "POST" | "PATCH" | "DELETE";
          query?: string;
          payload?: unknown;
        };

        const method = body.method || "GET";
        const queryStr = body.query ? `?${body.query}` : "";
        const targetUrl = `${env.SUPABASE_URL}/rest/v1/${body.table}${queryStr}`;

        const headers: Record<string, string> = {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        };

        const fetchInit: RequestInit = {
          method,
          headers,
        };

        if (method !== "GET" && body.payload !== undefined) {
          fetchInit.body = JSON.stringify(body.payload);
        }

        const res = await fetch(targetUrl, fetchInit);

        if (!res.ok) {
          const errText = await res.text();
          return json({ error: errText }, { status: res.status });
        }

        const data = await res.json();
        return json(data);
      } catch (err: any) {
        return json({ error: err.message }, { status: 500 });
      }
    }

    // ── Spine WRITE paths: intercept, delegate to spine-v2, then mirror to D1 edge ──
    const isSpineWrite =
      (url.pathname === "/api/write" && request.method === "POST") ||
      (url.pathname.startsWith("/v1/spine/") && request.method === "POST");

    if (isSpineWrite) {
      // Consume request bodies synchronously in the main thread before dispatch/response to avoid unhandled closed-stream exceptions inside _ctx.waitUntil
      let body: {
        tenant_id?: string;
        entities?: Array<{
          entity_type?: string;
          source?: string;
          source_id?: string;
          data?: Record<string, any>;
        }>;
      } | null = null;
      try {
        body = (await request.clone().json()) as any;
      } catch (err) {
        console.error(`[Pipeline:PreParse] Failed to parse request body:`, err);
      }

      const spineResponse = await spineWorker.fetch(request, env);

      // Mirror to D1 edge cache — non-blocking, never delays the response
      if (spineResponse.ok && env.CACHE_DB && body) {
        let written: {
          results?: Array<{ target: string; id: string | null; fallback: boolean }>;
        } | null = null;
        try {
          written = (await spineResponse.clone().json()) as any;
        } catch (err) {
          console.error(`[Pipeline:PreParse] Failed to parse response body:`, err);
        }

        if (written) {
          const finalBody = body;
          const finalWritten = written;
          _ctx.waitUntil(
            (async () => {
              try {
                const tenantId = request.headers.get("x-tenant-id") || "";
                const tid = finalBody.tenant_id || tenantId;
                const entities = finalBody.entities || [];
                const results = finalWritten.results || [];

                for (let i = 0; i < entities.length; i++) {
                  const entity = entities[i];
                  const result = results[i];
                  if (!result?.id) continue;

                  const edgeEntity = toEdgeEntity({
                    id: result.id,
                    tenant_id: tid,
                    entity_type: entity.entity_type || "unknown",
                    source: entity.source || "unknown",
                    source_id: entity.source_id || result.id,
                    data: entity.data ?? {},
                    version: 1,
                    updated_at: new Date().toISOString(),
                  });

                  // Mirror to entity_cache for legacy compatibility
                  await syncToEdge(env.CACHE_DB, edgeEntity);

                  // Mirror to the new entity_data table + cache in KV for CF-only read path
                  if (env.CACHE) {
                    await writeToEntityCache(env.CACHE_DB, env.CACHE, {
                      id: edgeEntity.id,
                      tenant_id: edgeEntity.tenant_id,
                      type: edgeEntity.type,
                      source_tool: edgeEntity.source_tool,
                      source_id: edgeEntity.source_id,
                      data: edgeEntity.data,
                      version: edgeEntity.version,
                      updated_at: edgeEntity.updated_at,
                    });
                  }
                }
              } catch (err: any) {
                console.error(`[Pipeline:EdgeSync] Batch mirror failed: ${err.message}`);
              }
            })()
          );
        }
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
