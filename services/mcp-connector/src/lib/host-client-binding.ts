import hostAdaptersConfig from "../../../../config/hosts/host-adapters.json";

/**
 * Verified host-client binding (One Auth).
 *
 * A host acting for a person (Hermes, OpenCode, …) signs in through One Auth
 * with its own OAuth client. The client's registration — usually dynamic, so
 * its name is self-declared — never establishes which host it is. A host
 * identity exists only when a tenant owner or admin has bound that exact
 * OAuth client to a registered host adapter. The binding is the tenant's host
 * executor row in `tenant_integrations` (the same row the governed execution
 * path checks before a host may claim work), marked
 * `metadata.kind = "host_client_binding"` with the bound
 * `metadata.oauth_client_id`.
 *
 * Fails closed: no row, an inactive row, an unregistered adapter, more than
 * one active binding for the client, or a store error all yield no host.
 */
export const HOST_CLIENT_BINDING_KIND = "host_client_binding";

export interface HostClientBinding {
  bindingId: string;
  hostAdapter: string;
  workspaceId: string | null;
  allowedCapabilities: string[];
}

const REGISTERED_HOST_ADAPTERS: ReadonlySet<string> = new Set(
  ((hostAdaptersConfig as { adapters?: Array<{ id?: unknown }> }).adapters || [])
    .map((adapter) => (typeof adapter.id === "string" ? adapter.id : ""))
    .filter(Boolean)
);

export function isRegisteredHostAdapter(id: string): boolean {
  return REGISTERED_HOST_ADAPTERS.has(id);
}

function parseMetadata(raw: unknown): Record<string, unknown> {
  if (typeof raw !== "string" || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export async function resolveHostClientBinding(
  db: D1Database | undefined,
  tenantId: string | undefined,
  oauthClientId: string | undefined
): Promise<HostClientBinding | null> {
  const tenant = tenantId?.trim();
  const client = oauthClientId?.trim();
  if (!db || !tenant || !client) return null;
  try {
    const { results } = await db
      .prepare(
        `SELECT id, provider_config_key, workspace_id, metadata
           FROM tenant_integrations
          WHERE tenant_id = ?
            AND lower(trim(status)) IN ('active', 'connected')
            AND json_valid(metadata)
            AND json_extract(metadata, '$.kind') = ?
            AND json_extract(metadata, '$.oauth_client_id') = ?
          ORDER BY updated_at DESC, id
          LIMIT 2`
      )
      .bind(tenant, HOST_CLIENT_BINDING_KIND, client)
      .all<{ id: string; provider_config_key: string; workspace_id: string | null; metadata: string | null }>();
    const rows = results || [];
    // Two active bindings for one client would let row order pick the host.
    if (rows.length !== 1) return null;
    const row = rows[0];
    const hostAdapter = String(row.provider_config_key || "").trim();
    if (!isRegisteredHostAdapter(hostAdapter)) return null;
    const metadata = parseMetadata(row.metadata);
    const allowedCapabilities = Array.isArray(metadata.allowed_capabilities)
      ? metadata.allowed_capabilities.filter((value): value is string => typeof value === "string" && value.trim().length > 0)
      : [];
    return {
      bindingId: String(row.id),
      hostAdapter,
      workspaceId: row.workspace_id ? String(row.workspace_id) : null,
      allowedCapabilities,
    };
  } catch {
    return null;
  }
}
