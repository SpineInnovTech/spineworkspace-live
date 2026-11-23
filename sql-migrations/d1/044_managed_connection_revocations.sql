-- Migration 044: Create managed_connection_revocations table
-- Enables fail-closed revocation for managed connections (PR #840)
-- Revocation records are immutable once written; no soft-delete.
-- Authorization is enforced at the application layer (Gateway/Tenants services).
-- D1 uses TEXT for UUIDs; application layer generates UUIDs.

-- 1. Create the revocation table
CREATE TABLE IF NOT EXISTS managed_connection_revocations (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  connection_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (length(reason) <= 500),
  revoked_by_actor_id TEXT NOT NULL,
  revoked_at INTEGER NOT NULL, -- unix ms
  notified_at INTEGER,          -- unix ms when notification sent (nullable)
  acknowledged_at INTEGER,      -- unix ms when ack received (nullable)
  metadata TEXT DEFAULT '{}'    -- JSON as TEXT
);

-- 2. Index for tenant-scoped revocation queries
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_tenant
  ON managed_connection_revocations (tenant_id);

-- 3. Index for connection-scoped lookups
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_connection
  ON managed_connection_revocations (connection_id);

-- 4. Composite index for workspace + tenant queries
CREATE INDEX IF NOT EXISTS idx_managed_connection_revocations_workspace_tenant
  ON managed_connection_revocations (workspace_id, tenant_id);

-- 5. Service-role policy for backend workers (tenants service)
-- Note: D1 doesn't support RLS; authorization enforced at application layer.
-- This is a documentation placeholder for the service-role pattern.
-- Actual enforcement: Gateway/Tenants services check auth.role() == 'service_role'
-- before performing write operations on this table.