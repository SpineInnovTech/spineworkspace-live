import {
  verifyStripeSignature,
  verifyHubSpotSignature,
  verifySlackSignature,
} from "./lib/signature";
import { createErrorEnvelope } from "@integratewise/types";

export interface Env {
  PIPELINE_QUEUE: Queue;
  MCP_IDEMPOTENCY: KVNamespace;
  /** Optional: connector installation mappings (provider account -> tenant) */
  CONNECTOR_STATUS?: KVNamespace;
  EDGE_DB: D1Database;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  /** Optional: per-tool webhook signing secrets for signature verification (HARDENING §37). */
  STRIPE_WEBHOOK_SECRET?: string;
  HUBSPOT_WEBHOOK_SECRET?: string;
  SLACK_SIGNING_SECRET?: string;
  /** Optional: OAuth app credentials for connector onboarding. When set, callback exchanges code for token and stores in config. */
  HUBSPOT_CLIENT_ID?: string;
  HUBSPOT_CLIENT_SECRET?: string;
  CONNECTOR_OAUTH_REDIRECT_URI?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const tenantId = request.headers.get("x-tenant-id") || "";

    // Health check
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "loader" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // Inbound webhook from external tools
    if (url.pathname.startsWith("/webhooks/") && request.method === "POST") {
      const tool = url.pathname.split("/webhooks/")[1]?.split("/")[0]; // e.g., hubspot, stripe
      return handleWebhook(request, env, tool, tenantId);
    }

    // Manual data ingestion (CSV/JSON upload trigger)
    if (url.pathname === "/api/v1/connector/ingest" && request.method === "POST") {
      const body = (await request.json()) as { source: string; data: any[] };
      return handleManualIngestion(body, env, tenantId);
    }

    // List connected tools
    if (url.pathname === "/api/v1/connector/list" && request.method === "GET") {
      return listConnectors(env, tenantId);
    }

    // OAuth initiation
    if (url.pathname.startsWith("/api/v1/connector/oauth/init/") && request.method === "POST") {
      const tool = url.pathname.split("/").pop()!;
      return initiateOAuth(tool, env, tenantId);
    }

    // OAuth callback
    if (url.pathname === "/api/v1/connector/oauth/callback") {
      return handleOAuthCallback(request, env);
    }

    // Connector status by provider
    if (url.pathname.startsWith("/api/v1/connector/status/") && request.method === "GET") {
      const provider = url.pathname.split("/").pop()!;
      return connectorStatus(env, tenantId, provider);
    }

    // Disconnect provider
    if (url.pathname.startsWith("/api/v1/connector/disconnect/") && request.method === "POST") {
      const provider = url.pathname.split("/").pop()!;
      return disconnectConnector(env, tenantId, provider);
    }

    // Sync: initial load (creamy/needed) or delta. Contract: phase + since → entities → pipeline.
    const syncMatch =
      request.method === "POST" &&
      url.pathname.match(/^\/api\/v1\/connector\/sync\/([^/]+)\/([^/]+)$/);
    if (syncMatch) {
      const [, provider, entityType] = syncMatch;
      return handleSync(request, env, tenantId, provider, entityType);
    }

    return new Response("Connector service", { status: 200 });
  },

  // Cron trigger for polling connectors
  async scheduled(_event: ScheduledEvent, env: Env, _ctx: ExecutionContext): Promise<void> {
    // Fetch all active connectors that use polling
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

    const { data: connectors } = await supabase
      .from("connectors")
      .select("*")
      .eq("status", "active")
      .in("auth_type", ["oauth2", "api_key"]);

    if (!connectors) return;

    for (const connector of connectors) {
      try {
        // TODO: Implement per-tool polling logic
        // For each connector, fetch new data since last_sync_at
        // Send each record to pipeline queue
        console.log(`Polling ${connector.tool_name} for tenant ${connector.tenant_id}`);
      } catch (error) {
        console.error(`Polling failed for ${connector.tool_name}:`, error);
      }
    }
  },
};

/** Per-tool webhook signature verification. When secret is set, verification must pass; when unset, allow. */
async function verifyWebhookSignature(
  tool: string,
  request: Request,
  rawBody: string,
  env: Env
): Promise<{ valid: boolean }> {
  const normalizedTool = tool?.toLowerCase() || "";
  if (normalizedTool === "stripe" && env.STRIPE_WEBHOOK_SECRET) {
    const sig = request.headers.get("stripe-signature");
    const ok = await verifyStripeSignature(rawBody, sig, env.STRIPE_WEBHOOK_SECRET);
    return { valid: ok };
  }
  if (normalizedTool === "hubspot" && env.HUBSPOT_WEBHOOK_SECRET) {
    const sig = request.headers.get("x-hubspot-signature-v3");
    const ts = request.headers.get("x-hubspot-request-timestamp");
    const url = new URL(request.url);
    const ok = await verifyHubSpotSignature(
      rawBody,
      sig,
      env.HUBSPOT_WEBHOOK_SECRET,
      request.method,
      url.pathname + url.search,
      ts
    );
    return { valid: ok };
  }
  if (normalizedTool === "slack" && env.SLACK_SIGNING_SECRET) {
    const sig = request.headers.get("x-slack-signature");
    const ts = request.headers.get("x-slack-request-timestamp");
    const ok = await verifySlackSignature(rawBody, sig, ts, env.SLACK_SIGNING_SECRET);
    return { valid: ok };
  }
  return { valid: true };
}

async function handleWebhook(
  request: Request,
  env: Env,
  tool: string,
  tenantId: string
): Promise<Response> {
  const rawBody = await request.text();
  const traceId = crypto.randomUUID();

  // Per-tool webhook signature verification BEFORE parsing body (raw body required for HMAC).
  const verifyResult = await verifyWebhookSignature(tool, request, rawBody, env);
  if (!verifyResult.valid) {
    const envelope = createErrorEnvelope(
      traceId,
      "WEBHOOK_SIGNATURE_INVALID",
      "Webhook signature verification failed"
    );
    return new Response(JSON.stringify(envelope), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = JSON.parse(rawBody);

  // Idempotency check — use SHA-256 hash of full body to avoid truncation collisions
  const bodyHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawBody));
  const hashHex = [...new Uint8Array(bodyHash)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const idempotencyKey = `${tool}:${hashHex}`;
  const existing = await env.MCP_IDEMPOTENCY.get(idempotencyKey);
  if (existing) {
    return new Response(JSON.stringify({ status: "duplicate" }), { status: 200 });
  }
  await env.MCP_IDEMPOTENCY.put(idempotencyKey, "processed", { expirationTtl: 86400 });

  // Resolve tenant from webhook (trust boundary: signature verification has already passed).
  // Never treat provider account IDs (e.g. HubSpot portalId) as tenant IDs.
  const url = new URL(request.url);
  const tenantFromQuery =
    url.searchParams.get("tenantId") || url.searchParams.get("tenant_id") || "";
  const resolvedTenant =
    tenantId || tenantFromQuery || (await resolveTenantFromConnectorStatus(env, tool, body));
  if (!resolvedTenant) {
    const envelope = createErrorEnvelope(
      traceId,
      "MISSING_TENANT",
      "Unable to resolve tenant for webhook"
    );
    return new Response(JSON.stringify(envelope), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Send to pipeline
  const records = Array.isArray(body) ? body : [body];
  for (const record of records) {
    await env.PIPELINE_QUEUE.send({
      stage: "analyze",
      tenant_id: resolvedTenant,
      source: tool,
      source_type: "webhook",
      payload: record,
      metadata: {
        trace_id: traceId,
        attempt: 0,
        received_at: new Date().toISOString(),
      },
    });
  }

  return new Response(
    JSON.stringify({
      status: "accepted",
      trace_id: traceId,
      records: records.length,
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
}

async function resolveTenantFromConnectorStatus(
  env: Env,
  tool: string,
  body: any
): Promise<string> {
  const kv = env.CONNECTOR_STATUS;
  if (!kv) return "";

  const normalized = String(tool || "").toLowerCase();

  if (normalized === "hubspot") {
    const portalId =
      body && typeof body === "object"
        ? Array.isArray(body)
          ? body[0]?.portalId
          : (body as any).portalId
        : null;
    if (portalId) {
      return (await kv.get(`hubspot:portal:${String(portalId)}:tenant`)) || "";
    }
  }

  if (normalized === "stripe") {
    const customerId = body?.data?.object?.customer;
    if (customerId) return (await kv.get(`stripe:${String(customerId)}:tenant`)) || "";
  }

  if (normalized === "slack" || normalized === "slack-workflow") {
    const workspaceId = body?.team?.id || body?.team_id || body?.workspace_id;
    if (workspaceId) return (await kv.get(`slack:workspace:${String(workspaceId)}:tenant`)) || "";
  }

  return "";
}

async function handleManualIngestion(
  body: { source: string; data: any[] },
  env: Env,
  tenantId: string
): Promise<Response> {
  const traceId = crypto.randomUUID();

  for (const record of body.data) {
    await env.PIPELINE_QUEUE.send({
      stage: "analyze",
      tenant_id: tenantId,
      source: body.source || "manual",
      source_type: "manual",
      payload: record,
      metadata: {
        trace_id: traceId,
        attempt: 0,
        received_at: new Date().toISOString(),
      },
    });
  }

  return new Response(
    JSON.stringify({
      status: "accepted",
      trace_id: traceId,
      records: body.data.length,
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
}

async function listConnectors(env: Env, tenantId: string): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const { data, error } = await supabase.from("connectors").select("*").eq("tenant_id", tenantId);

  if (error) {
    console.error("Failed to list connectors", { tenantId, message: error.message });
    return new Response(JSON.stringify({ error: "Failed to list connectors" }), { status: 500 });
  }

  return new Response(JSON.stringify({ connectors: data || [] }), {
    headers: { "Content-Type": "application/json" },
  });
}

async function initiateOAuth(tool: string, env: Env, tenantId: string): Promise<Response> {
  const state = btoa(JSON.stringify({ tenant_id: tenantId, tool, ts: Date.now() }));
  const redirectUri = env.CONNECTOR_OAUTH_REDIRECT_URI || "";

  let url: string | undefined;
  if (tool === "hubspot") {
    const clientId = env.HUBSPOT_CLIENT_ID || "CLIENT_ID";
    const redirect = redirectUri || "CALLBACK";
    url = `https://app.hubspot.com/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirect)}&scope=contacts%20crm.objects.contacts.read%20crm.objects.companies.read%20crm.objects.deals.read&state=${encodeURIComponent(state)}`;
  }
  if (!url) {
    return new Response(JSON.stringify({ error: `Unknown tool: ${tool}` }), { status: 400 });
  }

  return new Response(JSON.stringify({ oauth_url: url }), {
    headers: { "Content-Type": "application/json" },
  });
}

async function handleOAuthCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!code || !state) {
    return new Response("Missing code or state", { status: 400 });
  }

  let parsed: { tenant_id: string; tool: string };
  try {
    parsed = JSON.parse(atob(state));
  } catch {
    return new Response("Invalid state", { status: 400 });
  }
  const { tenant_id, tool } = parsed;

  let config: Record<string, unknown> = { connected_at: new Date().toISOString() };
  if (
    tool === "hubspot" &&
    env.HUBSPOT_CLIENT_ID &&
    env.HUBSPOT_CLIENT_SECRET &&
    env.CONNECTOR_OAUTH_REDIRECT_URI
  ) {
    const tokenRes = await fetch("https://api.hubapi.com/oauth/v1/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: env.HUBSPOT_CLIENT_ID,
        client_secret: env.HUBSPOT_CLIENT_SECRET,
        redirect_uri: env.CONNECTOR_OAUTH_REDIRECT_URI,
      }),
    });
    if (tokenRes.ok) {
      const token = (await tokenRes.json()) as { access_token?: string; refresh_token?: string };
      config = {
        ...config,
        accessToken: token.access_token,
        ...(token.refresh_token ? { refresh_token: token.refresh_token } : {}),
      };
    }
  }

  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  await supabase.from("connectors").insert({
    tenant_id,
    tool_name: tool,
    auth_type: "oauth2",
    status: "active",
    config,
  });

  return Response.redirect(
    "https://integratewise.ai/app?connector_callback=true&connected=" + tool
  );
}

async function connectorStatus(env: Env, tenantId: string, provider: string): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const { data } = await supabase
    .from("connectors")
    .select("tool_name,status,config,updated_at")
    .eq("tenant_id", tenantId)
    .eq("tool_name", provider)
    .order("updated_at", { ascending: false })
    .limit(1);

  const connector = data?.[0] || null;
  return new Response(
    JSON.stringify({
      provider,
      status: connector?.status || "not_connected",
      connector,
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
}

async function disconnectConnector(
  env: Env,
  tenantId: string,
  provider: string
): Promise<Response> {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

  const { error } = await supabase
    .from("connectors")
    .update({
      status: "inactive",
      config: { disconnected_at: new Date().toISOString() },
    })
    .eq("tenant_id", tenantId)
    .eq("tool_name", provider);

  if (error) {
    return new Response(JSON.stringify({ error: "Failed to disconnect connector" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ success: true, provider, status: "inactive" }), {
    headers: { "Content-Type": "application/json" },
  });
}

/** Sync contract: phase (creamy|needed) for initial load; since for delta. Caller (connector-sync) sends entities to PIPELINE_QUEUE. */
async function handleSync(
  request: Request,
  env: Env,
  tenantId: string,
  provider: string,
  entityType: string
): Promise<Response> {
  let body: {
    phase?: "creamy" | "needed";
    since?: string;
    full_sync?: boolean;
    cursor?: string;
    limit?: number;
  } = {};
  try {
    body = await request.json();
  } catch {
    // empty body = delta with default since
  }

  const phase = body.phase;
  const since = body.since;
  const cursor = body.cursor;
  const limit = body.limit ?? (phase === "creamy" ? 50 : 500);

  const { createClient } = await import("@supabase/supabase-js");
  const { getConnectorById, universalSync } = await import("@integratewise/connectors");

  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  const { data: rows } = await supabase
    .from("connectors")
    .select("config, status")
    .eq("tenant_id", tenantId)
    .eq("tool_name", provider)
    .limit(1);

  const row = rows?.[0];
  const active = row?.status === "active" || row?.status === "connected";
  if (!row || !active) {
    return new Response(
      JSON.stringify({ error: "Connector not found or not active for this tenant", provider }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  const catalogEntry = getConnectorById(provider);
  if (!catalogEntry) {
    return new Response(JSON.stringify({ error: "Unknown connector id", provider }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const config = (row.config as Record<string, unknown>) || {};
  let entities: any[] = [];
  let nextCursor: string | undefined = cursor;
  const traceId = crypto.randomUUID();

  try {
    const AdapterClass = catalogEntry.class;
    const adapter = new AdapterClass(config);
    const result = await universalSync(provider, adapter, {
      phase: phase === "creamy" || phase === "needed" ? phase : undefined,
      since,
      cursor,
      limit,
      entityType,
    });
    entities = result?.entities ?? [];
    nextCursor = result?.next_cursor ?? cursor;

    if (env.PIPELINE_QUEUE && entities.length > 0) {
      for (const entity of entities) {
        await env.PIPELINE_QUEUE.send({
          stage: "analyze",
          tenant_id: tenantId,
          source: entity.source || provider,
          source_type: "sync",
          payload: {
            entity_type: entity.entity_type,
            name: entity.name,
            source_id: entity.source_id,
            ...entity.data,
          },
          metadata: {
            trace_id: traceId,
            attempt: 0,
            received_at: new Date().toISOString(),
          },
        });
      }
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ error: "Sync failed", message: err?.message, provider }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({
      synced: entities.length,
      entities,
      ...(nextCursor ? { next_cursor: nextCursor } : {}),
    }),
    { headers: { "Content-Type": "application/json" } }
  );
}
