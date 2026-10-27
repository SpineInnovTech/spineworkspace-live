import type { Env } from "./index";
interface Connection {
  id: string;
  provider: string;
  connector_id: string;
  connection_type: string;
  status: string;
  authorization_status: string;
  granted_scopes: string;
  created_at: string;
  updated_at: string;
  workspace_id: string;
}
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });
const active = (status: string) =>
  ["active", "healthy", "connected", "authorized"].includes(status);

/** Called only after Gateway verifies membership and resolves workspace authority. */
export async function routeInitialData(
  request: Request,
  env: Pick<Env, "DB" | "CONNECTOR_SYNC">,
  actor: { tenantId: string; workspaceId: string; userId: string }
): Promise<Response> {
  if (!["GET", "POST"].includes(request.method)) return json({ error: "method_not_allowed" }, 405);
  if (!actor.tenantId || !actor.workspaceId || !actor.userId)
    return json({ error: "membership_required" }, 403);
  if (!env.DB) return json({ error: "connection_store_unavailable" }, 503);
  if (request.method === "POST") {
    const body = await request.text();
    if (body.trim() && body.trim() !== "{}")
      return json({ error: "initial_data_fields_not_allowed" }, 400);
  }
  try {
    const result = await env.DB.prepare(
      `SELECT id, provider, connector_id, connection_type, status,
      authorization_status, granted_scopes, created_at, updated_at, workspace_id FROM tenant_connections WHERE tenant_id = ?`
    )
      .bind(actor.tenantId)
      .all<Connection>();
    const connections = result.results || [];
    const providers = [];
    for (const connection of connections) {
      if (
        connection.workspace_id !== actor.workspaceId &&
        !(
          connection.workspace_id === actor.tenantId &&
          /^(managed:|host:)/.test(connection.connector_id)
        )
      )
        continue;
      const base = { provider: connection.provider, connectionId: connection.id };
      if (connection.authorization_status !== "active" || !active(connection.status)) {
        providers.push({ ...base, state: "authorization_required" });
        continue;
      }
      const hostOwned =
        /^(managed:|host:)/.test(connection.id) ||
        /^(managed:|host:)/.test(connection.connector_id);
      if (hostOwned) {
        providers.push({ ...base, state: "awaiting_host_data" });
        continue;
      }
      // The current Loader resolves one OAuth account per tenant/provider.
      if (
        connection.id !== `nango:${connection.provider}:${actor.tenantId}` ||
        connection.connection_type !== "oauth2" ||
        connections.filter(
          (c) =>
            c.provider === connection.provider &&
            active(c.status) &&
            c.authorization_status === "active"
        ).length !== 1
      ) {
        providers.push({ ...base, state: "adapter_required" });
        continue;
      }
      if (!env.CONNECTOR_SYNC) {
        providers.push({ ...base, state: "unavailable" });
        continue;
      }
      const path =
        request.method === "POST"
          ? `/api/sync/${encodeURIComponent(actor.tenantId)}`
          : `/api/status/${encodeURIComponent(actor.tenantId)}/${encodeURIComponent(connection.provider)}`;
      const revisionBytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
          JSON.stringify([
            actor.workspaceId,
            connection.id,
            connection.created_at,
            connection.updated_at,
            connection.granted_scopes,
          ])
        )
      );
      const revision = Array.from(new Uint8Array(revisionBytes), (byte) =>
        byte.toString(16).padStart(2, "0")
      ).join("");
      const response = await env.CONNECTOR_SYNC.fetch(
        new Request(`https://connector-sync.internal${path}`, {
          method: request.method,
          headers: { "content-type": "application/json", "x-tenant-id": actor.tenantId },
          ...(request.method === "POST"
            ? {
                body: JSON.stringify({
                  provider: connection.provider,
                  phase: "creamy",
                  limit: 100,
                  initialAdmissionKey: revision,
                  connectionId: connection.id,
                  workspaceId: actor.workspaceId,
                }),
              }
            : {}),
        })
      );
      const status = (await response.json()) as Record<string, unknown>;
      providers.push({
        ...base,
        state: response.ok
          ? request.method === "POST"
            ? "started"
            : String(status.status || "pending")
          : "unavailable",
        jobId: typeof status.jobId === "string" ? status.jobId : undefined,
        phase: status.phase,
        lastCreamyAt: status.last_creamy_at,
        lastFullSyncAt: status.last_full_sync_at,
        coverage: status.syncCoverage,
        error: response.ok ? status.error : "sync_unavailable",
      });
    }
    return json({ providers });
  } catch {
    return json({ error: "initial_data_unavailable" }, 503);
  }
}
