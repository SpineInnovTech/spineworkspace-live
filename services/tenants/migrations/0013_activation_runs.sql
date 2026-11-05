-- Activation Run — Flow D (identity, tenant, workspace, membership, role,
-- consent, connector binding) as a resumable discovery → consent →
-- configuration → binding → hydration → projection → verification sequence.
--
-- Plane: OPERATIONAL (D1). Per ADR-2026-09-15-01 and the Spine Fabric state
-- model, activation state is operational state. None of these tables is a
-- canonical Spine table, and activation never writes business truth. It
-- stores governed references (provider key, authorization state, health,
-- scope, evidence) — never credentials, tokens or reusable provider handles.
--
--   platform_activation_runs      one customer-admin activation attempt
--   platform_activation_steps     per-step status, attempt and failure
--   platform_activation_evidence  per-step evidence (kind, source, digest)
--   platform_hydration_plans      per-domain COVERAGE for a run. Coverage is
--                                 not quality: a connected-but-stale domain
--                                 is `stale`, an unsubstantiated one is
--                                 `unmet`, and neither carries a fabricated
--                                 score.
--
-- Every row carries tenant_id: reads and writes are always tenant-scoped, so a
-- second tenant cannot read the first tenant's run.

CREATE TABLE IF NOT EXISTS platform_activation_runs (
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

CREATE INDEX IF NOT EXISTS idx_platform_activation_runs_tenant
  ON platform_activation_runs (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_platform_activation_runs_workspace
  ON platform_activation_runs (tenant_id, workspace_id, status);

CREATE TABLE IF NOT EXISTS platform_activation_steps (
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

CREATE INDEX IF NOT EXISTS idx_platform_activation_steps_tenant
  ON platform_activation_steps (tenant_id, run_id, ordinal);

CREATE TABLE IF NOT EXISTS platform_activation_evidence (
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

CREATE INDEX IF NOT EXISTS idx_platform_activation_evidence_run
  ON platform_activation_evidence (tenant_id, run_id, recorded_at);

-- One row per semantic context domain per run (vendor-neutral: customer,
-- commercial, support, ...). `state` is coverage, never quality:
--   covered     a permitted source exists and was observed inside the
--               configured freshness window
--   stale       a permitted source exists but was last observed outside it
--   unverified  a permitted source exists but freshness cannot be established
--   unmet       no permitted source substantiates the domain
-- `confidence` is `low` for everything except `covered`, which is
-- `not_assessed` because activation does not judge data quality.
CREATE TABLE IF NOT EXISTS platform_hydration_plans (
  run_id            TEXT NOT NULL,
  tenant_id         TEXT NOT NULL,
  workspace_id      TEXT NOT NULL,
  domain            TEXT NOT NULL,
  requirement       TEXT NOT NULL,
  state             TEXT NOT NULL,
  confidence        TEXT NOT NULL,
  source_ids_json   TEXT NOT NULL,
  last_observed_at  TEXT,
  basis             TEXT NOT NULL,
  evaluated_at      TEXT NOT NULL,
  PRIMARY KEY (run_id, domain)
);

CREATE INDEX IF NOT EXISTS idx_platform_hydration_plans_tenant
  ON platform_hydration_plans (tenant_id, run_id);
