CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  plan_tier TEXT NOT NULL DEFAULT 'Free',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
