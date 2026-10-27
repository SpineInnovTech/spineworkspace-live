import { getConnectionDetails, toNangoIntegrationId } from "./lib/nango";
export class SyncBindingDenied extends Error {}
export async function resolveBoundSync(
  env: { EDGE_DB?: D1Database; NANGO_SECRET_KEY?: string; NANGO_BASE_URL?: string },
  scope: { tenantId: string; workspaceId: string; provider: string; connectionId: string }
) {
  if (!scope.workspaceId || scope.connectionId !== `nango:${scope.provider}:${scope.tenantId}`)
    throw new SyncBindingDenied("sync_binding_denied");
  if (!env.EDGE_DB || !env.NANGO_SECRET_KEY) throw new Error("sync_binding_unavailable");
  const row = await env.EDGE_DB.prepare(
    `SELECT id FROM tenant_connections WHERE id = ? AND tenant_id = ?
    AND workspace_id = ? AND provider = ? AND connector_id = ? AND connection_type = 'oauth2'
    AND authorization_status = 'active' AND status IN ('healthy','connected','active','authorized')`
  )
    .bind(scope.connectionId, scope.tenantId, scope.workspaceId, scope.provider, scope.provider)
    .first();
  if (!row) throw new SyncBindingDenied("sync_binding_denied");
  const details = await getConnectionDetails(
    { NANGO_SECRET_KEY: env.NANGO_SECRET_KEY, NANGO_BASE_URL: env.NANGO_BASE_URL },
    toNangoIntegrationId(scope.provider),
    scope.tenantId
  );
  if (
    details.connection_id !== scope.tenantId ||
    details.provider_config_key !== toNangoIntegrationId(scope.provider) ||
    !details.credentials?.access_token
  )
    throw new SyncBindingDenied("sync_credential_binding_mismatch");
  return { accessToken: details.credentials.access_token, metadata: details.metadata || {} };
}
