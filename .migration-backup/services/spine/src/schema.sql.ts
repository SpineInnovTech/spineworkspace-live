/**
 * SpineWorkspace — Spine D1 Schema
 *
 * Canonical DDL for the Adaptive Spine database.
 * Each entity gets one table; metadata is stored in-column for queryability.
 */

export const SPINE_SCHEMA_SQL = /* sql */ `
  CREATE TABLE IF NOT EXISTS connections (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    provider TEXT NOT NULL,
    credential_provider TEXT NOT NULL,
    authorization_ref TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    scopes TEXT DEFAULT '[]',
    health_json TEXT DEFAULT '{"healthy":false,"lastChecked":null}',
    last_validated_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS connectors (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    provider TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '1.0.0',
    status TEXT NOT NULL DEFAULT 'installed',
    configuration_json TEXT DEFAULT '{}',
    capabilities_json TEXT DEFAULT '[]',
    supported_entities_json TEXT DEFAULT '[]',
    supported_events_json TEXT DEFAULT '[]',
    last_sync_at TEXT,
    last_success_at TEXT,
    error TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS "sync-jobs" (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    connector_id TEXT NOT NULL,
    connection_id TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'incremental',
    status TEXT NOT NULL DEFAULT 'pending',
    started_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    completed_at TEXT,
    records_processed INTEGER NOT NULL DEFAULT 0,
    cursor TEXT,
    errors_json TEXT DEFAULT '[]',
    metrics_json TEXT DEFAULT '{"durationMs":null,"recordsPerSecond":null,"bytesProcessed":null}'
  );

  CREATE TABLE IF NOT EXISTS webhooks (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    provider TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    events TEXT DEFAULT '[]',
    secret TEXT,
    url TEXT,
    statistics_json TEXT DEFAULT '{"delivered":0,"failed":0,"lastDeliveryAt":null}',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS schemas (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    entity TEXT NOT NULL,
    fields_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS capabilities (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    name TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '1.0.0',
    summary TEXT,
    config_json TEXT DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS timeline_events (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    category TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    payload_json TEXT DEFAULT '{}',
    user_id TEXT,
    timestamp TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );

  CREATE INDEX IF NOT EXISTS idx_connections_tenant ON connections(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_connectors_tenant ON connectors(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_sync_jobs_tenant ON sync_jobs(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_webhooks_tenant ON webhooks(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_schemas_tenant_entity ON schemas(tenant_id, entity);
  CREATE INDEX IF NOT EXISTS idx_capabilities_tenant ON capabilities(tenant_id);
  CREATE INDEX IF NOT EXISTS idx_timeline_tenant_entity ON timeline_events(tenant_id, entity_type);
`;

export const MIGRATIONS_SQL = `
BEGIN;
${SPINE_SCHEMA_SQL}
COMMIT;
`;

export async function ensureSchema(db: D1Database): Promise<void> {
  // Check if core tables already exist; if so, skip creation to avoid D1 multi-statement parsing issues
  const check = await db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='connections'")
    .first();
  if (check) {
    return; // Schema already initialized
  }
  // Execute the full schema as a single batch - D1 supports multi-statement exec
  await db.exec(SPINE_SCHEMA_SQL);
}

export function runMigrations(db: D1Database): Promise<void> {
  return db.exec(MIGRATIONS_SQL) as unknown as Promise<void>;
}
