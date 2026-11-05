-- Activation Run — the resumable discovery → consent → configuration →
-- binding → hydration → projection → verification sequence.
--
-- These are the tables declared by `activationHubSurface` in
-- packages/contracts/src/surfaces/platform.ts (spine_activation_runs,
-- spine_activation_steps, spine_activation_evidence, spine_activation_bindings).
-- The run is the durable record of one customer-admin activation attempt; the
-- steps and evidence rows are what make a partial state actionable and a
-- failure resumable from the exact failed step.
--
-- `spine_activation_definitions` (the reusable template) is owned by the
-- platform board surface and is intentionally not created here.
--
-- Every row carries tenant_id: reads and writes are always tenant-scoped, so a
-- second tenant cannot read the first tenant's run.

CREATE TABLE IF NOT EXISTS spine_activation_runs (
  run_id          TEXT NOT NULL PRIMARY KEY,
  tenant_id       TEXT NOT NULL,
  workspace_id    TEXT NOT NULL,
  actor_id        TEXT NOT NULL,
  source_kind     TEXT NOT NULL,
  source_ref      TEXT NOT NULL,
  status          TEXT NOT NULL,
  current_step    TEXT NOT NULL,
  plan_hash       TEXT,
  config_version  INTEGER,
  failure_code    TEXT,
  failure_message TEXT,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL,
  completed_at    TEXT
);

CREATE INDEX IF NOT EXISTS idx_spine_activation_runs_tenant
  ON spine_activation_runs (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_spine_activation_runs_workspace
  ON spine_activation_runs (tenant_id, workspace_id, status);

CREATE TABLE IF NOT EXISTS spine_activation_steps (
  run_id          TEXT NOT NULL,
  tenant_id       TEXT NOT NULL,
  step_id         TEXT NOT NULL,
  ordinal         INTEGER NOT NULL,
  status          TEXT NOT NULL,
  attempt         INTEGER NOT NULL DEFAULT 0,
  detail          TEXT,
  failure_code    TEXT,
  failure_message TEXT,
  started_at      TEXT,
  finished_at     TEXT,
  PRIMARY KEY (run_id, step_id)
);

CREATE INDEX IF NOT EXISTS idx_spine_activation_steps_tenant
  ON spine_activation_steps (tenant_id, run_id, ordinal);

CREATE TABLE IF NOT EXISTS spine_activation_evidence (
  evidence_id  TEXT NOT NULL PRIMARY KEY,
  run_id       TEXT NOT NULL,
  tenant_id    TEXT NOT NULL,
  step_id      TEXT NOT NULL,
  kind         TEXT NOT NULL,
  source       TEXT NOT NULL,
  digest       TEXT,
  payload_json TEXT NOT NULL,
  recorded_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_spine_activation_evidence_run
  ON spine_activation_evidence (tenant_id, run_id, recorded_at);

CREATE TABLE IF NOT EXISTS spine_activation_bindings (
  run_id                TEXT NOT NULL,
  tenant_id             TEXT NOT NULL,
  connector_binding_id  TEXT NOT NULL,
  spine_connection_id   TEXT NOT NULL,
  credential_ref        TEXT,
  created_at            TEXT NOT NULL,
  PRIMARY KEY (run_id, connector_binding_id)
);

CREATE INDEX IF NOT EXISTS idx_spine_activation_bindings_tenant
  ON spine_activation_bindings (tenant_id, run_id);
