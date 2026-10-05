# CircleCI Smart Deployments — spineworkspace-live

Date: 2026-10-04

## Audit (step 1)

- CLI `circleci` 1.0.51932, authenticated as nirmpapri@gmail.com
- VCS: GitHub App (`config_source.provider = github_app`)
- Definitions: `build-and-test` (config.yml), `deploy-markers-setup` (wizard attempt), `chunk-task-pipeline` (server-side Chunk — leave alone)
- No `.circleci/deploy.yml` / `rollback.yml`; no `type: release` job; legacy v1.1 curl markers only
- `circleci deploy settings` — deploy/rollback pipelines not designated

## Scope agreed (step 2)

- Full setup: official markers + deploy.yml + rollback.yml + Datadog validation + auto-rollback
- Delivery: fast-track to `main` (one-off CI exception)

## Deploy environments (dev, test, prod)

- Manifest: `.circleci/deploy-environments.json`
- UI setup: `docs/operations/circleci-deploy-environments.md` (Org → Deploys → Environments, Custom × 3)
- CLI `circleci deploy environment list` may show placeholders until integrations are created in the UI

## Marker identity (must match Datadog monitor tags)

| Field | Value |
|-------|--------|
| `plan_name` | `spineworkspace-release` |
| `namespace` | `spineworkspace` |
| `component_name` | `services` \| `gateway` \| `pages` (pipeline parameter / Deploys UI) |
| `environment_name` | `dev` \| `test` \| `prod` |
| `target_version` | `${CIRCLE_SHA1}` (manual release) or `${TARGET_VERSION}` (Deploys UI) |
| Datadog `signal_name` / webhook `name` | `spineworkspace-deploy` |

## Gate failure root cause (run d0e20690)

- Step 107 typecheck **canceled** at ~93% of 8 GiB memory (resource class `large`)
- Turbo typecheck pulled dependent builds; fix: stay on `large` (xlarge unavailable — run 902c4894 failed at spin-up), `TURBO_CONCURRENCY=1`, typecheck `--concurrency=2`, `no_output_timeout: 25m`

## Proof

- `circleci config validate` — config.yml, deploy.yml, rollback.yml valid
- `bash -n` on `scripts/circleci/*.sh` — clean
- No deploy-job `--status=SUCCESS` for `spineworkspace-release` when validation enabled (rollback.yml retains SUCCESS on rollback job only)

## CI gate green (main)

- Run `390a47ad-f445-447b-9959-197047da76c1` @ `14533e1e6` — **succeeded** (~8m37s)
- Job `0f08a816-93c6-4d7e-bf90-ceedafe865e4`: all steps 102–112 green (build hard gate ~5m21s)

## Pipeline definitions registered (CLI)

| Name | ID | Config |
|------|-----|--------|
| deploy | `1591f0d5-4b23-44ea-85a2-3372646c1e4e` | `.circleci/deploy.yml` |
| rollback | `b1945a0f-3916-44bc-b7f8-c40beb557d81` | `.circleci/rollback.yml` |

## deploy.yml aligned with guided setup output

Wizard emits `COMPONENT_NAME` / `ENVIRONMENT_NAME` / `NAMESPACE`, validation job `deploy-release-spineworkspace-release-release`, and plan-only markers. Repo merge keeps: checkout at `TARGET_VERSION`, `COMPONENT`/`ENVIRONMENT` aliases for `publish-surface.sh`, RUNNING update, Datadog `spineworkspace-deploy` webhook, cancel on plan `spineworkspace-release` (not job name `deploy-release`).

## Wizard fix (no deployment jobs found)

CircleCI guided setup scans `.circleci/config.yml` for a **deploy-named job** and literal `circleci run release` steps in YAML (not only in called scripts). Renamed `release-publish` → `deploy-release` and inlined plan/RUNNING/FAILED marker commands.

## Boundary

- **Deploy + rollback designation** on [Project Deploys settings](https://app.circleci.com/settings/project/gh/SpineInnovLabs/spineworkspace-live/deploys) — select definitions `deploy` / `rollback` (not verified via API yet)
- **Datadog webhook** — UI: [Integrations → Webhooks](https://app.datadoghq.com/integrations/webhook) (EU: `app.datadoghq.eu/...`). Or run `scripts/circleci/setup-datadog-validation-webhook.sh` with `DD_API_KEY` + `DD_APP_KEY` from Infisical. CircleCI ingest URL: `https://circleci.com/api/v3/deploy/hooks/56de6307-ac6e-4364-af3e-95d1f0eaab00/validate`. **Do not** use `settings/organization/gh/SpineInnovLabs/...` if that 404s — this org uses CircleCI standalone slug; open [Deploys hub](https://app.circleci.com/deploys) and pick the org, or Project → Settings → Deploys for webhook secrets.
- Pipeline registration + Deploys UI designation + Datadog webhook secret minting — user/UI steps
- Release validation unproven until a **live** deploy (`dry_run=false`) with matching Datadog tags
- Project env vars (Infisical → CircleCI) still required for Cloudflare/Wrangler publishes

## Trace

SPINE-OPS
