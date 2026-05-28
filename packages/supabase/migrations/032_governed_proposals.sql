-- ============================================================================
-- Migration 032: Governed Cognition Proposals
--
-- The canonical Twin → Ops continuity primitive.
-- Bridges: Twin cognition → governed intent → HITL → operational action → Spine writeback
--
-- LIFECYCLE: draft → pending_review → approved|rejected → executing → completed|failed|superseded
-- RULES:
--   - RLS enabled: tenant_id isolation
--   - Lineage is immutable: no hard deletes
--   - Continuity writeback tracked per proposal
-- ============================================================================

-- ─── Enum Types ──────────────────────────────────────────────────────────────

CREATE TYPE proposal_status AS ENUM (
  'draft',
  'pending_review',
  'approved',
  'rejected',
  'executing',
  'completed',
  'failed',
  'superseded'
);

CREATE TYPE proposal_governance_level AS ENUM (
  'auto',
  'manual',
  'restricted'
);

CREATE TYPE proposal_action_type AS ENUM (
  'notify',
  'create_task',
  'update_entity',
  'escalate',
  'schedule_call',
  'trigger_workflow',
  'draft_communication',
  'create_record',
  'archive_entity',
  'request_data',
  'custom'
);

CREATE TYPE proposal_ops_priority AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE proposal_ops_surface AS ENUM (
  'queue',
  'tile',
  'notification',
  'command_center',
  'timeline'
);

-- ─── Proposals Table ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS proposals (
  -- Identity
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                 UUID NOT NULL,

  -- Lifecycle
  status                    proposal_status NOT NULL DEFAULT 'pending_review',
  governance_level          proposal_governance_level NOT NULL DEFAULT 'manual',

  -- Cognition origin
  originating_entity_id     TEXT NOT NULL,
  originating_entity_type   TEXT NOT NULL,
  originating_signal        JSONB NOT NULL,  -- ProposalSignalLink

  -- Lineage (immutable chain)
  lineage_id                UUID NOT NULL,
  parent_proposal_id        UUID REFERENCES proposals(id) ON DELETE SET NULL,

  -- Governed intent
  action_type               proposal_action_type NOT NULL,
  action_target             JSONB NOT NULL DEFAULT '{}',
  action_parameters         JSONB NOT NULL DEFAULT '{}',
  action_description        TEXT NOT NULL,

  -- Confidence + reasoning
  confidence                NUMERIC(4,3) NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  reasoning_summary         TEXT NOT NULL DEFAULT '',
  evidence_count            INTEGER NOT NULL DEFAULT 0,

  -- Governance
  policy_id                 UUID,
  review_deadline           TIMESTAMPTZ,
  reviewed_by               TEXT,
  reviewed_at               TIMESTAMPTZ,
  review_notes              TEXT,

  -- Execution
  execution_result          JSONB,  -- ProposalExecutionResult

  -- Continuity writeback
  continuity_writeback      JSONB,  -- ProposalContinuityWriteback

  -- Ops projection
  ops_priority              proposal_ops_priority NOT NULL DEFAULT 'medium',
  ops_surface               proposal_ops_surface NOT NULL DEFAULT 'queue',

  -- Timestamps
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

-- Primary query: tenant + status (Ops queue)
CREATE INDEX idx_proposals_tenant_status
  ON proposals (tenant_id, status, ops_priority DESC, created_at ASC);

-- Lineage chain lookup
CREATE INDEX idx_proposals_lineage
  ON proposals (tenant_id, lineage_id, created_at ASC);

-- Entity-scoped proposals
CREATE INDEX idx_proposals_entity
  ON proposals (tenant_id, originating_entity_id, originating_entity_type);

-- Ops surface routing
CREATE INDEX idx_proposals_ops_surface
  ON proposals (tenant_id, ops_surface, status);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS (pipeline / CF MCP Worker)
CREATE POLICY proposals_service_role ON proposals
  USING (true)
  WITH CHECK (true);

-- Tenant isolation for authenticated users
CREATE POLICY proposals_tenant_isolation ON proposals
  FOR ALL
  TO authenticated
  USING (tenant_id::text = auth.jwt() ->> 'tenant_id');

-- ─── Updated At Trigger ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_proposals_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER proposals_updated_at
  BEFORE UPDATE ON proposals
  FOR EACH ROW
  EXECUTE FUNCTION update_proposals_updated_at();

-- ─── Comments ────────────────────────────────────────────────────────────────

COMMENT ON TABLE proposals IS
  'Governed cognition proposals — the canonical Twin → Ops continuity primitive. '
  'Bridges Twin cognition to operational action via Triage governance. '
  'Lineage is immutable. No hard deletes.';

COMMENT ON COLUMN proposals.lineage_id IS
  'Shared across all proposals in a reasoning chain. Enables full continuity tracing.';

COMMENT ON COLUMN proposals.originating_signal IS
  'Full ProposalSignalLink: signal_id, category, confidence, severity, key_indicators, reasoning.';

COMMENT ON COLUMN proposals.continuity_writeback IS
  'Tracks whether terminal state was written back to Spine/org_memory.';
