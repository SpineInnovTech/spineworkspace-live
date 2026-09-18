/**
 * Integration Routes — managed/Nango-backed external connection management
 *
 * Routes:
 *   GET  /api/v1/integrations                      — list tenant's connected integrations
 *   GET  /api/v1/integrations/callback              — Nango OAuth callback (public, redirects to app)
 *   GET  /api/v1/integrations/:provider             — get connection status for a provider
 *   POST /api/v1/integrations/:provider/authorize   — start OAuth flow via Nango
 *   DELETE /api/v1/integrations/:provider            — disconnect an integration
 *   POST /api/v1/integrations/host-report           — host/managed connector projection ingest
 *   POST /api/v1/integrations/mcp/servers           — register a tenant MCP server
 *   GET  /api/v1/integrations/mcp/servers           — list tenant MCP servers
 *
 * All routes except /callback require JWT auth (tenant + user resolved upstream by gateway).
 * /callback is PUBLIC — intercepted in index.ts before auth; the user is returning from Nango.
 * RBAC: connector:read for reads, connector:create/connector:delete for writes.
 */

import type { Env } from "./index";
import { createNangoClient, nangoConnectionId, NangoError } from "./lib/nango-client";
import {
  auditLog,
  completeManagedConnectionChain,
  containsCredentialShape,
  HOST_CONNECTOR_STATUS,
  HOST_ID_PATTERN,
  isManagedConnectionRef,
  MANAGED_REF_PATTERN,
  projectHostConnector,
  projectHostMcpServer,
  PROVIDER_KEY_PATTERN,
  safeParseJson,
  type HostReportBody,
} from "@integratewise/types";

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

  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/integrations", "");
  const permissions =
    auth.permissions.length > 0 ? auth.permissions : resolvePermissions(auth.role);

  // Host-reported connector projections land BEFORE the Nango client — the
  // host owns these connections, so no Nango credential is involved (or
  // required to be configured) for this path.
  if (path === "/host-report" && request.method === "POST") {
    if (!hasPermission(permissions, "connector:create")) {
      return json({ error: "Forbidden", message: "Missing permission: connector:create" }, 403);
    }
    return handleHostReport(env, auth, request);
  }

  const nangoSecret = await readSecret(env.NANGO_SECRET_KEY);
  if (!nangoSecret) {
    return json({ error: "Integration service not configured" }, 503);
  }

  const nango = createNangoClient(nangoSecret);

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

// ── Host connector projection ingest ──
//
// SpineWorkspace does not own connections. A host environment (ChatGPT,
// Claude, Perplexity, etc.) reports connectors it has already connected and
// authorized; each report is normalized into `tenant_integrations` as a
// projection — `origin: host_composed | host_delegated` in metadata and a
// `host:{host}:{provider}` sentinel in `nango_connection_id` (the column is
// NOT NULL; the sentinel marks the row as host-sourced, never a Nango handle).
//
// The Discovery Agent's 15-minute sweep picks these rows up automatically and
// the `tenant_spine_config.connected_connectors` permit envelope still decides
// whether they are usable — discovery is automatic, access is never assumed.
//
// A first-party Nango row always wins: a host report can only merge evidence
// into its metadata, never repoint or downgrade the real connection.
//
// Credentials are never accepted: any entry carrying a credential-shaped key
// is rejected outright — projections contain identity, status, and scope only.

const HOST_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/;
const PROVIDER_KEY_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const CREDENTIAL_KEY_PATTERN =
  /token|secret|password|authorization|api[_-]?key|bearer|credential|private[_-]?key|session|cookie/i;

const HOST_CONNECTOR_STATUS: Record<string, string> = {
  connected: "active",
  active: "active",
  healthy: "active",
  enabled: "active",
  pending: "pending",
  pending_auth: "pending",
  authorization_required: "pending",
  degraded: "degraded",
  error: "degraded",
  expired: "expired",
  token_expired: "expired",
  revoked: "revoked",
  disabled: "revoked",
  disconnected: "revoked",
};

/** Registry status → tenant_connections CHECK-constrained status enum. */
const CONNECTION_STATUS_MAP: Record<string, string> = {
  active: "healthy",
  pending: "unavailable",
  degraded: "degraded",
  expired: "expired",
  revoked: "revoked",
  unknown: "unavailable",
};

/**
 * Provider key → capability-fabric connection family. Durable tool
 * capabilities bind on (provider, connection_type); grouped providers share
 * their workspace family, everything else binds on its own key.
 */
const PROVIDER_CONNECTION_TYPE: Record<string, string> = {
  gmail: "google_workspace",
  "google-calendar": "google_workspace",
  "google-drive": "google_workspace",
  googledrive: "google_workspace",
  "google-workspace": "google_workspace",
  gcal: "google_workspace",
};

function connectionTypeFor(provider: string): string {
  return PROVIDER_CONNECTION_TYPE[provider] || provider;
}

interface HostReportConnector {
  provider?: unknown;
  id?: unknown;
  status?: unknown;
  scopes?: unknown;
  account_label?: unknown;
  connected_at?: unknown;
  last_seen_at?: unknown;
  /** Opaque managed-layer reference (e.g. a Pipedream account id) — never a credential. */
  connection_ref?: unknown;
}

interface HostReportBody {
  host?: unknown;
  origin?: unknown;
  connectors?: HostReportConnector[];
  mcp_servers?: { name?: unknown; url?: unknown }[];
}

function containsCredentialShape(value: unknown, depth = 0): boolean {
  if (!value || typeof value !== "object" || depth > 4) return false;
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (CREDENTIAL_KEY_PATTERN.test(key)) return true;
    if (containsCredentialShape(child, depth + 1)) return true;
  }
  return false;
}

export async function handleHostReport(
  env: Env,
  auth: AuthContext,
  request: Request
): Promise<Response> {
  const db = env.DB;
  if (!db) return json({ error: "Integration store unavailable" }, 503);

  const body = (await request.json().catch(() => null)) as HostReportBody | null;
  const host = String(body?.host || "").trim().toLowerCase();
  if (!HOST_ID_PATTERN.test(host)) {
    return json(
      { error: "host is required (e.g. chatgpt, claude, perplexity, cursor, devin)" },
      400
    );
  }
  const origin = body?.origin === "host_delegated" ? "host_delegated" : "host_composed";
  const connectors = Array.isArray(body?.connectors) ? body.connectors : [];
  const mcpServers = Array.isArray(body?.mcp_servers) ? body.mcp_servers : [];
  if (connectors.length === 0 && mcpServers.length === 0) {
    return json({ error: "connectors[] or mcp_servers[] required" }, 400);
  }
  if (connectors.length > 100 || mcpServers.length > 100) {
    return json({ error: "too many entries (max 100 each)" }, 400);
  }

  const now = new Date().toISOString();
  const results: Array<{
    provider: string;
    outcome: "inserted" | "updated" | "merged" | "rejected";
    status?: string;
    connection_id?: string;
    reason?: string;
  }> = [];

  for (const entry of connectors) {
    const provider = String(entry?.provider ?? entry?.id ?? "")
      .trim()
      .toLowerCase();
    if (!PROVIDER_KEY_PATTERN.test(provider)) {
      results.push({
        provider: String(entry?.provider ?? entry?.id ?? "").slice(0, 64),
        outcome: "rejected",
        reason: "invalid_provider",
      });
      continue;
    }
    if (containsCredentialShape(entry)) {
      results.push({ provider, outcome: "rejected", reason: "credentials_not_accepted" });
      continue;
    }

    const reportedStatus = String(entry?.status || "")
      .trim()
      .toLowerCase();
    // Unrecognized status is stored as "unknown" — classification then lands
    // the connector in the unresolved lane rather than asserting availability.
    const status = HOST_CONNECTOR_STATUS[reportedStatus] || "unknown";
    const lastSeenAt =
      typeof entry?.connected_at === "string"
        ? entry.connected_at
        : typeof entry?.last_seen_at === "string"
          ? entry.last_seen_at
          : now;
    // The managed-layer reference for this connection (e.g. a Pipedream
    // account id). Opaque to us — resolvable only inside the host/managed
    // layer that owns the connection. Rejected when malformed rather than
    // silently replaced.
    const suppliedRef =
      typeof entry?.connection_ref === "string" && MANAGED_REF_PATTERN.test(entry.connection_ref)
        ? entry.connection_ref
        : undefined;
    if (entry?.connection_ref !== undefined && !suppliedRef) {
      results.push({ provider, outcome: "rejected", reason: "invalid_connection_ref" });
      continue;
    }
    const connectionRef = suppliedRef || `managed:${host}:${provider}`;
    const metadata = {
      origin,
      host,
      backend: "managed",
      reported_status: reportedStatus || "unknown",
      last_seen_at: lastSeenAt,
      scopes: Array.isArray(entry?.scopes)
        ? entry.scopes.filter((s): s is string => typeof s === "string").slice(0, 50)
        : [],
      account_label:
        typeof entry?.account_label === "string" ? entry.account_label.slice(0, 120) : undefined,
      reported_by: auth.userId,
      updated_at: now,
    };

    const existing = await db
      .prepare(
        `SELECT nango_connection_id, status, metadata
           FROM tenant_integrations
          WHERE tenant_id = ? AND provider_config_key = ?`
      )
      .bind(auth.tenantId, provider)
      .first<{
        nango_connection_id?: string | null;
        status?: string | null;
        metadata?: string | null;
      }>();

    if (existing && !isManagedConnectionRef(existing.nango_connection_id)) {
      // A real provider connection outranks a host projection — merge the
      // report as corroborating evidence without touching status or the
      // connection identifier.
      const merged = {
        ...safeParseJson(existing.metadata),
        host_evidence: { ...metadata, first_party_connection_preserved: true },
      };
      await db
        .prepare(
          `UPDATE tenant_integrations SET metadata = ?, updated_at = ?
           WHERE tenant_id = ? AND provider_config_key = ?`
        )
        .bind(JSON.stringify(merged), now, auth.tenantId, provider)
        .run();
      results.push({ provider, outcome: "merged", status: existing.status || undefined });
      continue;
    }

    if (existing) {
      const mergedMetadata = { ...safeParseJson(existing.metadata), ...metadata };
      await db
        .prepare(
          `UPDATE tenant_integrations SET status = ?, nango_connection_id = ?, metadata = ?, updated_at = ?
           WHERE tenant_id = ? AND provider_config_key = ?`
        )
        .bind(status, connectionRef, JSON.stringify(mergedMetadata), now, auth.tenantId, provider)
        .run();
      results.push({ provider, outcome: "updated", status, connection_id: connectionRef });
      await completeManagedConnectionChain(env, auth, provider, connectionRef, host, status, metadata.scopes, false);
      continue;
    }

    await db
      .prepare(
        `INSERT INTO tenant_integrations
           (id, tenant_id, provider_config_key, nango_connection_id, status, created_by, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        crypto.randomUUID(),
        auth.tenantId,
        provider,
        connectionRef,
        status,
        auth.userId,
        JSON.stringify(metadata),
        now,
        now
      )
      .run();
    results.push({ provider, outcome: "inserted", status, connection_id: connectionRef });
    await completeManagedConnectionChain(env, auth, provider, connectionRef, host, status, metadata.scopes, true);
  }

  const mcpResults: Array<{ name: string; outcome: string; reason?: string }> = [];
  for (const server of mcpServers) {
    const name = String(server?.name || "").trim();
    const serverUrl = String(server?.url || "").trim();
    if (!name || !serverUrl) {
      mcpResults.push({ name: name || serverUrl || "unknown", outcome: "rejected", reason: "name_and_url_required" });
      continue;
    }
    let parsed: URL;
    try {
      parsed = new URL(serverUrl);
    } catch {
      mcpResults.push({ name, outcome: "rejected", reason: "invalid_url" });
      continue;
    }
    if (parsed.protocol !== "https:") {
      mcpResults.push({ name, outcome: "rejected", reason: "https_required" });
      continue;
    }
    await db
      .prepare(
        `CREATE TABLE IF NOT EXISTS tenant_mcp_servers (
          id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL, server_url TEXT NOT NULL,
          status TEXT NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
          UNIQUE(tenant_id, server_url)
        )`
      )
      .run();
    await db
      .prepare(
        `INSERT INTO tenant_mcp_servers (id, tenant_id, name, server_url, status, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'pending_discovery', ?, ?, ?)
         ON CONFLICT(tenant_id, server_url) DO UPDATE SET name = excluded.name, updated_at = excluded.updated_at`
      )
      .bind(crypto.randomUUID(), auth.tenantId, name, parsed.toString(), auth.userId, now, now)
      .run();
    mcpResults.push({ name, outcome: "registered" });
  }

  await auditLog(db, auth.tenantId, auth.userId, "integration.host_report", `host:${host}`, {
    host,
    origin,
    providers: results.map((r) => `${r.provider}:${r.outcome}`),
    mcpServers: mcpResults.map((r) => `${r.name}:${r.outcome}`),
  });

  return json({
    host,
    origin,
    results,
    mcp_servers: mcpResults,
    counts: {
      inserted: results.filter((r) => r.outcome === "inserted").length,
      updated: results.filter((r) => r.outcome === "updated").length,
      merged: results.filter((r) => r.outcome === "merged").length,
      rejected: results.filter((r) => r.outcome === "rejected").length,
    },
  });
}

/**
 * Complete the canonical connect sequence for a managed projection — the same
 * chain the Loader runs on a provider `auth.created` event:
 *
 *   confirmed connection → tenant_connections (managed, capability-fabric)
 *                        → tenant_spine_config.connected_connectors (consent envelope)
 *                        → connectors (sync plane)
 *                        → connector-sync creamy trigger (Loader → normalizer
 *                          → domain partitions → pipeline → Spine Fabric)
 *
 * `connected_connectors` is added because the host/managed layer has already
 * recorded the tenant's consent — that is what "confirmed connection" means in
 * this path. Execution still requires the separate governed binding step; this
 * only makes the projection visible to discovery and hydration.
 *
 * Every leg is independently best-effort: a failed leg is logged and skipped so
 * a partially provisioned environment still records the projection honestly.
 */
async function completeManagedConnectionChain(
  env: Env,
  auth: AuthContext,
  provider: string,
  connectionRef: string,
  host: string,
  status: string,
  scopes: string[],
  triggerHydration: boolean
): Promise<void> {
  const db = env.DB;
  if (!db) return;
  const now = new Date().toISOString();

  // 1. Managed connection in the capability fabric (mirrors the Loader's
  //    auth.created registration; execution binding still gated downstream).
  try {
    await db
      .prepare(
        `INSERT INTO tenant_connections
           (id, tenant_id, workspace_id, connector_id, connection_type, provider,
            granted_scopes, status, owner_actor_id, last_checked_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           connector_id = excluded.connector_id,
           connection_type = excluded.connection_type,
           granted_scopes = excluded.granted_scopes,
           status = excluded.status,
           last_checked_at = excluded.last_checked_at,
           updated_at = excluded.updated_at`
      )
      .bind(
        connectionRef,
        auth.tenantId,
        auth.tenantId,
        `managed:${host}`,
        connectionTypeFor(provider),
        provider,
        JSON.stringify(scopes),
        CONNECTION_STATUS_MAP[status] || "unavailable",
        auth.userId,
        now,
        now,
        now
      )
      .run();
  } catch (err) {
    console.warn(`[integrations] tenant_connections write skipped for ${provider}:`, err);
  }

  // 2. Consent envelope — the host already recorded authorization upstream.
  try {
    const row = await db
      .prepare(`SELECT connected_connectors FROM tenant_spine_config WHERE tenant_id = ? LIMIT 1`)
      .bind(auth.tenantId)
      .first<{ connected_connectors?: string | null }>();
    let list: string[] = [];
    if (row?.connected_connectors) {
      try {
        const parsed = JSON.parse(row.connected_connectors);
        if (Array.isArray(parsed)) list = parsed.filter((v): v is string => typeof v === "string");
      } catch {
        list = [];
      }
    }
    if (!list.map((v) => v.toLowerCase()).includes(provider)) {
      list.push(provider);
      await db
        .prepare(
          `UPDATE tenant_spine_config SET connected_connectors = ?, updated_at = datetime('now')
           WHERE tenant_id = ?`
        )
        .bind(JSON.stringify(list), auth.tenantId)
        .run();
    }
  } catch (err) {
    console.warn(`[integrations] connected_connectors update skipped for ${provider}:`, err);
  }

  // 3. Sync-plane connector row (mirrors Loader's D1 connectors write).
  try {
    await db
      .prepare(
        `INSERT OR REPLACE INTO connectors
           (id, user_id, tenant_id, provider, status, sync_enabled, created_at, updated_at, metadata)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)`
      )
      .bind(
        crypto.randomUUID(),
        auth.tenantId,
        auth.tenantId,
        provider,
        status === "active" ? "connected" : status,
        now,
        now,
        JSON.stringify({ origin: "managed", host })
      )
      .run();
  } catch (err) {
    console.warn(`[integrations] connectors row skipped for ${provider}:`, err);
  }

  // 4. Hydration trigger — only for newly projected connections, mirroring
  //    auth.created → creamy. connector-sync resolves entity types from
  //    tenant_spine_config itself and rejects unsupported providers honestly.
  if (triggerHydration && env.CONNECTOR_SYNC && status === "active") {
    try {
      await env.CONNECTOR_SYNC.fetch(
        new Request(`http://connector-sync/api/sync/${encodeURIComponent(auth.tenantId)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-tenant-id": auth.tenantId },
          body: JSON.stringify({ provider, phase: "creamy" }),
        })
      );
    } catch (err) {
      console.warn(`[integrations] hydration trigger failed for ${provider}:`, err);
    }
  }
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

  // A managed/host-owned connection must not be silently replaced by a Nango
  // authorize attempt — the connection lives in the managed layer. Revoke the
  // projection upstream first, or let the report update it.
  if (env.DB) {
    const existing = await env.DB
      .prepare(
        `SELECT nango_connection_id FROM tenant_integrations
         WHERE tenant_id = ? AND provider_config_key = ?`
      )
      .bind(auth.tenantId, provider)
      .first<{ nango_connection_id?: string | null }>();
    if (existing && isManagedConnectionRef(existing.nango_connection_id)) {
      return json(
        {
          error: "managed_connection_exists",
          message:
            "This provider is connected through the managed connector layer. " +
            "Authorize flows only apply to platform-owned connections — revoke " +
            "the projection first or update it via the host report.",
        },
        409
      );
    }
  }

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
  // Check local record
  const db = env.DB;
  let localRecord: any = null;
  if (db) {
    localRecord = await db
      .prepare(`SELECT * FROM tenant_integrations WHERE tenant_id = ? AND provider_config_key = ?`)
      .bind(auth.tenantId, provider)
      .first();
  }

  // Managed/host-owned projection: status comes from the recorded evidence,
  // not Nango — we do not own the connection to interrogate.
  if (localRecord && isManagedConnectionRef(localRecord.nango_connection_id)) {
    return json({
      provider,
      status: localRecord.status === "active" ? "connected" : localRecord.status || "unknown",
      connection_id: localRecord.nango_connection_id,
      origin: "managed",
      created_at: localRecord.created_at,
      metadata: safeParseJson(localRecord.metadata),
    });
  }

  const connectionId = nangoConnectionId(auth.tenantId, provider);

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
  const db = env.DB;

  // Managed/host-owned projection: we cannot disconnect upstream — the host
  // owns the connection. Revoke our projection and the managed connection
  // record so nothing binds it here.
  if (db) {
    const existing = await db
      .prepare(
        `SELECT nango_connection_id FROM tenant_integrations
         WHERE tenant_id = ? AND provider_config_key = ?`
      )
      .bind(auth.tenantId, provider)
      .first<{ nango_connection_id?: string | null }>();
    if (existing && isManagedConnectionRef(existing.nango_connection_id)) {
      await db
        .prepare(
          `UPDATE tenant_integrations SET status = 'revoked', updated_at = datetime('now')
           WHERE tenant_id = ? AND provider_config_key = ?`
        )
        .bind(auth.tenantId, provider)
        .run();
      try {
        await db
          .prepare(
            `UPDATE tenant_connections SET status = 'revoked', updated_at = datetime('now')
             WHERE tenant_id = ? AND id = ?`
          )
          .bind(auth.tenantId, existing.nango_connection_id)
          .run();
      } catch {
        // additive table may be absent in older environments — projection revoke stands
      }
      await auditLog(db, auth.tenantId, auth.userId, "integration.disconnect", `integration:${provider}`, {
        provider,
        origin: "managed",
        note: "projection revoked; upstream connection remains host-owned",
      });
      return json({ success: true, provider, status: "revoked", origin: "managed" });
    }
  }

  const connectionId = nangoConnectionId(auth.tenantId, provider);

  try {
    await nango.deleteConnection(connectionId, provider);
  } catch (e) {
    if (!(e instanceof NangoError && e.status === 404)) throw e;
  }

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
