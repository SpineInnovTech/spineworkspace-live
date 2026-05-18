-- ============================================================
-- Migration: 031_hermes_continuity_scope
-- Purpose: Add `scope` column to continuity tables for
--          personal vs org memory isolation.
-- Doctrine: Supabase = Spine truth. CouchDB = memory substrate.
--          Scope determines which substrate namespace a row
--          belongs to when mirrored or referenced.
-- Created: 2026-05-19
-- ============================================================

-- ── SCOPE COLUMN ON HERMES TASKS ──────────────────────────────
-- Tasks may be personal (user-private reminders, notes) or
-- org-wide (shared workflows, governance tasks).

ALTER TABLE hermes_tasks
  ADD COLUMN IF NOT EXISTS scope TEXT NOT NULL DEFAULT 'org'
  CHECK (scope IN ('personal', 'org'));

CREATE INDEX IF NOT EXISTS idx_hermes_tasks_scope ON hermes_tasks(scope);

-- ── SCOPE COLUMN ON CONTINUITY LEDGER ─────────────────────────
-- Ledger entries track session compactions. A session may be
-- personal (twin chat) or org (shared workspace session).

ALTER TABLE continuity_ledger
  ADD COLUMN IF NOT EXISTS scope TEXT NOT NULL DEFAULT 'org'
  CHECK (scope IN ('personal', 'org'));

CREATE INDEX IF NOT EXISTS idx_continuity_ledger_scope ON continuity_ledger(scope);

-- ── SCOPE COLUMN ON SESSION MEMORY ────────────────────────────
-- Approved memories that survive triage carry a scope so the
-- Twin knows whether to surface them in personal or org context.

ALTER TABLE session_memory
  ADD COLUMN IF NOT EXISTS scope TEXT NOT NULL DEFAULT 'org'
  CHECK (scope IN ('personal', 'org'));

CREATE INDEX IF NOT EXISTS idx_session_memory_scope ON session_memory(scope);

-- ── OPTIONAL: user_id ON CONTINUITY LEDGER ────────────────────
-- Personal scope entries need an owning user.

ALTER TABLE continuity_ledger
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- ── BACKFILL NOTES ────────────────────────────────────────────
-- Existing rows default to 'org'. To backfill personal rows:
--   UPDATE hermes_tasks SET scope = 'personal' WHERE owner <> 'hermes' AND ...;
--   UPDATE continuity_ledger SET scope = 'personal' WHERE user_id IS NOT NULL;
--   UPDATE session_memory SET scope = 'personal' WHERE approved_by IS NOT NULL;
-- Backfill must be run manually after verifying business logic.
