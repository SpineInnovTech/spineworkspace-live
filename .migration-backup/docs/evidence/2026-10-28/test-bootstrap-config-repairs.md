# TEST bootstrap configuration repairs

Date: 2026-10-28. Status: **Proven locally** for these source fixes. Backend bootstrap and production remain **Blocked**. No Worker, database, route, consumer, schedule or secret was changed remotely.

## Repairs and proof

- Task Management's configured entrypoint now exports its existing `SchedulerDO`. The declared Durable Object and migration previously failed to bundle because the class was not exported. All 14 existing tests and service types pass; the actual TEST Worker now bundles. The separately prepared stripped registration configuration also bundles the real implementation.
- Provider Management's Descope project variable moves out of the accidental observability TOML scope. Its existing TEST lane now explicitly names `spineworkspace-provider-management-mcp-test`. The actual TEST dry-run passes without that warning.
- Webhook Ingress declares its non-inherited TEST MCP, BFF and Connector bindings with the exact TEST Worker names. The actual TEST dry-run resolves all three bindings. This does not prove event admission or delivery.
- Twin's TEST `D1` binding no longer names production database `782ba037-7c68-4ac8-ad0a-9e7f2ceab63a`. It uses the existing operational TEST store, `spineworkspace-spine-test` / `6d70293f-713a-4545-98be-0f45a3b339d4`. No production binding changes.

The actual Twin bundle contains one D1 query: active tenants whose settings explicitly enable Twin. Local SQLite replay uses the exact documented onboarding and operational schema hashes, runs that source query and checks active/enabled, disabled and suspended fixtures. The operational schema passes; the canonical entity database correctly rejects the query because it lacks `tenants`. Unimported legacy modules do not appear in the current bundle. This establishes compatibility with documented applied schema, not a fresh live schema inspection or scheduled execution proof.

Root validation used pinned Node 22.19.0, pnpm 10.4.1 and Wrangler 4.76.0 with eleven authority environment variables removed. Logs: `/workspace/artifacts/production-readiness/test-config-scheduler.log` (14 tests, types, actual TEST bundle) and `test-config-config.log` (schema proof and three actual TEST bundles). The detailed schema proof and baseline failures remain in `test-bootstrap-next/schema-authority-proof.{mjs,json,log}` and `config-repair-review.md` under that artifact directory. No dependency manifest or lockfile changes.

## Deployment gaps still open

The source dependency closure contains 23 backend identities, including one existing Integration Management dependency that bootstrap must preserve. All 22 new identities have source. Hub API is under `packages/api`; it was missed by the earlier `services/`-only scan. There is a thirteen-service cycle plus Gateway/Twin mutual bindings. Creating names alone does not establish usable services.

Hub has no explicit TEST lane and cannot safely reuse the existing operational database: its auth path requires `tenants.owner_id`; 23 Hub-declared tables are absent; even its own source schema lacks the `users.tenant_id` column its auth writer expects. Hub needs contract/schema reconciliation rather than an invented database reference.

Twin still has shared Vectorize references, missing TEST cache/interval configuration and a misplaced root route warning. Knowledge and Context Fetch also share vector references. Those full candidates must remain ineligible until isolation and actual adapter behavior are proved. A fresh read-only schema/ledger check is required before Twin candidate upload.

Webhook's current BFF request targets `/broadcast`, while Workflow delegates only stream-prefixed paths to its stream router. Its private broadcast authority and provider-to-tenant resolution also need verification. Restored bindings do not close this boundary; ingress must remain inactive.

The existing TEST publisher activates ordinary deployments. It lacks the complete dependency mapping, protected TEST authorization and owned recovery coordinator needed for first registration followed by inactive full candidates. A real first registration uses `wrangler deploy` and is internally active even with all external triggers disabled; it must not be described as an inactive upload. No placeholder Worker, offline validator or dry-run is acceptance evidence.

## Rollback

Preserve existing resources and recorded migration state. Do not revert Twin TEST to production storage or restore the missing Scheduler export. Recover a failed isolated deployment through recorded owned versions; do not adopt or delete the existing Integration Management Worker. These source corrections alone authorize no claim of a functioning TEST fleet or production-ready journey.
