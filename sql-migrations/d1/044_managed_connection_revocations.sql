-- Migration 044: managed_connection_revocations table
-- Tracks revoked managed connections for audit and compliance
-- This is additive and safe to apply to existing environments.

CREATE TABLE IF NOT EXISTS managed_connection_revocations (
  id TEXT PRIMARY KEY NOT NULL,           -- UUID v4
  tenant_id TEXT NOT NULL,                 -- Tenant isolation
  workspace_id TEXT NOT NULL,              -- Workspace scope
  owner_actor_id TEXT NOT NULL,            -- Who owned the connection
  provider_key TEXT NOT NULL,              -- Provider that was revoked
  environment TEXT NOT NULL CHECK (environment IN ('production', 'preview', 'development')),
  intent_id TEXT NOT NULL,                 -- Reference to managed_connection_intents.id
  intent_version INTEGER NOT NULL CHECK (intent_version >= 1),
  reason TEXT,                             -- Revocation reason: 'user_disconnect', 'security', 'compliance', 'provider_change', 'admin_action'
  revoked_by TEXT NOT NULL,                -- Actor who initiated revocation
  revoked_at TEXT NOT NULL,                -- Unix timestamp or ISO8601
  metadata TEXT DEFAULT '{}',              -- JSON: { nango_connection_id, source_system, evidence_refs }
  FOREIGN KEY (intent_id, tenant_id, workspace_id, owner_actor_id)
    REFERENCES managed_connection_intents (id, tenant_id, workspace_id, owner_actor_id)
);

-- Index: tenant-scoped queries
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_tenant
  ON managed_connection_revocations (tenant_id, revoked_at DESC);

-- Index: by intent for revocation lookup
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_intent
  ON managed_connection_revocations (intent_id, tenant_id);

-- Index: by provider for compliance queries
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_provider
  ON managed_connection_revocations (tenant_id, provider_key, revoked_at DESC);

-- Index: by revoked_by for audit trails
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_actor
  ON managed_connection_revocations (tenant_id, revoked_by, revoked_at DESC);

-- Trigger to update tenant_spine_config.connected_connectors on revocation
-- (This is handled in application code, but we add the table for audit)