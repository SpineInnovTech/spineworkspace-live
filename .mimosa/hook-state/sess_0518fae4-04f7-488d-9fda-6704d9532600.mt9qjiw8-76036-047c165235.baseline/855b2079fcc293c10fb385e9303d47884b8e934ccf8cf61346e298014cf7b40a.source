/**
 * Integration Routes — Nango-backed external connection management
 *
 * Routes:
 *   GET  /api/v1/integrations                      — list tenant's connected integrations
 *   GET  /api/v1/integrations/callback              — Nango OAuth callback (public, redirects to app)
 *   GET  /api/v1/integrations/:provider             — get connection status for a provider
 *   POST /api/v1/integrations/:provider/authorize   — start OAuth flow via Nango
 *   DELETE /api/v1/integrations/:provider            — disconnect an integration
 *
 * All routes except /callback require JWT auth (tenant + user resolved upstream by gateway).
 * /callback is PUBLIC — intercepted in index.ts before auth; the user is returning from Nango.
 * RBAC: connector:read for reads, connector:create/connector:delete for writes.
 */

import type { Env } from "./index";
import { createNangoClient, nangoConnectionId, NangoError } from "./lib/nango-client";

function hasPermission(userPermissions: string[], required: string): boolean {
  return userPermissions.some((perm) => {
    if (perm === required || perm === "*:*") return true;
    const [pR, pO] = perm.split(":");
    const [rR, rO] = required.split(":");
    return (pR === rR && pO === "*") || (pR === "*" && pO === rO);
  });
}

interface AuthContext {
  userId: string;
  tenantId: string;
  role: string;
  permissions: string[];
}

function json(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id, x-user-id",
    },
  });
}

async function readSecret(v: any): Promise<string> {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (typeof v.get === "function") {
    try {
      return (await v.get()) || "";
    } catch {
      return "";
    }
  }
  return "";
}

function resolvePermissions(role: string): string[] {
  const ROLE_PERMS: Record<string, string[]> = {
    owner: ["*:*"],
    admin: ["*:*"],
    manager: ["connector:read", "connector:create", "connector:update", "connector:delete"],
    member: ["connector:read"],
    viewer: ["connector:read"],
  };
  return ROLE_PERMS[role.toLowerCase()] || ["connector:read"];
}

export async function routeIntegrationRequest(
  request: Request,
  env: Env,
  auth: AuthContext
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id, x-user-id",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  const nangoSecret = await readSecret(env.NANGO_SECRET_KEY);
  if (!nangoSecret) {
    return json({ error: "Integration service not configured" }, 503);
  }

  const nango = createNangoClient(nangoSecret);
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/integrations", "");
  const permissions =
    auth.permissions.length > 0 ? auth.permissions : resolvePermissions(auth.role);

  // MCP is a protocol connection, not a Nango provider.  Existing members add
  // a server to their tenant registry here; discovery and governed invocation
  // occur later through the MCP Pool.
  if (path === "/mcp/servers" && request.method === "POST") {
    if (!hasPermission(permissions, "connector:create")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:create" }, 403);
    }
    return handleRegisterMcpServer(env, auth, request);
  }
  if (path === "/mcp/servers" && request.method === "GET") {
    if (!hasPermission(permissions, "connector:read")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:read" }, 403);
    }
    return handleListMcpServers(env, auth);
  }

  // GET /api/v1/integrations — list all connected integrations for tenant
  if (path === "" || path === "/") {
    if (!hasPermission(permissions, "connector:read")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:read" }, 403);
    }
    return handleListIntegrations(env, auth);
  }

  // Match /:provider or /:provider/authorize
  const match = path.match(/^\/([a-z0-9_-]+)(\/authorize)?$/);
  if (!match) {
    return json({ error: "Unknown integration endpoint" }, 404);
  }

  const provider = match[1];
  const isAuthorize = Boolean(match[2]);

  if (isAuthorize && request.method === "POST") {
    if (!hasPermission(permissions, "connector:create")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:create" }, 403);
    }
    return handleAuthorize(env, nango, auth, provider, request);
  }

  if (request.method === "GET") {
    if (!hasPermission(permissions, "connector:read")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:read" }, 403);
    }
    return handleGetStatus(env, nango, auth, provider);
  }

  if (request.method === "DELETE") {
    if (!hasPermission(permissions, "connector:delete")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:delete" }, 403);
    }
    return handleDisconnect(env, nango, auth, provider);
  }

  return json({ error: "Method not allowed" }, 405);
}

async function handleRegisterMcpServer(
  env: Env,
  auth: AuthContext,
  request: Request
): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { name?: string; url?: string } | null;
  const name = body?.name?.trim();
  const url = body?.url?.trim();
  if (!name || !url) return json({ error: "name and url are required" }, 400);
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return json({ error: "A valid MCP server URL is required" }, 400);
  }
  if (parsed.protocol !== "https:") return json({ error: "MCP servers must use HTTPS" }, 400);
  if (!env.DB) return json({ error: "Integration store unavailable" }, 503);

  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS tenant_mcp_servers (
      id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL, server_url TEXT NOT NULL,
      status TEXT NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
      UNIQUE(tenant_id, server_url)
    )`
  ).run();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO tenant_mcp_servers (id, tenant_id, name, server_url, status, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'pending_discovery', ?, ?, ?)
     ON CONFLICT(tenant_id, server_url) DO UPDATE SET name = excluded.name, status = 'pending_discovery', updated_at = excluded.updated_at`
  )
    .bind(id, auth.tenantId, name, parsed.toString(), auth.userId, now, now)
    .run();
  await auditLog(env.DB, auth.tenantId, auth.userId, "mcp.server.register", `mcp:${parsed.host}`, {
    name,
    url: parsed.origin,
  });
  return json({ id, name, url: parsed.toString(), status: "pending_discovery" }, 201);
}

async function handleListMcpServers(env: Env, auth: AuthContext): Promise<Response> {
  if (!env.DB) return json({ servers: [] });
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS tenant_mcp_servers (
      id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL, server_url TEXT NOT NULL,
      status TEXT NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
      UNIQUE(tenant_id, server_url)
    )`
  ).run();
  const rows = await env.DB.prepare(
    `SELECT id, name, server_url, status, created_at, updated_at FROM tenant_mcp_servers WHERE tenant_id = ? ORDER BY created_at DESC`
  )
    .bind(auth.tenantId)
    .all();
  return json({ servers: rows.results || [] });
}

// ── Handlers ──

async function handleListIntegrations(env: Env, auth: AuthContext): Promise<Response> {
  const db = env.DB;
  if (!db) return json({ integrations: [] });

  const result = await db
    .prepare(
      `SELECT id, provider_config_key, status, created_by, metadata, created_at, updated_at
       FROM tenant_integrations WHERE tenant_id = ? ORDER BY created_at DESC`
    )
    .bind(auth.tenantId)
    .all();

  const integrations = result.results.map((row: any) => ({
    id: row.id,
    provider: row.provider_config_key,
    status: row.status,
    created_by: row.created_by,
    metadata: safeParseJson(row.metadata),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));

  return json({ integrations });
}

async function handleAuthorize(
  env: Env,
  nango: ReturnType<typeof createNangoClient>,
  auth: AuthContext,
  provider: string,
  request: Request
): Promise<Response> {
  const connectionId = nangoConnectionId(auth.tenantId, provider);

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    /* empty body ok */
  }

  const authUrl = nango.getAuthorizationUrl(provider, connectionId, body.extra_params);

  // Record in D1
  const db = env.DB;
  if (db) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await db
      .prepare(
        `INSERT INTO tenant_integrations (id, tenant_id, provider_config_key, nango_connection_id, status, created_by, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'pending', ?, '{}', ?, ?)
         ON CONFLICT (tenant_id, provider_config_key) DO UPDATE SET
           nango_connection_id = excluded.nango_connection_id,
           status = 'pending',
           updated_at = excluded.updated_at`
      )
      .bind(id, auth.tenantId, provider, connectionId, auth.userId, now, now)
      .run();

    await auditLog(
      db,
      auth.tenantId,
      auth.userId,
      "integration.authorize",
      `integration:${provider}`,
      { provider }
    );
  }

  return json({ authorization_url: authUrl, connection_id: connectionId });
}

async function handleGetStatus(
  env: Env,
  nango: ReturnType<typeof createNangoClient>,
  auth: AuthContext,
  provider: string
): Promise<Response> {
  const connectionId = nangoConnectionId(auth.tenantId, provider);

  // Check local record
  const db = env.DB;
  let localRecord: any = null;
  if (db) {
    localRecord = await db
      .prepare(`SELECT * FROM tenant_integrations WHERE tenant_id = ? AND provider_config_key = ?`)
      .bind(auth.tenantId, provider)
      .first();
  }

  // Check Nango for live status
  try {
    const conn = await nango.getConnection(connectionId, provider);
    const status = conn.credentials?.access_token ? "connected" : "expired";

    // Sync status back to D1 if different
    if (db && localRecord && localRecord.status !== status) {
      await db
        .prepare(
          `UPDATE tenant_integrations SET status = ?, updated_at = datetime('now') WHERE tenant_id = ? AND provider_config_key = ?`
        )
        .bind(status, auth.tenantId, provider)
        .run();
    }

    return json({
      provider,
      status,
      connection_id: connectionId,
      created_at: localRecord?.created_at || conn.created_at,
      metadata: safeParseJson(localRecord?.metadata),
    });
  } catch (e) {
    if (e instanceof NangoError && e.status === 404) {
      return json({ provider, status: "not_connected", connection_id: connectionId });
    }
    throw e;
  }
}

async function handleDisconnect(
  env: Env,
  nango: ReturnType<typeof createNangoClient>,
  auth: AuthContext,
  provider: string
): Promise<Response> {
  const connectionId = nangoConnectionId(auth.tenantId, provider);

  try {
    await nango.deleteConnection(connectionId, provider);
  } catch (e) {
    if (!(e instanceof NangoError && e.status === 404)) throw e;
  }

  const db = env.DB;
  if (db) {
    await db
      .prepare(
        `UPDATE tenant_integrations SET status = 'revoked', updated_at = datetime('now')
         WHERE tenant_id = ? AND provider_config_key = ?`
      )
      .bind(auth.tenantId, provider)
      .run();

    await auditLog(
      db,
      auth.tenantId,
      auth.userId,
      "integration.disconnect",
      `integration:${provider}`,
      { provider }
    );
  }

  return json({ success: true, provider, status: "revoked" });
}

// ── Nango OAuth Callback (public — no JWT required) ──

export async function handleNangoCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const connectionId =
    url.searchParams.get("connectionId") || url.searchParams.get("connection_id") || "";
  const providerConfigKey =
    url.searchParams.get("providerConfigKey") || url.searchParams.get("provider_config_key") || "";
  const errorType = url.searchParams.get("errorType") || url.searchParams.get("error");

  const appBase = env.APP_URL || "https://app.integratewise.ai";

  if (errorType) {
    const errorDesc =
      url.searchParams.get("errorDesc") ||
      url.searchParams.get("error_description") ||
      "Authorization failed";
    const redirectUrl = `${appBase}/integrations?error=${encodeURIComponent(errorType)}&provider=${encodeURIComponent(providerConfigKey)}&message=${encodeURIComponent(errorDesc)}`;
    return Response.redirect(redirectUrl, 302);
  }

  if (!connectionId || !providerConfigKey) {
    return Response.redirect(`${appBase}/integrations?error=missing_params`, 302);
  }

  // connectionId format: {tenantId}:{provider}
  const separatorIdx = connectionId.indexOf(":");
  const tenantId = separatorIdx > 0 ? connectionId.substring(0, separatorIdx) : "";
  const provider = separatorIdx > 0 ? connectionId.substring(separatorIdx + 1) : providerConfigKey;

  const db = env.DB;
  let verified = false;
  if (db && tenantId) {
    // Verify the connection is live in Nango before marking active
    const nangoSecret = await readSecret(env.NANGO_SECRET_KEY);
    if (nangoSecret) {
      try {
        const nango = createNangoClient(nangoSecret);
        const conn = await nango.getConnection(connectionId, providerConfigKey);
        verified = Boolean(conn?.credentials?.access_token);
      } catch {
        // Verification failure must never advertise an executable connection.
        verified = false;
      }
    }

    const status = verified ? "active" : "pending";
    await db
      .prepare(
        `UPDATE tenant_integrations SET status = ?, updated_at = datetime('now')
         WHERE tenant_id = ? AND provider_config_key = ?`
      )
      .bind(status, tenantId, providerConfigKey)
      .run();

    await auditLog(db, tenantId, "", "integration.callback", `integration:${provider}`, {
      provider,
      connectionId,
      status,
    });
  }

  const statusParam = verified ? "connected" : "pending";
  const redirectUrl = `${appBase}/integrations?${statusParam}=${encodeURIComponent(provider)}`;
  return Response.redirect(redirectUrl, 302);
}

// ── Helpers ──

function safeParseJson(str: any): any {
  if (!str || typeof str !== "string") return {};
  try {
    return JSON.parse(str);
  } catch {
    return {};
  }
}

async function auditLog(
  db: D1Database,
  tenantId: string,
  userId: string,
  action: string,
  resource: string,
  detail: any
): Promise<void> {
  try {
    await db
      .prepare(
        `INSERT INTO audit_logs (id, tenant_id, user_id, action, resource, detail, created_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`
      )
      .bind(crypto.randomUUID(), tenantId, userId, action, resource, JSON.stringify(detail))
      .run();
  } catch {
    // non-fatal
  }
}
