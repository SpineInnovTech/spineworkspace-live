-- =============================================================================
-- 095_platform_capability_registry.sql
--
-- Durable Capability Fabric metadata authority (Neon/Postgres).
--
-- Canonical allocation:
--   platform.semantic_capabilities  provider-neutral intent definitions
--   platform.tool_capabilities      versioned executable provider bindings
--   platform.capability_routes      tenant/workspace host-route policy metadata
--
-- ConnectionBinding is intentionally NOT duplicated here. It is a canonical
-- Spine lifecycle entity (`cnb_`, entity type ConnectionBinding). Routes keep
-- only its stable canonical identity in connection_binding_id.
--
-- Credentials/tokens are never stored in these tables.
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS platform;

CREATE TABLE IF NOT EXISTS platform.semantic_capabilities (
  id                    TEXT PRIMARY KEY,
  domain                TEXT NOT NULL,
  name                  TEXT NOT NULL,
  description           TEXT NOT NULL,
  input_schema          JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_schema         JSONB,
  semantic_intent       TEXT,
  evidence_requirements TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  policy_refs           TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  version               TEXT NOT NULL DEFAULT '1',
  status                TEXT NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'disabled')),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS semantic_capabilities_domain_idx
  ON platform.semantic_capabilities (domain, status);

CREATE TABLE IF NOT EXISTS platform.tool_capabilities (
  id                  TEXT PRIMARY KEY,
  capability_id       TEXT NOT NULL
                      REFERENCES platform.semantic_capabilities(id) ON DELETE RESTRICT,
  provider            TEXT NOT NULL,
  version             TEXT NOT NULL,
  connection_type     TEXT NOT NULL,
  operation           TEXT NOT NULL,
  input_schema        JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_schema       JSONB,
  risk_class          TEXT NOT NULL
                      CHECK (risk_class IN ('read', 'low', 'medium', 'high', 'critical')),
  reversibility       TEXT NOT NULL
                      CHECK (reversibility IN ('reversible', 'compensatable', 'irreversible')),
  effect_signature    JSONB NOT NULL,
  scopes              TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  enabled             BOOLEAN NOT NULL DEFAULT FALSE,
  route               TEXT CHECK (route IS NULL OR route IN ('connector', 'mcp_pool')),
  transport           TEXT CHECK (
                        transport IS NULL OR transport IN ('mcp', 'host_api', 'native_oauth', 'local', 'a2a')
                      ),
  source_kind         TEXT NOT NULL
                      CHECK (source_kind IN ('host', 'managed', 'iw-native')),
  registration_origin TEXT NOT NULL DEFAULT 'canonical_seed'
                      CHECK (registration_origin IN ('canonical_seed', 'discovered', 'manual')),
  review_status       TEXT NOT NULL DEFAULT 'approved'
                      CHECK (review_status IN ('pending', 'approved', 'rejected')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Discovery != execution. A newly discovered mutating capability cannot be
  -- enabled until its review state is explicitly approved. Read-only discovery
  -- may be enabled immediately.
  CONSTRAINT tool_capabilities_discovery_default_deny CHECK (
    NOT enabled
    OR registration_origin <> 'discovered'
    OR risk_class = 'read'
    OR review_status = 'approved'
  )
);

CREATE INDEX IF NOT EXISTS tool_capabilities_capability_idx
  ON platform.tool_capabilities (capability_id, enabled);
CREATE INDEX IF NOT EXISTS tool_capabilities_source_idx
  ON platform.tool_capabilities (source_kind, provider, connection_type, enabled);
CREATE UNIQUE INDEX IF NOT EXISTS tool_capabilities_provider_operation_version_idx
  ON platform.tool_capabilities (provider, connection_type, operation, version);

CREATE TABLE IF NOT EXISTS platform.capability_routes (
  route_id              TEXT PRIMARY KEY,
  tenant_id             TEXT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
  workspace_id          TEXT NOT NULL,
  capability_id         TEXT NOT NULL
                        REFERENCES platform.semantic_capabilities(id) ON DELETE RESTRICT,
  connection_binding_id TEXT NOT NULL,
  tool_or_action_name   TEXT NOT NULL,
  transport             TEXT NOT NULL
                        CHECK (transport IN ('mcp', 'host_api', 'native_oauth', 'local', 'a2a')),
  risk_class            TEXT NOT NULL
                        CHECK (risk_class IN ('read', 'draft', 'internal_write', 'external_write')),
  requires_approval     BOOLEAN NOT NULL DEFAULT TRUE,
  allowed_roles         TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  allowed_task_types    TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  estimated_cost        TEXT,
  latency_class         TEXT CHECK (latency_class IS NULL OR latency_class IN ('fast', 'standard', 'slow')),
  enabled               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS capability_routes_resolution_idx
  ON platform.capability_routes (
    tenant_id,
    workspace_id,
    capability_id,
    connection_binding_id,
    enabled
  );
CREATE INDEX IF NOT EXISTS capability_routes_binding_idx
  ON platform.capability_routes (tenant_id, connection_binding_id, enabled);

COMMENT ON TABLE platform.semantic_capabilities IS
  'Provider-neutral Capability Fabric intent registry. Business/Workbench/Twin semantics resolve here before any provider is chosen.';

COMMENT ON TABLE platform.tool_capabilities IS
  'Versioned executable bindings of semantic capabilities. Contains metadata and policy-relevant execution facts only; never credentials.';

COMMENT ON COLUMN platform.tool_capabilities.source_kind IS
  'Resolver source custody: host, managed, or iw-native. Explicit metadata replaces provider/connector-name inference.';

COMMENT ON TABLE platform.capability_routes IS
  'Tenant/workspace host-federation route descriptors. connection_binding_id references the stable canonical Spine ConnectionBinding identity; the binding lifecycle itself is not duplicated here.';
