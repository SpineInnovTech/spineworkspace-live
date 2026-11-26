# Release preparation (read-only), 2026-11-23

Nothing here changed production. This records what was checked before the CircleCI production
release and the exact operations that still need founder approval.

## Candidate

- `main` `09500227` (includes #840, #841, #842, merged 2026-11-23).
- Local runs of the release executor's non-mutating gates (`scripts/release/circleci-production.sh`)
  on the PR head: deployment policy test and check, release script tests, `check:architecture`,
  tenants and owner-schema tests, governed wiring test and check, `fabric:check`,
  `test:governed-chain`, `check-web-authority.sh`, signals typecheck and tests, and
  `check-evidence.mjs` all pass. `check-evidence` passes only after `581d3e6d`.
  `check-runtime-boundaries.sh` needs a disposable local PostgreSQL service (CI provides it).

## Pipeline PostgreSQL owner schema (read-only)

Planner (`scripts/release/production-owner-schema.mjs`) parser, inventory SQL and plan, over Neon's
HTTPS SQL endpoint on the production Hyperdrive origin (`ep-polished-meadow-awdoz02w-pooler`,
`neondb`; origin confirmed through the Cloudflare connector). Full output:
[pipeline-pg-preflight.json](pipeline-pg-preflight.json).

| Migration | State |
| --- | --- |
| pg-100-entity-type-index | absent |
| pg-110-work-revision-fence | absent |
| pg-111-fortress-episodes | absent |
| pg-113-canonical-intake-receipts | applied |

Row counts: `spine.work_records` 7, `spine.decision_records` 0, `spine.commitment_records` 0,
`spine.continuity_runs` 5, `spine.continuity_episodes` 0, `spine_entities` 26. pg-110 refuses only
UPDATEs of rows whose `write_revision > 0`; pg-111's new constraint is `NOT VALID` and the table is
empty. The D1 part of the preflight needs the Cloudflare API, which this session cannot reach
(its Cloudflare credential is rejected as malformed); CircleCI runs it.

## Rollback targets (active versions, read through the Cloudflare connector)

| Worker | Active version | Since |
| --- | --- | --- |
| spineworkspace-pipeline | 0186264f-5d0a-46af-a845-192f6e3cdd12 | 2026-11-22 (SERVICE_SECRET) |
| spineworkspace-context-fetch | 923fc6de-321e-4bbf-9d17-535925f8f6c9 | 2026-10-25 |
| spineworkspace-tenants | 98c3439d-6212-447c-8a19-481d8d91431a | 2026-11-21 |
| spineworkspace-gateway | 57228c5a-2c62-4d4f-b978-d083df16473e | 2026-11-22 (SERVICE_SECRET) |
| spineworkspace-web | 4df95a69-fed5-4509-9d63-57504cbfd20b | 2026-11-10 |
| spineworkspace-marketing | beec7932-41e0-4356-9b58-ca4ab0a13205 | 2026-11-10 |
| spineworkspace-platform | bf20ebd6-b2d6-44dd-aeb0-96ec49dc0c07 | 2026-11-10 |
| spineworkspace-connector | dc5fdb3c-6bcd-416a-9425-01528e71560a | 2026-11-10 (no Composio routes) |

## Composio configuration on production (names only)

- Connector: `GATEWAY_CONNECTOR_AUTH_SECRET`, `MANAGED_CONNECTION_ENVIRONMENT=production`,
  Nango settings. **No `COMPOSIO_API_KEY`**. `COMPOSIO_CALLBACK_URL` is declared in
  `services/connector/wrangler.toml` `[env.prod.vars]` and arrives with a Connector release.
- Gateway: `CONNECTOR` service binding, `GATEWAY_CONNECTOR_AUTH_SECRET`,
  `MANAGED_CONNECTION_ENVIRONMENT=production`, `SERVICE_SECRET`.

## Approval boundary (each needs explicit founder approval)

1. CircleCI pipeline on `main`: `schema_prerequisites=true`, `schema_targets=pipeline,gateway`,
   then approve `approve-schema-prerequisites` after the preflight job. Take a Neon restore branch
   from `br-empty-dream-aw2o2h90` first. `gateway` is needed since #840 added D1 owner migration
   `d1-044-managed-connection-revocations` (spine-cache); the release fails closed without it.
2. CircleCI pipeline on `main`: `release_mode=release`, `dry_run=false`, `confirm_production=true`,
   `release_services=pipeline,context-fetch,tenants,gateway,web,marketing,platform`,
   `release_candidate_evidence=<merged main SHA, this record, CI gate>`; approve `approve-production`.
   Rollback targets: the table above.
3. Separately: `COMPOSIO_API_KEY` (project key) as a Worker secret on `spineworkspace-connector`,
   and a reviewed Connector release decision replacing the 2026-11-22 one.
