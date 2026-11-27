# Scripts (kept only needed)

Run from **repo root**.

## Layout

Scripts are being grouped into the folders of the canonical structure (ADR-2026-11-26-05,
`docs/plans/2026-11-26-six-application-structure-inventory.md`). They move one batch at a time, each with every
reference and its tests:

- `bootstrap/`, `build/`, `deploy/`, `migrate/`, `validate/`, `smoke/`, `reconcile/`, `inventory/`, `maintenance/`.
- Done: **`validate/`**, every `check-*` and `validate-*` gate and its test.
- Done: **`smoke/`**, every `verify-*` script: live and end-to-end verification.
- Done: **`migrate/`**, the database migration, backfill and idempotency scripts.
- Done: **`inventory/`**, the audit, discovery and inventory scripts and the recorded Worker inventory files.
- Done: **`bootstrap/`**, the setup, seed and local-environment scripts (`setup-*`, `seed-*`, `quick-start.sh`, `sandbox-bootstrap.sh`, `local-dev-mesh.sh`, `billing-setup.sh`). `ensure-pnpm.sh` stays at the top level: agent environment set-up calls it by that path, both `.cursor/cloud-agent-install.sh` and set-up commands kept in agent dashboards, which this repository cannot see.
- Done: **`maintenance/`**, the upkeep scripts run by hand or on a schedule: the docs, secret, environment and memory `sync-*` scripts, the `cleanup*` scripts, secret rotation, cost tracking, the dependency audit and the session imports. The `sync-*` scripts that generate code go to `build/`.
- The rest are still flat in this folder until their batch moves.

| Script                                      | Purpose                                                                                                                                                                                                                                        |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **cloudflare-deploy-worker.sh**             | Deploy a single Worker (`./scripts/cloudflare-deploy-worker.sh gateway production`)                                                                                                                                                            |
| **release/package-platform.sh**             | Create a checksumed source release from an immutable Git ref. Run `pnpm release:package`.                                                                                                                                                      |
| **release/validate-platform-deployment.sh** | Validate the canonical Cloudflare release profile and its test/prod Worker names. Run `pnpm release:check -- --environment test`.                                                                                                              |
| **release/deploy-platform.sh**              | Deploy the validated profile to `test` or guarded `prod`. Run `pnpm release:deploy -- --environment test --service core`.                                                                                                                      |
| **deploy-all-workers.sh**                   | Compatibility wrapper for the canonical core release deployer. `staging` maps to `test`; `production` maps to `prod`.                                                                                                                          |
| **cloudflare-deploy.sh**                    | Deploy by target (frontend / workers / all) and environment (uses Doppler for frontend)                                                                                                                                                        |
| **deploy-production.sh**                    | Full production deploy (frontend + workers, options)                                                                                                                                                                                           |
| **ensure-pnpm.sh**                          | Ensure pnpm is available via Corepack (`pnpm run ensure-pnpm`)                                                                                                                                                                                 |
| **maintenance/rotate-secrets.sh**           | Rotate and sync secrets (Doppler/Cloudflare)                                                                                                                                                                                                   |
| **bootstrap/setup-secrets.sh**              | First-time or env secrets setup (staging/production)                                                                                                                                                                                           |
| **migrate/export-neon-schema.sh**           | Export Neon schema (DDL only) for Neon → Supabase migration. Set `NEON_DATABASE_URL` or `DATABASE_URL`, then `./scripts/migrate/export-neon-schema.sh`. Output: `scripts/neon-schema-export.sql` (gitignored). See docs/NEON_TO_SUPABASE_MIGRATION.md. |
| **migrate/run-adaptive-spine-migration.sh** | Run Adaptive Spine 12×11 migration (055): set `SUPABASE_DB_URL` then `./scripts/migrate/run-adaptive-spine-migration.sh`, or `npx supabase link` + `npx supabase db push`                                                                              |
| **bootstrap/setup-supabase.sh**             | Supabase project setup: connection check, migrations, seed, verify                                                                                                                                                                             |
| **maintenance/sync-doppler-to-workers.sh**  | Sync Doppler secrets to Cloudflare Workers                                                                                                                                                                                                     |
| **validate/validate-cloudflare-config.sh**  | Compatibility wrapper for the canonical release-surface validator                                                                                                                                                                              |
| **smoke/verify-deployment.sh**              | Post-deploy verification (optional BASE_URL)                                                                                                                                                                                                   |
| **verify-l2-happy-path.sh**                 | L2 slice end-to-end verification                                                                                                                                                                                                               |

Empty folders `deployment/` and `operations/` are left in place; add new scripts there if needed.
