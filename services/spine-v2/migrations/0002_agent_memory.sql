-- Migration: 0002_agent_memory
-- Creates the agent_memory index table for the spine-v2 memory adapter.
-- KV stores the full payload; this table provides queryable metadata.
--
-- Extended metadata fields (stored in KV payload and metadata JSON blob, no D1 schema change):
--   entity_refs      TEXT[]   -- entity KV key references (default [])
--   workflow_refs    TEXT[]   -- workflow KV key references (default [])
--   approval_refs    TEXT[]   -- approval KV key references (default [])
--   source_agent     TEXT     -- originating agent identifier (default 'hermes')
--   confidence       REAL     -- confidence score 0-1 (default 1.0)
--   continuity_type  TEXT     -- continuity classification label
--   parent_memory    TEXT     -- parent memory kv_key reference
--   tags             TEXT[]   -- freeform tag array
-- The 'type' field also accepts 'session_summary' in addition to the original enum values.


CREATE TABLE IF NOT EXISTS agent_memory (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  kv_key      TEXT    NOT NULL UNIQUE,          -- KV key: memory:{agent_id}:{timestamp_ms}
  agent_id    TEXT    NOT NULL,
  session_id  TEXT    NOT NULL,
  type        TEXT    NOT NULL CHECK (type IN ('conversation', 'fact', 'decision', 'context')),
  created_at  TEXT    NOT NULL,                  -- ISO-8601 timestamp
  metadata    TEXT                               -- JSON blob
);

CREATE INDEX IF NOT EXISTS idx_agent_memory_agent_id   ON agent_memory (agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_memory_session_id ON agent_memory (session_id);
CREATE INDEX IF NOT EXISTS idx_agent_memory_type       ON agent_memory (type);
CREATE INDEX IF NOT EXISTS idx_agent_memory_created_at ON agent_memory (created_at);
