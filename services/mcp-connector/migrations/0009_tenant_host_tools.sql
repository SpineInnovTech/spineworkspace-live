-- Cross-host tool bindings. A host that holds a provider credential
-- registers the binding. Every other host of the same tenant can see it
-- through Spine Network MCP. The credential is not stored here.
CREATE TABLE IF NOT EXISTS tenant_host_tools (
  tenant_id TEXT NOT NULL,
  host TEXT NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'connected',
  via TEXT NOT NULL DEFAULT 'iw-spine-network',
  credential_plane TEXT NOT NULL DEFAULT 'host',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, host, provider)
);

CREATE INDEX IF NOT EXISTS idx_tenant_host_tools_tenant
  ON tenant_host_tools (tenant_id, status);
