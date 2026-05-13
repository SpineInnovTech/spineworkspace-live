-- Migration: 0003_governance_schema
-- Governance tables for the Adaptive Spine (LAW III / IV / V)
--
-- LAW I  — Operational Separation  : entities table enforces entity_type jurisdiction
-- LAW II — Session Law             : agent_memory (0002) + session_kbs below
-- LAW III— Signal→Governance→Truth : signals → approval_queue → canonical_docs
-- LAW IV — D1 Buffer Gate          : session_kbs never auto-promotes; must go through approval_queue
-- LAW V  — Constitutional Walls    : tenant_id on every table; Wall 1 (isolation), Wall 2 (agent→canonical), Wall 3 (user-layer), Wall 4 (approval gate)
--
-- All tables: tenant_id NOT NULL (Wall 1), created_at ISO-8601, updated_at maintained by application.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. ENTITIES — unified peer registry
--    entity_type: user | agent | function | contact | org | deal
--    Wall 2: agents may NOT be listed as created_by on canonical_docs directly
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS entities (
  id              TEXT    PRIMARY KEY,                          -- uuid
  tenant_id       TEXT    NOT NULL,
  entity_type     TEXT    NOT NULL CHECK (entity_type IN ('user','agent','function','contact','org','deal')),
  name            TEXT    NOT NULL,
  display_name    TEXT,
  email           TEXT,
  status          TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  workspace       TEXT,                                         -- revenue | governance | ops | product | growth
  metadata        TEXT,                                         -- JSON blob
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_entities_tenant        ON entities (tenant_id);
CREATE INDEX IF NOT EXISTS idx_entities_type          ON entities (entity_type);
CREATE INDEX IF NOT EXISTS idx_entities_tenant_type   ON entities (tenant_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_entities_workspace     ON entities (workspace);
CREATE INDEX IF NOT EXISTS idx_entities_email         ON entities (email);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. ENTITY_BINDINGS — tool / connector registry per entity
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS entity_bindings (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  entity_id       TEXT    NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  binding_type    TEXT    NOT NULL,                             -- mcp_tool | connector | webhook | api
  binding_key     TEXT    NOT NULL,                             -- tool name or connector slug
  config          TEXT,                                         -- JSON blob
  enabled         INTEGER NOT NULL DEFAULT 1,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_entity_bindings_entity  ON entity_bindings (entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_bindings_tenant  ON entity_bindings (tenant_id);
CREATE INDEX IF NOT EXISTS idx_entity_bindings_key     ON entity_bindings (binding_key);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. ENTITY_RELATIONSHIPS — operational graph edges
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS entity_relationships (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  from_entity_id  TEXT    NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  to_entity_id    TEXT    NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
  relationship    TEXT    NOT NULL,                             -- owns | manages | assigned_to | reports_to | created_by
  weight          REAL    NOT NULL DEFAULT 1.0,
  metadata        TEXT,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_entity_rel_tenant  ON entity_relationships (tenant_id);
CREATE INDEX IF NOT EXISTS idx_entity_rel_from    ON entity_relationships (from_entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_rel_to      ON entity_relationships (to_entity_id);
CREATE INDEX IF NOT EXISTS idx_entity_rel_type    ON entity_relationships (relationship);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. SIGNALS — immutable event stream (LAW III step 1)
--    Append-only: no UPDATE or DELETE in normal operation
--    source_entity_id: the entity that originated the signal
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS signals (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  signal_type     TEXT    NOT NULL,                             -- lead_inbound | deal_stalled | payment_failed | email_inbound | etc.
  workspace       TEXT,                                         -- revenue | governance | ops | product
  source_entity_id TEXT   REFERENCES entities(id),
  payload         TEXT    NOT NULL,                             -- JSON blob — raw event data
  hash            TEXT    NOT NULL,                             -- SHA256 of payload for integrity
  processed       INTEGER NOT NULL DEFAULT 0,                  -- 0=pending | 1=processed | 2=skipped
  proposal_id     TEXT,                                         -- FK to approval_queue once proposal created
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_signals_tenant       ON signals (tenant_id);
CREATE INDEX IF NOT EXISTS idx_signals_type         ON signals (signal_type);
CREATE INDEX IF NOT EXISTS idx_signals_workspace    ON signals (workspace);
CREATE INDEX IF NOT EXISTS idx_signals_processed    ON signals (processed);
CREATE INDEX IF NOT EXISTS idx_signals_created_at   ON signals (created_at);
CREATE INDEX IF NOT EXISTS idx_signals_source       ON signals (source_entity_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. CANONICAL_DOCS — governed truth (LAW III step 3, after approval)
--    Wall 2: created_by must reference a user entity (not agent) — enforced at application layer
--    Wall 4: approval_id REQUIRED for memory_layer = work | org
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS canonical_docs (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  doc_type        TEXT    NOT NULL,                             -- decision_log | entity_fact | signal_summary | workflow_result | org_policy
  memory_layer    TEXT    NOT NULL CHECK (memory_layer IN ('user','work','org','session')),
  content         TEXT    NOT NULL,                             -- JSON blob
  hash            TEXT    NOT NULL,                             -- SHA256 of content
  version         INTEGER NOT NULL DEFAULT 1,
  approval_id     TEXT    REFERENCES approval_queue(id),       -- NULL only for session-layer docs
  created_by      TEXT    NOT NULL REFERENCES entities(id),    -- must be user entity (Wall 2 enforced in app)
  workspace       TEXT,
  tags            TEXT,                                         -- JSON array of strings
  derived_from    TEXT,                                         -- JSON array of signal IDs
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_canonical_docs_tenant   ON canonical_docs (tenant_id);
CREATE INDEX IF NOT EXISTS idx_canonical_docs_type     ON canonical_docs (doc_type);
CREATE INDEX IF NOT EXISTS idx_canonical_docs_layer    ON canonical_docs (memory_layer);
CREATE INDEX IF NOT EXISTS idx_canonical_docs_approval ON canonical_docs (approval_id);
CREATE INDEX IF NOT EXISTS idx_canonical_docs_workspace ON canonical_docs (workspace);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. APPROVAL_QUEUE — the constitutional gate (LAW III step 2, LAW V Wall 4)
--    proposed_by: agent entity that generated the proposal
--    approved_by: user entity that approves — only users can approve
--    draft_only:  1 = still in draft, cannot be used to authorize a canonical write
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS approval_queue (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  proposal_type   TEXT    NOT NULL,                             -- entity_update | doc_create | workflow_trigger | memory_promote
  memory_layer    TEXT    NOT NULL CHECK (memory_layer IN ('work','org')),  -- session never needs approval
  title           TEXT    NOT NULL,
  summary         TEXT,
  payload         TEXT    NOT NULL,                             -- JSON — the proposed change
  hash            TEXT    NOT NULL,                             -- SHA256 of payload
  status          TEXT    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','expired')),
  draft_only      INTEGER NOT NULL DEFAULT 1,                   -- 1 until explicitly set to 0 by approver
  proposed_by     TEXT    NOT NULL REFERENCES entities(id),    -- agent entity
  approved_by     TEXT    REFERENCES entities(id),             -- user entity; NULL until decided
  approved_at     TEXT,
  signal_ids      TEXT,                                         -- JSON array of signal IDs that triggered this
  workspace       TEXT,
  expires_at      TEXT,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_approval_queue_tenant    ON approval_queue (tenant_id);
CREATE INDEX IF NOT EXISTS idx_approval_queue_status    ON approval_queue (status);
CREATE INDEX IF NOT EXISTS idx_approval_queue_proposed  ON approval_queue (proposed_by);
CREATE INDEX IF NOT EXISTS idx_approval_queue_workspace ON approval_queue (workspace);
CREATE INDEX IF NOT EXISTS idx_approval_queue_draft     ON approval_queue (draft_only);

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. AUDIT_LOG — immutable history (append-only, never update/delete)
--    Records every write, approval, rejection, and constitutional violation
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  event_type      TEXT    NOT NULL,                             -- memory_write | memory_read | approval_created | approved | rejected | constitutional_violation
  actor_entity_id TEXT    REFERENCES entities(id),
  actor_type      TEXT    NOT NULL,                             -- user | agent | system
  target_id       TEXT,                                         -- ID of affected record
  target_type     TEXT,                                         -- canonical_docs | approval_queue | signals | entities
  payload_hash    TEXT,                                         -- hash of the write payload, if applicable
  approval_id     TEXT    REFERENCES approval_queue(id),
  wall_violated   TEXT,                                         -- Wall1|Wall2|Wall3|Wall4 if constitutional violation
  metadata        TEXT,                                         -- JSON blob
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_log_tenant     ON audit_log (tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_event      ON audit_log (event_type);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor      ON audit_log (actor_entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_target     ON audit_log (target_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_approval   ON audit_log (approval_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log (created_at);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. WORKFLOWS — defined operational sequences
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflows (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  name            TEXT    NOT NULL,
  workspace       TEXT,
  trigger_type    TEXT    NOT NULL,                             -- signal | schedule | manual | approval
  trigger_config  TEXT,                                         -- JSON
  steps           TEXT    NOT NULL,                             -- JSON array of step definitions
  status          TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','archived')),
  version         INTEGER NOT NULL DEFAULT 1,
  created_by      TEXT    NOT NULL REFERENCES entities(id),
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_workflows_tenant    ON workflows (tenant_id);
CREATE INDEX IF NOT EXISTS idx_workflows_workspace ON workflows (workspace);
CREATE INDEX IF NOT EXISTS idx_workflows_trigger   ON workflows (trigger_type);
CREATE INDEX IF NOT EXISTS idx_workflows_status    ON workflows (status);

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. WORKFLOW_EXECUTIONS — runtime state per workflow run
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflow_executions (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  workflow_id     TEXT    NOT NULL REFERENCES workflows(id),
  status          TEXT    NOT NULL DEFAULT 'running' CHECK (status IN ('running','completed','failed','cancelled','waiting_approval')),
  triggered_by    TEXT    REFERENCES entities(id),
  trigger_signal_id TEXT  REFERENCES signals(id),
  approval_id     TEXT    REFERENCES approval_queue(id),
  input           TEXT,                                         -- JSON
  output          TEXT,                                         -- JSON
  error           TEXT,
  step_cursor     INTEGER NOT NULL DEFAULT 0,
  started_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at    TEXT,
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_wf_exec_tenant    ON workflow_executions (tenant_id);
CREATE INDEX IF NOT EXISTS idx_wf_exec_workflow  ON workflow_executions (workflow_id);
CREATE INDEX IF NOT EXISTS idx_wf_exec_status    ON workflow_executions (status);
CREATE INDEX IF NOT EXISTS idx_wf_exec_signal    ON workflow_executions (trigger_signal_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 10. SESSION_KBS — LAW II session containers (LAW IV: never auto-promotes)
--     These are promoted to canonical_docs ONLY via approval_queue
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS session_kbs (
  id              TEXT    PRIMARY KEY,
  tenant_id       TEXT    NOT NULL,
  session_id      TEXT    NOT NULL,
  agent_id        TEXT    NOT NULL REFERENCES entities(id),
  content         TEXT    NOT NULL,                             -- JSON blob
  summary         TEXT,
  status          TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active','promoted','archived','expired')),
  promoted_doc_id TEXT    REFERENCES canonical_docs(id),        -- set when promoted
  proposal_id     TEXT    REFERENCES approval_queue(id),        -- set when promotion proposed
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_session_kbs_tenant   ON session_kbs (tenant_id);
CREATE INDEX IF NOT EXISTS idx_session_kbs_session  ON session_kbs (session_id);
CREATE INDEX IF NOT EXISTS idx_session_kbs_agent    ON session_kbs (agent_id);
CREATE INDEX IF NOT EXISTS idx_session_kbs_status   ON session_kbs (status);
