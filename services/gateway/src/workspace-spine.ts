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

// ── Connector Catalog (projection of available connectors) ───────────────────
// The four supported connection mechanisms: mcp | ai_provider | nango | api_wrapper.
// This is canonical config (what IW can connect), merged with the tenant's
// connected status from D1. Not a Supabase query.
type Mechanism = "mcp" | "ai_provider" | "nango" | "api_wrapper";

interface CatalogEntry {
  id: string;
  name: string;
  category: string;
  flowType: "A" | "B" | "C";
  connectionMethod: Mechanism;
  capabilities: { auth: boolean; webhook: boolean; mcp: string[] };
}

const CONNECTOR_CATALOG: CatalogEntry[] = [
  // CRM / Structured (Flow A) — OAuth via Nango
  { id: "hubspot", name: "HubSpot", category: "crm", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: [] } },
  { id: "salesforce", name: "Salesforce", category: "crm", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: [] } },
  { id: "pipedrive", name: "Pipedrive", category: "crm", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: false, mcp: [] } },
  // Finance / Billing (Flow A) — Nango
  { id: "stripe", name: "Stripe", category: "payments", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: [] } },
  { id: "quickbooks", name: "QuickBooks", category: "accounting", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: false, mcp: [] } },
  // Support (Flow A) — Nango
  { id: "zendesk", name: "Zendesk", category: "support", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: [] } },
  { id: "intercom", name: "Intercom", category: "support", flowType: "A", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: [] } },
  // Project / Eng (Flow B) — MCP native
  { id: "jira", name: "Jira", category: "project_management", flowType: "B", connectionMethod: "mcp", capabilities: { auth: true, webhook: false, mcp: ["mcp:tools", "mcp:resources"] } },
  { id: "github", name: "GitHub", category: "source_control", flowType: "B", connectionMethod: "mcp", capabilities: { auth: true, webhook: true, mcp: ["mcp:tools", "mcp:resources"] } },
  { id: "linear", name: "Linear", category: "project_management", flowType: "B", connectionMethod: "mcp", capabilities: { auth: true, webhook: true, mcp: ["mcp:tools"] } },
  { id: "notion", name: "Notion", category: "docs", flowType: "B", connectionMethod: "mcp", capabilities: { auth: true, webhook: false, mcp: ["mcp:tools", "mcp:resources"] } },
  { id: "confluence", name: "Confluence", category: "docs", flowType: "B", connectionMethod: "mcp", capabilities: { auth: true, webhook: false, mcp: ["mcp:tools"] } },
  // Communication (Flow B) — Nango (+ MCP tools)
  { id: "slack", name: "Slack", category: "communication", flowType: "B", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: ["agent:reason", "agent:propose"] } },
  { id: "gmail", name: "Gmail", category: "communication", flowType: "B", connectionMethod: "nango", capabilities: { auth: true, webhook: true, mcp: [] } },
  { id: "google-drive", name: "Google Drive", category: "storage", flowType: "B", connectionMethod: "nango", capabilities: { auth: true, webhook: false, mcp: [] } },
  // AI providers (Flow C) — AI Provider mechanism
  { id: "openai", name: "OpenAI", category: "llm", flowType: "C", connectionMethod: "ai_provider", capabilities: { auth: true, webhook: false, mcp: [] } },
  { id: "openrouter", name: "OpenRouter", category: "llm", flowType: "C", connectionMethod: "ai_provider", capabilities: { auth: true, webhook: false, mcp: [] } },
  { id: "anthropic", name: "Anthropic", category: "llm", flowType: "C", connectionMethod: "ai_provider", capabilities: { auth: true, webhook: false, mcp: [] } },
];

/**
 * Serve the connector catalog (available connectors + tenant connected status).
 * D1-direct: merges canonical catalog with connected_connectors from the Spine config.
 */
export async function getConnectorCatalog(env: WorkspaceEnv, tenantId: string): Promise<Response> {
  let connected: string[] = [];
  try {
    const row = await env.DB.prepare(
      `SELECT connected_connectors FROM tenant_spine_config WHERE tenant_id = ?`
    )
      .bind(tenantId)
      .first<{ connected_connectors: string }>();
    if (row) connected = JSON.parse(row.connected_connectors || "[]");
  } catch {
    /* tenant has no spine config yet — all connectors show as available */
  }

  const connectors = CONNECTOR_CATALOG.map((c) => ({
    ...c,
    status: connected.includes(c.id) ? "connected" : "available",
    connectedAt: null,
    supportedCapabilities: c.capabilities,
  }));

  return json({ connectors });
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
