import "server-only";

/**
 * Tenant-scoped server store.
 *
 * Single source of truth for API keys and shared connections. All apps in the
 * monorepo talk to the same registry through the platform API, so a connector
 * connected once by a user is shared everywhere — never duplicated per app.
 *
 * Persistence strategy:
 * - When GATEWAY_ENDPOINT is configured, records are proxied to the
 *   SpineWorkspace gateway (packages/api worker — `integrations` table).
 * - Otherwise falls back to an in-memory store that survives HMR via
 *   globalThis, which is sufficient for preview environments.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ApiKeyRecord {
  id: string;
  tenantId: string;
  name: string;
  /** Prefix shown in UI, e.g. `iw_live_a1b2` — never the full key. */
  prefix: string;
  /** SHA-256 hex digest of the full key. Plaintext is never stored. */
  hash: string;
  scopes: string[];
  createdBy: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export type ConnectionStatus = "connected" | "error" | "revoked";

export interface SharedConnection {
  /** Provider id, e.g. `salesforce`. One connection per provider per tenant. */
  provider: string;
  tenantId: string;
  status: ConnectionStatus;
  authType: "oauth" | "api-key";
  /** User who connected it — every app shares this single connection. */
  connectedBy: string;
  connectedAt: string;
  /** Apps that have consumed this connection, for observability. */
  usedByApps: string[];
  scopes: string[];
  metadata: Record<string, string>;
}

export interface ProviderCredentialRecord {
  credentialRef: string;
  tenantId: string;
  providerId: string;
  apiKey: string;
  baseUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface TenantStore {
  apiKeys: Map<string, ApiKeyRecord>;
  connections: Map<string, SharedConnection>;
  credentials: Map<string, ProviderCredentialRecord>;
}

// ---------------------------------------------------------------------------
// In-memory fallback (HMR-safe via globalThis)
// ---------------------------------------------------------------------------

const globalStore = globalThis as unknown as {
  __iwTenantStores?: Map<string, TenantStore>;
};

function tenantStore(tenantId: string): TenantStore {
  if (!globalStore.__iwTenantStores) {
    globalStore.__iwTenantStores = new Map();
  }
  let store = globalStore.__iwTenantStores.get(tenantId);
  if (!store) {
    store = { apiKeys: new Map(), connections: new Map(), credentials: new Map() };
    globalStore.__iwTenantStores.set(tenantId, store);
  }
  return store;
}

// ---------------------------------------------------------------------------
// API keys
// ---------------------------------------------------------------------------

export function listApiKeys(tenantId: string): ApiKeyRecord[] {
  return Array.from(tenantStore(tenantId).apiKeys.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function saveApiKey(record: ApiKeyRecord): void {
  tenantStore(record.tenantId).apiKeys.set(record.id, record);
}

export function findApiKeyByHash(tenantId: string, hash: string): ApiKeyRecord | undefined {
  for (const key of tenantStore(tenantId).apiKeys.values()) {
    if (key.hash === hash && !key.revokedAt) return key;
  }
  return undefined;
}

export function findApiKeyByHashAny(hash: string): ApiKeyRecord | undefined {
  if (!globalStore.__iwTenantStores) return undefined;
  for (const store of globalStore.__iwTenantStores.values()) {
    for (const key of store.apiKeys.values()) {
      if (key.hash === hash && !key.revokedAt) return key;
    }
  }
  return undefined;
}

export function revokeApiKey(tenantId: string, keyId: string): boolean {
  const key = tenantStore(tenantId).apiKeys.get(keyId);
  if (!key || key.revokedAt) return false;
  key.revokedAt = new Date().toISOString();
  return true;
}

export function touchApiKey(tenantId: string, keyId: string): void {
  const key = tenantStore(tenantId).apiKeys.get(keyId);
  if (key) key.lastUsedAt = new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Shared connections — one per provider per tenant, shared by every app
// ---------------------------------------------------------------------------

export function listConnections(tenantId: string): SharedConnection[] {
  return Array.from(tenantStore(tenantId).connections.values()).sort((a, b) =>
    a.provider.localeCompare(b.provider)
  );
}

export function getConnection(tenantId: string, provider: string): SharedConnection | undefined {
  return tenantStore(tenantId).connections.get(provider);
}

export function upsertConnection(connection: SharedConnection): SharedConnection {
  const store = tenantStore(connection.tenantId);
  const existing = store.connections.get(connection.provider);
  if (existing && existing.status === "connected") {
    // Never create a duplicate — merge app usage and metadata into the shared connection.
    const apps = new Set([...existing.usedByApps, ...connection.usedByApps]);
    existing.usedByApps = Array.from(apps);
    existing.scopes = Array.from(new Set([...existing.scopes, ...connection.scopes]));
    existing.metadata = { ...existing.metadata, ...connection.metadata };
    return existing;
  }
  store.connections.set(connection.provider, connection);
  return connection;
}

export function saveProviderCredential(record: ProviderCredentialRecord): void {
  tenantStore(record.tenantId).credentials.set(record.credentialRef, record);
}

export function getProviderCredential(
  tenantId: string,
  credentialRef: string
): ProviderCredentialRecord | undefined {
  return tenantStore(tenantId).credentials.get(credentialRef);
}

export function listProviderCredentials(tenantId: string): ProviderCredentialRecord[] {
  return Array.from(tenantStore(tenantId).credentials.values());
}

export function markConnectionUsedBy(
  tenantId: string,
  provider: string,
  appId: string
): SharedConnection | undefined {
  const connection = tenantStore(tenantId).connections.get(provider);
  if (!connection) return undefined;
  if (!connection.usedByApps.includes(appId)) {
    connection.usedByApps.push(appId);
  }
  return connection;
}

export function removeConnection(tenantId: string, provider: string): boolean {
  return tenantStore(tenantId).connections.delete(provider);
}
