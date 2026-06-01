-- ============================================================================
-- Migration 033: Book of Projects (Organizational Memory)
--
-- Implements the strict separation between Spine (operational) and Book of Projects (institutional).
-- The Book of Projects is append-only, versioned, and written only through the Triage Bot.
-- ============================================================================

-- Create the dedicated schema for memory if it doesn't exist
CREATE SCHEMA IF NOT EXISTS memory;

-- ─── Enum Types ──────────────────────────────────────────────────────────────

CREATE TYPE memory.knowledge_category AS ENUM (
  'decision',
  'commitment',
  'learning',
  'episode',
  'doctrine',
  'pattern',
  'insight',
  'workflow',
  'policy'
);

CREATE TYPE memory.governance_state AS ENUM (
  'staging',
  'approved',
  'published',
  'archived',
  'rejected'
);

-- ─── Book of Projects (org_memory) ───────────────────────────────────────────

DROP TABLE IF EXISTS memory.org_memory CASCADE;
CREATE TABLE memory.org_memory (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                 UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  
  category                  memory.knowledge_category NOT NULL,
  title                     TEXT NOT NULL,
  body                      TEXT NOT NULL,  -- Full narrative text
  
  entity_refs               JSONB NOT NULL DEFAULT '[]', -- References to public.entities
  evidence                  JSONB NOT NULL DEFAULT '[]', -- Links to signals, sessions, emails
  source_flow               VARCHAR NOT NULL DEFAULT 'triage_bot', -- 'triage_bot', 'manual_promotion'
  
  confidence_score          NUMERIC(4,3) NOT NULL DEFAULT 0.000 CHECK (confidence_score >= 0 AND confidence_score <= 1),
  governance_state          memory.governance_state NOT NULL DEFAULT 'staging',
  
  -- Lineage / Versioning
  version                   INTEGER NOT NULL DEFAULT 1,
  supersedes_id             UUID REFERENCES memory.org_memory(id), -- If this replaces an older entry
  
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at               TIMESTAMPTZ,
  approved_by               TEXT -- System or User who approved
);

-- ─── Version History (Append-only immutable record) ──────────────────────────

DROP TABLE IF EXISTS memory.org_memory_versions CASCADE;
CREATE TABLE memory.org_memory_versions (
  version_id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_memory_id             UUID NOT NULL REFERENCES memory.org_memory(id) ON DELETE CASCADE,
  tenant_id                 UUID NOT NULL,
  
  version                   INTEGER NOT NULL,
  body                      TEXT NOT NULL,
  entity_refs               JSONB NOT NULL,
  
  changed_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  changed_by                TEXT NOT NULL,
  reason                    TEXT
);

-- ─── Proposal Queue (Staging area for Triage Bot) ────────────────────────────
-- Note: This is separate from public.proposals (which handles ops actions).
-- This queue is specifically for proposing new institutional knowledge.

DROP TABLE IF EXISTS memory.proposal_queue CASCADE;
CREATE TABLE memory.proposal_queue (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id                 UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  
  proposed_category         memory.knowledge_category NOT NULL,
  proposed_title            TEXT NOT NULL,
  proposed_body             TEXT NOT NULL,
  
  entity_refs               JSONB NOT NULL DEFAULT '[]',
  evidence                  JSONB NOT NULL DEFAULT '[]',
  
  status                    memory.governance_state NOT NULL DEFAULT 'staging',
  triage_score              NUMERIC(4,3),
  triage_notes              TEXT,
  score_breakdown           JSONB DEFAULT '{}',
  
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at               TIMESTAMPTZ
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX idx_org_memory_tenant ON memory.org_memory (tenant_id, governance_state, category);
CREATE INDEX idx_org_memory_entities ON memory.org_memory USING GIN (entity_refs);

CREATE INDEX idx_proposal_queue_tenant ON memory.proposal_queue (tenant_id, status);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE memory.org_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory.org_memory_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory.proposal_queue ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS (Triage Bot / CF Worker)
CREATE POLICY memory_org_memory_service_role ON memory.org_memory
  USING (true)
  WITH CHECK (true);

-- Tenant isolation for authenticated users (Read-only for org_memory)
CREATE POLICY memory_org_memory_tenant_read ON memory.org_memory
  FOR SELECT
  TO authenticated
  USING (tenant_id::text = auth.jwt() ->> 'tenant_id');

CREATE POLICY memory_org_memory_versions_tenant_read ON memory.org_memory_versions
  FOR SELECT
  TO authenticated
  USING (tenant_id::text = auth.jwt() ->> 'tenant_id');

CREATE POLICY memory_proposal_queue_tenant_read ON memory.proposal_queue
  FOR SELECT
  TO authenticated
  USING (tenant_id::text = auth.jwt() ->> 'tenant_id');

-- ─── Updated At Trigger ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_memory_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER org_memory_updated_at
  BEFORE UPDATE ON memory.org_memory
  FOR EACH ROW
  EXECUTE FUNCTION update_memory_updated_at();

-- ─── Comments ────────────────────────────────────────────────────────────────

COMMENT ON SCHEMA memory IS 'The Book of Projects — Institutional memory, append-only, versioned.';
COMMENT ON TABLE memory.org_memory IS 'Canonical store for Decisions, Commitments, Learnings, and Episodes.';
COMMENT ON TABLE memory.proposal_queue IS 'Staging queue for new knowledge before Triage Bot / HITL approval.';
