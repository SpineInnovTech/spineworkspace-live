# CircleCI Smart Deploy validation — live webhook proof

Date: 2026-10-05  
Trace: SPINE-OPS

## Preconditions

- Infisical `iw-providers` / `prod`: `DATADOG_API_KEY`, `DATADOG_APP_KEY`, `CIRCLECI_VALIDATION_WEBHOOK_SECRET` ( **`CCIVWH_…`**, not CircleCI PAT)
- Datadog integration webhook name: **`spineworkspace-deploy`**
- CircleCI org UUID: `56de6307-ac6e-4364-af3e-95d1f0eaab00`
- Validate URL: `https://circleci.com/api/v3/deploy/hooks/56de6307-ac6e-4364-af3e-95d1f0eaab00/validate`

## Proof (no secret values recorded)

| Step | Result |
|------|--------|
| `bash scripts/circleci/setup-datadog-validation-from-infisical.sh` | Datadog webhook **PUT HTTP 200** (update after `CCIVWH_` rotation) |
| `verify-chunk-circleci-datadog.sh` with Infisical export | **7/7** (webhook GET **200**, unauthenticated validate POST **401**) |
| Authenticated validate POST (Datadog-shaped JSON, Bearer webhook secret) | **HTTP 204** |
| `node --test scripts/circleci/datadog-webhook-payload.test.mjs` | **11/11** |

## Monitor contract (release-smart-validation)

Tags on firing monitors must include:

- `env:dev|test|prod`
- `component_name:services|gateway|pages`
- `signal_name:spineworkspace-deploy`

Mention: `@webhook-spineworkspace-deploy`

## Remaining boundary

- **End-to-end on a real release**: live deploy with `dry_run=false` and a monitor transition during the deploy window (proves Deploys UI + rollback path, not only validate ingest).
- CircleCI **Deploy + rollback** pipeline designation on project Deploys settings (if not already selected).
