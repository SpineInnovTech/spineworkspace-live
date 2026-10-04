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

## Boundary

- Pipeline registration + Deploys UI designation + Datadog webhook secret minting — user/UI steps
- Release validation unproven until a **live** deploy (`dry_run=false`) with matching Datadog tags
- Project env vars (Infisical → CircleCI) still required for Cloudflare/Wrangler publishes

## Trace

SPINE-OPS
