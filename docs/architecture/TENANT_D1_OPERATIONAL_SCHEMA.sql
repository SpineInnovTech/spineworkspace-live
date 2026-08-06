-- =====================================================
-- INTEGRATEWISE PER-TENANT D1 OPERATIONAL SPINE SCHEMA
-- =====================================================
--
-- SCOPE: This schema defines the operational tables deployed to each
-- tenant's isolated D1 database via Workers for Platforms.
--
-- AUTHORITY: SPEC_AMENDMENTS_v1.md (Amendments 1, 5, 6, 9, 11)
--
-- RULES:
-- - Every table carries tenant_id even though the database is per-tenant
--   (Amendment 11: defense in depth, portable exports, forensic inspection)
-- - tenant_id is injected by the tenant runtime, never client-supplied
-- - D1 batch operations are used as transactions for atomic writes
-- - All timestamps use TEXT with CURRENT_TIMESTAMP (D1 SQLite dialect)
--
-- This schema is operational state only. Neon Postgres remains the
-- canonical Fortress. These tables are rebuildable from Fortress and
-- R2 evidence.
-- =====================================================

-- =====================================================
-- AMENDMENT 5: IDEMPOTENCY PERSISTENCE
-- =====================================================

CREATE TABLE processed_commands (
    command_id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    command_type TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    payload_hash TEXT NOT NULL,
    status TEXT NOT NULL CHECK (
        status IN ('processing', 'completed', 'failed')
    ),
    result_ref TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TEXT
);

CREATE UNIQUE INDEX idx_processed_commands_idempotency
ON processed_commands(command_type, actor_id, idempotency_key);

CREATE INDEX idx_processed_commands_tenant
ON processed_commands(tenant_id);

-- =====================================================
-- AMENDMENT 6: TRANSACTIONAL OUTBOX
-- =====================================================

CREATE TABLE event_outbox (
    event_id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    aggregate_type TEXT NOT NULL,
    aggregate_id TEXT NOT NULL,
    workspace_id TEXT,
    payload_json TEXT NOT NULL,
    payload_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'publishing', 'published', 'failed')
    ),
    attempt_count INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 5,
    last_attempt_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TEXT
);

CREATE INDEX idx_event_outbox_pending
ON event_outbox(status, created_at)
WHERE status = 'pending';

CREATE INDEX idx_event_outbox_tenant
ON event_outbox(tenant_id);

-- =====================================================
-- AMENDMENT 9: RECONCILIATION OBSERVATIONS
-- =====================================================

CREATE TABLE reconciliation_runs (
    id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    invocation_id TEXT NOT NULL,
    capability_key TEXT NOT NULL,
    connection_id TEXT,
    expected_state TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'observing',
            'verified',
            'partially_verified',
            'failed',
            'compensation_required',
            'compensated',
            'compensation_failed'
        )
    ),
    max_attempts INTEGER NOT NULL DEFAULT 3,
    current_attempt INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reconciliation_runs_tenant
ON reconciliation_runs(tenant_id);

CREATE INDEX idx_reconciliation_runs_status
ON reconciliation_runs(status)
WHERE status NOT IN ('verified', 'compensated', 'compensation_failed', 'failed');

CREATE TABLE reconciliation_observations (
    observation_id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    reconciliation_run_id TEXT NOT NULL,
    attempt_number INTEGER NOT NULL,
    observed_state TEXT,
    provider_status TEXT,
    matches_expected INTEGER NOT NULL DEFAULT 0,
    evidence_ref TEXT,
    observed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reconciliation_run_id)
      REFERENCES reconciliation_runs(id)
);

CREATE UNIQUE INDEX idx_reconciliation_observation_attempt
ON reconciliation_observations(reconciliation_run_id, attempt_number);

CREATE INDEX idx_reconciliation_observations_tenant
ON reconciliation_observations(tenant_id);

-- =====================================================
-- OPERATIONAL AUDIT LOG (per-tenant)
-- =====================================================

CREATE TABLE operational_audit_log (
    audit_id TEXT PRIMARY KEY NOT NULL,
    tenant_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    actor_type TEXT NOT NULL CHECK (
        actor_type IN ('user', 'agent', 'system', 'mcp_client')
    ),
    workspace_id TEXT,
    aggregate_type TEXT,
    aggregate_id TEXT,
    command_id TEXT,
    correlation_id TEXT NOT NULL,
    causation_id TEXT,
    payload_hash TEXT NOT NULL,
    previous_event_hash TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_operational_audit_tenant
ON operational_audit_log(tenant_id, created_at);

CREATE INDEX idx_operational_audit_correlation
ON operational_audit_log(correlation_id);
