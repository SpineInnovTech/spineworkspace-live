# T1-G2 — F2 compiled authority pin (TEST gateway)

| Field | Value |
| --- | --- |
| certification_sha | `690d9a35de2c1ea192cd4dd0feb27dbeaeb55834` |
| deploy_at_utc | 2026-10-07T09:57:00Z (approx) |
| worker | `gateway-test` |
| version_id | `4fa426ff-518b-4a07-8cab-a06fed7488ae` |
| source_config_hash (F2) | `6702beac797e11dbd0356d7281dbbbf4155b8336da635731a120b892eb6e835e` |
| hosts | `gateway.test.spineworkspace.com`, `auth.test.spineworkspace.com` |

## Proof

- Pre-deploy: `docs/evidence/2026-10-07/t1-fabric-check-pre-deploy.log` — `pnpm fabric:check` exit 0
- Post-deploy: `docs/evidence/2026-10-07/t1-fabric-check-post-deploy.log` — `pnpm fabric:check` exit 0
- Deploy log: `docs/evidence/2026-10-07/t1-gateway-test-deploy-retry.log`
- Deployment record: `docs/operations/gateway-deployment-record.json` (test entry)

## Boundary

- Deploy used `--allow-wrangler-warnings` for known `env.test` service-binding inheritance warnings (BFF, MCP_POOL, etc.); not a prod promotion.
- Deploy unblock for CF validation error 10021 tracked separately: PR #360 (`fix(config): make platform config Worker-deploy safe`).
