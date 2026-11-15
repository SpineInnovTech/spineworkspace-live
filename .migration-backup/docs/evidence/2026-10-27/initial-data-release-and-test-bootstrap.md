# Initial-data release repair and fresh test onboarding schema

2026-10-27. Continuation of the authorized dev integration and end-to-end go-live work, after PRs #668 and #669. The active path remains signup → automatic workspace entry → useful first data → background sync.

## Release fixes

- Loader is a standalone named release target. The CircleCI planner no longer substitutes Connector Sync; the shell detector no longer adds the obsolete Connector parent and now retains Loader when shared packages change. Default `core` scope is unchanged. Package deploy commands and the manual service selector use the guarded test/prod lane.
- Loader has complete explicit test/prod bindings and complete legacy aliases. The test Connector targets `loader-test`. Production keeps its Worker and resource identities and the existing legacy production secret references.
- Connector Sync declares a test queue producer/consumer and local scheduler DO, and its production producer is restored. The existing v1 SQLite class migration is reused. Scheduler arming remains a separate activation step and was not performed.
- Both internal Workers disable workers.dev and preview URLs. Required queue/service/database/status/scheduler relationships are checked before release. These checks are included in CircleCI's hard release-plan gate.

## Actual isolated test provisioning

Read-only Cloudflare inventory confirmed the referenced test D1 and both KV IDs were absent, and `connector-sync-test` queue did not exist. Under the user's continuation/go-live instruction, the following empty resources were created in account `3b815e3cd31a7ce892c2c65ea8873387`:

| Resource | Name | ID |
| --- | --- | --- |
| D1 | spineworkspace-spine-test | 6d70293f-713a-4545-98be-0f45a3b339d4 |
| KV | spineworkspace-connector-status-test | ef7c584a2a354e94b840a8e1b72b58be |
| KV | spineworkspace-mcp-idempotency-test | 19913b31b1c04e53bf009e521ed2d30c |
| Queue | connector-sync-test | 68a6de91534243b1a7fbafa09725efc3 |

The existing `pipeline-process-test` queue is reused. Missing test IDs were replaced in 21 active Wrangler configurations; the 19 reference-only/config-caller changes preserve identical production sections. The two explicitly repaired Workers retain production resource identities. Independent API readback confirmed all four new resources. The new sync queue has zero producers/consumers until its Worker is deployed.

Resource receipt: [test-initial-data-resources.json](test-initial-data-resources.json).

## Fresh schema rehearsal and application

Directory-wide migration replay is unsafe: tenant migrations 0002/0010 duplicate a column, connection authorization 014 requires 017 first, membership 024 is a historical repair for another shape, and full context-fetch baseline references different tenant/workspace identity keys.

`scripts/release/test-onboarding-schema.mjs` compiles an explicit twelve-file baseline from existing migrations plus `025_onboarding_view_registry.sql`. The new view table preserves the existing context-fetch view contract but references the operational Gateway's `tenants.id`. It does not change or replay the full context-fetch schema. The compiler performs no remote mutation.

Two in-memory SQLite tests with foreign keys enabled passed: synthetic signup/profile readback, host receipt, Loader schema lookup, sync checkpoint readback, and valid/orphan Base Workbench view insertion. Synthetic data exists only in local tests.

Before remote application, the API verified the exact new database ID/name and zero application tables. The compiled SQL SHA-256 was `df37f06b58f491d5314162c860425bccc65fe18bdffaa29f311b8791276d7fd8`. All 53 D1 statement results succeeded. Readback found 16 application tables, no foreign-key violations, and zero rows in every application table. An initial compound-count query exceeded D1's compound-SELECT limit; separate count statements verified all sixteen tables successfully.

Schema receipt: [test-onboarding-schema-receipt.json](test-onboarding-schema-receipt.json). This is a bounded test operational schema, not a complete canonical-ingestion or production migration certificate. Migration 107 was not applied. The rebuild migration must never be replayed over existing tenant data.

## Verification and remaining release work

- 22 release selection, binding and SQLite schema tests pass.
- 35 existing Loader/Connector Sync runtime tests pass; 10 deployment-policy/Workers Builds tests pass.
- Loader and Connector Sync test/prod named release checks and all four Wrangler dry-runs pass without warnings.
- New script ESLint, shell syntax, all 31 architecture boundaries, deployment policy, infrastructure config parity, the eight-worker build manifest and whitespace checks pass. Documentation retains its previous 20 violations.
- Read-only review found no introduced blocker. CircleCI's earlier feature job remains pending; no status is posted for dev merge `b96b96574854e3d5bbc4d3e51fc4a435bd104e2e` at this checkpoint. CI green is not claimed.

No Worker was published, no scheduler was armed, no credentials were rotated, and no production database was changed. No real account/signup, host execution, canonical projection or returning-user journey is certified.

Next: finish remaining test Worker/resource bindings (including Gateway's other test KV/Hyperdrive references and the separate canonical ingestion D1), rehearse canonical/outbox compatibility, then deploy through the guarded lane. Trusted host association and real install/return remain required before authorizing the first action and independent readback. Existing production migration 107 and other handoff gates remain separate.

Rollback: revert source configuration/selection changes before publishing; no currently running Worker was changed by this pass. Retain the new test resources while the journey is active. If abandoning them, first verify no Worker has subsequently bound them and no application data exists; deletion is not automatic. Do not roll back production or replay membership rebuilds. Local logs, SQL artifact and readbacks are retained in `/workspace/initial-data-release-evidence`.
