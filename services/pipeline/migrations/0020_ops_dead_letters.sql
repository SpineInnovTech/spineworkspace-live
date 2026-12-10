-- 0020: durable dead-letter intake for the pipeline queues (D1 lane).
--
-- Written by services/pipeline/src/ops-dlq.ts. Keyed by (queue, message_id) so a redelivery is idempotent. The payload is deliberately
-- not stored: only a SHA-256 digest, the error and the correlation id.
--
-- This is the D1 copy of `sql-migrations/284_ops_dead_letters.sql`. The two lanes are applied by different mechanisms — the Postgres
-- ledger via psql, the Worker lane via `wrangler d1 migrations apply` against `migrations_dir = "migrations"` — so a table that exists in
-- only one directory exists in only one database. That is precisely the failure this file prevents: deploying the consumer while the table
-- is missing trades a 404 retry loop for a "no such table" retry loop.
--
-- Dialect notes: TEXT/INTEGER only, no RLS, no generated UUIDs, `IF NOT EXISTS` throughout so a re-run is a no-op, and the DESC index is
-- supported by SQLite/D1.

CREATE TABLE IF NOT EXISTS ops_dead_letters (
  queue          TEXT NOT NULL,
  message_id     TEXT NOT NULL,
  attempts       INTEGER NOT NULL,
  payload_sha256 TEXT NOT NULL,
  error          TEXT NOT NULL,
  correlation_id TEXT,
  received_at    TEXT NOT NULL,
  replayed_at    TEXT,
  replay_count   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (queue, message_id)
);

CREATE INDEX IF NOT EXISTS idx_ops_dead_letters_received ON ops_dead_letters (received_at DESC);
