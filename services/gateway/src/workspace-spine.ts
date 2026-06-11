/**
 * Workspace Spine Schema Hydration — D1 Direct (no Supabase, no ETL)
 *
 * This is SCHEMA hydration, not data transfer. On onboarding, we write the
 * tenant's Spine projection definition to D1 `tenant_spine_config`:
 *   - which domains the tenant operates in
 *   - which canonical resource types the Spine projects for those domains
 *   - which connectors feed the Spine
 *
 * The actual entity DATA arrives later via connectors → Normalizer → Spine.
 * The UI then reads PROJECTIONS assembled from the Spine (see projections.ts),
 * never raw tables. This file only defines the projection shape.
 *
 * Founding doctrine: Trait Detection + Resource Type Resolution.
 * Architecture v2: "Every surface renders projections, not raw entities."
 */

import type { Env } from "./index";

interface WorkspaceEnv extends Env {
  DB: D1Database;
}

// ── Domain → Canonical Resource Type projection map ──────────────────────────
// The 7 canonical resource types, projected per domain. This is the Spine
// schema: what each domain's projection surfaces. NOT tool-specific objects.
const DOMAIN_RESOURCE_TYPES: Record<string, string[]> = {
  CUSTOMER_SUCCESS: ["account", "person", "engagement", "task", "signal", "document", "event"],
  SALES: ["account", "person", "deal", "task", "signal", "event", "document"],
  REVOPS: ["account", "deal", "person", "signal", "event", "document", "task"],
  MARKETING: ["account", "person", "campaign", "signal", "event", "document", "task"],
  PRODUCT_ENGINEERING: ["project", "task", "person", "incident", "signal", "document", "event"],
  FINANCE: ["account", "invoice", "person", "signal", "document", "event", "task"],
  SERVICE: ["account", "person", "ticket", "signal", "event", "document", "task"],
  PROCUREMENT: ["vendor", "contract", "person", "signal", "document", "event", "task"],
  BIZOPS: ["account", "person", "project", "task", "signal", "document", "event"],
  PERSONAL: ["person", "task", "document", "event", "note", "signal", "engagement"],
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

/**
 * Route /api/v1/workspace/* requests to D1-direct Spine schema handlers.
 * Returns null if the path is not handled here (caller falls back to BFF).
 */
export async function routeWorkspaceSpineRequest(
  request: Request,
  env: WorkspaceEnv,
  tenantId: string
): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/workspace", "");

  if ((path === "/initialize-spine" || path === "/initialize") && request.method === "POST") {
    return hydrateSpineSchema(request, env, tenantId);
  }
  if ((path === "/connectors" || path === "/connectors/") && request.method === "GET") {
    // Return the full catalog (available + connected status) so the tray is complete.
    return getConnectorCatalog(env, tenantId);
  }
  if ((path === "/spine-config" || path === "/spine-config/") && request.method === "GET") {
    return getSpineConfig(env, tenantId);
  }
  if ((path === "/profile" || path === "/profile/") && request.method === "GET") {
    return getWorkspaceProfile(env, tenantId);
  }

  return null;
}

/**
 * Hydrate the tenant's Spine schema in D1.
 * Writes the projection definition — domains, resource types, connector config.
 */
async function hydrateSpineSchema(
  request: Request,
  env: WorkspaceEnv,
  tenantId: string
): Promise<Response> {
  let body: {
    domain?: string;
    industry?: string;
    department?: string;
    connectors?: Array<{ provider: string; flowType: "A" | "B" | "C" }>;
  };
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const domain = (body.domain || "BIZOPS").toUpperCase();
  const industry = body.industry || null;
  const connectors = body.connectors || [];

  // Resolve the canonical resource types this domain's Spine projects.
  const resourceTypes = DOMAIN_RESOURCE_TYPES[domain] || DOMAIN_RESOURCE_TYPES.BIZOPS;

  // Build connector config map (provider → flow type). The connector layer
  // feeds the Spine; it does not transfer data directly to the UI.
  const connectorConfigs: Record<string, { flowType: string }> = {};
  const connectedConnectors: string[] = [];
  for (const c of connectors) {
    connectorConfigs[c.provider] = { flowType: c.flowType };
    connectedConnectors.push(c.provider);
  }

  // Upsert the Spine schema (projection definition) into D1.
  await env.DB.prepare(
    `INSERT INTO tenant_spine_config
       (tenant_id, domains, industry, schema_version, allowed_entity_types,
        connector_configs, connected_connectors, updated_at)
     VALUES (?, ?, ?, 'v1', ?, ?, ?, datetime('now'))
     ON CONFLICT(tenant_id) DO UPDATE SET
       domains = excluded.domains,
       industry = excluded.industry,
       allowed_entity_types = excluded.allowed_entity_types,
       connector_configs = excluded.connector_configs,
       connected_connectors = excluded.connected_connectors,
       updated_at = datetime('now')`
  )
    .bind(
      tenantId,
      JSON.stringify([domain]),
      industry,
      JSON.stringify(resourceTypes),
      JSON.stringify(connectorConfigs),
      JSON.stringify(connectedConnectors)
    )
    .run();

  // Sync jobs are queued by the connector layer (connector → Normalizer → Spine).
  // We return job stubs so the AILoader can track creamy-layer progress.
  const syncJobs = connectors.map((c) => ({
    jobId: `sync-${tenantId.slice(0, 8)}-${c.provider}-${Date.now()}`,
    connector: c.provider,
    status: "queued",
  }));

  // Schema is Backend IP — never expose entity types/field names to the frontend.
  return json({
    tenantConfig: {
      id: tenantId,
      domain,
      connectors: connectorConfigs,
    },
    syncJobs,
  });
}

/**
 * Read the tenant's connected connectors from the Spine schema in D1.
 */
async function getConnectedConnectors(env: WorkspaceEnv, tenantId: string): Promise<Response> {
  const row = await env.DB.prepare(
    `SELECT connected_connectors, connector_configs FROM tenant_spine_config WHERE tenant_id = ?`
  )
    .bind(tenantId)
    .first<{ connected_connectors: string; connector_configs: string }>();

  if (!row) {
    return json({ connectors: [] });
  }

  let connected: string[] = [];
  let configs: Record<string, any> = {};
  try {
    connected = JSON.parse(row.connected_connectors || "[]");
    configs = JSON.parse(row.connector_configs || "{}");
  } catch {
    /* ignore parse errors */
  }

  return json({
    connectors: connected.map((provider) => ({
      provider,
      flowType: configs[provider]?.flowType || "A",
      status: "connected",
    })),
  });
}

/**
 * Read the tenant's Spine schema config (projection definition) from D1.
 * Used to confirm hydration completed.
 */
async function getSpineConfig(env: WorkspaceEnv, tenantId: string): Promise<Response> {
  const row = await env.DB.prepare(
    `SELECT tenant_id, domains, industry, schema_version, connected_connectors, updated_at
       FROM tenant_spine_config WHERE tenant_id = ?`
  )
    .bind(tenantId)
    .first();

  if (!row) {
    return json({ hydrated: false });
  }

  return json({
    hydrated: true,
    tenantId: row.tenant_id,
    domains: safeParse(row.domains, []),
    industry: row.industry,
    schemaVersion: row.schema_version,
    connectedConnectors: safeParse(row.connected_connectors, []),
    updatedAt: row.updated_at,
  });
}

function safeParse(value: unknown, fallback: unknown): unknown {
  if (typeof value !== "string") return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

// ── Connector Catalog (DYNAMIC — sourced from Nango's live provider list) ────
// The four supported connection mechanisms: mcp | ai_provider | nango | api_wrapper.
// Nango brokers OAuth for 800+ SaaS APIs — we fetch its live catalog rather than
// hardcoding tools. Each provider is mapped to IW domains via its Nango categories.
type Mechanism = "mcp" | "ai_provider" | "nango" | "api_wrapper";

interface WorkspaceEnvNango extends WorkspaceEnv {
  NANGO_SECRET_KEY?: string;
  CONNECTOR_STATUS?: KVNamespace;
}

// Tools that connect via a native MCP server (override Nango default).
const MCP_NATIVE = new Set(["jira", "github", "gitlab", "linear", "notion", "confluence"]);
// AI / LLM providers connect via the AI Provider mechanism.
const AI_PROVIDERS = new Set([
  "openai", "anthropic", "google-gemini", "gemini", "mistral", "cohere", "perplexity", "groq", "openrouter",
]);

// Nango category → IW domains. Drives which department sees which connector.
const CATEGORY_TO_DOMAINS: Record<string, string[]> = {
  crm: ["CUSTOMER_SUCCESS", "SALES", "REVOPS"],
  sales: ["SALES", "REVOPS"],
  marketing: ["MARKETING"],
  support: ["SERVICE", "CUSTOMER_SUCCESS"],
  ticketing: ["SERVICE", "PRODUCT_ENGINEERING"],
  accounting: ["FINANCE"],
  payment: ["FINANCE", "REVOPS"],
  invoicing: ["FINANCE"],
  banking: ["FINANCE"],
  analytics: ["REVOPS", "MARKETING", "PRODUCT_ENGINEERING", "BIZOPS"],
  "dev-tools": ["PRODUCT_ENGINEERING"],
  "source-control": ["PRODUCT_ENGINEERING"],
  communication: ALL_DOMAINS_REF(),
  productivity: ["BIZOPS", "PRODUCT_ENGINEERING"],
  "knowledge-base": ["BIZOPS", "CUSTOMER_SUCCESS", "PRODUCT_ENGINEERING"],
  "e-commerce": ["REVOPS", "FINANCE"],
  hr: ["BIZOPS"],
  ats: ["BIZOPS"],
  legal: ["BIZOPS"],
  storage: ALL_DOMAINS_REF(),
  productivity_docs: ["BIZOPS"],
};

function ALL_DOMAINS_REF(): string[] {
  return [
    "CUSTOMER_SUCCESS", "SALES", "REVOPS", "MARKETING",
    "PRODUCT_ENGINEERING", "FINANCE", "SERVICE", "PROCUREMENT", "BIZOPS",
  ];
}

function flowForCategories(cats: string[]): "A" | "B" | "C" {
  if (cats.some((c) => ["crm", "accounting", "payment", "billing", "e-commerce", "analytics", "banking"].includes(c))) return "A";
  if (cats.includes("llm") || cats.includes("ai")) return "C";
  return "B";
}

function mechanismForProvider(id: string, authMode: string): Mechanism {
  if (AI_PROVIDERS.has(id)) return "ai_provider";
  if (MCP_NATIVE.has(id)) return "mcp";
  // Anything Nango brokers with an OAuth/API key auth mode → Nango.
  if (authMode && authMode !== "NONE") return "nango";
  return "api_wrapper";
}

interface NangoProvider {
  name: string;
  display_name?: string;
  categories?: string[];
  auth_mode?: string;
}

/**
 * Fetch Nango's live provider catalog (cached in KV ~24h). Returns [] on failure.
 */
async function fetchNangoProviders(env: WorkspaceEnvNango): Promise<NangoProvider[]> {
  const CACHE_KEY = "nango:providers:v1";
  const kv = env.CONNECTOR_STATUS;
  if (kv) {
    const cached = await kv.get(CACHE_KEY);
    if (cached) {
      try {
        const arr = JSON.parse(cached);
        if (Array.isArray(arr) && arr.length) return arr;
      } catch {
        /* refetch */
      }
    }
  }
  if (!env.NANGO_SECRET_KEY) {
    console.warn("[catalog] NANGO_SECRET_KEY missing at runtime");
    return [];
  }
  try {
    const res = await fetch("https://api.nango.dev/providers", {
      headers: { Authorization: `Bearer ${env.NANGO_SECRET_KEY}` },
    });
    if (!res.ok) {
      console.warn("[catalog] Nango providers fetch failed:", res.status);
      return [];
    }
    const body = (await res.json()) as { data?: NangoProvider[] };
    const providers = body.data || [];
    console.log("[catalog] Nango providers fetched:", providers.length);
    if (kv && providers.length) {
      await kv.put(CACHE_KEY, JSON.stringify(providers), { expirationTtl: 86400 });
    }
    return providers;
  } catch (err: any) {
    console.warn("[catalog] Nango fetch error:", err?.message || err);
    return [];
  }
}

/**
 * Serve the connector catalog, dynamically sourced from Nango and mapped to
 * the tenant's domain. Tagged by connection mechanism. Merged with connected
 * status from the Spine config. No hardcoded tool list.
 */
export async function getConnectorCatalog(env: WorkspaceEnv, tenantId: string): Promise<Response> {
  const e = env as WorkspaceEnvNango;
  let connected: string[] = [];
  let domains: string[] = [];
  try {
    const row = await e.DB.prepare(
      `SELECT connected_connectors, domains FROM tenant_spine_config WHERE tenant_id = ?`
    )
      .bind(tenantId)
      .first<{ connected_connectors: string; domains: string }>();
    if (row) {
      connected = JSON.parse(row.connected_connectors || "[]");
      domains = JSON.parse(row.domains || "[]");
    }
  } catch {
    /* no spine config yet */
  }

  const activeDomain = domains[0];
  const providers = await fetchNangoProviders(e);

  // Map Nango providers → IW catalog entries with domain + mechanism.
  let entries = providers.map((p) => {
    const cats = p.categories || [];
    const domainSet = new Set<string>();
    for (const c of cats) {
      for (const d of CATEGORY_TO_DOMAINS[c] || []) domainSet.add(d);
    }
    const popular = cats.includes("popular");
    return {
      id: p.name,
      name: p.display_name || p.name,
      category: cats[0] || "other",
      flowType: flowForCategories(cats),
      connectionMethod: mechanismForProvider(p.name, p.auth_mode || ""),
      domains: [...domainSet],
      popular,
      capabilities: {
        auth: (p.auth_mode || "NONE") !== "NONE",
        webhook: false,
        mcp: MCP_NATIVE.has(p.name) ? ["mcp:tools", "mcp:resources"] : [],
      },
    };
  });

  // Always include AI providers (they aren't in Nango's OAuth catalog).
  for (const ai of ["openai", "anthropic", "openrouter"]) {
    if (!entries.some((x) => x.id === ai)) {
      entries.push({
        id: ai,
        name: ai === "openai" ? "OpenAI" : ai === "anthropic" ? "Anthropic" : "OpenRouter",
        category: "llm",
        flowType: "C",
        connectionMethod: "ai_provider",
        domains: ALL_DOMAINS_REF(),
        popular: true,
        capabilities: { auth: true, webhook: false, mcp: [] },
      });
    }
  }

  // Domain-relevant filter; popular-first ordering; cap the tray sensibly.
  let relevant = activeDomain ? entries.filter((c) => c.domains.includes(activeDomain)) : entries;
  relevant.sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name));
  const capped = relevant.slice(0, 40);

  const connectors = capped.map((c) => ({
    id: c.id,
    name: c.name,
    category: c.category,
    flowType: c.flowType,
    connectionMethod: c.connectionMethod,
    status: connected.includes(c.id) ? "connected" : "available",
    connectedAt: null,
    capabilities: c.capabilities,
    supportedCapabilities: c.capabilities,
  }));

  return json({
    connectors,
    domain: activeDomain || null,
    total: connectors.length,
    catalogSize: entries.length,
    source: providers.length ? "nango" : "fallback",
  });
}

/**
 * Read the workspace profile (tenant + spine schema summary) from D1.
 * Composed view — derived from the Spine schema config, not a raw dump.
 */
async function getWorkspaceProfile(env: WorkspaceEnv, tenantId: string): Promise<Response> {
  const cfg = await env.DB.prepare(
    `SELECT domains, industry, connected_connectors, subscription_tier, updated_at
       FROM tenant_spine_config WHERE tenant_id = ?`
  )
    .bind(tenantId)
    .first();

  const ws = await env.DB.prepare(
    `SELECT id, name, type, settings FROM workspaces WHERE tenant_id = ? ORDER BY created_at ASC LIMIT 1`
  )
    .bind(tenantId)
    .first();

  return json({
    tenantId,
    workspace: ws
      ? { id: (ws as any).id, name: (ws as any).name, type: (ws as any).type }
      : null,
    spine: cfg
      ? {
          domains: safeParse((cfg as any).domains, []),
          industry: (cfg as any).industry,
          connectedConnectors: safeParse((cfg as any).connected_connectors, []),
          tier: (cfg as any).subscription_tier || "free",
          hydratedAt: (cfg as any).updated_at,
        }
      : null,
  });
}

/**
 * Serve a creamy slice of Spine entities for the dashboard "first victory".
 * Returns up to `limit` (default 5) high-signal entities for the tenant —
 * the principle: never show an empty dashboard. Read from the Spine (D1),
 * never a raw tool dump. Projection, not ETL.
 */
export async function getSpineEntities(
  env: WorkspaceEnv,
  tenantId: string,
  opts?: { limit?: number; entityType?: string; workspace?: string }
): Promise<Response> {
  const limit = Math.min(opts?.limit ?? 5, 50); // creamy slice — first victory
  const conds: string[] = ["tenant_id = ?", "status = 'active'"];
  const binds: unknown[] = [tenantId];
  if (opts?.entityType) {
    conds.push("entity_type = ?");
    binds.push(opts.entityType);
  }
  if (opts?.workspace) {
    conds.push("workspace = ?");
    binds.push(opts.workspace);
  }

  const rows = await env.DB.prepare(
    `SELECT id, entity_type, name, display_name, email, status, workspace, metadata, updated_at
       FROM entities WHERE ${conds.join(" AND ")}
       ORDER BY updated_at DESC LIMIT ?`
  )
    .bind(...binds, limit)
    .all();

  const total = await env.DB.prepare(
    `SELECT COUNT(*) as n FROM entities WHERE tenant_id = ? AND status = 'active'`
  )
    .bind(tenantId)
    .first<{ n: number }>();

  const entities = (rows.results || []).map((r: any) => ({
    id: r.id,
    type: r.entity_type,
    name: r.display_name || r.name,
    email: r.email || undefined,
    workspace: r.workspace || undefined,
    metadata: safeParse(r.metadata, {}),
    updatedAt: r.updated_at,
  }));

  return json({
    entities,
    total: total?.n ?? entities.length,
    creamy: (total?.n ?? 0) > entities.length,
    limit,
  });
}
