-- ============================================================
-- Migration: 030_hermes_continuity
-- Purpose: Hermes Operator continuity layer
--          tasks + continuity_ledger + session_memory
-- Created: 2026-05-11
-- Doctrine: Supabase = Spine truth for operational state
-- ============================================================

-- ── TASKS ─────────────────────────────────────────────────────
-- Every action Hermes takes must be a persisted task
-- before execution begins. No rootless execution.

CREATE TABLE IF NOT EXISTS hermes_tasks (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         UUID REFERENCES tenants(id) ON DELETE CASCADE,
  session_id        TEXT NOT NULL,                          -- Hermes session ID
  title             TEXT NOT NULL,
  description       TEXT,
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','in_progress','blocked','completed','cancelled')),
  priority          TEXT DEFAULT 'medium'
                    CHECK (priority IN ('critical','high','medium','low')),
  owner             TEXT NOT NULL DEFAULT 'hermes',         -- hermes | nirmal | subagent
  parent_task_id    UUID REFERENCES hermes_tasks(id),       -- for subtasks
  entity_refs       JSONB DEFAULT '[]',                     -- Spine entity IDs this task relates to
  context_slice     JSONB DEFAULT '{}',                     -- org memory slice passed to subagents
  result            JSONB,                                  -- subagent return value
  spine_worthy      BOOLEAN DEFAULT false,                  -- should result go to Spine?
  approved          BOOLEAN,                                -- HITL approval status
  blocked_reason    TEXT,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now(),
  resolved_at       TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_hermes_tasks_session ON hermes_tasks(session_id);
CREATE INDEX IF NOT EXISTS idx_hermes_tasks_status ON hermes_tasks(status);
CREATE INDEX IF NOT EXISTS idx_hermes_tasks_tenant ON hermes_tasks(tenant_id);

-- ── CONTINUITY LEDGER ─────────────────────────────────────────
-- Written before every context compaction.
-- On resume, reconstruct from here — not from compressed session.

CREATE TABLE IF NOT EXISTS continuity_ledger (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id        TEXT NOT NULL,
  trigger           TEXT NOT NULL                           -- compaction | session_end | manual
                    CHECK (trigger IN ('compaction','session_end','manual','crash_recovery')),
  active_tasks      JSONB DEFAULT '[]',                     -- serialized task states at time of compaction
  unresolved_items  JSONB DEFAULT '[]',                     -- open items that must survive
  decisions_made    JSONB DEFAULT '[]',                     -- key decisions this session
  spine_writes      JSONB DEFAULT '[]',                     -- what was written to Spine
  spine_pending     JSONB DEFAULT '[]',                     -- what needs to be written but wasn't
  delta_summary     TEXT,                                   -- human-readable session summary
  model             TEXT,                                   -- which model was active
  token_count       INTEGER,
  created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_continuity_session ON continuity_ledger(session_id);
CREATE INDEX IF NOT EXISTS idx_continuity_created ON continuity_ledger(created_at DESC);

-- ── SESSION CONVERSATIONAL MEMORY ────────────────────────────
-- Raw session logs are NOT stored here.
-- Flow C triage processes them → extracts facts → HITL → here.
-- This is the approved, entity-linked memory — not raw transcripts.

CREATE TABLE IF NOT EXISTS session_memory (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id        TEXT NOT NULL,
  entry_type        TEXT NOT NULL
                    CHECK (entry_type IN (
                      'decision',       -- a decision made
                      'fact',           -- a fact extracted
                      'action_taken',   -- something executed
                      'blocker',        -- a blocker identified
                      'insight',        -- an insight worth preserving
                      'correction'      -- Nirmal corrected Hermes
                    )),
  content           TEXT NOT NULL,                          -- the memory content
  entity_refs       JSONB DEFAULT '[]',                     -- linked Spine entities
  source            TEXT DEFAULT 'flow_c_triage',
  confidence        FLOAT DEFAULT 1.0,
  approved          BOOLEAN DEFAULT false,                  -- HITL approved before Spine write
  approved_by       TEXT,
  approved_at       TIMESTAMPTZ,
  spine_written     BOOLEAN DEFAULT false,                  -- has this been written to canonical Spine?
  spine_collection  TEXT,                                   -- which Firestore/Supabase collection
  created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_session_memory_session ON session_memory(session_id);
CREATE INDEX IF NOT EXISTS idx_session_memory_type ON session_memory(entry_type);
CREATE INDEX IF NOT EXISTS idx_session_memory_approved ON session_memory(approved);

-- ── AUTO-UPDATE TIMESTAMPS ────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS hermes_tasks_updated_at ON hermes_tasks;
CREATE TRIGGER hermes_tasks_updated_at
  BEFORE UPDATE ON hermes_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── RLS POLICIES ─────────────────────────────────────────────
ALTER TABLE hermes_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE continuity_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_memory ENABLE ROW LEVEL SECURITY;

-- Service role has full access (Hermes operates with service role)
CREATE POLICY "service_role_all_hermes_tasks"
  ON hermes_tasks FOR ALL
  TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "service_role_all_continuity_ledger"
  ON continuity_ledger FOR ALL
  TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "service_role_all_session_memory"
  ON session_memory FOR ALL
  TO service_role USING (true) WITH CHECK (true);
