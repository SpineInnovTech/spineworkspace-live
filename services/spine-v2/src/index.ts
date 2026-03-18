import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  CACHE: KVNamespace;
}

// ── Entity Type → Schema.Table Router ────────────────────────────────────────
// Maps every entity_type string to its adaptive spine schema and table.
// This is the single missing link that connects the pipeline to the real schema.

export interface SpineTarget {
  schema: string;
  table: string;
  pk: string; // primary key column name
}

export const ENTITY_TYPE_TO_TABLE: Record<string, SpineTarget> = {
  // ── Core Spine entities ──
  account: { schema: "spine", table: "account", pk: "account_id" },
  contact: { schema: "spine", table: "contact", pk: "contact_id" },
  goal: { schema: "spine", table: "goal", pk: "goal_id" },
  metric: { schema: "spine", table: "metric", pk: "metric_id" },
  signal: { schema: "spine", table: "signal", pk: "signal_id" },
  context_extraction: { schema: "spine", table: "context_extraction", pk: "extraction_id" },
  file: { schema: "spine", table: "file", pk: "file_id" },
  evidence_ref: { schema: "spine", table: "evidence_ref", pk: "evidence_id" },
  action: { schema: "spine", table: "action", pk: "action_id" },

  // ── Sales ──
  deal: { schema: "sales", table: "deal", pk: "deal_id" },
  opportunity: { schema: "sales", table: "opportunity", pk: "opportunity_id" },

  // ── Marketing ──
  campaign: { schema: "marketing", table: "campaign", pk: "campaign_id" },
  campaign_block: { schema: "marketing", table: "campaign_block", pk: "block_id" },
  audience: { schema: "marketing", table: "audience", pk: "audience_id" },
  interaction_event: { schema: "marketing", table: "interaction_event", pk: "event_id" },
  delivery: { schema: "marketing", table: "delivery", pk: "delivery_id" },

  // ── RevOps ──
  quota: { schema: "revops", table: "quota", pk: "quota_id" },
  forecast: { schema: "revops", table: "forecast", pk: "forecast_id" },
  kpi: { schema: "revops", table: "kpi", pk: "kpi_id" },

  // ── Customer Success ──
  account_health: { schema: "cs", table: "account_health", pk: "health_id" },
  renewal: { schema: "cs", table: "renewal", pk: "renewal_id" },
  renewal_tracker: { schema: "cs", table: "renewal", pk: "renewal_id" },
  outcome: { schema: "cs", table: "outcome", pk: "outcome_id" },
  stakeholder_outcome: { schema: "cs", table: "stakeholder_outcome", pk: "outcome_id" },
  risk_register: { schema: "cs", table: "risk_register", pk: "risk_id" },
  risk: { schema: "cs", table: "risk_register", pk: "risk_id" },
  value_stream: { schema: "cs", table: "value_stream", pk: "stream_id" },
  platform_health_metric: { schema: "cs", table: "platform_health_metric", pk: "metric_id" },
  generated_insight: { schema: "cs", table: "generated_insight", pk: "insight_id" },
  initiative: { schema: "cs", table: "initiative", pk: "initiative_id" },
  task: { schema: "cs", table: "task", pk: "task_id" },

  // ── Support ──
  ticket: { schema: "support", table: "ticket", pk: "ticket_id" },
  csat: { schema: "support", table: "csat", pk: "csat_id" },

  // ── Engineering ──
  sprint: { schema: "eng", table: "sprint", pk: "sprint_id" },
  incident: { schema: "eng", table: "incident", pk: "incident_id" },
  deploy: { schema: "eng", table: "deploy", pk: "deploy_id" },

  // ── Product ──
  feature: { schema: "product", table: "feature", pk: "feature_id" },
  usage_metric: { schema: "product", table: "usage_metric", pk: "usage_metric_id" },

  // ── Finance ──
  invoice: { schema: "finance", table: "invoice", pk: "invoice_id" },
  payment: { schema: "finance", table: "payment", pk: "payment_id" },
  rev_rec_schedule: { schema: "finance", table: "rev_rec_schedule", pk: "schedule_id" },
  cash_flow: { schema: "finance", table: "cash_flow", pk: "entry_id" },

  // ── Legal ──
  contract: { schema: "legal", table: "contract", pk: "contract_id" },
  clause: { schema: "legal", table: "clause", pk: "clause_id" },
  obligation: { schema: "legal", table: "obligation", pk: "obligation_id" },

  // ── HR ──
  employee: { schema: "hr", table: "employee", pk: "employee_id" },
  comp_band: { schema: "hr", table: "comp_band", pk: "band_id" },
  engagement: { schema: "hr", table: "engagement", pk: "survey_id" },
  attrition_risk: { schema: "hr", table: "attrition_risk", pk: "risk_id" },

  // ── Supply Chain ──
  order: { schema: "sc", table: "order", pk: "order_id" },
  inventory: { schema: "sc", table: "inventory", pk: "inventory_id" },
  supplier: { schema: "sc", table: "supplier", pk: "supplier_id" },
  fulfilment: { schema: "sc", table: "fulfilment", pk: "fulfilment_id" },

  // ── Service Operations ──
  work_order: { schema: "svc", table: "work_order", pk: "work_order_id" },
  asset: { schema: "svc", table: "asset", pk: "asset_id" },
  field_technician: { schema: "svc", table: "field_technician", pk: "tech_id" },

  // ── Industry: SaaS ──
  product_usage: { schema: "industry_saas", table: "product_usage", pk: "usage_id" },
  subscription: { schema: "industry_saas", table: "subscription", pk: "subscription_id" },

  // ── Industry: Professional Services ──
  project: { schema: "industry_ps", table: "project", pk: "project_id" },
  resource_allocation: { schema: "industry_ps", table: "resource_allocation", pk: "allocation_id" },

  // ── Industry: Healthcare ──
  patient: { schema: "industry_hc", table: "patient", pk: "patient_id" },
  claim: { schema: "industry_hc", table: "claim", pk: "claim_id" },
  provider: { schema: "industry_hc", table: "provider", pk: "provider_id" },

  // ── Industry: Education ──
  student: { schema: "industry_edu", table: "student", pk: "student_id" },
  enrollment: { schema: "industry_edu", table: "enrollment", pk: "enrollment_id" },

  // ── Industry: Manufacturing ──
  bom: { schema: "industry_mfg", table: "bom", pk: "bom_id" },
  production_order: { schema: "industry_mfg", table: "production_order", pk: "po_id" },

  // ── Industry: Automotive ──
  vehicle: { schema: "industry_auto", table: "vehicle", pk: "vehicle_id" },
  service_record: { schema: "industry_auto", table: "service_record", pk: "record_id" },

  // ── Industry: Retail ──
  sku: { schema: "industry_retail", table: "sku", pk: "sku_id" },
  pos_transaction: { schema: "industry_retail", table: "pos_transaction", pk: "txn_id" },

  // ── Industry: Financial Services ──
  portfolio: { schema: "industry_financial", table: "portfolio", pk: "portfolio_id" },
  kyc_record: { schema: "industry_financial", table: "kyc_record", pk: "kyc_id" },

  // ── Industry: Logistics ──
  shipment: { schema: "industry_logistics", table: "shipment", pk: "shipment_id" },
  route: { schema: "industry_logistics", table: "route", pk: "route_id" },

  // ── Industry: Media ──
  content_asset: { schema: "industry_media", table: "content_asset", pk: "asset_id" },
  media_metric: { schema: "industry_media", table: "metric", pk: "metric_id" },

  // ── Industry: Public Sector ──
  citizen: { schema: "industry_public", table: "citizen", pk: "citizen_id" },
  grant: { schema: "industry_public", table: "grant", pk: "grant_id" },
  public_project: { schema: "industry_public", table: "project", pk: "project_id" },
};

// Connector entity type aliases (e.g. HubSpot "companies" -> spine "account")
export const ENTITY_TYPE_ALIASES: Record<string, string> = {
  companies: "account",
  contacts: "contact",
  deals: "deal",
  opportunities: "opportunity",
  accounts: "account",
  customers: "account",
  issues: "ticket",
  pull_requests: "deal",
  messages: "interaction_event",
  tickets: "ticket",
  invoices: "invoice",
  subscriptions: "subscription",
  orders: "order",
  channels: "audience",
  pages: "file",
  repositories: "project",
  sprints: "sprint",
  risks: "risk_register",
  renewals: "renewal",
  insights: "generated_insight",
  health_metrics: "platform_health_metric",
  tableau_views: "platform_health_metric",
  tableau_workbooks: "value_stream",
};

export function resolveEntityType(raw: string): string {
  const lower = raw.toLowerCase().replace(/[-\s]/g, "_");
  return ENTITY_TYPE_ALIASES[lower] || lower;
}

export function getSpineTarget(entityType: string): SpineTarget | null {
  const resolved = resolveEntityType(entityType);
  return ENTITY_TYPE_TO_TABLE[resolved] || null;
}

// ── Supabase Helpers ─────────────────────────────────────────────────────────

type AnySupabaseClient = SupabaseClient<any, any, any, any, any>;

function getSupabase(env: Env, tenantId: string, schema = "public"): AnySupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    global: { headers: { "x-tenant-id": tenantId } },
    db: { schema },
  });
}

function inferDataType(v: unknown): string {
  if (v === null || v === undefined) return "string";
  if (typeof v === "number") return "number";
  if (typeof v === "boolean") return "boolean";
  if (typeof v === "object") return "json";
  return "string";
}

async function recordFieldObservations(
  supabase: AnySupabaseClient,
  tenantId: string,
  entityType: string,
  sourceSystem: string,
  data: Record<string, unknown>
): Promise<void> {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined);
  await Promise.allSettled(
    entries.map(async ([key, value]) => {
      const sample = value == null ? null : String(value).slice(0, 200);
      try {
        const { error } = await supabase.rpc("record_spine_field_observation", {
          p_tenant_id: tenantId,
          p_entity_type: entityType,
          p_field_key: key,
          p_field_path: key,
          p_data_type: inferDataType(value),
          p_sample_value: sample,
          p_source_system: sourceSystem,
        });
        if (error) return;
      } catch {
        // Never block a spine write on field-observation telemetry.
        return;
      }
    })
  );
}

// ── Spine-Routed Write ───────────────────────────────────────────────────────
// Writes to the correct schema.table based on entity_type.
// Falls back to public.entities for unmapped types.

interface InboundEntity {
  entity_type: string;
  name: string;
  source: string;
  source_id: string;
  data: Record<string, any>;
}

async function writeToSpine(
  env: Env,
  tenantId: string,
  entity: InboundEntity
): Promise<{ target: string; id: string | null; fallback: boolean }> {
  const resolved = resolveEntityType(entity.entity_type);
  const target = getSpineTarget(resolved);
  const now = new Date().toISOString();

  if (target) {
    const schemaClient = getSupabase(env, tenantId, target.schema);

    // Build the row: tenant_id + mapped data fields + timestamps.
    // Use Option A: matching keys from payload are mapped to columns;
    // the full payload is also stored in a metadata overflow column if the table has one.
    const row: Record<string, any> = {
      tenant_id: tenantId,
      updated_at: now,
    };

    // Ensure the schema table PK exists for deterministic upserts.
    // We treat source_id as the canonical connector-level identity.
    row[target.pk] = entity.source_id || entity.data?.id || crypto.randomUUID();

    // Map name field to the appropriate column
    if (resolved === "account") row.account_name = entity.name;
    else if (resolved === "contact") row.full_name = entity.name;
    else row.name = entity.name;

    // Spread data fields — only those matching table columns will be accepted by Supabase;
    // unknown columns are silently ignored by the REST API.
    for (const [k, v] of Object.entries(entity.data || {})) {
      if (k !== "tenant_id" && k !== target.pk) {
        row[k] = v;
      }
    }

    const { data, error } = await schemaClient
      .from(target.table)
      .upsert(row, { onConflict: `tenant_id,${target.pk}`, ignoreDuplicates: false })
      .select(target.pk);

    if (!error && data?.[0]) {
      const first = data[0] as Record<string, any>;
      return {
        target: `${target.schema}.${target.table}`,
        id: first[target.pk] ?? null,
        fallback: false,
      };
    }

    // If upsert fails (e.g. row doesn't have PK yet), try insert
    if (error?.code === "23505" || error?.message?.includes("duplicate")) {
      return { target: `${target.schema}.${target.table}`, id: null, fallback: false };
    }

    // Insert without onConflict for new entities
    row.created_at = now;
    const insertResult = await schemaClient.from(target.table).insert(row).select(target.pk);

    if (insertResult.data?.[0]) {
      const first = insertResult.data[0] as Record<string, any>;
      return {
        target: `${target.schema}.${target.table}`,
        id: first[target.pk] ?? null,
        fallback: false,
      };
    }

    // If schema table write fails, fall through to public.entities
    console.warn(
      `[spine-v2] Schema write failed for ${target.schema}.${target.table}: ${insertResult.error?.message || error?.message}. Falling back to public.entities.`
    );
  }

  // Fallback: write to public.entities (backward compatibility)
  const publicClient = getSupabase(env, tenantId, "public");
  const { data: fbData } = await publicClient
    .from("entities")
    .upsert(
      {
        tenant_id: tenantId,
        entity_type: resolved,
        name: entity.name,
        source: entity.source,
        source_id: entity.source_id,
        data: entity.data,
        last_synced_at: now,
        updated_at: now,
      },
      { onConflict: "tenant_id,source,source_id", ignoreDuplicates: false }
    )
    .select("id");

  return { target: "public.entities", id: fbData?.[0]?.id || null, fallback: true };
}

// ── Worker Entry Point ───────────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const tenantId = request.headers.get("x-tenant-id") || "";
    const json = (h: Record<string, any>) =>
      new Response(JSON.stringify(h), { headers: { "Content-Type": "application/json" } });

    // Health check
    if (url.pathname === "/health") {
      return json({
        status: "ok",
        service: "spine-v2",
        router: "active",
        mapped_types: Object.keys(ENTITY_TYPE_TO_TABLE).length,
      });
    }

    // ── NEW: Spine-routed write by entity type ──
    // Called by normalizer sectorize: POST /v1/spine/{entity_type}
    if (url.pathname.startsWith("/v1/spine/") && request.method === "POST") {
      const entityType = url.pathname.replace("/v1/spine/", "");
      const body = (await request.json()) as {
        tenant_id: string;
        entities: InboundEntity[];
        trace_id?: string;
      };

      const tid = body.tenant_id || tenantId;
      const publicClient = getSupabase(env, tid, "public");
      const results: Array<{ target: string; id: string | null; fallback: boolean }> = [];

      for (const entity of body.entities) {
        const e = { ...entity, entity_type: entity.entity_type || entityType };
        const result = await writeToSpine(env, tid, e);
        results.push(result);

        if (e.data && typeof e.data === "object") {
          await recordFieldObservations(
            publicClient,
            tid,
            resolveEntityType(e.entity_type),
            e.source,
            e.data
          );
        }

        await env.CACHE.delete(`entity:${tid}:${e.source}:${e.source_id}`);
      }

      const { error } = await publicClient.from("audit_log").insert({
        tenant_id: tid,
        action: "spine.routed_write",
        details: {
          count: body.entities.length,
          trace_id: body.trace_id,
          targets: results.map((r) => r.target),
          fallbacks: results.filter((r) => r.fallback).length,
        },
        source: "pipeline",
      });
      if (error) {
        // Audit log should never block the write-path.
      }

      return json({ written: results.length, results });
    }

    // ── Legacy write (backward compat) ──
    // Still supported: POST /api/write — routes through the same writeToSpine logic
    if (url.pathname === "/api/write" && request.method === "POST") {
      const body = (await request.json()) as {
        tenant_id: string;
        entities: InboundEntity[];
        trace_id: string;
      };

      const tid = body.tenant_id || tenantId;
      const publicClient = getSupabase(env, tid, "public");
      const results: Array<{ target: string; id: string | null; fallback: boolean }> = [];

      for (const entity of body.entities) {
        const result = await writeToSpine(env, tid, entity);
        results.push(result);

        if (entity.data && typeof entity.data === "object") {
          await recordFieldObservations(
            publicClient,
            tid,
            resolveEntityType(entity.entity_type),
            entity.source,
            entity.data
          );
        }

        await env.CACHE.delete(`entity:${tid}:${entity.source}:${entity.source_id}`);
      }

      const { error } = await publicClient.from("audit_log").insert({
        tenant_id: tid,
        action: "entities.upserted",
        details: {
          count: body.entities.length,
          trace_id: body.trace_id,
          source: body.entities[0]?.source,
        },
        source: "pipeline",
      });
      if (error) {
        // Audit log should never block the write-path.
      }

      return json({ written: results.length, results });
    }

    // ── READ: Entity type map (for debugging / UI) ──
    if (url.pathname === "/api/schema-map" && request.method === "GET") {
      return json({ types: ENTITY_TYPE_TO_TABLE, aliases: ENTITY_TYPE_ALIASES });
    }

    // ── READ: Entities list ──
    if (url.pathname === "/api/entities" && request.method === "GET") {
      const supabase = getSupabase(env, tenantId);
      const entityType = url.searchParams.get("type");
      const limit = parseInt(url.searchParams.get("limit") || "50");
      const offset = parseInt(url.searchParams.get("offset") || "0");

      // If entity type is mapped, read from the correct schema table
      if (entityType) {
        const target = getSpineTarget(entityType);
        if (target) {
          const schemaClient = getSupabase(env, tenantId, target.schema);
          const { data, error, count } = await schemaClient
            .from(target.table)
            .select("*", { count: "exact" })
            .eq("tenant_id", tenantId)
            .order("updated_at", { ascending: false })
            .range(offset, offset + limit - 1);

          if (!error)
            return json({
              entities: data,
              total: count,
              source: `${target.schema}.${target.table}`,
            });
        }
      }

      // Fallback: read from public.entities
      let query = supabase
        .from("entities")
        .select("*", { count: "exact" })
        .eq("tenant_id", tenantId)
        .order("updated_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (entityType) query = query.eq("entity_type", entityType);

      const { data, error, count } = await query;
      if (error) return json({ error: error.message });

      return json({ entities: data, total: count, source: "public.entities" });
    }

    // ── READ: Single entity ──
    if (url.pathname.startsWith("/api/entities/") && request.method === "GET") {
      const entityId = url.pathname.split("/").pop();
      const supabase = getSupabase(env, tenantId);
      const { data, error } = await supabase
        .from("entities")
        .select("*")
        .eq("id", entityId)
        .eq("tenant_id", tenantId)
        .single();

      if (error)
        return new Response(JSON.stringify({ error: error.message }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      return json(data);
    }

    // ── READ: Signals ──
    if (url.pathname === "/api/signals" && request.method === "GET") {
      const supabase = getSupabase(env, tenantId);
      const status = url.searchParams.get("status") || "active";
      const { data, error } = await supabase
        .from("signals")
        .select("*")
        .eq("tenant_id", tenantId)
        .eq("status", status)
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) return json({ error: error.message });
      return json({ signals: data });
    }

    // ── READ: Dashboard stats ──
    if (url.pathname === "/api/dashboard" && request.method === "GET") {
      const supabase = getSupabase(env, tenantId);
      const [entities, signals, actions, connectors] = await Promise.all([
        supabase
          .from("entities")
          .select("entity_type", { count: "exact" })
          .eq("tenant_id", tenantId),
        supabase
          .from("signals")
          .select("severity", { count: "exact" })
          .eq("tenant_id", tenantId)
          .eq("status", "active"),
        supabase
          .from("actions")
          .select("status", { count: "exact" })
          .eq("tenant_id", tenantId)
          .eq("status", "pending_approval"),
        supabase
          .from("connectors")
          .select("tool_name, status, entity_count, last_sync_at")
          .eq("tenant_id", tenantId),
      ]);

      return json({
        entity_count: entities.count || 0,
        active_signals: signals.count || 0,
        pending_approvals: actions.count || 0,
        connectors: connectors.data || [],
      });
    }

    return new Response("Not found", { status: 404 });
  },
};
