-- 014_connection_binding_identity.sql
--
-- One binding per (tenant, connector, provider account).
--
-- Deployment is host-controlled: IntegrateWise does not own the connector or the
-- credential. What this table records is a *binding* to a connection held by a
-- host or provider — never a secret.
--
-- That is precisely why `id` and the host's connection handle cannot carry
-- identity. A host can re-mint its handle on re-authorization, and a caller can
-- supply a fresh `id`; either produces a duplicate row for the same underlying
-- account. The provider's own account identifier (Salesforce org id, HubSpot
-- portal id, Slack team id, Stripe account id) is the one value that stays
-- stable across re-auth, host change, and credential rotation.
--
-- Host is deliberately NOT part of the key. The same provider account reached
-- through two hosts is one business connection with two routes, not two
-- connections — that is what "connect once" means.

ALTER TABLE tenant_connections ADD COLUMN provider_account_id TEXT;
ALTER TABLE tenant_connections ADD COLUMN provider_account_label TEXT;
ALTER TABLE tenant_connections ADD COLUMN host_id TEXT;
ALTER TABLE tenant_connections ADD COLUMN connection_ref TEXT;

-- Backfill note: rows predating this migration have no provider account. SQLite
-- treats NULLs as distinct in a UNIQUE index, so legacy rows do not collide and
-- do not block this migration. They remain unenforced until reconciled — query
-- `WHERE provider_account_id IS NULL` to find them.
CREATE UNIQUE INDEX IF NOT EXISTS idx_tenant_connections_account
  ON tenant_connections (tenant_id, connector_id, provider_account_id)
  WHERE provider_account_id IS NOT NULL;

-- Supports "which bindings exist for this provider account across tenants",
-- used when a host offers an existing connection for reuse.
CREATE INDEX IF NOT EXISTS idx_tenant_connections_provider_account
  ON tenant_connections (provider, provider_account_id)
  WHERE provider_account_id IS NOT NULL;
