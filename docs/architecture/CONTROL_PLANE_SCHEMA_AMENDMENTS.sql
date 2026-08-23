-- =====================================================
-- INTEGRATEWISE CONTROL PLANE SCHEMA AMENDMENTS
-- =====================================================
--
-- SCOPE: Neon Postgres additions required by SPEC_AMENDMENTS_v1.md
-- These tables are control-plane concerns managed in the canonical
-- Neon Fortress, not in per-tenant D1 databases.
--
-- AUTHORITY: SPEC_AMENDMENTS_v1.md (Amendments 1, 3, 4)
-- =====================================================

-- =====================================================
-- AMENDMENT 1: TENANT RUNTIME REGISTRY
-- =====================================================
-- Maps each tenant to its Workers for Platforms runtime Worker.
-- The Gateway reads this to dispatch requests to the correct
-- tenant runtime, which has env.SPINE_DB statically bound.

CREATE TABLE tenant_runtime_registry (
    tenant_id TEXT PRIMARY KEY NOT NULL,
    runtime_script_name TEXT NOT NULL UNIQUE,
    dispatch_namespace TEXT NOT NULL,
    d1_database_id TEXT NOT NULL,
    control_plane_account_id TEXT NOT NULL DEFAULT 'primary',
    runtime_version TEXT NOT NULL,
    deployment_status TEXT NOT NULL DEFAULT 'active' CHECK (
        deployment_status IN ('active', 'deploying', 'draining', 'suspended')
    ),
    region_or_jurisdiction TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tenant_runtime_status
ON tenant_runtime_registry(deployment_status)
WHERE deployment_status = 'active';

-- =====================================================
-- AMENDMENT 3: D1 FLEET CAPACITY TRACKING
-- =====================================================
-- Tracks per-tenant D1 database sizes and per-account database counts
-- to enforce the fleet capacity policy.

CREATE TABLE d1_fleet_metrics (
    tenant_id TEXT PRIMARY KEY NOT NULL
        REFERENCES tenant_runtime_registry(tenant_id),
    d1_database_id TEXT NOT NULL,
    control_plane_account_id TEXT NOT NULL,
    estimated_size_bytes BIGINT NOT NULL DEFAULT 0,
    row_count_estimate BIGINT NOT NULL DEFAULT 0,
    last_measured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    warning_issued_at TIMESTAMPTZ,
    migration_required BOOLEAN NOT NULL DEFAULT false,
    migration_target TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE d1_account_capacity (
    control_plane_account_id TEXT PRIMARY KEY NOT NULL,
    database_count INTEGER NOT NULL DEFAULT 0,
    total_storage_bytes BIGINT NOT NULL DEFAULT 0,
    warning_threshold_databases INTEGER NOT NULL DEFAULT 40000,
    hard_threshold_databases INTEGER NOT NULL DEFAULT 47500,
    warning_threshold_tenant_bytes BIGINT NOT NULL DEFAULT 7516192768,  -- 7 GB
    hard_threshold_tenant_bytes BIGINT NOT NULL DEFAULT 9663676416,     -- 9 GB
    last_measured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- AMENDMENT 4: CATALOG VERSIONING
-- =====================================================
-- Separates connector and plugin identity from their versioned releases.
-- Replaces the single-row-per-connector pattern that prevented version
-- management.

-- Connector identity (replaces spine_network_id PK pattern for catalog)
CREATE TABLE connector_catalog_v2 (
    connector_key TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    category TEXT NOT NULL,
    developer_id TEXT NOT NULL,
    logo_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Connector versioned releases
CREATE TABLE connector_versions (
    connector_key TEXT NOT NULL REFERENCES connector_catalog_v2(connector_key),
    version TEXT NOT NULL,
    auth_type TEXT NOT NULL,
    mcp_endpoint TEXT,
    spec_json JSONB NOT NULL,
    manifest_version TEXT NOT NULL DEFAULT '1.0',
    is_published BOOLEAN NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    deprecated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (connector_key, version)
);

CREATE INDEX idx_connector_versions_published
ON connector_versions(connector_key, is_published)
WHERE is_published = true;

-- Plugin identity
CREATE TABLE plugin_catalog (
    plugin_key TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    category TEXT NOT NULL,
    developer_id TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Plugin versioned releases
CREATE TABLE plugin_versions (
    plugin_key TEXT NOT NULL REFERENCES plugin_catalog(plugin_key),
    version TEXT NOT NULL,
    manifest_json JSONB NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    deprecated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (plugin_key, version)
);

CREATE INDEX idx_plugin_versions_published
ON plugin_versions(plugin_key, is_published)
WHERE is_published = true;

-- MCP tool versioned releases (optional, per Amendment 4)
CREATE TABLE mcp_tool_versions (
    tool_key TEXT NOT NULL,
    version TEXT NOT NULL,
    tool_schema_json JSONB NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    deprecated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (tool_key, version)
);
