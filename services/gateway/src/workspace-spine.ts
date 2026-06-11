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
// Nango brokers OAuth for 400+ SaaS APIs — it is the default mechanism for SaaS.
// Each connector is mapped to the domains where it is relevant, so the tray
// shows DOMAIN-RELEVANT connectors per the user's chosen department.
type Mechanism = "mcp" | "ai_provider" | "nango" | "api_wrapper";

interface CatalogEntry {
  id: string;
  name: string;
  category: string;
  flowType: "A" | "B" | "C";
  connectionMethod: Mechanism;
  domains: string[]; // which domains surface this connector
  capabilities: { auth: boolean; webhook: boolean; mcp: string[] };
}

// Domain codes used across onboarding.
const ALL_DOMAINS = [
  "CUSTOMER_SUCCESS",
  "SALES",
  "REVOPS",
  "MARKETING",
  "PRODUCT_ENGINEERING",
  "FINANCE",
  "SERVICE",
  "PROCUREMENT",
  "BIZOPS",
];

function n(
  id: string,
  name: string,
  category: string,
  flowType: "A" | "B" | "C",
  method: Mechanism,
  domains: string[],
  caps?: Partial<{ auth: boolean; webhook: boolean; mcp: string[] }>
): CatalogEntry {
  return {
    id,
    name,
    category,
    flowType,
    connectionMethod: method,
    domains,
    capabilities: { auth: caps?.auth ?? true, webhook: caps?.webhook ?? false, mcp: caps?.mcp ?? [] },
  };
}

// Comprehensive catalog. Most SaaS tools connect via Nango (its 400+ catalog);
// MCP-native tools via MCP; LLMs via AI Provider. Domains drive relevance.
const CONNECTOR_CATALOG: CatalogEntry[] = [
  // ── CRM (Flow A, Nango) ──
  n("salesforce", "Salesforce", "crm", "A", "nango", ["CUSTOMER_SUCCESS", "SALES", "REVOPS"], { webhook: true }),
  n("hubspot", "HubSpot", "crm", "A", "nango", ["CUSTOMER_SUCCESS", "SALES", "REVOPS", "MARKETING"], { webhook: true }),
  n("pipedrive", "Pipedrive", "crm", "A", "nango", ["SALES", "REVOPS"], { webhook: true }),
  n("zoho-crm", "Zoho CRM", "crm", "A", "nango", ["SALES", "CUSTOMER_SUCCESS"]),
  n("freshsales", "Freshsales", "crm", "A", "nango", ["SALES"]),
  n("close", "Close", "crm", "A", "nango", ["SALES"]),
  n("gong", "Gong", "crm", "A", "nango", ["SALES", "REVOPS"]),
  // ── Support / Service (Flow A, Nango) ──
  n("zendesk", "Zendesk", "support", "A", "nango", ["CUSTOMER_SUCCESS", "SERVICE"], { webhook: true }),
  n("intercom", "Intercom", "support", "A", "nango", ["CUSTOMER_SUCCESS", "SERVICE"], { webhook: true }),
  n("freshdesk", "Freshdesk", "support", "A", "nango", ["SERVICE"]),
  n("helpscout", "Help Scout", "support", "A", "nango", ["SERVICE", "CUSTOMER_SUCCESS"]),
  n("front", "Front", "support", "A", "nango", ["SERVICE", "CUSTOMER_SUCCESS"]),
  n("kustomer", "Kustomer", "support", "A", "nango", ["SERVICE"]),
  // ── Finance / Billing / Payments (Flow A, Nango) ──
  n("stripe", "Stripe", "payments", "A", "nango", ["FINANCE", "REVOPS"], { webhook: true }),
  n("quickbooks", "QuickBooks", "accounting", "A", "nango", ["FINANCE"]),
  n("xero", "Xero", "accounting", "A", "nango", ["FINANCE"]),
  n("netsuite", "NetSuite", "accounting", "A", "nango", ["FINANCE", "PROCUREMENT"]),
  n("chargebee", "Chargebee", "billing", "A", "nango", ["FINANCE", "REVOPS"]),
  n("razorpay", "Razorpay", "payments", "A", "nango", ["FINANCE"]),
  n("paddle", "Paddle", "billing", "A", "nango", ["FINANCE", "REVOPS"]),
  // ── Marketing (Flow B, Nango) ──
  n("marketo", "Marketo", "marketing", "B", "nango", ["MARKETING"]),
  n("mailchimp", "Mailchimp", "marketing", "B", "nango", ["MARKETING"]),
  n("braze", "Braze", "marketing", "B", "nango", ["MARKETING"]),
  n("customer-io", "Customer.io", "marketing", "B", "nango", ["MARKETING"]),
  n("sendgrid", "SendGrid", "marketing", "B", "nango", ["MARKETING"]),
  n("segment", "Segment", "marketing", "B", "nango", ["MARKETING", "REVOPS"]),
  // ── Analytics (Flow A, Nango) ──
  n("google-analytics", "Google Analytics", "analytics", "A", "nango", ["MARKETING", "REVOPS", "BIZOPS"]),
  n("amplitude", "Amplitude", "analytics", "A", "nango", ["PRODUCT_ENGINEERING", "MARKETING"]),
  n("mixpanel", "Mixpanel", "analytics", "A", "nango", ["PRODUCT_ENGINEERING", "MARKETING"]),
  n("tableau", "Tableau", "analytics", "A", "nango", ["BIZOPS", "FINANCE"]),
  // ── Project / Engineering (Flow B, MCP-native) ──
  n("jira", "Jira", "project_management", "B", "mcp", ["PRODUCT_ENGINEERING", "BIZOPS"], { mcp: ["mcp:tools", "mcp:resources"] }),
  n("github", "GitHub", "source_control", "B", "mcp", ["PRODUCT_ENGINEERING"], { webhook: true, mcp: ["mcp:tools", "mcp:resources"] }),
  n("gitlab", "GitLab", "source_control", "B", "mcp", ["PRODUCT_ENGINEERING"], { webhook: true, mcp: ["mcp:tools"] }),
  n("linear", "Linear", "project_management", "B", "mcp", ["PRODUCT_ENGINEERING"], { webhook: true, mcp: ["mcp:tools"] }),
  n("notion", "Notion", "docs", "B", "mcp", ["PRODUCT_ENGINEERING", "BIZOPS", "PROCUREMENT"], { mcp: ["mcp:tools", "mcp:resources"] }),
  n("confluence", "Confluence", "docs", "B", "mcp", ["PRODUCT_ENGINEERING", "BIZOPS"], { mcp: ["mcp:tools"] }),
  n("asana", "Asana", "project_management", "B", "nango", ["BIZOPS", "PRODUCT_ENGINEERING"], { webhook: true }),
  // ── Communication (Flow B, Nango; some MCP tools) ──
  n("slack", "Slack", "communication", "B", "nango", ALL_DOMAINS, { webhook: true, mcp: ["agent:reason", "agent:propose"] }),
  n("microsoft-teams", "Microsoft Teams", "communication", "B", "nango", ALL_DOMAINS, { webhook: true }),
  n("gmail", "Gmail", "communication", "B", "nango", ALL_DOMAINS, { webhook: true }),
  n("outlook", "Outlook", "communication", "B", "nango", ALL_DOMAINS),
  n("google-calendar", "Google Calendar", "communication", "B", "nango", ALL_DOMAINS),
  n("zoom", "Zoom", "communication", "B", "nango", ["CUSTOMER_SUCCESS", "SALES", "SERVICE"]),
  // ── Storage / Docs (Flow B, Nango) ──
  n("google-drive", "Google Drive", "storage", "B", "nango", ALL_DOMAINS),
  n("dropbox", "Dropbox", "storage", "B", "nango", ["BIZOPS", "PROCUREMENT"]),
  n("onedrive", "OneDrive", "storage", "B", "nango", ["BIZOPS"]),
  n("airtable", "Airtable", "productivity", "B", "nango", ["BIZOPS", "MARKETING"]),
  // ── Procurement / Commerce (Flow A, Nango) ──
  n("shopify", "Shopify", "ecommerce", "A", "nango", ["REVOPS", "FINANCE"], { webhook: true }),
  n("coupa", "Coupa", "procurement", "A", "nango", ["PROCUREMENT", "FINANCE"]),
  n("sap-ariba", "SAP Ariba", "procurement", "A", "nango", ["PROCUREMENT"]),
  // ── AI Providers (Flow C, AI Provider) ──
  n("openai", "OpenAI", "llm", "C", "ai_provider", ALL_DOMAINS),
  n("openrouter", "OpenRouter", "llm", "C", "ai_provider", ALL_DOMAINS),
  n("anthropic", "Anthropic", "llm", "C", "ai_provider", ALL_DOMAINS),
  n("gemini", "Google Gemini", "llm", "C", "ai_provider", ALL_DOMAINS),
];

/**
 * Serve the connector catalog, mapped to the tenant's domain.
 * Returns domain-relevant connectors first, tagged by connection mechanism,
 * merged with the tenant's connected status from the Spine config.
 */
export async function getConnectorCatalog(env: WorkspaceEnv, tenantId: string): Promise<Response> {
  let connected: string[] = [];
  let domains: string[] = [];
  try {
    const row = await env.DB.prepare(
      `SELECT connected_connectors, domains FROM tenant_spine_config WHERE tenant_id = ?`
    )
      .bind(tenantId)
      .first<{ connected_connectors: string; domains: string }>();
    if (row) {
      connected = JSON.parse(row.connected_connectors || "[]");
      domains = JSON.parse(row.domains || "[]");
    }
  } catch {
    /* no spine config yet — show all */
  }

  const activeDomain = domains[0];

  // Domain-relevant first; if no domain resolved, return the full catalog.
  const relevant = activeDomain
    ? CONNECTOR_CATALOG.filter((c) => c.domains.includes(activeDomain))
    : CONNECTOR_CATALOG;

  const connectors = relevant.map((c) => ({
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

  return json({ connectors, domain: activeDomain || null, total: connectors.length });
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
