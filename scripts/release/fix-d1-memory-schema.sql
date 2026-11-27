-- ============================================================================
-- D1 Memory Persistence Migration (Corrected, Idempotent)
-- Creates 3 missing tables and 7 indexes in spine-cache D1 database
-- ============================================================================

-- 1. org_memory table + 3 indexes
-- (from sql-migrations/d1/026_org_memory_current.sql — additive, CREATE IF NOT EXISTS)
CREATE TABLE IF NOT EXISTS org_memory (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  topic TEXT,
  title TEXT,
  type TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  content TEXT NOT NULL,
  source_session_id TEXT,
  source_decision_id TEXT,
  evidence_refs TEXT NOT NULL DEFAULT '[]',
  governance_state TEXT NOT NULL DEFAULT 'staging',
  confidence REAL DEFAULT 0.6,
  embedding TEXT,
  approved_by TEXT,
  approved_at TEXT,
  approved_content_hash TEXT,
  published_at TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  metadata TEXT NOT NULL DEFAULT '{}',
  related_entity_ids TEXT DEFAULT '[]',
  related_departments TEXT DEFAULT '[]',
  access_scope TEXT DEFAULT 'org',
  lineage_ref TEXT,
  tier TEXT DEFAULT 'standard',
  handoff_id TEXT,
  outcome_status TEXT,
  requested_by TEXT,
  requested_at TEXT,
  request_source TEXT,
  request_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_om_tenant_category ON org_memory(tenant_id, category, governance_state);
CREATE INDEX IF NOT EXISTS idx_om_tenant_state ON org_memory(tenant_id, governance_state, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_org_memory_approved_hash ON org_memory(tenant_id, approved_content_hash) WHERE approved_content_hash IS NOT NULL;

-- 2. memory_promotion_audit table + 2 indexes
-- (from 099_memory_promotion_schema_reconcile.sql)
CREATE TABLE IF NOT EXISTS memory_promotion_audit (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  signals TEXT NOT NULL DEFAULT '[]',
  score REAL NOT NULL DEFAULT 0,
  category TEXT,
  promoted INTEGER NOT NULL DEFAULT 0,
  governance_state TEXT,
  rationale TEXT,
  decided_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mpa_tenant_created
  ON memory_promotion_audit(tenant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_mpa_entity
  ON memory_promotion_audit(tenant_id, entity_id);

-- 3. personal_memory table + 2 indexes
-- (from sql-migrations/d1/030_personal_memory_current.sql)
CREATE TABLE IF NOT EXISTS personal_memory (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  account_id TEXT,
  topic TEXT,
  title TEXT,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  embedding TEXT,
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  governance_state TEXT NOT NULL DEFAULT 'approved',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pm_tenant_user
  ON personal_memory(tenant_id, user_id, category);
CREATE INDEX IF NOT EXISTS idx_pm_tenant_user_updated
  ON personal_memory(tenant_id, user_id, updated_at DESC);
