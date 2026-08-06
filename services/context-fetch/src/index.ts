/**
 * IntegrateWise Tenant Context Fetch Worker
 * Version 2.0 — ported from IntegrateWise_Tenant_Linked_Views_v2.0/context-fetch.worker.ts
 *
 * Runtime: Cloudflare Workers + D1 + KV + Durable Objects + Vectorize.
 * PostgreSQL deployments use the same JSON contracts and replace the D1 query adapters.
 *
 * Auth verification stays behind OneAuth middleware, which must set x-iw-principal-id,
 * x-iw-role-ids and x-iw-session-id only after verifying the bearer token + tenant membership.
 */

import { DurableObject } from "cloudflare:workers";

export interface Env {
  DB: D1Database;
  VIEW_CACHE: KVNamespace;
  CONTEXT_CACHE: KVNamespace;
  MEMORY: DurableObjectNamespace<ContextMemoryDO>;
  VECTORIZE: VectorizeIndex;
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

type FetchMode = "view" | "link" | "entity_360" | "twin" | "evidence";

interface Principal {
  principalId: string;
  roleIds: string[];
  sessionId: string;
}

interface SelectedRef {
  entity_spine_id: string;
  department_record_type?: string | null;
  department_record_id?: string | null;
}

interface ContextFetchRequest {
  workspace_id?: string | null;
  source_view_id: string;
  target_view_id?: string | null;
  link_key?: string | null;
  selected: SelectedRef;
  mode: FetchMode;
  filters?: Record<string, Json>;
  sort?: Array<Record<string, Json>>;
  time_window?: Record<string, Json> | null;
  return_to?: Record<string, Json>;
  retrieval_query?: string | null;
  include?: {
    relations?: boolean;
    memory?: boolean;
    evidence?: boolean;
    vectors?: boolean;
    capabilities?: boolean;
    trace?: boolean;
  };
}

interface ViewContract {
  tenant_id: string;
  view_id: string;
  view_version: number;
  department_key: string;
  view_name: string;
  root_entity_type?: string | null;
  route_template: string;
  accepted_anchor_types: string[];
  data_contract: Record<string, Json>;
  projection_query: Record<string, Json>;
  fetch_plan: {
    sql?: string[];
    relations?: { depth?: number; types?: string[] };
    memory?: { scopes?: string[]; limit?: number; purpose?: string };
    vector?: { collections?: string[]; topK?: number };
    evidence?: { primary?: number; supporting?: number };
    capabilities?: boolean;
  };
  field_projection: Record<string, Json>;
  action_projection: Record<string, Json>;
  memory_policy: Record<string, Json>;
  evidence_policy: Record<string, Json>;
  cache_policy: Record<string, Json>;
  freshness_policy: Record<string, Json>;
}

interface ViewLinkContract {
  link_id: string;
  tenant_id: string;
  source_view_id: string;
  target_view_id: string;
  link_key: string;
  label: string;
  rank: number;
  open_mode: string;
  anchor_rules: Record<string, Json>;
  relationship_path: Array<Record<string, Json>>;
  filter_map: Record<string, Json>;
  target_fetch_overrides: Record<string, Json>;
  return_state_schema: Record<string, Json>;
  visibility_policy: Record<string, Json>;
  capability_policy: Record<string, Json>;
}

interface SpineEntityRow {
  entity_spine_id: string;
  tenant_id: string;
  canonical_type: string;
  canonical_key: string;
  display_label: string;
  lifecycle_state: string | null;
  owner_user_id: string | null;
  primary_workspace_id: string | null;
  attributes_json: string;
  classifications_json: string;
  source_summary_json: string;
  updated_at: string;
}

interface FetchTraceStep {
  step: string;
  source: string;
  hit?: boolean;
  count?: number;
  duration_ms: number;
  detail?: Record<string, Json>;
}

interface ContextBundle {
  context_id: string;
  tenant_id: string;
  workspace_id: string | null;
  principal: {
    principal_id: string;
    role_ids: string[];
    session_id: string;
  };
  source_view: Record<string, Json>;
  target_view: Record<string, Json> | null;
  selected: Record<string, Json>;
  anchors: Array<Record<string, Json>>;
  relationships: Array<Record<string, Json>>;
  visible_related: Record<string, Array<Record<string, Json>>>;
  memory: Record<string, Array<Record<string, Json>>>;
  retrieval: Record<string, Json>;
  evidence: Record<string, Json>;
  capabilities: Record<string, Json>;
  freshness: Record<string, Json>;
  policy_snapshot: Record<string, Json>;
  fetch_trace: FetchTraceStep[];
  return_to: Record<string, Json>;
  created_at: string;
  expires_at: string;
}

const DEPARTMENT_TABLE_BY_TYPE: Record<string, { table: string; idField: string }> = {
  account: { table: "accounts", idField: "account_id" },
  person: { table: "people", idField: "person_id" },
  product_service: { table: "products_services", idField: "product_service_id" },
  objective: { table: "objectives", idField: "objective_id" },
  project: { table: "projects", idField: "project_id" },
  work_item: { table: "work_items", idField: "work_item_id" },
  document: { table: "documents", idField: "document_id" },
  conversation: { table: "conversations", idField: "conversation_id" },
  decision: { table: "decisions", idField: "decision_id" },
  signal: { table: "signals", idField: "signal_id" },
  risk: { table: "risks", idField: "risk_id" },
  sales_opportunity: { table: "sales_opportunities", idField: "opportunity_id" },
  cs_account_profile: { table: "cs_account_profiles", idField: "cs_profile_id" },
  support_ticket: { table: "support_tickets", idField: "ticket_id" },
  finance_invoice: { table: "finance_invoices", idField: "invoice_id" },
  marketing_campaign: { table: "marketing_campaigns", idField: "campaign_id" },
  operations_process: { table: "operations_processes", idField: "process_id" },
  project_delivery_profile: { table: "project_delivery_profiles", idField: "delivery_profile_id" },
  technology_service: { table: "technology_services", idField: "technology_service_id" },
  hr_employee_profile: { table: "hr_employee_profiles", idField: "employee_profile_id" },
  legal_contract: { table: "legal_contracts", idField: "contract_id" },
  executive_objective_state: { table: "executive_objective_states", idField: "executive_state_id" },
  personal_item: { table: "personal_items", idField: "personal_item_id" },
};

const JSON_COLUMN_SUFFIX = "_json";

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/v1\/tenants\/([^/]+)\/context:fetch$/);

    if (!match || request.method !== "POST") {
      return jsonResponse({ error: "NOT_FOUND" }, 404);
    }

    const tenantId = decodeURIComponent(match[1]);
    const principal = getPrincipal(request);
    if (!principal) {
      return jsonResponse({ error: "UNAUTHORIZED" }, 401);
    }

    let body: ContextFetchRequest;
    try {
      body = (await request.json()) as ContextFetchRequest;
      validateRequest(body);
    } catch (error) {
      return jsonResponse(
        { error: "INVALID_REQUEST", message: error instanceof Error ? error.message : String(error) },
        400,
      );
    }

    try {
      const bundle = await fetchContext(tenantId, principal, body, env, ctx);
      return jsonResponse(bundle, 200, {
        "cache-control": "private, no-store",
        "x-iw-context-id": bundle.context_id,
      });
    } catch (error) {
      const appError = normalizeError(error);
      return jsonResponse(
        { error: appError.code, message: appError.message, detail: appError.detail },
        appError.status,
      );
    }
  },
};

async function fetchContext(
  tenantId: string,
  principal: Principal,
  request: ContextFetchRequest,
  env: Env,
  ctx: ExecutionContext,
): Promise<ContextBundle> {
  const startedAt = Date.now();
  const trace: FetchTraceStep[] = [];
  const contextId = crypto.randomUUID();
  const fetchRunId = crypto.randomUUID();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);

  await timed(trace, "tenant_gate", "D1", async () => {
    const row = await env.DB.prepare(
      "SELECT tenant_id, status FROM tenants WHERE tenant_id = ?1",
    ).bind(tenantId).first<{ tenant_id: string; status: string }>();
    if (!row) throw appError("TENANT_NOT_FOUND", 404);
    if (row.status === "suspended" || row.status === "archived") {
      throw appError("TENANT_UNAVAILABLE", 403, { status: row.status });
    }
  });

  const sourceView = await timed(trace, "source_view_contract", "KV->D1", () =>
    loadViewContract(env, tenantId, request.source_view_id),
  );

  let link: ViewLinkContract | null = null;
  let targetView: ViewContract | null = null;
  if (request.mode === "link" || request.target_view_id || request.link_key) {
    link = await timed(trace, "view_link_contract", "KV->D1", () =>
      loadViewLink(env, tenantId, request.source_view_id, request.target_view_id, request.link_key),
    );
    targetView = await timed(trace, "target_view_contract", "KV->D1", () =>
      loadViewContract(env, tenantId, link!.target_view_id),
    );
  }

  const selectedEntity = await timed(trace, "selected_entity", "D1", () =>
    loadSelectedEntity(env, tenantId, request.selected.entity_spine_id),
  );

  const selectedDepartmentRecord = await timed(trace, "department_record", "D1", () =>
    loadDepartmentRecord(env, tenantId, selectedEntity.canonical_type, selectedEntity.entity_spine_id),
  );

  const relationshipPolicy = mergeObjects(
    sourceView.fetch_plan.relations ?? {},
    targetView?.fetch_plan.relations ?? {},
    asObject(link?.target_fetch_overrides?.relations),
  );

  const relationships = request.include?.relations === false
    ? []
    : await timed(trace, "relationship_traversal", "D1", () =>
        loadRelationships(env, tenantId, selectedEntity.entity_spine_id, relationshipPolicy),
      );

  const relatedEntities = await timed(trace, "related_entities", "D1", () =>
    loadRelatedEntities(env, tenantId, selectedEntity.entity_spine_id, relationships),
  );

  const visibleRelated = await timed(trace, "departmental_record_batch", "D1", () =>
    loadVisibleDepartmentRecords(env, tenantId, relatedEntities, principal, targetView ?? sourceView),
  );

  const anchors = buildAnchors(selectedEntity, selectedDepartmentRecord, relatedEntities, link);

  const memory = request.include?.memory === false
    ? emptyMemory()
    : await timed(trace, "memory_fanout", "DO+D1", () =>
        fetchMemory(env, tenantId, principal, request.workspace_id ?? null, selectedEntity.entity_spine_id,
          targetView?.fetch_plan.memory ?? sourceView.fetch_plan.memory ?? {}),
      );

  const retrieval = request.include?.vectors === false || !request.retrieval_query
    ? { query: request.retrieval_query ?? null, collections: [], chunks: [] }
    : await timed(trace, "semantic_retrieval", "Vectorize", async () =>
        fetchVectorContext(env, tenantId, selectedEntity.entity_spine_id, request.retrieval_query!,
          targetView?.fetch_plan.vector ?? sourceView.fetch_plan.vector ?? {}),
      );

  const evidence = request.include?.evidence === false
    ? { primary: null, supporting: [] }
    : await timed(trace, "evidence_chain", "D1", () =>
        fetchEvidence(env, tenantId, selectedEntity.entity_spine_id,
          targetView?.fetch_plan.evidence ?? sourceView.fetch_plan.evidence ?? {}),
      );

  const policySnapshot = await timed(trace, "policy_projection", "Projection", () =>
    evaluatePolicy(principal, sourceView, targetView, link, selectedEntity),
  );

  const capabilities = request.include?.capabilities === false
    ? { cognitive: [], tools: [] }
    : await timed(trace, "capability_resolution", "View+Policy", async () =>
        resolveCapabilities(sourceView, targetView, link, policySnapshot),
      );

  const selectedProjected = projectSelectedRecord(
    selectedEntity,
    selectedDepartmentRecord,
    targetView?.field_projection ?? sourceView.field_projection,
    policySnapshot,
  );

  const freshness = buildFreshness(
    selectedEntity,
    sourceView.freshness_policy,
    targetView?.freshness_policy ?? {},
    relatedEntities,
  );

  const bundle: ContextBundle = {
    context_id: contextId,
    tenant_id: tenantId,
    workspace_id: request.workspace_id ?? selectedEntity.primary_workspace_id ?? null,
    principal: {
      principal_id: principal.principalId,
      role_ids: principal.roleIds,
      session_id: principal.sessionId,
    },
    source_view: {
      view_id: sourceView.view_id,
      view_version: sourceView.view_version,
      filters: request.filters ?? {},
      sort: request.sort ?? [],
      time_window: request.time_window ?? null,
    },
    target_view: targetView
      ? {
          view_id: targetView.view_id,
          view_version: targetView.view_version,
          link_id: link?.link_id ?? null,
          link_key: link?.link_key ?? null,
          route: compileRoute(targetView.route_template, tenantId, anchors),
        }
      : null,
    selected: selectedProjected,
    anchors,
    relationships,
    visible_related: visibleRelated,
    memory,
    retrieval,
    evidence,
    capabilities,
    freshness,
    policy_snapshot: policySnapshot,
    fetch_trace: request.include?.trace ? trace : [],
    return_to: request.return_to ?? {},
    created_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  };

  const cacheKey = `context:${tenantId}:${principal.principalId}:${contextId}`;
  const cacheTtl = Math.max(60, Math.min(900, asNumber(targetView?.cache_policy?.ttlSeconds) ?? 300));

  // Store the cache key so the snapshot can be resumed/cleared later; expiry is via KV TTL.
  ctx.waitUntil(Promise.all([
    env.CONTEXT_CACHE.put(cacheKey, JSON.stringify(bundle), { expirationTtl: cacheTtl }),
    persistContextSnapshot(env, bundle, policySnapshot),
    persistFetchRun(env, {
      fetchRunId,
      tenantId,
      principalId: principal.principalId,
      contextId,
      sourceViewId: sourceView.view_id,
      targetViewId: targetView?.view_id ?? null,
      request,
      plan: compileResolvedPlan(sourceView, targetView, link),
      trace,
      resultSummary: {
        relationship_count: relationships.length,
        related_groups: Object.keys(visibleRelated).length,
        memory_count: Object.values(memory).reduce((sum, rows) => sum + rows.length, 0),
        evidence_count: asArray(evidence.supporting).length + (evidence.primary ? 1 : 0),
        duration_ms: Date.now() - startedAt,
      },
    }),
  ]));

  return bundle;
}

async function loadViewContract(env: Env, tenantId: string, viewId: string): Promise<ViewContract> {
  const key = `view:${tenantId}:${viewId}:active`;
  const cached = await env.VIEW_CACHE.get<ViewContract>(key, "json");
  if (cached) return cached;

  const row = await env.DB.prepare(`
    SELECT tenant_id, view_id, view_version, department_key, view_name,
           root_entity_type, route_template, accepted_anchor_types_json,
           data_contract_json, projection_query_json, fetch_plan_json,
           field_projection_json, action_projection_json, memory_policy_json,
           evidence_policy_json, cache_policy_json, freshness_policy_json
    FROM tenant_view_registry
    WHERE tenant_id = ?1 AND view_id = ?2 AND status = 'active'
    ORDER BY view_version DESC
    LIMIT 1
  `).bind(tenantId, viewId).first<Record<string, unknown>>();

  if (!row) throw appError("VIEW_NOT_FOUND", 404, { view_id: viewId });

  const contract: ViewContract = {
    tenant_id: String(row.tenant_id),
    view_id: String(row.view_id),
    view_version: Number(row.view_version),
    department_key: String(row.department_key),
    view_name: String(row.view_name),
    root_entity_type: nullableString(row.root_entity_type),
    route_template: String(row.route_template),
    accepted_anchor_types: parseJson<string[]>(row.accepted_anchor_types_json, []),
    data_contract: parseJson(row.data_contract_json, {}),
    projection_query: parseJson(row.projection_query_json, {}),
    fetch_plan: parseJson(row.fetch_plan_json, {}),
    field_projection: parseJson(row.field_projection_json, {}),
    action_projection: parseJson(row.action_projection_json, {}),
    memory_policy: parseJson(row.memory_policy_json, {}),
    evidence_policy: parseJson(row.evidence_policy_json, {}),
    cache_policy: parseJson(row.cache_policy_json, {}),
    freshness_policy: parseJson(row.freshness_policy_json, {}),
  };

  await env.VIEW_CACHE.put(key, JSON.stringify(contract), { expirationTtl: 600 });
  return contract;
}

async function loadViewLink(
  env: Env,
  tenantId: string,
  sourceViewId: string,
  targetViewId?: string | null,
  linkKey?: string | null,
): Promise<ViewLinkContract> {
  const cacheKey = `viewlink:${tenantId}:${sourceViewId}:${linkKey ?? targetViewId ?? "auto"}`;
  const cached = await env.VIEW_CACHE.get<ViewLinkContract>(cacheKey, "json");
  if (cached) return cached;

  const row = await env.DB.prepare(`
    SELECT link_id, tenant_id, source_view_id, target_view_id, link_key, label,
           rank, open_mode, anchor_rules_json, relationship_path_json,
           filter_map_json, target_fetch_overrides_json, return_state_schema_json,
           visibility_policy_json, capability_policy_json
    FROM tenant_view_links
    WHERE tenant_id = ?1 AND source_view_id = ?2 AND status = 'active'
      AND (?3 IS NULL OR target_view_id = ?3)
      AND (?4 IS NULL OR link_key = ?4)
    ORDER BY rank ASC
    LIMIT 1
  `).bind(tenantId, sourceViewId, targetViewId ?? null, linkKey ?? null)
    .first<Record<string, unknown>>();

  if (!row) throw appError("VIEW_LINK_NOT_FOUND", 404, { sourceViewId, targetViewId, linkKey });

  const contract: ViewLinkContract = {
    link_id: String(row.link_id),
    tenant_id: String(row.tenant_id),
    source_view_id: String(row.source_view_id),
    target_view_id: String(row.target_view_id),
    link_key: String(row.link_key),
    label: String(row.label),
    rank: Number(row.rank),
    open_mode: String(row.open_mode),
    anchor_rules: parseJson(row.anchor_rules_json, {}),
    relationship_path: parseJson(row.relationship_path_json, []),
    filter_map: parseJson(row.filter_map_json, {}),
    target_fetch_overrides: parseJson(row.target_fetch_overrides_json, {}),
    return_state_schema: parseJson(row.return_state_schema_json, {}),
    visibility_policy: parseJson(row.visibility_policy_json, {}),
    capability_policy: parseJson(row.capability_policy_json, {}),
  };

  await env.VIEW_CACHE.put(cacheKey, JSON.stringify(contract), { expirationTtl: 600 });
  return contract;
}

async function loadSelectedEntity(env: Env, tenantId: string, entitySpineId: string): Promise<SpineEntityRow> {
  const row = await env.DB.prepare(`
    SELECT entity_spine_id, tenant_id, canonical_type, canonical_key,
           display_label, lifecycle_state, owner_user_id, primary_workspace_id,
           attributes_json, classifications_json, source_summary_json, updated_at
    FROM entity_spine
    WHERE tenant_id = ?1 AND entity_spine_id = ?2 AND deleted_at IS NULL
  `).bind(tenantId, entitySpineId).first<SpineEntityRow>();

  if (!row) throw appError("ENTITY_NOT_FOUND", 404, { entity_spine_id: entitySpineId });
  return row;
}

async function loadDepartmentRecord(
  env: Env,
  tenantId: string,
  canonicalType: string,
  entitySpineId: string,
): Promise<Record<string, Json> | null> {
  const mapping = DEPARTMENT_TABLE_BY_TYPE[canonicalType];
  if (!mapping) return null;

  const row = await env.DB.prepare(
    `SELECT * FROM ${mapping.table} WHERE tenant_id = ?1 AND entity_spine_id = ?2 LIMIT 1`,
  ).bind(tenantId, entitySpineId).first<Record<string, unknown>>();

  return row ? decodeJsonColumns(row) : null;
}

async function loadRelationships(
  env: Env,
  tenantId: string,
  selectedSpineId: string,
  policy: Record<string, Json>,
): Promise<Array<Record<string, Json>>> {
  const allowedTypes = asStringArray(policy.types);
  const typeClause = allowedTypes.length
    ? `AND relationship_type IN (${allowedTypes.map(() => "?").join(",")})`
    : "";

  const statement = env.DB.prepare(`
    SELECT relationship_id, relationship_type, source_spine_id, target_spine_id,
           directionality, strength, relationship_data_json, provenance_json,
           valid_from, valid_to
    FROM spine_relationships
    WHERE tenant_id = ?1 AND valid_to IS NULL
      AND (source_spine_id = ?2 OR target_spine_id = ?2)
      ${typeClause}
    ORDER BY relationship_type, strength DESC
    LIMIT 250
  `);

  const result = await statement.bind(tenantId, selectedSpineId, ...allowedTypes).all<Record<string, unknown>>();
  return result.results.map(decodeJsonColumns);
}

async function loadRelatedEntities(
  env: Env,
  tenantId: string,
  selectedSpineId: string,
  relationships: Array<Record<string, Json>>,
): Promise<SpineEntityRow[]> {
  const ids = [...new Set(relationships.map((r) =>
    String(r.source_spine_id) === selectedSpineId ? String(r.target_spine_id) : String(r.source_spine_id),
  ))].filter(Boolean).slice(0, 200);

  if (!ids.length) return [];
  const placeholders = ids.map(() => "?").join(",");
  const result = await env.DB.prepare(`
    SELECT entity_spine_id, tenant_id, canonical_type, canonical_key,
           display_label, lifecycle_state, owner_user_id, primary_workspace_id,
           attributes_json, classifications_json, source_summary_json, updated_at
    FROM entity_spine
    WHERE tenant_id = ?1 AND deleted_at IS NULL
      AND entity_spine_id IN (${placeholders})
    ORDER BY updated_at DESC
  `).bind(tenantId, ...ids).all<SpineEntityRow>();
  return result.results;
}

async function loadVisibleDepartmentRecords(
  env: Env,
  tenantId: string,
  entities: SpineEntityRow[],
  _principal: Principal,
  view: ViewContract,
): Promise<Record<string, Array<Record<string, Json>>>> {
  const groups: Record<string, SpineEntityRow[]> = {};
  for (const entity of entities) {
    (groups[entity.canonical_type] ??= []).push(entity);
  }

  const output: Record<string, Array<Record<string, Json>>> = {};
  for (const [canonicalType, rows] of Object.entries(groups)) {
    const mapping = DEPARTMENT_TABLE_BY_TYPE[canonicalType];
    if (!mapping) {
      output[canonicalType] = rows.map(projectSpineEntity);
      continue;
    }

    const ids = rows.map((r) => r.entity_spine_id);
    const placeholders = ids.map(() => "?").join(",");
    const result = await env.DB.prepare(`
      SELECT * FROM ${mapping.table}
      WHERE tenant_id = ?1 AND entity_spine_id IN (${placeholders})
      LIMIT 200
    `).bind(tenantId, ...ids).all<Record<string, unknown>>();

    output[canonicalType] = result.results
      .map(decodeJsonColumns)
      .map((row) => applyFieldProjection(row, view.field_projection, _principal.roleIds));
  }

  return output;
}

async function fetchMemory(
  env: Env,
  tenantId: string,
  principal: Principal,
  workspaceId: string | null,
  subjectSpineId: string,
  policy: Record<string, Json>,
): Promise<Record<string, Array<Record<string, Json>>>> {
  const scopes = asStringArray(policy.scopes).length
    ? asStringArray(policy.scopes)
    : ["session", "user", "work", "entity", "org"];
  const limit = Math.max(1, Math.min(50, asNumber(policy.limit) ?? 12));
  const output = emptyMemory();

  if (scopes.includes("session") || scopes.includes("user") || scopes.includes("work")) {
    const durableId = env.MEMORY.idFromName(`${tenantId}:${principal.principalId}:${workspaceId ?? "none"}`);
    const durable = env.MEMORY.get(durableId);
    const response = await durable.fetch("https://memory.internal/context", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        tenant_id: tenantId,
        principal_id: principal.principalId,
        session_id: principal.sessionId,
        workspace_id: workspaceId,
        subject_spine_id: subjectSpineId,
        scopes: scopes.filter((s) => ["session", "user", "work"].includes(s)),
        limit,
      }),
    });
    if (response.ok) {
      const hot = (await response.json()) as Record<string, Array<Record<string, Json>>>;
      for (const scope of ["session", "user", "work"] as const) {
        output[scope] = hot[scope] ?? [];
      }
    }
  }

  const durableScopes = scopes.filter((s) => ["user", "work", "entity", "org"].includes(s));
  if (durableScopes.length) {
    const placeholders = durableScopes.map(() => "?").join(",");
    const result = await env.DB.prepare(`
      SELECT memory_id, memory_scope, memory_kind, memory_key, content_json,
             summary, source_refs_json, provenance_json, confidence, updated_at
      FROM memory_entries
      WHERE tenant_id = ?
        AND memory_scope IN (${placeholders})
        AND status = 'active'
        AND (expires_at IS NULL OR expires_at > datetime('now'))
        AND (
          memory_scope = 'org'
          OR (memory_scope = 'entity' AND subject_spine_id = ?)
          OR (memory_scope = 'user' AND user_id = ?)
          OR (memory_scope = 'work' AND workspace_id = ?)
        )
      ORDER BY
        CASE memory_scope WHEN 'entity' THEN 1 WHEN 'user' THEN 2 WHEN 'work' THEN 3 ELSE 4 END,
        updated_at DESC
      LIMIT ?
    `).bind(tenantId, ...durableScopes, subjectSpineId, principal.principalId, workspaceId, limit * 4)
      .all<Record<string, unknown>>();

    for (const row of result.results.map(decodeJsonColumns)) {
      const scope = String(row.memory_scope);
      if (scope in output && output[scope].length < limit) {
        output[scope].push({
          memory_id: row.memory_id as Json,
          scope: row.memory_scope as Json,
          kind: row.memory_kind as Json,
          key: row.memory_key as Json,
          content: row.content as Json,
          summary: row.summary as Json,
          provenance: row.provenance as Json,
          confidence: row.confidence as Json,
          updated_at: row.updated_at as Json,
        });
      }
    }
  }

  return output;
}

async function fetchVectorContext(
  env: Env,
  tenantId: string,
  subjectSpineId: string,
  query: string,
  policy: Record<string, Json>,
): Promise<Record<string, Json>> {
  const collections = asStringArray(policy.collections);
  const topK = Math.max(1, Math.min(20, asNumber(policy.topK) ?? 8));

  // The query embedding comes from an approved embedding route (AI Gateway) upstream.
  // It is passed in via retrieval_query as an identifier; the caller must supply a
  // precomputed vector through a separate binding. Throwing prevents meaningless retrieval.
  const queryVector = await createQueryEmbedding(query);

  const result = await env.VECTORIZE.query(queryVector, {
    topK,
    returnMetadata: "all",
    filter: { tenant_id: tenantId, subject_spine_id: subjectSpineId },
  });

  const matches = result.matches
    .filter((m) => !collections.length || collections.includes(String(m.metadata?.collection ?? "")))
    .map((m, index) => ({
      chunk_id: m.id,
      collection: String(m.metadata?.collection ?? "unknown"),
      preview: nullableString(m.metadata?.preview),
      similarity_score: m.score,
      bm25_score: asNumber(m.metadata?.bm25_score),
      rrf_score: asNumber(m.metadata?.rrf_score) ?? m.score,
      source_link_id: String(m.metadata?.source_link_id ?? ""),
      rank_position: index + 1,
      used_in_output: false,
    }));

  return { query, collections, chunks: matches };
}

async function fetchEvidence(
  env: Env,
  tenantId: string,
  entitySpineId: string,
  policy: Record<string, Json>,
): Promise<Record<string, Json>> {
  const supportingLimit = Math.max(1, Math.min(20, asNumber(policy.supporting) ?? 5));
  const result = await env.DB.prepare(`
    SELECT source_link_id, source_type, source_layer, source_ref,
           source_chunk_ref, source_page_ref, source_timestamp_ref,
           link_reason, relevance_confidence, is_primary, display_label,
           thumbnail_url, preview_text, source_metadata_json, created_at
    FROM source_links
    WHERE tenant_id = ?1 AND entity_spine_id = ?2
      AND (expires_at IS NULL OR expires_at > datetime('now'))
    ORDER BY is_primary DESC, relevance_confidence DESC, created_at DESC
    LIMIT ?3
  `).bind(tenantId, entitySpineId, supportingLimit + 1).all<Record<string, unknown>>();

  const rows = result.results.map(decodeJsonColumns);
  const primary = rows.find((row) => Number(row.is_primary) === 1) ?? rows[0] ?? null;
  const supporting = rows.filter((row) => row !== primary).slice(0, supportingLimit);
  return { primary, supporting };
}

async function evaluatePolicy(
  principal: Principal,
  sourceView: ViewContract,
  targetView: ViewContract | null,
  link: ViewLinkContract | null,
  selected: SpineEntityRow,
): Promise<Record<string, Json>> {
  const target = targetView ?? sourceView;
  const deniedLinks: string[] = [];
  const redactions = asStringArray(target.field_projection.sensitive);

  const rolesAny = asStringArray(link?.visibility_policy.rolesAny);
  if (rolesAny.length && !principal.roleIds.some((role) => rolesAny.includes(role))) {
    deniedLinks.push(link?.link_key ?? target.view_id);
    throw appError("VIEW_LINK_FORBIDDEN", 403, { required_roles: rolesAny });
  }

  return {
    policy_snapshot_id: crypto.randomUUID(),
    evaluated_at: new Date().toISOString(),
    selected_owner: selected.owner_user_id,
    source_department: sourceView.department_key,
    target_department: target.department_key,
    redactions,
    denied_links: deniedLinks,
    roles: principal.roleIds,
  };
}

function resolveCapabilities(
  sourceView: ViewContract,
  targetView: ViewContract | null,
  link: ViewLinkContract | null,
  policySnapshot: Record<string, Json>,
): Record<string, Json> {
  const view = targetView ?? sourceView;
  const actions = view.action_projection;
  const tools: Array<Record<string, Json>> = [];

  for (const [action, value] of Object.entries(actions)) {
    if (value === false || value === null) continue;
    if (action === "read" || action === "propose") continue;
    tools.push({
      capability_id: typeof value === "string" ? value : `${view.department_key}.${action}`,
      action,
      risk_class: action === "delete" ? "R4" : action === "update" ? "R2" : "R1",
      approval: action === "delete" || value === "policy" ? "policy" : "effective_policy",
      link_policy: link?.capability_policy ?? {},
    });
  }

  return {
    cognitive: ["summarize", "explain_relationships", "compare_evidence", "propose_next_action"],
    tools,
    policy_snapshot_id: policySnapshot.policy_snapshot_id,
  };
}

function buildAnchors(
  selected: SpineEntityRow,
  departmentRecord: Record<string, Json> | null,
  related: SpineEntityRow[],
  link: ViewLinkContract | null,
): Array<Record<string, Json>> {
  const anchors: Array<Record<string, Json>> = [{
    anchor_type: selected.canonical_type,
    entity_spine_id: selected.entity_spine_id,
    canonical_id: selected.canonical_key,
    display_label: selected.display_label,
    source: "selected",
  }];

  if (departmentRecord) {
    for (const [key, value] of Object.entries(departmentRecord)) {
      if (!key.endsWith("_id") || !value || key === "entity_spine_id" || key === "tenant_id") continue;
      anchors.push({
        anchor_type: key.slice(0, -3),
        entity_spine_id: String(value),
        canonical_id: String(value),
        display_label: null,
        source: `department_record.${key}`,
      });
    }
  }

  for (const row of related) {
    anchors.push({
      anchor_type: row.canonical_type,
      entity_spine_id: row.entity_spine_id,
      canonical_id: row.canonical_key,
      display_label: row.display_label,
      source: "spine_relationship",
    });
  }

  const requiredAnchorType = nullableString(link?.anchor_rules.anchorType);
  const unique = new Map<string, Record<string, Json>>();
  for (const anchor of anchors) {
    unique.set(`${anchor.anchor_type}:${anchor.entity_spine_id}`, anchor);
  }
  const result = [...unique.values()];

  if (requiredAnchorType && !result.some((a) => a.anchor_type === requiredAnchorType)) {
    throw appError("REQUIRED_ANCHOR_NOT_FOUND", 422, { anchor_type: requiredAnchorType });
  }
  return result;
}

function projectSelectedRecord(
  entity: SpineEntityRow,
  departmentRecord: Record<string, Json> | null,
  fieldProjection: Record<string, Json>,
  policy: Record<string, Json>,
): Record<string, Json> {
  const raw = {
    entity_spine_id: entity.entity_spine_id,
    canonical_type: entity.canonical_type,
    display_label: entity.display_label,
    lifecycle_state: entity.lifecycle_state,
    owner_user_id: entity.owner_user_id,
    attributes: parseJson(entity.attributes_json, {}),
    classifications: parseJson(entity.classifications_json, []),
    source_summary: parseJson(entity.source_summary_json, {}),
    record: departmentRecord ?? {},
    updated_at: entity.updated_at,
  } as Record<string, Json>;

  return applyFieldProjection(raw, fieldProjection, asStringArray(policy.roles));
}

function applyFieldProjection(
  row: Record<string, Json>,
  projection: Record<string, Json>,
  _roleIds: string[],
): Record<string, Json> {
  const sensitive = new Set(asStringArray(projection.sensitive));
  const result: Record<string, Json> = {};
  for (const [key, value] of Object.entries(row)) {
    if (sensitive.has(key)) continue;
    result[key] = value;
  }
  return result;
}

function buildFreshness(
  selected: SpineEntityRow,
  sourcePolicy: Record<string, Json>,
  targetPolicy: Record<string, Json>,
  related: SpineEntityRow[],
): Record<string, Json> {
  const timestamps = [selected, ...related].map((row) => Date.parse(row.updated_at)).filter(Number.isFinite);
  const oldest = timestamps.length ? new Date(Math.min(...timestamps)).toISOString() : null;
  const newest = timestamps.length ? new Date(Math.max(...timestamps)).toISOString() : null;
  return {
    selected_updated_at: selected.updated_at,
    related_oldest_updated_at: oldest,
    related_newest_updated_at: newest,
    source_policy: sourcePolicy,
    target_policy: targetPolicy,
    write_blocked_when_stale: Boolean(targetPolicy.blockWriteWhenStale ?? sourcePolicy.blockWriteWhenStale),
  };
}

async function persistContextSnapshot(
  env: Env,
  bundle: ContextBundle,
  policySnapshot: Record<string, Json>,
): Promise<void> {
  await env.DB.prepare(`
    INSERT INTO view_context_snapshots (
      context_id, tenant_id, workspace_id, principal_id, source_view_id,
      target_view_id, selected_spine_id, context_bundle_json, policy_snapshot_json,
      freshness_summary_json, return_state_json, created_at, expires_at
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)
  `).bind(
    bundle.context_id,
    bundle.tenant_id,
    bundle.workspace_id,
    String(bundle.principal.principal_id),
    String(bundle.source_view.view_id),
    bundle.target_view ? String(bundle.target_view.view_id) : null,
    String(bundle.selected.entity_spine_id),
    JSON.stringify(bundle),
    JSON.stringify(policySnapshot),
    JSON.stringify(bundle.freshness),
    JSON.stringify(bundle.return_to),
    bundle.created_at,
    bundle.expires_at,
  ).run();
}

async function persistFetchRun(
  env: Env,
  input: {
    fetchRunId: string;
    tenantId: string;
    principalId: string;
    contextId: string;
    sourceViewId: string;
    targetViewId: string | null;
    request: ContextFetchRequest;
    plan: Record<string, Json>;
    trace: FetchTraceStep[];
    resultSummary: Record<string, Json>;
  },
): Promise<void> {
  const now = new Date().toISOString();
  await env.DB.prepare(`
    INSERT INTO context_fetch_runs (
      fetch_run_id, tenant_id, principal_id, context_id, source_view_id,
      target_view_id, request_payload_json, resolved_plan_json,
      sql_trace_json, cache_trace_json, memory_trace_json, vector_trace_json,
      evidence_trace_json, result_summary_json, status, started_at, completed_at
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, 'completed', ?15, ?16)
  `).bind(
    input.fetchRunId,
    input.tenantId,
    input.principalId,
    input.contextId,
    input.sourceViewId,
    input.targetViewId,
    JSON.stringify(input.request),
    JSON.stringify(input.plan),
    JSON.stringify(input.trace.filter((step) => step.source === "D1")),
    JSON.stringify(input.trace.filter((step) => step.source.includes("KV"))),
    JSON.stringify(input.trace.filter((step) => step.source.includes("DO"))),
    JSON.stringify(input.trace.filter((step) => step.source === "Vectorize")),
    JSON.stringify(input.trace.filter((step) => step.step === "evidence_chain")),
    JSON.stringify(input.resultSummary),
    now,
    now,
  ).run();
}

function compileResolvedPlan(
  source: ViewContract,
  target: ViewContract | null,
  link: ViewLinkContract | null,
): Record<string, Json> {
  return {
    source_view: source.view_id,
    target_view: target?.view_id ?? null,
    source_fetch_plan: source.fetch_plan as unknown as Json,
    target_fetch_plan: (target?.fetch_plan as unknown as Json) ?? null,
    link_overrides: (link?.target_fetch_overrides as Json) ?? null,
    relationship_path: (link?.relationship_path as Json) ?? [],
  };
}

function compileRoute(template: string, tenantId: string, anchors: Array<Record<string, Json>>): string {
  const first = anchors[0];
  return template
    .replace("{tenant_slug}", encodeURIComponent(tenantId))
    .replace("{anchor_type}", encodeURIComponent(String(first?.anchor_type ?? "entity")))
    .replace("{anchor_id}", encodeURIComponent(String(first?.canonical_id ?? first?.entity_spine_id ?? "")));
}

async function createQueryEmbedding(_query: string): Promise<number[]> {
  // Replace with the approved embedding call through AI Gateway. Throwing prevents
  // accidental meaningless retrieval in a copied implementation.
  throw appError("EMBEDDING_ADAPTER_NOT_CONFIGURED", 501);
}

function projectSpineEntity(row: SpineEntityRow): Record<string, Json> {
  return {
    entity_spine_id: row.entity_spine_id,
    canonical_type: row.canonical_type,
    canonical_key: row.canonical_key,
    display_label: row.display_label,
    lifecycle_state: row.lifecycle_state,
    owner_user_id: row.owner_user_id,
    attributes: parseJson(row.attributes_json, {}),
    source_summary: parseJson(row.source_summary_json, {}),
    updated_at: row.updated_at,
  };
}

function emptyMemory(): Record<string, Array<Record<string, Json>>> {
  return { session: [], user: [], work: [], entity: [], org: [] };
}

/**
 * Durable Object holding hot session/user/workspace memory. Cold entity/org/work
 * memory persists in D1 `memory_entries`; this DO only serves the scopes the
 * Worker asks for in the `fetchMemory` fanout.
 */
export class ContextMemoryDO extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || !new URL(request.url).pathname.endsWith("/context")) {
      return jsonResponse({ error: "NOT_FOUND" }, 404);
    }

    let body: {
      tenant_id?: string;
      principal_id?: string;
      session_id?: string;
      workspace_id?: string | null;
      subject_spine_id?: string;
      scopes?: string[];
      limit?: number;
    };
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "INVALID_REQUEST" }, 400);
    }

    const limit = Math.max(1, Math.min(50, body.limit ?? 12));
    const scopes = body.scopes ?? ["session", "user", "work"];
    const output: Record<string, Array<Record<string, Json>>> = emptyMemory();

    for (const scope of scopes) {
      if (!["session", "user", "work"].includes(scope)) continue;
      const listValue = await this.ctx.storage.get<Array<Record<string, Json>>>(`${scope}:entries`);
      output[scope] = (listValue ?? []).slice(0, limit);
    }

    return jsonResponse(output);
  }

  async contextPut(scope: "session" | "user" | "work", entry: Record<string, Json>): Promise<void> {
    const key = `${scope}:entries`;
    const list = (await this.ctx.storage.get<Array<Record<string, Json>>>(key)) ?? [];
    list.unshift(entry);
    list.splice(200);
    await this.ctx.storage.put(key, list);
  }
}

// ——— helpers ———

function getPrincipal(request: Request): Principal | null {
  const principalId = request.headers.get("x-iw-principal-id");
  const sessionId = request.headers.get("x-iw-session-id");
  if (!principalId || !sessionId) return null;
  return {
    principalId,
    sessionId,
    roleIds: (request.headers.get("x-iw-role-ids") ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  };
}

function validateRequest(body: ContextFetchRequest): void {
  if (!body || typeof body !== "object") throw new Error("Request body is required");
  if (!body.source_view_id) throw new Error("source_view_id is required");
  if (!body.selected?.entity_spine_id) throw new Error("selected.entity_spine_id is required");
  if (!["view", "link", "entity_360", "twin", "evidence"].includes(body.mode)) {
    throw new Error("mode is invalid");
  }
}

function decodeJsonColumns(row: Record<string, unknown>): Record<string, Json> {
  const decoded: Record<string, Json> = {};
  for (const [key, value] of Object.entries(row)) {
    if (key.endsWith(JSON_COLUMN_SUFFIX)) {
      decoded[key.slice(0, -JSON_COLUMN_SUFFIX.length)] = parseJson(value, null);
    } else {
      decoded[key] = value as Json;
    }
  }
  return decoded;
}

function parseJson<T = Record<string, Json>>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

function asObject(value: unknown): Record<string, Json> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, Json>
    : {};
}

function asArray(value: unknown): Json[] {
  return Array.isArray(value) ? value as Json[] : [];
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function asNumber(value: unknown): number | null {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function nullableString(value: unknown): string | null {
  return value === null || value === undefined ? null : String(value);
}

function mergeObjects(...objects: Array<Record<string, Json>>): Record<string, Json> {
  return Object.assign({}, ...objects);
}

async function timed<T>(
  trace: FetchTraceStep[],
  step: string,
  source: string,
  fn: () => Promise<T>,
): Promise<T> {
  const started = Date.now();
  try {
    const value = await fn();
    trace.push({ step, source, duration_ms: Date.now() - started });
    return value;
  } catch (error) {
    trace.push({
      step,
      source,
      duration_ms: Date.now() - started,
      detail: { error: error instanceof Error ? error.message : String(error) },
    });
    throw error;
  }
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

interface AppError extends Error {
  code: string;
  status: number;
  detail?: Record<string, unknown>;
}

function appError(code: string, status: number, detail?: Record<string, unknown>): AppError {
  const error = new Error(code) as AppError;
  error.code = code;
  error.status = status;
  error.detail = detail;
  return error;
}

function normalizeError(error: unknown): AppError {
  if (error instanceof Error && "code" in error && "status" in error) return error as AppError;
  const normalized = appError("CONTEXT_FETCH_FAILED", 500);
  normalized.message = error instanceof Error ? error.message : String(error);
  return normalized;
}