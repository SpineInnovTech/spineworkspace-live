import { HITLGate } from "./durable-objects/hitl";
import { analytics, runDailyAggregation, type AnalyticsEnv } from "./analytics";
import streamGatewayApp, { SignalStreamDO, PresenceDO, RoomDO } from "./stream-gateway";
import { resolveTenantAdaptiveSchema } from "../../../packages/types/src/adaptive-schema";
import { getSerializableCatalog } from "@integratewise/connectors";

export { SignalStreamDO, PresenceDO, RoomDO };

export interface Env extends AnalyticsEnv {
  CONNECTOR: Fetcher;
  SPINE: Fetcher;
  KNOWLEDGE: Fetcher;
  THINK: Fetcher;
  ACT?: Fetcher;
  ACT_QUEUE: Queue;
  HITL_GATE: DurableObjectNamespace;
  SIGNAL_STREAM?: DurableObjectNamespace;
  PRESENCE?: DurableObjectNamespace;
  ROOM?: DurableObjectNamespace;
  CONNECTION_META?: KVNamespace;
  RATE_LIMIT?: KVNamespace;
  CONNECTOR_STATUS?: KVNamespace;
  LIBRARY_BASE_URL?: string;
  PYTHON_INTELLIGENCE_URL?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const tenantId = request.headers.get("x-tenant-id") || "";

    // Health check
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "workflow" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // Spine initialization (from SpineProvider.initialize())
    if (url.pathname === "/api/v1/workspace/initialize" && request.method === "POST") {
      return initializeWorkspace(env, tenantId, request);
    }

    // Tenant Spine config: resolve tenant_id → look up Spine schema + Depth Matrix (for all stages)
    if (url.pathname === "/api/v1/workspace/tenant-config" && request.method === "GET") {
      return getTenantSpineConfig(env, tenantId);
    }

    // Knowledge UI / Flow C read policy for intelligence and external reads.
    if (
      (url.pathname === "/api/v1/workspace/link-knowledge-ui" ||
        url.pathname === "/api/v1/workspace/knowledge-read-policy" ||
        url.pathname === "/internal/tenant-config/knowledge-read-policy" ||
        url.pathname === "/internal/tenant-config/link-knowledge-ui") &&
      request.method === "GET"
    ) {
      const tid = tenantId || url.searchParams.get("tenant_id") || "";
      return getLinkKnowledgeUI(env, tid);
    }

    // No-Hallucination Library: discovery URLs for AI grounding (llm.txt, context.json, .well-known/ai-context.json)
    if (url.pathname === "/api/v1/workspace/ai-context" && request.method === "GET") {
      return getAIContextUrls(env);
    }

    // Python Intelligence: on-demand analyze (Spine-shaped payload → recommended_action, confidence, etc.)
    if (url.pathname === "/api/v1/workspace/python/analyze" && request.method === "POST") {
      return proxyPythonAnalyze(env, request);
    }

    // Spine projection for a department
    if (url.pathname.startsWith("/api/v1/workspace/projection/")) {
      const dept = url.pathname.split("/").pop() || "";
      return getProjection(env, tenantId, dept);
    }

    // Readiness buckets across all departments
    if (url.pathname === "/api/v1/workspace/readiness") {
      return getReadiness(env, tenantId);
    }

    // Register a new connector — expands schema + provisions tables for new entity types
    if (url.pathname === "/api/v1/workspace/register-connector" && request.method === "POST") {
      return registerConnector(env, tenantId, request);
    }

    // Dashboard — aggregated view for Home
    if (url.pathname === "/api/v1/workspace/dashboard") {
      return getDashboard(env, tenantId, url.searchParams.get("domain") || "");
    }

    // Entity list (proxied from Spine)
    if (url.pathname === "/api/v1/workspace/entities") {
      return env.SPINE.fetch(
        new Request(`https://spine/api/entities?${url.searchParams.toString()}`, {
          headers: request.headers,
        })
      );
    }

    // Strategic Hub §17.5: Goals and metrics (Rule 14 — trackable)
    if (url.pathname === "/api/v1/workspace/goals" && request.method === "GET") {
      return getGoalsAndMetrics(env, tenantId);
    }

    // HITL approval queue
    if (url.pathname === "/api/v1/cognitive/hitl/queue" && request.method === "GET") {
      return getApprovalQueue(env, tenantId);
    }

    // HITL approve/deny
    if (url.pathname === "/api/v1/cognitive/hitl/queue" && request.method === "POST") {
      const body = (await request.json()) as { action_id: string; decision: "approve" | "deny" };
      return handleApproval(body, env, tenantId, request.headers.get("x-user-id") || "");
    }

    // HITL history (approved/denied actions for Governance UI)
    if (url.pathname === "/api/v1/cognitive/hitl/history" && request.method === "GET") {
      return getApprovalHistory(env, tenantId, url.searchParams);
    }

    // Durable Object HITL endpoints
    if (
      url.pathname === "/hitl/create" ||
      url.pathname === "/hitl/resolve" ||
      url.pathname === "/hitl/status" ||
      url.pathname === "/hitl/count"
    ) {
      return proxyHitlDo(request, env, url.pathname.replace("/hitl", ""));
    }
    if (
      url.pathname === "/api/v1/cognitive/hitl/create" ||
      url.pathname === "/api/v1/cognitive/hitl/resolve" ||
      url.pathname === "/api/v1/cognitive/hitl/status" ||
      url.pathname === "/api/v1/cognitive/hitl/count"
    ) {
      const suffix = url.pathname.replace("/api/v1/cognitive/hitl", "");
      return proxyHitlDo(request, env, suffix);
    }

    // Audit trail
    if (url.pathname === "/api/v1/cognitive/audit") {
      return getAuditLog(env, tenantId, url.searchParams);
    }

    // SSE stream for real-time events (legacy)
    if (url.pathname === "/stream/events") {
      return streamEvents(env, tenantId);
    }

    // Stream gateway: WebSocket/SSE via Durable Objects
    if (
      url.pathname.startsWith("/stream/") ||
      url.pathname.startsWith("/ws/") ||
      url.pathname.startsWith("/sse/")
    ) {
      if (env.SIGNAL_STREAM) {
        // Strip /stream prefix for the sub-app if present
        const streamUrl = new URL(request.url);
        if (streamUrl.pathname.startsWith("/stream/")) {
          streamUrl.pathname = streamUrl.pathname.replace("/stream", "");
        }
        const streamReq = new Request(streamUrl.toString(), request);
        return streamGatewayApp.fetch(streamReq, env);
      }
    }

    // Analytics endpoints — delegated to analytics sub-app
    if (url.pathname.startsWith("/analytics") || url.pathname.startsWith("/api/v1/analytics")) {
      const analyticsUrl = new URL(request.url);
      // Normalize: sub-app expects /conversion, /performance, etc. (no /analytics prefix)
      let path = analyticsUrl.pathname;
      if (path.startsWith("/api/v1/analytics"))
        path = path.replace("/api/v1/analytics", "/analytics");
      if (path.startsWith("/analytics")) path = path.replace(/^\/analytics/, "") || "/";
      analyticsUrl.pathname = path;
      const analyticsReq = new Request(analyticsUrl.toString(), {
        method: request.method,
        headers: request.headers,
        body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
      });
      return analytics.fetch(analyticsReq, env);
    }

    // Evidence trail for cognitive layer
    if (url.pathname.startsWith("/api/v1/cognitive/evidence")) {
      return getEvidence(env, tenantId, url.pathname, url.searchParams);
    }

    // Adaptive Spine initialization — seeds domain-specific expected fields
    if (url.pathname === "/api/v1/workspace/initialize-spine" && request.method === "POST") {
      return initializeAdaptiveSpine(env, tenantId, request);
    }

    // Schema template preview (12×11): entity types + priority fields for (industry, department)
    if (url.pathname === "/api/v1/workspace/schema-template" && request.method === "GET") {
      return getSchemaTemplate(env, tenantId, url.searchParams);
    }

    // Onboarding state - get current onboarding progress
    if (url.pathname === "/api/v1/workspace/onboarding-state" && request.method === "GET") {
      return getOnboardingState(env, tenantId);
    }

    // Complete onboarding - mark onboarding complete and create background jobs
    if (url.pathname === "/api/v1/workspace/complete-onboarding" && request.method === "POST") {
      return completeOnboarding(env, tenantId, request);
    }

    // Sync progress - JSON snapshot by default, SSE when requested explicitly
    if (url.pathname === "/api/v1/workspace/progress" && request.method === "GET") {
      const accept = request.headers.get("accept") || "";
      if (accept.includes("text/event-stream")) {
        return getSyncProgressSSE(env, tenantId);
      }
      return getSyncProgress(env, tenantId);
    }

    // Spine completeness scoring
    if (url.pathname === "/api/v1/workspace/completeness") {
      return getSpineCompleteness(env, tenantId);
    }

    // Workspace L1 routes (navigation, space, view, hydration manifest) — handled by stream-gateway Hono app
    if (
      url.pathname.startsWith("/api/v1/workspace/cs/") ||
      url.pathname.startsWith("/api/v1/workspace/csm/") ||
      url.pathname.startsWith("/api/v1/workspace/tam/") ||
      url.pathname.startsWith("/api/v1/workspace/success/")
    ) {
      const rewrittenPath = url.pathname.replace("/api", "");
      const rewritten = new Request(`https://bff${rewrittenPath}${url.search ? url.search : ""}`, {
        method: request.method,
        headers: request.headers,
        body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
      });
      return streamGatewayApp.fetch(rewritten, env);
    }

    if (url.pathname === "/api/v1/workspace/navigation" && request.method === "GET") {
      const rewritten = new Request(
        `https://bff/v1/workspace/navigation${url.search ? url.search : ""}`,
        { method: "GET", headers: request.headers }
      );
      return streamGatewayApp.fetch(rewritten, env);
    }
    if (url.pathname.startsWith("/api/v1/workspace/space/") && request.method === "GET") {
      const spaceType =
        url.pathname.replace("/api/v1/workspace/space/", "").split("/")[0] || "personal";
      const rewritten = new Request(
        `https://bff/v1/workspace/space/${spaceType}${url.search ? url.search : ""}`,
        { method: "GET", headers: request.headers }
      );
      return streamGatewayApp.fetch(rewritten, env);
    }
    if (url.pathname.startsWith("/api/v1/workspace/view/") && request.method === "GET") {
      const viewId = url.pathname.replace("/api/v1/workspace/view/", "").split("/")[0] || "";
      if (viewId) {
        const rewritten = new Request(
          `https://bff/v1/workspace/view/${viewId}${url.search ? url.search : ""}`,
          { method: "GET", headers: request.headers }
        );
        return streamGatewayApp.fetch(rewritten, env);
      }
    }
    if (url.pathname === "/api/v1/workspace/hydration/manifest" && request.method === "GET") {
      const rewritten = new Request(
        `https://bff/v1/workspace/hydration/manifest${url.search ? url.search : ""}`,
        { method: "GET", headers: request.headers }
      );
      return streamGatewayApp.fetch(rewritten, env);
    }

    if (url.pathname === "/api/v1/workspace/connectors" && request.method === "GET") {
      return getWorkspaceConnectors(env, tenantId);
    }

    return new Response(
      JSON.stringify({
        error: "Not found",
        message: `No route matches ${url.pathname}`,
        code: "ROUTE_NOT_FOUND",
      }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    if (env.ANALYTICS_DB) {
      ctx.waitUntil(runDailyAggregation(env.ANALYTICS_DB));
    }
  },
};

async function proxyHitlDo(request: Request, env: Env, suffix: string): Promise<Response> {
  const id = env.HITL_GATE.idFromName("global");
  const stub = env.HITL_GATE.get(id);
  const proxiedUrl = `http://hitl${suffix}`;
  const proxied = new Request(proxiedUrl, {
    method: request.method,
    headers: request.headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
  });
  return stub.fetch(proxied);
}

export { HITLGate };

/** Build set of entity types allowed for tenant's domains (Spine-only hardening). When no domains, returns null = allow all. Uses getSpineConfig when industry is set. */
function getAllowedEntityTypesForTenant(
  tenantDomains: string[],
  industry?: string | null
): Set<string> | null {
  if (!tenantDomains?.length) return null;
  const allowed = new Set<string>();
  for (const d of tenantDomains) {
    const config = industry
      ? getSpineConfig(industry, d)
      : (DOMAIN_SPINE_CONFIG as Record<string, { entity_types?: string[] }>)[
          TENANT_DOMAIN_TO_READINESS_KEY[d] || d
        ];
    if (config?.entity_types) for (const et of config.entity_types) allowed.add(et);
  }
  return allowed.size > 0 ? allowed : null;
}

/** Tenant-grown schema from spine_schema_registry (schema grows with syncs; merge with baseline so router picks it up). */
export interface TenantGrownSchema {
  entityTypes: Set<string>;
  fieldsByEntity: Record<string, Set<string>>;
}

async function getTenantGrownSchema(env: Env, tenantId: string): Promise<TenantGrownSchema> {
  const entityTypes = new Set<string>();
  const fieldsByEntity: Record<string, Set<string>> = {};
  if (!tenantId || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY)
    return { entityTypes, fieldsByEntity };
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
    const { data } = await supabase
      .from("spine_schema_registry")
      .select("entity_type, field_path, field_key")
      .eq("tenant_id", tenantId);
    for (const row of data || []) {
      const et = row.entity_type as string;
      const field = (row.field_path as string) || (row.field_key as string);
      if (et) entityTypes.add(et);
      if (et && field) {
        if (!fieldsByEntity[et]) fieldsByEntity[et] = new Set();
        fieldsByEntity[et].add(field);
      }
    }
  } catch {
    // no Supabase or table missing
  }
  return { entityTypes, fieldsByEntity };
}

/** Allowed entity types = baseline (industry × department) ∪ tenant-grown (spine_schema_registry). So when schema grows, router picks it up. */
async function getAllowedEntityTypesForTenantWithGrowth(
  env: Env,
  tenantId: string,
  tenantDomains: string[],
  industry?: string | null
): Promise<Set<string> | null> {
  const baseline = getAllowedEntityTypesForTenant(tenantDomains, industry);
  const grown = await getTenantGrownSchema(env, tenantId);
  if (grown.entityTypes.size === 0) return baseline;
  const merged = new Set<string>(baseline || []);
  for (const et of grown.entityTypes) merged.add(et);
  return merged.size > 0 ? merged : baseline;
}

function getBaselineFieldsByEntity(
  tenantDomains: string[],
  industry?: string | null
): Record<string, Set<string>> {
  const fieldsByEntity: Record<string, Set<string>> = {};
  for (const domain of tenantDomains) {
    const config = industry
      ? getSpineConfig(industry, domain)
      : (DOMAIN_SPINE_CONFIG as Record<string, SpineConfigShape>)[
          TENANT_DOMAIN_TO_READINESS_KEY[domain] || domain
        ];
    if (!config?.priority_fields) continue;
    for (const [entityType, fields] of Object.entries(config.priority_fields)) {
      if (!fieldsByEntity[entityType]) fieldsByEntity[entityType] = new Set();
      for (const field of fields) fieldsByEntity[entityType].add(field);
    }
  }
  return fieldsByEntity;
}

async function getResolvedFieldsByEntityForTenant(
  env: Env,
  tenantId: string,
  tenantDomains: string[],
  industry?: string | null
): Promise<Record<string, string[]>> {
  const baselineFields = getBaselineFieldsByEntity(tenantDomains, industry);
  const grown = await getTenantGrownSchema(env, tenantId);
  for (const [entityType, fieldSet] of Object.entries(grown.fieldsByEntity)) {
    if (!baselineFields[entityType]) baselineFields[entityType] = new Set();
    for (const field of fieldSet) baselineFields[entityType].add(field);
  }
  return Object.fromEntries(
    Object.entries(baselineFields).map(([entityType, fieldSet]) => [
      entityType,
      Array.from(fieldSet).sort(),
    ])
  );
}

interface TenantCapabilityRecord {
  status: string;
  connectedAt?: string;
  provider: string;
  providerWorkspaceId?: string | null;
  capabilities?: {
    auth: boolean;
    webhook: boolean;
    mcp: string[];
    supportedEntities: string[];
  };
}

async function getTenantActiveCapabilities(
  env: Env,
  tenantId: string
): Promise<Record<string, TenantCapabilityRecord>> {
  const capMap: Record<string, TenantCapabilityRecord> = {};

  if (env.CONNECTOR_STATUS) {
    try {
      const prefix = `tenant:${tenantId}:connector:`;
      const listed = await env.CONNECTOR_STATUS.list({ prefix });
      for (const key of listed.keys) {
        const provider = key.name.slice(prefix.length);
        if (!provider) continue;
        const raw = await env.CONNECTOR_STATUS.get(key.name);
        if (!raw) continue;
        try {
          capMap[provider] = JSON.parse(raw) as TenantCapabilityRecord;
        } catch {
          capMap[provider] = { status: "connected", provider };
        }
      }
    } catch {}
  }

  if (Object.keys(capMap).length === 0 && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
      const { data } = await supabase
        .from("connectors")
        .select("provider, status, updated_at")
        .eq("tenant_id", tenantId)
        .eq("status", "connected");

      for (const row of data || []) {
        capMap[row.provider] = {
          status: "connected",
          connectedAt: row.updated_at,
          provider: row.provider,
        };
      }
    } catch {}
  }

  return capMap;
}

async function getWorkspaceConnectors(env: Env, tenantId: string): Promise<Response> {
  try {
    const catalog = getSerializableCatalog();
    const kvCapabilities = await getTenantActiveCapabilities(env, tenantId);

    // Domain-based relevance: read tenant config to score connectors
    const tenantConfig = await getTenantSpineConfigJson(env, tenantId);
    const domains = tenantConfig.domains ?? [];
    const primaryDomain = domains[0] || "";

    const enrichedConnectors = catalog.map((entry) => {
      const kvState = kvCapabilities[entry.id];
      const isConnected = kvState?.status === "connected";
      const relevance = scoreConnectorRelevance(entry, primaryDomain);
      return {
        ...entry,
        status: isConnected ? "connected" : "available",
        connectedAt: kvState?.connectedAt || null,
        relevance,
        supportedCapabilities: {
          auth: true,
          webhook: entry.webhookSupport ?? false,
          mcp: entry.mcpTools ?? [],
          supportedEntities: entry.supportedEntities ?? [],
        },
        capabilities: {
          auth: isConnected,
          webhook: isConnected && (kvState?.capabilities?.webhook ?? entry.webhookSupport ?? false),
          mcp: isConnected ? (kvState?.capabilities?.mcp ?? entry.mcpTools ?? []) : [],
          supportedEntities: entry.supportedEntities ?? [],
        },
      };
    });

    // Sort: connected first, then by relevance (high → low), then alphabetical
    enrichedConnectors.sort((a, b) => {
      if (a.status === "connected" && b.status !== "connected") return -1;
      if (b.status === "connected" && a.status !== "connected") return 1;
      if (a.relevance !== b.relevance) return b.relevance - a.relevance;
      return (a.name || "").localeCompare(b.name || "");
    });

    const connected = enrichedConnectors.filter((c) => c.status === "connected");

    return new Response(
      JSON.stringify({
        connectors: enrichedConnectors,
        summary: {
          total: enrichedConnectors.length,
          connected: connected.length,
          available: enrichedConnectors.length - connected.length,
          totalEntitiesSynced: 0,
        },
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[BFF] getWorkspaceConnectors error:", error);
    return new Response(JSON.stringify({ error: "Failed to load connectors" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// Domain → connector relevance scoring
// Returns 0-100: how relevant a connector is for the tenant's primary domain
const DOMAIN_CONNECTOR_RELEVANCE: Record<string, Record<string, number>> = {
  CUSTOMER_SUCCESS: {
    hubspot: 95,
    salesforce: 95,
    zendesk: 90,
    intercom: 90,
    freshdesk: 85,
    slack: 80,
    gmail: 80,
    google_calendar: 75,
    jira: 60,
    stripe: 70,
    notion: 60,
  },
  SALES: {
    hubspot: 95,
    salesforce: 95,
    pipedrive: 90,
    gmail: 85,
    google_calendar: 85,
    slack: 75,
    linkedin: 80,
    stripe: 70,
    zoom: 75,
    calendly: 80,
  },
  REVOPS: {
    hubspot: 95,
    salesforce: 95,
    stripe: 90,
    razorpay: 85,
    google_analytics: 80,
    gmail: 70,
    slack: 65,
  },
  MARKETING: {
    hubspot: 90,
    google_analytics: 95,
    mailchimp: 90,
    linkedin: 85,
    meta: 85,
    google_ads: 90,
    webflow: 80,
    notion: 70,
    slack: 65,
  },
  BIZOPS: {
    hubspot: 85,
    salesforce: 85,
    slack: 90,
    notion: 85,
    jira: 80,
    asana: 80,
    google_calendar: 80,
    gmail: 80,
    stripe: 75,
    google_analytics: 70,
    monday: 75,
  },
  FINANCE: {
    stripe: 95,
    razorpay: 95,
    quickbooks: 95,
    xero: 90,
    hubspot: 60,
    gmail: 65,
    slack: 60,
  },
  SERVICE: {
    zendesk: 95,
    freshdesk: 95,
    intercom: 90,
    hubspot: 75,
    slack: 80,
    jira: 70,
    gmail: 75,
  },
  PRODUCT_ENGINEERING: {
    jira: 95,
    github: 95,
    gitlab: 90,
    linear: 90,
    slack: 80,
    notion: 75,
    figma: 80,
    sentry: 85,
  },
  IT_ADMIN: { jira: 80, github: 75, slack: 80, pagerduty: 90, datadog: 85, notion: 60 },
  PROCUREMENT: { hubspot: 60, quickbooks: 80, xero: 75, slack: 65, gmail: 65, notion: 60 },
  STUDENT_TEACHER: { google_calendar: 85, notion: 90, slack: 80, gmail: 80, zoom: 85 },
  PERSONAL: { google_calendar: 90, gmail: 85, notion: 85, todoist: 90, slack: 75 },
};

function scoreConnectorRelevance(connector: any, domain: string): number {
  const domainScores = DOMAIN_CONNECTOR_RELEVANCE[domain];
  if (!domainScores) return 50; // default mid-relevance
  const connectorId = (connector.id || "").toLowerCase();
  return domainScores[connectorId] ?? 40; // unknown connectors get low relevance
}

async function getDashboard(env: Env, tenantId: string, domain = ""): Promise<Response> {
  try {
    // Spine-only hardening: resolve tenant_id → tenant Spine config; scope to tenant's domains
    const tenantConfig = await getTenantSpineConfigJson(env, tenantId);
    const tenantDomains = tenantConfig.domains?.length ? tenantConfig.domains : [];
    const effectiveDomain = domain || (tenantDomains.length > 0 ? tenantDomains[0] : "");
    const allowedEntityTypes = await getAllowedEntityTypesForTenantWithGrowth(
      env,
      tenantId,
      tenantDomains,
      tenantConfig.industry
    );
    const qs = effectiveDomain ? `?domain=${effectiveDomain}&limit=50` : "?limit=50";
    const entitiesRes = await env.SPINE.fetch(
      new Request(`https://spine/api/entities${qs}`, { headers: { "x-tenant-id": tenantId } })
    );
    const entitiesData = (await entitiesRes.json()) as { entities?: any[] };
    let entities = entitiesData.entities || [];
    if (allowedEntityTypes) {
      entities = entities.filter((e: any) => allowedEntityTypes.has(e.entity_type || e.type || ""));
    }

    const accounts = entities.filter((e: any) => e.entity_type === "account");
    const opportunities = entities.filter(
      (e: any) => e.entity_type === "opportunity" || e.entity_type === "deal"
    );
    const tasks = entities.filter((e: any) => e.entity_type === "task");
    const tickets = entities.filter((e: any) => e.entity_type === "ticket");
    const engagements = entities.filter((e: any) => e.entity_type === "engagement");
    const risks = entities.filter(
      (e: any) => e.entity_type === "risk_register" || e.entity_type === "risk"
    );
    const insights = entities.filter((e: any) => e.entity_type === "generated_insight");
    const contacts = entities.filter((e: any) => e.entity_type === "contact");

    // Signals from Think
    let signals: any[] = [];
    try {
      const signalsRes = await env.THINK.fetch(
        new Request("https://think/v1/signals", {
          headers: { "x-tenant-id": tenantId },
        })
      );
      const sd = (await signalsRes.json()) as { signals?: any[] };
      signals = sd.signals || [];
    } catch {
      /* non-blocking */
    }

    const totalArr = accounts.reduce((s: number, a: any) => s + (a.arr || a.fields?.arr || 0), 0);
    const avgHealth =
      accounts.length > 0
        ? Math.round(
            accounts.reduce(
              (s: number, a: any) => s + (a.health_score || a.fields?.health_score || 0),
              0
            ) / accounts.length
          )
        : 0;

    return new Response(
      JSON.stringify({
        domain: effectiveDomain || domain || "all",
        tenant_domains: tenantDomains,
        entity_count: entities.length,
        summary: {
          totalAccounts: accounts.length,
          totalContacts: contacts.length,
          totalOpportunities: opportunities.length,
          pipelineValue: opportunities.reduce(
            (s: number, o: any) => s + (o.amount || o.fields?.amount || 0),
            0
          ),
          totalArr: totalArr,
          avgHealthScore: avgHealth,
          winRate: 0,
          forecastQ1: 0,
          quotaQ1: 0,
          closedWonQ1: 0,
        },
        accounts: accounts.slice(0, 20),
        deals: opportunities.slice(0, 20),
        tasks: tasks.slice(0, 10),
        tickets: tickets.slice(0, 10),
        engagements: engagements.slice(0, 10),
        risks: risks.slice(0, 10),
        insights: insights.slice(0, 10),
        signals,
        pipelineByStage: [],
        leaderboard: [],
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

async function getApprovalQueue(env: Env, tenantId: string): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const { data } = await supabase
    .from("actions")
    .select("*, signals(*)")
    .eq("tenant_id", tenantId)
    .eq("status", "pending_approval")
    .order("created_at", { ascending: false });

  return new Response(JSON.stringify({ approvals: data || [] }), {
    headers: { "Content-Type": "application/json" },
  });
}

async function handleApproval(
  body: { action_id: string; decision: "approve" | "deny" },
  env: Env,
  tenantId: string,
  userId: string
): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const newStatus = body.decision === "approve" ? "approved" : "denied";

  const { data, error } = await supabase
    .from("actions")
    .update({
      status: newStatus,
      approved_by: userId,
      approved_at: new Date().toISOString(),
      approval_token: body.decision === "approve" ? crypto.randomUUID() : null,
    })
    .eq("id", body.action_id)
    .eq("tenant_id", tenantId)
    .select()
    .single();

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  // If approved, send to Act queue for execution
  if (body.decision === "approve" && data) {
    await env.ACT_QUEUE.send({
      action_id: data.id,
      tenant_id: tenantId,
      action_type: data.action_type,
      target_tool: data.target_tool,
      payload: data.payload,
      approval_token: data.approval_token,
    });
  }

  // ADJUST: If denied, create a learning signal so Think can adapt
  if (body.decision === "deny" && data) {
    // Write feedback to decision_memory for Think to learn from
    try {
      await supabase.from("decision_memory").insert({
        tenant_id: tenantId,
        summary: `Rejected: ${data.action_type} — user ${userId} denied this recommendation`,
        context: { action_id: data.id, action_type: data.action_type, payload: data.payload },
        outcome: "rejected",
        confidence: 0,
        entity_type: data.payload?.entity_type || null,
        entity_id: data.payload?.entity_id || data.payload?.spine_id || null,
      });
      console.log(`[ADJUST] Learning signal created for rejected action ${data.id}`);
    } catch {
      /* non-blocking */
    }

    // Notify Think service of the rejection (so it can adjust future recommendations)
    if (env.THINK) {
      env.THINK.fetch(
        new Request("http://think/v1/decisions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenantId,
          },
          body: JSON.stringify({
            type: "rejection_feedback",
            action_id: data.id,
            action_type: data.action_type,
            rejected_by: userId,
            reason: (body as any).reason || "No reason provided",
          }),
        })
      ).catch(() => {
        /* non-blocking */
      });
    }
  }

  // Audit log
  await supabase.from("audit_log").insert({
    tenant_id: tenantId,
    user_id: userId,
    action: `action.${body.decision}`,
    entity_id: body.action_id,
    details: { action_type: data?.action_type, decision: body.decision },
    source: "user",
  });

  return new Response(JSON.stringify({ status: newStatus, action: data }), {
    headers: { "Content-Type": "application/json" },
  });
}

async function getApprovalHistory(
  env: Env,
  tenantId: string,
  params: URLSearchParams
): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const status = params.get("status") || "approved"; // 'approved' | 'denied'
  const limit = Math.min(parseInt(params.get("limit") || "50", 10) || 50, 100);

  const { data } = await supabase
    .from("actions")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("status", status)
    .order("approved_at", { ascending: false })
    .limit(limit);

  return new Response(JSON.stringify({ items: data || [] }), {
    headers: { "Content-Type": "application/json" },
  });
}

async function getAuditLog(env: Env, tenantId: string, params: URLSearchParams): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const limit = parseInt(params.get("limit") || "50");
  const { data } = await supabase
    .from("audit_log")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(limit);

  return new Response(JSON.stringify({ entries: data || [] }), {
    headers: { "Content-Type": "application/json" },
  });
}

// Domain → entity types that matter for that department
const DOMAIN_SPINE_CONFIG: Record<
  string,
  { entity_types: string[]; priority_fields: Record<string, string[]> }
> = {
  REVOPS: {
    entity_types: [
      "account",
      "opportunity",
      "contact",
      "activity",
      "campaign",
      "pipeline_stage",
      "forecast",
      "quota",
      "territory",
      "comp_plan",
      "revenue_metric",
      "attribution",
      "segment_rule",
      "generated_insight",
    ],
    priority_fields: {
      account: [
        "arr",
        "mrr",
        "segment",
        "region",
        "industry",
        "lifecycle_stage",
        "owner_id",
        "health_score",
      ],
      opportunity: [
        "amount",
        "stage",
        "probability",
        "close_date",
        "forecast_category",
        "owner_id",
        "source",
        "type",
        "days_in_stage",
        "next_step",
        "competitor",
        "weighted_amount",
        "pipeline_id",
        "created_date",
        "last_activity_date",
      ],
      pipeline_stage: [
        "stage_name",
        "stage_order",
        "conversion_rate",
        "avg_days_in_stage",
        "deal_count",
        "total_value",
      ],
      forecast: [
        "period",
        "committed",
        "best_case",
        "pipeline",
        "closed",
        "gap_to_target",
        "confidence",
        "owner_id",
      ],
      quota: [
        "period",
        "target_amount",
        "attained_amount",
        "attainment_percent",
        "owner_id",
        "territory_id",
      ],
      territory: [
        "territory_name",
        "region",
        "account_count",
        "total_arr",
        "owner_id",
        "quota_target",
      ],
      comp_plan: ["plan_name", "plan_type", "base_salary", "ote", "accelerators", "effective_date"],
      revenue_metric: [
        "metric_name",
        "metric_type",
        "current_value",
        "target_value",
        "trend",
        "period",
        "segment",
        "threshold_warning",
        "threshold_critical",
      ],
      attribution: [
        "channel",
        "source",
        "medium",
        "first_touch_revenue",
        "multi_touch_revenue",
        "campaign_id",
        "conversion_count",
      ],
      campaign: [
        "budget",
        "actual_cost",
        "channel",
        "roi",
        "pipeline_generated",
        "leads_generated",
        "conversion_rate",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_metric",
        "linked_opportunity",
      ],
    },
  },
  CUSTOMER_SUCCESS: {
    entity_types: [
      "account",
      "contact",
      "success_plan",
      "ticket",
      "engagement",
      "contract",
      "people_team",
      "business_context",
      "strategic_objective",
      "capability",
      "value_stream",
      "api_portfolio",
      "platform_health_metric",
      "initiative",
      "risk_register",
      "stakeholder_outcome",
      "generated_insight",
      "task",
    ],
    priority_fields: {
      account: [
        "health_score",
        "health_score_trend",
        "health_score_change",
        "renewal_risk_level",
        "arr",
        "acv",
        "csm_narrative",
        "contract_type",
        "contract_start_date",
        "contract_end_date",
        "renewal_date",
        "days_to_renewal",
        "executive_sponsor_customer",
        "executive_sponsor_mulesoft",
        "customer_annual_revenue",
        "employee_count",
        "geography",
        "industry_vertical",
        "industry_sub_sector",
        "engagement_cadence",
        "last_engagement_date",
        "next_engagement_due",
      ],
      people_team: [
        "accounts_assigned",
        "account_count",
        "total_arr_managed",
        "avg_health_score",
        "at_risk_account_count",
      ],
      business_context: [
        "business_model",
        "market_position",
        "operating_environment",
        "key_business_challenges",
        "strategic_priorities",
        "digital_maturity",
        "it_complexity_score",
        "legacy_system_count",
        "cloud_strategy",
        "data_classification",
      ],
      strategic_objective: [
        "strategic_pillar",
        "objective_name",
        "business_driver",
        "quantified_goal",
        "target_date",
        "business_value_usd",
        "relevance",
        "status",
        "progress_percent",
        "health_indicator",
        "linked_capabilities",
        "linked_value_streams",
        "linked_initiatives",
      ],
      capability: [
        "capability_domain",
        "current_maturity",
        "target_maturity",
        "maturity_gap",
        "gap_status",
        "investment_required",
        "priority",
        "implementation_status",
        "business_impact_status",
      ],
      value_stream: [
        "business_process",
        "integration_endpoints",
        "apis_consumed",
        "annual_transaction_volume",
        "cycle_time_baseline",
        "cycle_time_current",
        "cycle_time_target",
        "cycle_time_reduction",
        "total_business_value",
        "customer_satisfaction",
        "operational_risk_level",
      ],
      api_portfolio: [
        "api_type",
        "monthly_transactions",
        "avg_response_time",
        "sla_target",
        "sla_compliance",
        "error_rate",
        "uptime",
        "business_criticality",
        "health_status",
      ],
      platform_health_metric: [
        "metric_category",
        "metric_type",
        "current_value",
        "target_value",
        "threshold_warning",
        "threshold_critical",
        "health_status",
        "trend_is_good",
      ],
      initiative: [
        "initiative_type",
        "priority",
        "phase",
        "status",
        "investment_amount",
        "expected_annual_benefit",
        "expected_payback_months",
        "realized_annual_benefit",
        "success_criteria",
        "blockers",
        "days_overdue",
      ],
      risk_register: [
        "risk_category",
        "impact",
        "impact_score",
        "probability",
        "probability_score",
        "risk_score",
        "risk_level",
        "mitigation_strategy",
        "mitigation_initiative",
        "target_resolution_date",
        "status",
      ],
      stakeholder_outcome: [
        "stakeholder_type",
        "outcome_statement",
        "success_metric",
        "baseline_value",
        "current_value",
        "target_value",
        "target_achievement_percent",
        "status",
      ],
      engagement: [
        "engagement_type",
        "attendees_customer",
        "customer_seniority",
        "topics_discussed",
        "action_items",
        "sentiment",
        "relationship_depth_score",
        "next_steps",
      ],
      success_plan: [
        "executive_summary",
        "plan_period",
        "plan_status",
        "strategic_objectives_count",
        "key_initiatives",
        "top_3_risks",
        "next_qbr_date",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_metric",
        "linked_risk",
        "linked_initiative",
        "linked_objective",
      ],
      ticket: ["severity", "priority", "category", "resolved_at", "status"],
      contract: ["end_date", "auto_renew", "value", "payment_terms"],
      task: ["linked_risk", "linked_initiative", "source", "external_task_id"],
    },
  },
  SALES: {
    entity_types: [
      "account",
      "contact",
      "opportunity",
      "activity",
      "engagement",
      "lead",
      "pipeline_stage",
      "quote",
      "territory",
      "sales_sequence",
      "call_log",
      "email_sequence",
      "competitor_intel",
      "generated_insight",
    ],
    priority_fields: {
      account: [
        "arr",
        "mrr",
        "segment",
        "industry",
        "owner_id",
        "last_activity_date",
        "account_tier",
      ],
      contact: [
        "title",
        "linkedin_url",
        "phone",
        "decision_maker",
        "buying_role",
        "engagement_score",
        "last_contacted",
        "preferred_channel",
      ],
      opportunity: [
        "amount",
        "stage",
        "probability",
        "close_date",
        "source",
        "type",
        "next_step",
        "competitor",
        "champion_contact",
        "decision_date",
        "days_in_stage",
      ],
      lead: [
        "lead_source",
        "lead_score",
        "status",
        "qualification_date",
        "conversion_date",
        "icp_match_score",
      ],
      quote: ["quote_amount", "discount_percent", "valid_until", "status", "version", "line_items"],
      sales_sequence: [
        "sequence_name",
        "step_count",
        "enrolled_count",
        "reply_rate",
        "meeting_rate",
      ],
      call_log: ["duration", "outcome", "sentiment", "next_action", "recording_url"],
      competitor_intel: [
        "competitor_name",
        "strength",
        "weakness",
        "win_rate_against",
        "common_objections",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_opportunity",
        "linked_contact",
      ],
    },
  },
  MARKETING: {
    entity_types: [
      "campaign",
      "contact",
      "account",
      "engagement",
      "lead",
      "landing_page",
      "email_campaign",
      "social_post",
      "content_asset",
      "attribution_touchpoint",
      "ab_test",
      "audience_segment",
      "marketing_metric",
      "generated_insight",
    ],
    priority_fields: {
      campaign: [
        "budget",
        "actual_cost",
        "channel",
        "target_audience",
        "roi",
        "leads_generated",
        "pipeline_generated",
        "conversion_rate",
        "start_date",
        "end_date",
        "status",
        "campaign_type",
      ],
      lead: [
        "lead_source",
        "lead_score",
        "status",
        "mql_date",
        "sql_date",
        "lifecycle_stage",
        "utm_source",
        "utm_medium",
      ],
      landing_page: [
        "url",
        "visitors",
        "conversions",
        "conversion_rate",
        "bounce_rate",
        "avg_time_on_page",
      ],
      email_campaign: [
        "subject",
        "send_count",
        "open_rate",
        "click_rate",
        "unsubscribe_rate",
        "revenue_attributed",
      ],
      social_post: ["platform", "engagement_rate", "impressions", "clicks", "shares", "sentiment"],
      content_asset: [
        "asset_type",
        "title",
        "downloads",
        "views",
        "leads_generated",
        "funnel_stage",
      ],
      attribution_touchpoint: [
        "channel",
        "source",
        "medium",
        "weight",
        "revenue_attributed",
        "model_type",
      ],
      ab_test: ["test_name", "variant_a", "variant_b", "winner", "confidence", "lift_percent"],
      audience_segment: ["segment_name", "size", "criteria", "engagement_rate", "conversion_rate"],
      marketing_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "period",
        "cac",
        "ltv_cac_ratio",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_campaign",
        "linked_segment",
      ],
    },
  },
  PRODUCT_ENGINEERING: {
    entity_types: [
      "task",
      "note",
      "activity",
      "user",
      "feature",
      "bug",
      "sprint",
      "release",
      "incident",
      "repository",
      "pull_request",
      "deployment",
      "feedback",
      "roadmap_item",
      "engineering_metric",
      "generated_insight",
    ],
    priority_fields: {
      task: [
        "priority",
        "status",
        "assigned_to",
        "due_date",
        "story_points",
        "sprint_id",
        "labels",
      ],
      feature: [
        "feature_name",
        "status",
        "priority",
        "effort_estimate",
        "business_value",
        "owner",
        "target_release",
      ],
      bug: [
        "severity",
        "priority",
        "status",
        "assigned_to",
        "affected_version",
        "steps_to_reproduce",
        "resolution",
      ],
      sprint: [
        "sprint_name",
        "start_date",
        "end_date",
        "velocity",
        "committed_points",
        "completed_points",
        "burndown",
      ],
      release: [
        "version",
        "release_date",
        "features_count",
        "bugs_fixed",
        "status",
        "rollback_plan",
      ],
      incident: [
        "severity",
        "status",
        "title",
        "description",
        "affected_services",
        "detected_at",
        "resolved_at",
        "mttr_minutes",
        "root_cause",
        "postmortem_url",
      ],
      repository: [
        "repo_name",
        "language",
        "open_prs",
        "open_issues",
        "last_commit",
        "coverage_percent",
      ],
      pull_request: [
        "title",
        "author",
        "status",
        "review_count",
        "lines_changed",
        "cycle_time_hours",
      ],
      deployment: [
        "environment",
        "version",
        "status",
        "deployed_by",
        "deployed_at",
        "rollback_available",
      ],
      feedback: ["source", "category", "sentiment", "feature_request", "priority", "votes"],
      roadmap_item: [
        "title",
        "quarter",
        "theme",
        "status",
        "confidence",
        "business_impact",
        "effort",
      ],
      engineering_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "deploy_frequency",
        "lead_time",
        "mttr",
        "change_failure_rate",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_incident",
        "linked_feature",
      ],
    },
  },
  FINANCE: {
    entity_types: [
      "invoice",
      "contract",
      "account",
      "opportunity",
      "expense",
      "budget",
      "revenue_entry",
      "payment",
      "tax_filing",
      "financial_report",
      "vendor",
      "cost_center",
      "forecast_entry",
      "compliance_item",
      "generated_insight",
    ],
    priority_fields: {
      invoice: [
        "invoice_number",
        "amount",
        "currency",
        "status",
        "due_date",
        "paid_date",
        "payment_method",
        "line_items",
        "tax_amount",
        "discount",
        "aging_bucket",
      ],
      contract: [
        "value",
        "payment_terms",
        "start_date",
        "end_date",
        "auto_renew",
        "billing_frequency",
      ],
      account: [
        "arr",
        "mrr",
        "ltv",
        "cac",
        "payment_status",
        "credit_limit",
        "outstanding_balance",
      ],
      expense: [
        "category",
        "amount",
        "currency",
        "vendor",
        "approved_by",
        "receipt_url",
        "cost_center",
        "budget_id",
      ],
      budget: [
        "budget_name",
        "period",
        "allocated_amount",
        "spent_amount",
        "remaining",
        "utilization_percent",
        "department",
      ],
      revenue_entry: ["amount", "type", "period", "recognized", "deferred", "source", "segment"],
      payment: ["amount", "method", "status", "processed_date", "reference", "gateway", "fees"],
      tax_filing: [
        "filing_type",
        "period",
        "amount",
        "status",
        "due_date",
        "filed_date",
        "jurisdiction",
      ],
      financial_report: [
        "report_type",
        "period",
        "revenue",
        "expenses",
        "net_income",
        "cash_flow",
        "generated_at",
      ],
      vendor: [
        "vendor_name",
        "category",
        "contract_value",
        "payment_terms",
        "rating",
        "risk_level",
      ],
      cost_center: ["center_name", "department", "budget_allocated", "budget_spent", "headcount"],
      forecast_entry: [
        "period",
        "type",
        "projected_amount",
        "confidence",
        "assumptions",
        "scenario",
      ],
      compliance_item: [
        "regulation",
        "requirement",
        "status",
        "due_date",
        "owner",
        "evidence_url",
        "last_audit",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_metric",
        "linked_budget",
      ],
    },
  },
  SERVICE: {
    entity_types: [
      "ticket",
      "contact",
      "account",
      "engagement",
      "sla_policy",
      "knowledge_article",
      "csat_survey",
      "escalation",
      "queue",
      "agent_performance",
      "service_metric",
      "generated_insight",
    ],
    priority_fields: {
      ticket: [
        "severity",
        "priority",
        "category",
        "subcategory",
        "status",
        "channel",
        "assigned_to",
        "first_response_time",
        "resolution_time",
        "resolved_at",
        "customer_sentiment",
        "escalated",
        "reopen_count",
        "tags",
      ],
      sla_policy: [
        "policy_name",
        "priority_level",
        "first_response_target",
        "resolution_target",
        "breach_count",
        "compliance_percent",
      ],
      knowledge_article: [
        "title",
        "category",
        "views",
        "helpfulness_rating",
        "linked_tickets",
        "status",
        "last_updated",
      ],
      csat_survey: ["score", "response_text", "ticket_id", "agent_id", "channel", "submitted_at"],
      escalation: [
        "ticket_id",
        "escalation_level",
        "reason",
        "escalated_to",
        "escalated_at",
        "resolved_at",
        "outcome",
      ],
      queue: [
        "queue_name",
        "ticket_count",
        "avg_wait_time",
        "oldest_ticket_age",
        "agents_online",
        "utilization",
      ],
      agent_performance: [
        "agent_id",
        "tickets_resolved",
        "avg_resolution_time",
        "csat_avg",
        "first_contact_resolution_rate",
        "tickets_escalated",
        "period",
      ],
      service_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "avg_handle_time",
        "first_response_time",
        "resolution_rate",
        "backlog_count",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_ticket",
        "linked_queue",
      ],
    },
  },
  PROCUREMENT: {
    entity_types: [
      "vendor",
      "contract",
      "purchase_order",
      "invoice",
      "spend_category",
      "renewal_tracker",
      "savings_initiative",
      "approval_request",
      "compliance_check",
      "procurement_metric",
      "generated_insight",
    ],
    priority_fields: {
      vendor: [
        "vendor_name",
        "category",
        "tier",
        "contract_value",
        "payment_terms",
        "performance_score",
        "risk_level",
        "diversity_status",
        "sla_compliance",
      ],
      contract: [
        "contract_type",
        "value",
        "start_date",
        "end_date",
        "auto_renew",
        "notice_period",
        "owner",
      ],
      purchase_order: [
        "po_number",
        "vendor_id",
        "amount",
        "status",
        "requested_by",
        "approved_by",
        "delivery_date",
      ],
      spend_category: [
        "category_name",
        "budget_allocated",
        "actual_spend",
        "variance",
        "vendor_count",
        "period",
      ],
      renewal_tracker: [
        "contract_id",
        "vendor_name",
        "renewal_date",
        "days_to_renewal",
        "current_value",
        "proposed_value",
        "risk_level",
        "action_required",
        "owner",
      ],
      savings_initiative: [
        "initiative_name",
        "category",
        "target_savings",
        "realized_savings",
        "status",
        "owner",
        "timeline",
      ],
      approval_request: [
        "request_type",
        "amount",
        "vendor",
        "status",
        "requested_by",
        "approved_by",
        "urgency",
      ],
      compliance_check: [
        "vendor_id",
        "check_type",
        "status",
        "last_checked",
        "next_due",
        "findings",
      ],
      procurement_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "cost_avoidance",
        "cycle_time_days",
        "on_time_delivery_rate",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_vendor",
        "linked_contract",
      ],
    },
  },
  IT_ADMIN: {
    entity_types: [
      "system",
      "device",
      "user",
      "incident",
      "change_request",
      "vulnerability",
      "backup",
      "certificate",
      "network_device",
      "license",
      "it_metric",
      "generated_insight",
    ],
    priority_fields: {
      system: [
        "system_name",
        "type",
        "environment",
        "status",
        "uptime_percent",
        "owner",
        "criticality",
        "last_patched",
        "version",
        "dependencies",
      ],
      device: [
        "device_name",
        "type",
        "os",
        "status",
        "assigned_to",
        "last_seen",
        "compliance_status",
        "serial_number",
      ],
      incident: [
        "severity",
        "status",
        "title",
        "affected_systems",
        "detected_at",
        "resolved_at",
        "mttr",
        "root_cause",
      ],
      change_request: [
        "title",
        "type",
        "priority",
        "status",
        "risk_level",
        "scheduled_date",
        "approved_by",
        "rollback_plan",
      ],
      vulnerability: [
        "cve_id",
        "severity",
        "affected_systems",
        "status",
        "patch_available",
        "exploitability",
        "remediation_deadline",
      ],
      backup: [
        "system_name",
        "backup_type",
        "last_backup",
        "status",
        "size_gb",
        "retention_days",
        "recovery_tested",
      ],
      certificate: [
        "domain",
        "issuer",
        "expiry_date",
        "days_to_expiry",
        "status",
        "auto_renew",
        "key_algorithm",
      ],
      network_device: [
        "device_name",
        "type",
        "ip_address",
        "status",
        "firmware_version",
        "throughput",
        "error_rate",
      ],
      license: [
        "software_name",
        "license_type",
        "total_seats",
        "used_seats",
        "utilization_percent",
        "renewal_date",
        "annual_cost",
      ],
      it_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "uptime_sla",
        "mean_time_to_detect",
        "mean_time_to_resolve",
        "patch_compliance",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_system",
        "linked_vulnerability",
      ],
    },
  },
  STUDENT_TEACHER: {
    entity_types: [
      "student",
      "course",
      "assignment",
      "grade",
      "attendance",
      "discussion",
      "project",
      "learning_objective",
      "intervention",
      "student_metric",
      "generated_insight",
    ],
    priority_fields: {
      student: [
        "student_name",
        "enrollment_status",
        "grade_level",
        "gpa",
        "attendance_rate",
        "at_risk",
        "advisor",
        "program",
        "cohort",
        "engagement_score",
      ],
      course: [
        "course_name",
        "instructor",
        "enrollment_count",
        "avg_grade",
        "completion_rate",
        "semester",
        "credits",
      ],
      assignment: [
        "title",
        "course_id",
        "due_date",
        "status",
        "avg_score",
        "submissions",
        "late_submissions",
      ],
      grade: [
        "student_id",
        "course_id",
        "assignment_id",
        "score",
        "grade_letter",
        "feedback",
        "graded_at",
      ],
      attendance: ["student_id", "course_id", "date", "status", "excused", "consecutive_absences"],
      learning_objective: [
        "objective",
        "course_id",
        "mastery_level",
        "assessment_count",
        "avg_score",
        "status",
      ],
      intervention: [
        "student_id",
        "type",
        "reason",
        "status",
        "assigned_to",
        "start_date",
        "progress",
        "outcome",
        "follow_up_date",
      ],
      student_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "retention_rate",
        "satisfaction_score",
        "placement_rate",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_student",
        "linked_course",
      ],
    },
  },
  BIZOPS: {
    entity_types: [
      "account",
      "contact",
      "opportunity",
      "task",
      "campaign",
      "activity",
      "project",
      "workflow",
      "kpi",
      "okr",
      "cross_dept_initiative",
      "resource_allocation",
      "ops_metric",
      "generated_insight",
    ],
    priority_fields: {
      project: [
        "project_name",
        "status",
        "owner",
        "start_date",
        "end_date",
        "budget",
        "progress_percent",
        "department",
      ],
      workflow: [
        "workflow_name",
        "status",
        "trigger",
        "steps_count",
        "executions",
        "success_rate",
        "avg_duration",
      ],
      kpi: [
        "kpi_name",
        "current_value",
        "target_value",
        "trend",
        "owner",
        "department",
        "frequency",
      ],
      okr: [
        "objective",
        "key_results",
        "owner",
        "period",
        "progress_percent",
        "confidence",
        "status",
      ],
      cross_dept_initiative: [
        "initiative_name",
        "departments",
        "sponsor",
        "budget",
        "status",
        "impact_score",
        "timeline",
        "blockers",
        "dependencies",
      ],
      resource_allocation: [
        "resource_name",
        "department",
        "allocation_percent",
        "project_id",
        "period",
        "utilization",
      ],
      ops_metric: [
        "metric_name",
        "current_value",
        "target_value",
        "trend",
        "department",
        "frequency",
        "data_source",
      ],
      generated_insight: [
        "insight_text",
        "recommended_action",
        "status",
        "linked_kpi",
        "linked_project",
      ],
    },
  },
  PERSONAL: {
    entity_types: [
      "task",
      "note",
      "activity",
      "calendar_event",
      "bookmark",
      "goal",
      "daily_reflection",
    ],
    priority_fields: {
      task: ["priority", "status", "due_date", "category", "energy_level"],
      goal: ["goal_name", "target_date", "progress_percent", "category", "milestones"],
      daily_reflection: ["date", "wins", "challenges", "energy_level", "focus_score", "gratitude"],
      calendar_event: [
        "title",
        "start_time",
        "end_time",
        "attendees",
        "meeting_type",
        "action_items",
      ],
    },
  },
};

// ─── Balanced 5 departments × spine for every industry & department ───────────
/** Five departments with full Spine coverage for every industry (12 departments total; these 5 are first-class). */
/** Map tenant department IDs (12) to DOMAIN_SPINE_CONFIG keys. */
const DEPARTMENT_TO_CONFIG_KEY: Record<string, string> = {
  SALES: "SALES",
  MARKETING: "MARKETING",
  REVOPS: "REVOPS",
  CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
  SUPPORT: "SERVICE",
  ENGINEERING: "PRODUCT_ENGINEERING",
  PRODUCT: "PRODUCT_ENGINEERING",
  FINANCE: "FINANCE",
  LEGAL: "BIZOPS",
  HR: "BIZOPS",
  SUPPLY_CHAIN: "PROCUREMENT",
  SERVICE_OPS: "SERVICE",
  // Legacy/alias
  CSM: "CUSTOMER_SUCCESS",
  PROJECTS: "BIZOPS",
};

/** Industry base: extra entity types and optional field overrides per vertical (Spine = f(industry, department)). */
const INDUSTRY_SPINE_BASE: Record<
  string,
  { entity_types_extra?: string[]; priority_fields_override?: Record<string, string[]> }
> = {
  SAAS_TECH: {},
  PROFESSIONAL_SERVICES: { entity_types_extra: ["contract", "project", "timesheet"] },
  HEALTHCARE: {
    entity_types_extra: ["contract", "compliance_item", "patient_encounter"],
    priority_fields_override: {
      account: ["hipaa_status", "compliance_score", "contract_value"],
      contract: ["value", "start_date", "end_date", "hipaa_baa", "renewal_date"],
    },
  },
  EDUCATION: { entity_types_extra: ["student", "course", "enrollment"] },
  MANUFACTURING: { entity_types_extra: ["work_order", "supplier", "inventory_snapshot"] },
  AUTOMOTIVE: { entity_types_extra: ["vehicle", "part", "warranty"] },
  RETAIL_COMMERCE: { entity_types_extra: ["order", "inventory", "sku"] },
  FINANCIAL_SERVICES: {
    entity_types_extra: ["compliance_item", "risk_assessment"],
    priority_fields_override: { account: ["kyc_status", "risk_tier", "regulatory_region"] },
  },
  LOGISTICS: { entity_types_extra: ["shipment", "carrier", "warehouse"] },
  MEDIA: { entity_types_extra: ["content_asset", "license", "royalty"] },
  PUBLIC_SECTOR: {
    entity_types_extra: ["compliance_item", "contract", "grant"],
    priority_fields_override: {
      account: ["contract_value", "procurement_stage", "compliance_status"],
    },
  },
};

type SpineConfigShape = { entity_types: string[]; priority_fields: Record<string, string[]> };

/** Normalize legacy onboarding domain/department ids into the canonical 12-department IDs. */
function normalizeDepartmentId(raw: string | null | undefined): string {
  const value = (raw || "").trim();
  if (!value) return "SALES";

  const aliases: Record<string, string> = {
    // Legacy onboarding ids
    CS: "CUSTOMER_SUCCESS",
    GENERAL: "BIZOPS",
    OPERATIONS: "BIZOPS",
    // Common shortcuts
    CSM: "CUSTOMER_SUCCESS",
    PM: "PRODUCT",
    TECH: "ENGINEERING",
    // Already-canonical keys
    SALES: "SALES",
    MARKETING: "MARKETING",
    REVOPS: "REVOPS",
    CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
    SUPPORT: "SUPPORT",
    ENGINEERING: "ENGINEERING",
    PRODUCT: "PRODUCT",
    FINANCE: "FINANCE",
    LEGAL: "LEGAL",
    HR: "HR",
    SUPPLY_CHAIN: "SUPPLY_CHAIN",
    SERVICE_OPS: "SERVICE_OPS",
    BIZOPS: "BIZOPS",
  };

  return aliases[value] || value;
}

/** Composable Spine config for every (industry, department). Industry = resource type; department = trait. */
function getSpineConfig(industry: string | null | undefined, department: string): SpineConfigShape {
  const configKey = DEPARTMENT_TO_CONFIG_KEY[department] || department;
  const base =
    (DOMAIN_SPINE_CONFIG as Record<string, SpineConfigShape>)[configKey] ||
    DOMAIN_SPINE_CONFIG.BIZOPS;
  const industryProfile = industry ? INDUSTRY_SPINE_BASE[industry] : undefined;
  if (!industryProfile) return base;

  const entity_types = [...base.entity_types];
  if (industryProfile.entity_types_extra?.length) {
    for (const e of industryProfile.entity_types_extra) {
      if (!entity_types.includes(e)) entity_types.push(e);
    }
  }
  const priority_fields = { ...base.priority_fields };
  if (industryProfile.priority_fields_override) {
    for (const [entityType, fields] of Object.entries(industryProfile.priority_fields_override)) {
      priority_fields[entityType] = [...(priority_fields[entityType] || []), ...fields];
    }
  }
  return { entity_types, priority_fields };
}

/**
 * Organic capability descriptions - NO entity_type names exposed to frontend.
 * Maps internal entity types to user-friendly capability descriptions.
 */
const ORGANIC_CAPABILITY_MAP: Record<
  string,
  Array<{ id: string; title: string; description: string }>
> = {
  CUSTOMER_SUCCESS: [
    {
      id: "accounts",
      title: "Account Management",
      description: "Track customer health, renewal dates, and expansion opportunities",
    },
    {
      id: "support",
      title: "Support Operations",
      description: "Manage tickets, SLAs, and customer conversations",
    },
    {
      id: "engagement",
      title: "Engagement Tracking",
      description: "Monitor customer interactions and success plans",
    },
    {
      id: "risks",
      title: "Risk & Renewal Management",
      description: "Identify at-risk accounts and renewal opportunities",
    },
  ],
  SALES: [
    {
      id: "pipeline",
      title: "Pipeline Management",
      description: "Track deals, stages, and forecast accuracy",
    },
    {
      id: "accounts",
      title: "Account Intelligence",
      description: "Manage prospects, contacts, and account hierarchies",
    },
    {
      id: "activities",
      title: "Activity & Outreach",
      description: "Log calls, emails, and sales sequences",
    },
    {
      id: "territory",
      title: "Territory & Quota",
      description: "Manage territories, quotas, and compensation",
    },
  ],
  REVOPS: [
    {
      id: "forecast",
      title: "Revenue Forecasting",
      description: "Predict revenue with pipeline and historical data",
    },
    {
      id: "attribution",
      title: "Attribution & Analytics",
      description: "Track what drives revenue across channels",
    },
    {
      id: "process",
      title: "Process Optimization",
      description: "Identify bottlenecks and optimize workflows",
    },
    {
      id: "planning",
      title: "Strategic Planning",
      description: "Align teams with quotas, territories, and goals",
    },
  ],
  MARKETING: [
    {
      id: "campaigns",
      title: "Campaign Management",
      description: "Plan, execute, and measure marketing campaigns",
    },
    {
      id: "leads",
      title: "Lead Generation",
      description: "Capture and nurture leads through the funnel",
    },
    {
      id: "content",
      title: "Content & Assets",
      description: "Manage content performance and asset library",
    },
    {
      id: "analytics",
      title: "Marketing Analytics",
      description: "Track attribution, ROI, and channel performance",
    },
  ],
  PRODUCT_ENGINEERING: [
    {
      id: "delivery",
      title: "Delivery Management",
      description: "Track sprints, releases, and roadmaps",
    },
    {
      id: "quality",
      title: "Quality & Bugs",
      description: "Manage incidents, bugs, and quality metrics",
    },
    {
      id: "engineering",
      title: "Engineering Operations",
      description: "Monitor repos, deployments, and performance",
    },
    { id: "feedback", title: "Feedback Loop", description: "Collect and act on customer feedback" },
  ],
  FINANCE: [
    {
      id: "revenue",
      title: "Revenue Operations",
      description: "Track invoices, payments, and revenue recognition",
    },
    {
      id: "expenses",
      title: "Expense Management",
      description: "Manage budgets, expenses, and cost centers",
    },
    {
      id: "reporting",
      title: "Financial Reporting",
      description: "Generate reports and compliance documentation",
    },
    { id: "vendors", title: "Vendor Management", description: "Track vendor contracts and spend" },
  ],
  SERVICE: [
    {
      id: "tickets",
      title: "Ticket Management",
      description: "Handle support tickets and case resolution",
    },
    {
      id: "knowledge",
      title: "Knowledge Base",
      description: "Build and maintain self-service resources",
    },
    {
      id: "quality",
      title: "Service Quality",
      description: "Monitor SLAs, CSAT, and team performance",
    },
    {
      id: "operations",
      title: "Service Operations",
      description: "Optimize queues, escalations, and workflows",
    },
  ],
  PROCUREMENT: [
    {
      id: "vendors",
      title: "Vendor Management",
      description: "Manage supplier relationships and contracts",
    },
    {
      id: "purchasing",
      title: "Purchasing & POs",
      description: "Track purchase orders and approvals",
    },
    { id: "spend", title: "Spend Analysis", description: "Monitor spend categories and savings" },
    {
      id: "renewals",
      title: "Renewal Tracking",
      description: "Manage contract renewals and negotiations",
    },
  ],
  BIZOPS: [
    {
      id: "strategy",
      title: "Strategic Planning",
      description: "Align initiatives, OKRs, and resources",
    },
    {
      id: "projects",
      title: "Project Management",
      description: "Track cross-functional projects and deliverables",
    },
    {
      id: "reporting",
      title: "Operations Reporting",
      description: "Build dashboards and operational metrics",
    },
    {
      id: "coordination",
      title: "Cross-Functional Coordination",
      description: "Align teams and remove blockers",
    },
  ],
};

/**
 * Get schema template for onboarding preview.
 * Returns ORGANIC capabilities (user-friendly descriptions), NOT entity_type names.
 * PRINCIPLE: Schema is Backend IP - Frontend NEVER sees entity_type or field names.
 */
async function getSchemaTemplate(
  env: Env,
  tenantId: string,
  params: URLSearchParams
): Promise<Response> {
  const rawDepartment = params.get("department") || params.get("dept") || params.get("domain");
  const rawIndustry = params.get("industry");

  let department = normalizeDepartmentId(rawDepartment);
  let industry: string | null | undefined = rawIndustry ? rawIndustry.trim() : null;

  // Fallback to tenant config when query params aren't provided.
  if (!rawDepartment || !rawDepartment.trim() || !industry) {
    try {
      const tenantConfig = tenantId ? await getTenantSpineConfigJson(env, tenantId) : null;
      if (!rawDepartment || !rawDepartment.trim()) {
        const first = tenantConfig?.domains?.[0];
        if (first) department = normalizeDepartmentId(first);
      }
      if (!industry) {
        industry = tenantConfig?.industry ?? null;
      }
    } catch {
      /* ignore */
    }
  }

  // Get internal config (entity_types) - Backend IP, NOT exposed to frontend
  const configKey = DEPARTMENT_TO_CONFIG_KEY[department] || department;
  const config = getSpineConfig(industry, department);

  // Return ORGANIC capabilities - user-friendly descriptions
  // Frontend sees: "Account Management", "Pipeline Management"
  // Backend knows: entity_types = ["account", "opportunity", ...]
  const capabilities = ORGANIC_CAPABILITY_MAP[configKey] || ORGANIC_CAPABILITY_MAP.BIZOPS;

  return new Response(
    JSON.stringify({
      department,
      industry: industry ?? null,
      configKey,
      capabilities, // ORGANIC - NO entity_type names
      // NOTE: entity_types and priority_fields are Backend IP - NOT exposed
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}

async function initializeAdaptiveSpine(
  env: Env,
  tenantId: string,
  request: Request
): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const domain = body.domain || "BIZOPS";
  const department = normalizeDepartmentId(body.department || domain);
  const connectors = body.connectors || {};
  const industry =
    body.industry ?? (tenantId ? (await getTenantSpineConfigJson(env, tenantId)).industry : null);
  const config = getSpineConfig(industry, department);
  const correlationId = request.headers.get("x-correlation-id") || crypto.randomUUID();

  const connectorSelections = Array.isArray(connectors)
    ? connectors
    : typeof connectors === "object" && connectors !== null
      ? Object.entries(connectors).flatMap(([key, value]) => {
          if (value === true) {
            return [{ provider: key, entityTypes: config.entity_types, flowType: "A" }];
          }
          if (typeof value === "string" && value.trim().length > 0) {
            return [{ provider: value.trim(), entityTypes: config.entity_types, flowType: "A" }];
          }
          return [];
        })
      : [];

  const normalizedConnectors = connectorSelections.map((connector: any) => ({
    provider: connector.provider,
    entityTypes:
      Array.isArray(connector.entityTypes) && connector.entityTypes.length > 0
        ? connector.entityTypes
        : config.entity_types,
    flowType: connector.flowType || "A",
  }));

  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    // ── Provision Supabase tables for this tenant's resolved entity types ──
    // Creates schemas + tables + RLS dynamically based on industry × department.
    // Idempotent: skips tables that already exist.
    try {
      await supabase.rpc("provision_tenant_spine", {
        p_tenant_id: tenantId,
        p_entity_types: config.entity_types,
        p_priority_fields: config.priority_fields,
      });
      console.log(
        `[AdaptiveSpine] Provisioned ${config.entity_types.length} tables for tenant ${tenantId}`
      );
    } catch (provisionErr: any) {
      // Non-blocking: tables may already exist or function not deployed yet
      console.warn(`[AdaptiveSpine] Schema provisioning skipped:`, provisionErr.message);
    }

    const connectorInitResponse = await env.CONNECTOR.fetch(
      new Request("https://connector/internal/initialize-spine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": tenantId,
          "x-correlation-id": correlationId,
        },
        body: JSON.stringify({
          domain,
          industry,
          department,
          connectors: normalizedConnectors,
        }),
      })
    );

    if (!connectorInitResponse.ok) {
      throw new Error(await connectorInitResponse.text());
    }

    const connectorInitPayload = (await connectorInitResponse.json().catch(() => null)) as {
      config?: {
        id: string;
        domain: string;
        allowedEntityTypes: string[];
        connectors: Record<string, unknown>;
      };
    } | null;

    const syncJobs: Array<{ jobId: string; connector: string; status: string }> = [];

    for (const connector of normalizedConnectors) {
      if (connector.flowType !== "A") {
        continue;
      }

      const creamyResponse = await env.CONNECTOR.fetch(
        new Request("https://connector/api/v1/loader/creamy", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenantId,
            "x-correlation-id": correlationId,
          },
          body: JSON.stringify({
            connector: connector.provider,
            entityTypes: connector.entityTypes,
            options: { limit: 100 },
          }),
        })
      );

      if (!creamyResponse.ok) {
        throw new Error(await creamyResponse.text());
      }

      const creamyPayload = (await creamyResponse.json()) as {
        jobId: string;
        status: string;
      };

      syncJobs.push({
        jobId: creamyPayload.jobId,
        connector: connector.provider,
        status: creamyPayload.status,
      });
    }

    // Seed domain-specific schema observations
    for (const entityType of config.entity_types) {
      const priorityFields = config.priority_fields[entityType] || [];

      for (const field of priorityFields) {
        try {
          await supabase.rpc("record_spine_field_observation", {
            p_tenant_id: tenantId,
            p_entity_type: entityType,
            p_field_key: field,
            p_field_path: field,
            p_data_type: "string",
            p_sample_value: null,
            p_source_system: `onboarding:${domain}`,
          });
        } catch {
          /* ignore if function doesn't exist yet */
        }
      }
    }

    // Record connector sources. Supports both legacy shape
    // { hubspot: true, slack: true } and selection shape
    // { crm: "salesforce", collaboration: "slack", email: "gmail" }.
    const connectedApps =
      normalizedConnectors.length > 0
        ? Array.from(new Set(normalizedConnectors.map((connector) => connector.provider)))
        : typeof connectors === "object" && connectors !== null
          ? Array.from(
              new Set(
                Object.entries(connectors)
                  .flatMap(([key, value]) => {
                    if (value === true) return [key];
                    if (typeof value === "string" && value.trim().length > 0) return [value.trim()];
                    return [];
                  })
                  .filter(Boolean)
              )
            )
          : [];
    for (const app of connectedApps) {
      for (const entityType of config.entity_types) {
        try {
          await supabase.rpc("record_spine_field_observation", {
            p_tenant_id: tenantId,
            p_entity_type: entityType,
            p_field_key: "source",
            p_field_path: "source",
            p_data_type: "string",
            p_sample_value: app,
            p_source_system: app,
          });
        } catch {
          /* ignore */
        }
      }
    }

    // Audit trail
    await supabase.from("audit_log").insert({
      tenant_id: tenantId,
      user_id: "system",
      action: "spine.adaptive_init",
      entity_id: tenantId,
      details: {
        domain,
        entity_types: config.entity_types,
        connectors: connectedApps,
        priority_fields_count: Object.values(config.priority_fields).flat().length,
      },
      source: "onboarding",
    });

    return new Response(
      JSON.stringify({
        tenantConfig: {
          id: connectorInitPayload?.config?.id || tenantId,
          domain: connectorInitPayload?.config?.domain || domain,
          // NOTE: allowedEntityTypes removed - Schema is Backend IP, never exposed to frontend
          connectors:
            connectorInitPayload?.config?.connectors ||
            Object.fromEntries(
              normalizedConnectors.map((connector) => [
                connector.provider,
                {
                  flowType: connector.flowType,
                  enabled: true,
                  // NOTE: entityTypes removed - Schema is Backend IP
                },
              ])
            ),
        },
        syncJobs,
        success: true,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

// ── Register Connector (post-onboarding) ─────────────────────────────────────
// Called when a user adds a new connector after initial onboarding.
// 1. Records the connector in tenant_spine_config.connected_connectors
// 2. Resolves which new entity types the connector brings
// 3. Expands spine_schema_registry with new entity types (schema grows)
// 4. Provisions tables for any new entity types (idempotent)
// 5. Triggers initial sync for the connector
async function registerConnector(env: Env, tenantId: string, request: Request): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400 });
  }

  const provider = body.provider;
  const flowType = body.flowType || "A";
  if (!provider) {
    return new Response(JSON.stringify({ error: "provider is required" }), { status: 400 });
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    // 1. Read current tenant config
    const tenantConfig = await getTenantSpineConfigJson(env, tenantId);
    const industry = tenantConfig.industry ?? null;
    const departments = tenantConfig.domains ?? [];
    const primaryDept = departments[0] || "BIZOPS";

    // 2. Resolve current schema + connector's entity types
    const config = getSpineConfig(industry, primaryDept);
    // Connector may bring entity types already in the schema — that's fine.
    // The schema grows when the connector brings types not yet in the tenant's config.
    // For now, we use the full resolved config. In future, connector metadata
    // could declare its own supportedEntities for intersection.

    // 3. Record connector in tenant_spine_config
    const existingConnectors = tenantConfig.connected_connectors ?? [];
    const updatedConnectors = Array.isArray(existingConnectors)
      ? [...new Set([...existingConnectors, provider])]
      : [...new Set([...Object.keys(existingConnectors), provider])];

    await supabase
      .from("tenant_spine_config")
      .update({
        connected_connectors: updatedConnectors,
        updated_at: new Date().toISOString(),
      })
      .eq("tenant_id", tenantId);

    // 4. Seed schema observations for the connector's entity types
    for (const entityType of config.entity_types) {
      try {
        await supabase.rpc("record_spine_field_observation", {
          p_tenant_id: tenantId,
          p_entity_type: entityType,
          p_field_key: "source",
          p_field_path: "source",
          p_data_type: "string",
          p_sample_value: provider,
          p_source_system: provider,
        });
      } catch {
        /* ignore if function doesn't exist */
      }
    }

    // 5. Provision tables for any new entity types (idempotent)
    try {
      await supabase.rpc("provision_tenant_spine", {
        p_tenant_id: tenantId,
        p_entity_types: config.entity_types,
        p_priority_fields: config.priority_fields,
      });
    } catch {
      /* non-blocking */
    }

    // 6. Trigger initial sync if Flow A
    let syncJob = null;
    if (flowType === "A") {
      try {
        const creamyResponse = await env.CONNECTOR.fetch(
          new Request("https://connector/api/v1/loader/creamy", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-tenant-id": tenantId,
            },
            body: JSON.stringify({
              connector: provider,
              entityTypes: config.entity_types,
              options: { limit: 100 },
            }),
          })
        );
        if (creamyResponse.ok) {
          syncJob = await creamyResponse.json();
        }
      } catch {
        /* non-blocking — sync can be retried */
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        provider,
        flowType,
        connectedConnectors: updatedConnectors,
        syncJob,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

// Onboarding state - get current onboarding progress
async function getOnboardingState(env: Env, tenantId: string): Promise<Response> {
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    const { data, error } = await supabase
      .from("tenant_onboarding_state")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== "PGRST116") {
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    return new Response(
      JSON.stringify({
        onboarding: data || {
          status: "not_started",
          current_step: "identity",
          completed_steps: [],
        },
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

// Complete onboarding - mark complete and create background jobs
async function completeOnboarding(env: Env, tenantId: string, request: Request): Promise<Response> {
  try {
    const body: any = await request.json().catch(() => ({}));
    const correlationId = request.headers.get("x-correlation-id") || crypto.randomUUID();
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    // Update onboarding state
    const { error: updateError } = await supabase
      .from("tenant_onboarding_state")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        preferences: body.preferences || {},
      })
      .eq("tenant_id", tenantId);

    if (updateError) {
      return new Response(JSON.stringify({ error: updateError.message }), { status: 500 });
    }

    // Update tenant profile
    await supabase
      .from("tenant_profiles")
      .update({ onboarding_completed: true })
      .eq("id", tenantId);

    // Get connectors from onboarding config
    const { data: onboardingState } = await supabase
      .from("tenant_onboarding_state")
      .select("connectors_config")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    // Create background sync jobs for Stage 2
    const backgroundJobs: Array<{ jobId: string; type: string; status: string }> = [];

    if (onboardingState?.connectors_config) {
      const connectors = onboardingState.connectors_config;
      for (const connector of connectors) {
        if (connector.flowType === "A") {
          // Idempotency: reuse the latest Stage 2 job for this connector if it exists.
          const { data: existing } = await supabase
            .from("sync_jobs")
            .select("id,status")
            .eq("tenant_id", tenantId)
            .eq("connector", connector.provider)
            .eq("phase", "needed")
            .order("created_at", { ascending: false })
            .limit(1);

          const existingJob = Array.isArray(existing) ? existing[0] : null;

          // Create Stage 2 sync job when missing
          const { data: job, error: jobError } = existingJob
            ? { data: existingJob, error: null }
            : await supabase
                .from("sync_jobs")
                .insert({
                  tenant_id: tenantId,
                  connector: connector.provider,
                  flow_type: "A",
                  phase: "needed",
                  status: "pending",
                  progress: {},
                })
                .select("id,status")
                .single();

          if (!jobError && job?.id) {
            backgroundJobs.push({
              jobId: job.id,
              type: "CONTINUOUS_SYNC",
              status:
                job.status === "completed"
                  ? "completed"
                  : job.status === "running"
                    ? "running"
                    : "queued",
            });

            // Kick off the worker-side background sync so /progress has something real to show.
            // This is safe to call multiple times; the loader marks the job as running.
            if (job.status !== "completed") {
              try {
                const res = await env.CONNECTOR.fetch(
                  new Request("https://connector/api/v1/loader/background-sync", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      "x-tenant-id": tenantId,
                      "x-correlation-id": correlationId,
                    },
                    body: JSON.stringify({
                      jobId: job.id,
                      tenantId,
                      connector: connector.provider,
                      phase: "needed",
                    }),
                  })
                );
                if (!res.ok) {
                  console.error("[Workflow] Failed to start background sync:", await res.text());
                }
              } catch (err) {
                console.error("[Workflow] Background sync dispatch error:", err);
              }
            }
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        redirectUrl: "/app",
        backgroundJobs,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

async function loadSyncJobs(env: Env, tenantId: string) {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const { data, error } = await supabase
    .from("sync_jobs")
    .select("id, connector, phase, status, progress")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    throw error;
  }

  return (data || []).map((job: any) => ({
    jobId: job.id,
    connector: job.connector,
    phase: job.phase,
    status: job.status,
    progress: job.progress,
  }));
}

async function getSyncProgress(env: Env, tenantId: string): Promise<Response> {
  try {
    const jobs = await loadSyncJobs(env, tenantId);

    return new Response(
      JSON.stringify({
        type: "sync_progress",
        jobs,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

// Real-time sync progress - SSE endpoint
async function getSyncProgressSSE(env: Env, tenantId: string): Promise<Response> {
  const encoder = new TextEncoder();
  let interval: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const sendProgress = async () => {
        try {
          const jobs = await loadSyncJobs(env, tenantId);
          const payload = JSON.stringify({
            type: "sync_progress",
            jobs,
          });

          controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
        } catch (error) {
          console.error("[Workflow] Progress SSE error:", error);
        }
      };

      // Send every 2 seconds
      interval = setInterval(sendProgress, 2000);

      // Send initial
      sendProgress();
    },
    cancel() {
      if (interval) {
        clearInterval(interval);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

async function getEvidence(
  env: Env,
  tenantId: string,
  pathname: string,
  params: URLSearchParams
): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  // Extract entityId from path: /api/v1/cognitive/evidence/:entityId
  const entityId = pathname.split("/").pop();
  const entityType = params.get("type");

  try {
    let query = supabase
      .from("audit_log")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (entityId && entityId !== "evidence") {
      query = query.eq("entity_id", entityId);
    }
    if (entityType) {
      query = query.eq("entity_type", entityType);
    }

    const { data, error } = await query;

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    const evidence = (data || []).map((entry: any) => ({
      id: entry.id,
      type: entry.action,
      source: entry.source || "system",
      source_type: entry.source || "system",
      content:
        typeof entry.details === "object"
          ? JSON.stringify(entry.details)
          : entry.details || entry.action,
      confidence: 85,
      created_at: entry.created_at,
      timestamp: entry.created_at,
      link: null,
    }));

    return new Response(JSON.stringify(evidence), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

async function getSpineCompleteness(env: Env, tenantId: string): Promise<Response> {
  try {
    const res = await env.SPINE.fetch(
      new Request("https://spine/api/entities?limit=50", {
        headers: { "x-tenant-id": tenantId },
      })
    );
    const data = (await res.json()) as { entities?: any[] };
    const entities = data.entities || [];

    let totalScore = 0;
    let scored = 0;
    for (const entity of entities) {
      if (entity.completeness_score != null) {
        totalScore += entity.completeness_score;
        scored++;
      }
    }

    return new Response(
      JSON.stringify({
        tenant_id: tenantId,
        entity_count: entities.length,
        scored_count: scored,
        average_completeness: scored > 0 ? Math.round((totalScore / scored) * 100) / 100 : 0,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

/** Returns tenant Spine config as JSON (shared with views for Entity 360 tenant filtering). */
async function getTenantSpineConfigJson(env: Env, tenantId: string) {
  const { getTenantSpineConfigJson: getConfig } = await import("./tenant-spine-config");
  return getConfig(env, tenantId);
}

async function getTenantSpineConfig(env: Env, tenantId: string): Promise<Response> {
  if (!tenantId) {
    return new Response(JSON.stringify({ error: "No tenant context" }), { status: 400 });
  }
  const config = await getTenantSpineConfigJson(env, tenantId);
  const resolvedSchema = await resolveTenantAdaptiveSchema({
    supabaseUrl: env.SUPABASE_URL,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    tenantId,
  });
  const allowedEntityTypes =
    resolvedSchema?.allowedEntityTypes ??
    Array.from(
      (await getAllowedEntityTypesForTenantWithGrowth(
        env,
        tenantId,
        config.domains,
        config.industry ?? null
      )) || []
    );
  const resolvedFieldsByEntity =
    resolvedSchema?.fieldsByEntity ??
    (await getResolvedFieldsByEntityForTenant(
      env,
      tenantId,
      config.domains,
      config.industry ?? null
    ));
  return new Response(
    JSON.stringify({
      tenant_id: tenantId,
      domains: config.domains,
      active_ctx: config.active_ctx,
      schema_version: config.schema_version,
      depth_matrix_snapshot: config.depth_matrix_snapshot,
      connected_connectors: config.connected_connectors,
      industry: config.industry ?? null,
      company_size: config.company_size ?? null,
      user_type: config.user_type ?? null,
      allowed_entity_types: Array.isArray(allowedEntityTypes)
        ? [...allowedEntityTypes].sort()
        : Array.from(allowedEntityTypes || []).sort(),
      resolved_fields_by_entity: resolvedFieldsByEntity,
      active_role_lens: resolvedSchema?.successSchema.activeRoleLens || "account_success",
      active_product_profile:
        resolvedSchema?.successSchema.activeProductProfile || "generic_b2b_saas",
      derived_section_availability: resolvedSchema?.successSchema.derivedSectionAvailability || {},
      connector_capability_coverage:
        resolvedSchema?.successSchema.connectorCapabilityCoverage || {},
      success_schema: resolvedSchema?.successSchema || null,
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}

async function getLinkKnowledgeUI(env: Env, tenantId: string): Promise<Response> {
  const { getTenantKnowledgeReadPolicy } = await import("./tenant-spine-config");
  const policy = await getTenantKnowledgeReadPolicy(env, tenantId || "default");
  return new Response(
    JSON.stringify({
      link: policy.linkKnowledgeUI,
      approved_only: policy.approvedOnly,
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
}

/** §17.5 Strategic Hub: Goals and metrics for tenant (Rule 14 — trackable). */
async function getGoalsAndMetrics(env: Env, tenantId: string): Promise<Response> {
  if (!tenantId) {
    return new Response(JSON.stringify({ error: "No tenant context" }), { status: 400 });
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return new Response(JSON.stringify({ goals: [], metrics: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }
  const headers: Record<string, string> = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    "Accept-Profile": "spine",
    "Content-Profile": "spine",
  };
  try {
    const [goalsRes, metricsRes] = await Promise.all([
      fetch(
        `${env.SUPABASE_URL}/rest/v1/goal?tenant_id=eq.${tenantId}&order=created_at.desc&limit=50`,
        { headers }
      ),
      fetch(
        `${env.SUPABASE_URL}/rest/v1/metric?tenant_id=eq.${tenantId}&order=created_at.desc&limit=100`,
        { headers }
      ),
    ]);
    const goals = goalsRes.ok ? await goalsRes.json() : [];
    const metrics = metricsRes.ok ? await metricsRes.json() : [];
    return new Response(
      JSON.stringify({
        goals: Array.isArray(goals) ? goals : [],
        metrics: Array.isArray(metrics) ? metrics : [],
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ goals: [], metrics: [], error: err.message }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
}

const DEFAULT_LIBRARY_BASE = "https://integratewise.ai";

/** No-Hallucination Library: return discovery and grounding file URLs for AI context. */
function getAIContextUrls(env: Env): Response {
  const base = (env.LIBRARY_BASE_URL || DEFAULT_LIBRARY_BASE).replace(/\/$/, "");
  const body = {
    discovery_url: `${base}/.well-known/ai-context.json`,
    human_readable_url: `${base}/llm.txt`,
    structured_context_url: `${base}/context.json`,
    library_base: base,
  };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
}

/** Python Intelligence: proxy POST to PYTHON_INTELLIGENCE_URL/analyze (Spine-shaped payload). */
async function proxyPythonAnalyze(env: Env, request: Request): Promise<Response> {
  const pythonUrl = env.PYTHON_INTELLIGENCE_URL;
  if (!pythonUrl) {
    return new Response(
      JSON.stringify({
        error: "Python Intelligence not configured",
        message: "Set PYTHON_INTELLIGENCE_URL in BFF environment",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
  try {
    const body = await request.text();
    const res = await fetch(`${pythonUrl.replace(/\/$/, "")}/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || "",
      },
      body,
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": res.headers.get("Content-Type") || "application/json" },
    });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Python Intelligence unavailable", message: err.message }),
      {
        status: 502,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}

/** Map onboarding activeCtx to departments for tenant_spine_config.
 * If caller passes explicit departments[], use those instead. */
function activeCtxToDepartments(activeCtx: string): string[] {
  const map: Record<string, string[]> = {
    CTX_SALES: ["SALES"],
    CTX_CS: ["CUSTOMER_SUCCESS"],
    CTX_SUPPORT: ["SUPPORT"],
    CTX_PM: ["ENGINEERING"],
    CTX_TECH: ["ENGINEERING"],
    CTX_MARKETING: ["MARKETING"],
    CTX_FINANCE: ["FINANCE"],
    CTX_LEGAL: ["LEGAL"],
    CTX_HR: ["HR"],
    CTX_REVOPS: ["REVOPS"],
    CTX_PRODUCT: ["PRODUCT"],
    CTX_SUPPLY_CHAIN: ["SUPPLY_CHAIN"],
    CTX_SERVICE_OPS: ["SERVICE_OPS"],
    CTX_BIZOPS: ["SALES", "CUSTOMER_SUCCESS", "FINANCE"],
    CTX_EXECUTIVE: ["SALES", "CUSTOMER_SUCCESS", "FINANCE", "ENGINEERING"],
  };
  return map[activeCtx] || ["SALES", "CUSTOMER_SUCCESS"];
}

async function initializeWorkspace(
  env: Env,
  tenantId: string,
  request: Request
): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    const connectedApps = body.connectedApps || [];
    const role = body.role || "business-ops";
    const userName = body.userName || "User";
    const activeCtx = body.activeCtx || "CTX_BIZOPS";
    const orgType = body.orgType || "PRODUCT";

    // Onboarding fields (4-screen optimized flow)
    const industry = body.industry || null;
    const companySize = body.companySize || null;
    const userType = body.userType || "work";
    const desiredOutcome = body.desiredOutcome || null;
    const workspaceName = body.workspaceName || null;
    const workspaceType = body.workspaceType || null;
    const linkKnowledgeUIToEntity360 = body.linkKnowledgeUIToEntity360 || "yes";

    // If explicit departments array sent from frontend, use it; else fall back to CTX mapping
    const departments: string[] =
      Array.isArray(body.departments) && body.departments.length > 0
        ? body.departments
        : activeCtxToDepartments(activeCtx);

    const upsertData: Record<string, any> = {
      tenant_id: tenantId,
      domains: departments,
      active_ctx: activeCtx,
      org_type: orgType,
      schema_version: "1",
      depth_matrix_snapshot: {
        domains: departments,
        connected_connectors: connectedApps,
        industry,
        company_size: companySize,
        desired_outcome: desiredOutcome ?? undefined,
        workspace_name: workspaceName ?? undefined,
        workspace_type: workspaceType ?? undefined,
        link_knowledge_ui_to_entity360: linkKnowledgeUIToEntity360 === "yes",
        version: 2,
      },
      connected_connectors: connectedApps,
      updated_at: new Date().toISOString(),
    };

    // Add industry-aware columns (require migration 054)
    if (industry) upsertData.industry = industry;
    if (companySize) upsertData.company_size = companySize;
    if (userType) upsertData.user_type = userType;

    await supabase.from("tenant_spine_config").upsert(upsertData, { onConflict: "tenant_id" });

    await supabase.from("audit_log").insert({
      tenant_id: tenantId,
      user_id: "system",
      action: "workspace.initialize",
      entity_id: tenantId,
      details: {
        connectedApps,
        role,
        userName,
        activeCtx,
        departments,
        industry,
        companySize,
        userType,
        desiredOutcome,
        workspaceName,
        workspaceType,
        linkKnowledgeUIToEntity360,
      },
      source: "workspace",
    });

    return new Response(
      JSON.stringify({
        success: true,
        tenant_id: tenantId,
        connected_apps: connectedApps.length,
        role,
        departments,
        active_ctx: activeCtx,
        industry,
        company_size: companySize,
        user_type: userType,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

async function getProjection(env: Env, tenantId: string, dept: string): Promise<Response> {
  try {
    // Spine-only hardening: scope projection to tenant's Spine domains
    const tenantConfig = await getTenantSpineConfigJson(env, tenantId);
    const tenantDomains = tenantConfig.domains ?? [];
    if (tenantDomains.length > 0 && dept && !tenantDomains.includes(dept)) {
      return new Response(
        JSON.stringify({
          error: "Domain not in tenant Spine config",
          requested_domain: dept,
          tenant_domains: tenantDomains,
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    const entitiesRes = await env.SPINE.fetch(
      new Request(`https://spine/api/entities?domain=${dept}&limit=100`, {
        headers: { "x-tenant-id": tenantId },
      })
    );
    const entitiesData = (await entitiesRes.json()) as { entities?: any[] };
    const entities = entitiesData.entities || [];

    const accounts = entities.filter((e: any) => e.entity_type === "account");
    const opportunities = entities.filter(
      (e: any) => e.entity_type === "opportunity" || e.entity_type === "deal"
    );
    const tasks = entities.filter((e: any) => e.entity_type === "task");
    const contacts = entities.filter((e: any) => e.entity_type === "contact");

    const totalArr = accounts.reduce((s: number, a: any) => s + (a.arr || a.fields?.arr || 0), 0);
    const avgHealth =
      accounts.length > 0
        ? accounts.reduce(
            (s: number, a: any) => s + (a.health_score || a.fields?.health_score || 0),
            0
          ) / accounts.length
        : 0;

    return new Response(
      JSON.stringify({
        department: dept,
        entity_count: entities.length,
        summary: {
          totalAccounts: accounts.length,
          totalContacts: contacts.length,
          totalOpportunities: opportunities.length,
          totalTasks: tasks.length,
          pipelineValue: opportunities.reduce(
            (s: number, o: any) => s + (o.amount || o.fields?.amount || 0),
            0
          ),
          totalArr: totalArr,
          avgHealthScore: Math.round(avgHealth),
        },
        accounts: accounts.slice(0, 20),
        deals: opportunities.slice(0, 20),
        tasks: tasks.slice(0, 20),
        contacts: contacts.slice(0, 20),
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

/** Map tenant_spine_config domain names to DOMAIN_SPINE_CONFIG keys. Use DEPARTMENT_TO_CONFIG_KEY for full 12-dept map. */
const TENANT_DOMAIN_TO_READINESS_KEY: Record<string, string> = {
  ...DEPARTMENT_TO_CONFIG_KEY,
  CSM: "CUSTOMER_SUCCESS",
  ENGINEERING: "PRODUCT_ENGINEERING",
  SUPPORT: "SERVICE",
  PROJECTS: "BIZOPS",
};

async function getReadiness(env: Env, tenantId: string): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  try {
    // Phase 2 hardening: scope readiness to tenant's Spine domains only; spine per (industry, department)
    const tenantConfig = await getTenantSpineConfigJson(env, tenantId);
    const tenantDomains = tenantConfig.domains ?? [];
    const industry = tenantConfig.industry ?? null;
    const allowedKeys = new Set<string>(
      tenantDomains.length > 0
        ? tenantDomains.map((d) => TENANT_DOMAIN_TO_READINESS_KEY[d] || d)
        : Object.keys(DOMAIN_SPINE_CONFIG)
    );

    // Observed = tenant-grown schema (spine_schema_registry). Schema grows with syncs; router picks it up.
    const { data: observedRows } = await supabase
      .from("spine_schema_registry")
      .select("entity_type, field_path, field_key")
      .eq("tenant_id", tenantId);

    const observedByType: Record<string, Set<string>> = {};
    const grownEntityTypes = new Set<string>();
    for (const o of observedRows || []) {
      const et = o.entity_type as string;
      const field = (o.field_path as string) || (o.field_key as string);
      if (et) grownEntityTypes.add(et);
      if (et && field) {
        if (!observedByType[et]) observedByType[et] = new Set();
        observedByType[et].add(field);
      }
    }

    const domainReadiness: Record<string, any> = {};
    for (const [domain, baseConfig] of Object.entries(DOMAIN_SPINE_CONFIG)) {
      if (!allowedKeys.has(domain)) continue;
      const config = industry ? getSpineConfig(industry, domain) : baseConfig;
      // Expected = baseline priority_fields (no tenant_id on spine_expected_fields in current migrations)
      const baseEntityTypes = new Set<string>(config.entity_types);
      for (const et of grownEntityTypes) baseEntityTypes.add(et);
      let totalExpected = 0;
      let totalObserved = 0;
      const buckets: any[] = [];

      for (const entityType of baseEntityTypes) {
        const expected = config.priority_fields[entityType]?.length ?? 0;
        const obs = observedByType[entityType]?.size ?? 0;
        totalExpected += expected || (obs > 0 ? obs : 0);
        totalObserved += expected > 0 ? Math.min(obs, expected) : obs;

        const coverage =
          expected > 0 ? Math.round((Math.min(obs, expected) / expected) * 100) : obs > 0 ? 100 : 0;
        buckets.push({
          capability: entityType,
          state:
            coverage >= 80 ? "live" : coverage >= 30 ? "seeded" : coverage > 0 ? "adding" : "off",
          label: entityType.replace(/_/g, " "),
          coverage,
          completeness: coverage,
          freshness: 100,
          confidence: coverage,
          score: coverage,
        });
      }

      const overallScore =
        totalExpected > 0 ? Math.round((totalObserved / totalExpected) * 100) : 0;
      domainReadiness[domain] = {
        department: domain,
        label: domain.replace(/_/g, " "),
        overallState:
          overallScore >= 80
            ? "live"
            : overallScore >= 30
              ? "seeded"
              : overallScore > 0
                ? "adding"
                : "off",
        overallScore,
        buckets,
      };
    }

    // ── Tenant-level hydration bucket (B0→B7) ──────────────────────────────
    const tenantBucket = computeTenantBucket(tenantConfig, observedRows || [], domainReadiness);

    return new Response(
      JSON.stringify({
        ...domainReadiness,
        tenant_domains: tenantDomains,
        tenant_bucket: tenantBucket.bucket,
        tenant_bucket_label: tenantBucket.label,
        next_bucket_action: tenantBucket.nextAction,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

/**
 * Compute tenant-level hydration bucket (B0→B7).
 * B0: Account created
 * B1: Domain selected (tenant_spine_config exists with domains)
 * B2: First connector linked
 * B3: First sync complete (entities in spine_schema_registry)
 * B4: Multi-tool (2+ connectors)
 * B5: AI connected (MCP/Flow C active)
 * B6: Team activated (2+ users — approximated by config)
 * B7: All flows active (A + B + C)
 */
function computeTenantBucket(
  tenantConfig: any,
  observedRows: any[],
  domainReadiness: Record<string, any>
): { bucket: string; label: string; nextAction: string } {
  const domains = tenantConfig?.domains ?? [];
  const connectors = tenantConfig?.connected_connectors ?? tenantConfig?.connectors ?? {};
  const connectorList = Array.isArray(connectors)
    ? connectors
    : Object.keys(connectors).filter((k) => connectors[k]?.status === "connected" || connectors[k]);
  const hasEntities = observedRows.length > 0;
  const hasAI = connectorList.some((c: string) =>
    ["claude", "chatgpt", "perplexity", "openai", "mcp"].includes(c.toLowerCase())
  );
  const hasFlowB = connectorList.some((c: string) =>
    ["notion", "google_drive", "dropbox", "confluence"].includes(c.toLowerCase())
  );
  const liveCount = Object.values(domainReadiness).filter(
    (d: any) => d?.overallState === "live" || d?.overallState === "seeded"
  ).length;

  if (hasEntities && connectorList.length >= 2 && hasAI && hasFlowB) {
    return {
      bucket: "B7",
      label: "Full Intelligence",
      nextAction: "All flows active. System is at full intelligence.",
    };
  }
  if (hasEntities && connectorList.length >= 2 && hasAI) {
    return {
      bucket: "B6",
      label: "AI-Powered",
      nextAction: "Connect a document source (Notion, Google Drive) to reach B7.",
    };
  }
  if (hasEntities && hasAI) {
    return {
      bucket: "B5",
      label: "AI Connected",
      nextAction: "Connect a second data tool to reach B6.",
    };
  }
  if (hasEntities && connectorList.length >= 2) {
    return {
      bucket: "B4",
      label: "Multi-Tool",
      nextAction: "Connect an AI assistant (Claude, ChatGPT) to reach B5.",
    };
  }
  if (hasEntities) {
    return {
      bucket: "B3",
      label: "First Hydration",
      nextAction: "Connect a second tool to reach B4.",
    };
  }
  if (connectorList.length >= 1) {
    return {
      bucket: "B2",
      label: "First Tool",
      nextAction: "Wait for first sync to complete, or trigger a manual sync.",
    };
  }
  if (domains.length > 0) {
    return {
      bucket: "B1",
      label: "Context Set",
      nextAction: "Connect your first tool (CRM, email, or project management).",
    };
  }
  return {
    bucket: "B0",
    label: "Identity",
    nextAction: "Complete onboarding to set your industry and department.",
  };
}

async function streamEvents(_env: Env, tenantId: string): Promise<Response> {
  // SSE stream — minimal implementation
  // In production, use Durable Objects for persistent connections
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "connected", tenant_id: tenantId })}\n\n`)
      );
      // TODO: Connect to Supabase Realtime and forward events
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
