# Customer Zero Account Loop — Environment Evidence

**Date:** 2026-09-15
**Scope:** Live runtime binding resolution for the Account-loop certification path.
**Status:** Superseded by run-report.md — the live `DATABASE_URL` resolves to
`ep-polished-meadow`/`neondb` (the complete 12×11 canonical schema DB), not the
`jolly-hall`/`Spine` DB assessed below. `jolly-hall`/`Spine` retains an older
`iw-customer-zero` tenant row but was never reached by the deployed pipeline
(the secret value was the literal placeholder `"not-configured"` until this
certification set it to the real endpoint).

## Deployed worker topology (probed 2026-09-15)

| Endpoint                             | State                                                            | Evidence      |
| ------------------------------------ | ---------------------------------------------------------------- | ------------- |
| `gateway.dev.spineworkspace.com`       | Live — `/health` 200, protected routes 401                       | curl probe    |
| `gateway.test.spineworkspace.com`      | Live — `/health` 200, protected routes 401                       | curl probe    |
| `gateway.spineworkspace.com` (prod)    | **Not deployed** — DNS/connectivity failure (HTTP 000)           | curl probe    |
| `pipeline.test.spineworkspace.com`     | Live — `/health` 200, `/v1/spine/kpi` 401 without service secret | curl probe    |
| `pipeline.spineworkspace.com` (prod)   | Live — same as test                                              | curl probe    |
| `pipeline.dev.spineworkspace.com`      | **Not deployed** (HTTP 000)                                      | curl probe    |
| spine / govern / hermes / continuity | No public routes — service-bound behind gateway                  | wrangler.toml |
| `signals.spineworkspace.com`          | Route defined in wrangler.toml                                   | config        |
| `twin.{dev,test}.spineworkspace.com`   | Routes defined in wrangler.toml                                  | config        |

## Binding graph (from `wrangler.toml`)

- `gateway-test` → service binding `PIPELINE` → `pipeline-test`
- `gateway-prod` → `pipeline-prod`
- **Neon `DATABASE_URL`: all three pipeline envs (dev/test/prod) bind the same
  secrets-store entry** (`store_id=1fd83fc5…`, `secret_name=DATABASE_URL`) —
  there is no dedicated test Neon; all envs share one canonical connection.
- D1 is env-partitioned: test binds `spineworkspace-spine-test` (CACHE_DB) and
  `spineworkspace-canonical-spine-test` (CANONICAL_SPINE_DB).

## Neon estate (SpineWorkspace org `org-fragrant-water-03734040`)

| Project                                    | DB          | Contents                                                                                                                                                                                                                     |
| ------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jolly-hall-21143893` **Data-Spine**       | `neondb`    | `hub.*`, `public.*` (flat `spine_*` tables, `iw_accounts`)                                                                                                                                                                   |
| `jolly-hall-21143893`                      | **`Spine`** | `spine.*` (8 legacy entity tables), `platform.*` (tenants incl. `iw-customer-zero`, governance_requests, schema_migrations), `product.*` (workbench_overview), `knowledge.*`, `continuity.*` — **the live canonical target** |
| `long-lake-80169625` iw-evolutional-memory | `neondb`    | 1 public table — near-empty                                                                                                                                                                                                  |
| `round-sun-53169170` portfolio             | —           | `neon_auth` only                                                                                                                                                                                                             |
| `wild-forest-22503608` HubControl          | —           | 18 public tables — different app                                                                                                                                                                                             |
| `steep-meadow-45842594` (Vercel org)       | —           | 11 public tables — web app DB                                                                                                                                                                                                |

## Findings

1. `platform.tenants` on `Spine` DB contains `iw-customer-zero` (active,
   `source_of_truth: spine-v1`, created 2026-07-23).
2. `platform.schema_migrations` shows **only `081_neon_workbench_spine_v1`
   applied** — migrations 055/090/091/096 have never run on live Neon.
3. `spine.entities` has 16 entities, **0 accounts**.
4. The `/v1/spine/{kpi,signal/canonical,signal/chain,work,work/verify}` routes
   exist in deployed pipeline code and write to `spine.kpi_records`,
   `spine.signal_records`, `spine.kpi_signal_links`, `spine.work_records`,
   `spine.continuity_runs` — **none of which exist on the target DB**.
5. Wrangler API token lacks permissions for `deployments list`, `secret list`,
   and remote `d1 execute` — deployed-secret values are not retrievable;
   env→DB mapping was proven from `wrangler.toml` secrets-store bindings, not
   from secret values.

## Implication

`pipeline-test` and `pipeline-prod` share the same Neon `DATABASE_URL`.
Applying the canonical schema to `Spine`/`production` makes it visible to
BOTH test and prod pipelines — the certification loop runs on the shared
canonical store with test-env D1 partitions.
