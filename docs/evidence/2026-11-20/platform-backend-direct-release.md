# Platform backend direct release from main, and D1 owner schema

Date: 2026-11-20. Founder-approved release from a Claude Code cloud session, because both
release runners were unavailable. GitHub Actions jobs have failed to start since 2026-11-13.
CircleCI ran out of credits in October.

## Why

Production Workers were serving builds from 10 November or earlier. `main` carried the
2026-11-18 consolidation, which had never been deployed. 43 of 45 mapped production Workers
were behind `main`.

## Source repairs (on `main` and `dev`)

The consolidation merge `5dbd1ec8` (`chore/prod-wrangler-account-bindings`) left three
production configs that would not build:

| Commit     | Service        | Defect                                                                                                                   | Repair                                                                                                   |
| ---------- | -------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `bb776a98` | tenants        | second `[env.production.vars]`; inline `kv_namespaces = []` / `services = []` conflicting with re-added `[[...]]` blocks | one vars table; kept the 2026-11-11 rework (`cad72c11`); Tenants source never reads the dropped bindings |
| `bb776a98` | connector      | second `[env.prod.vars]`                                                                                                 | `ENVIRONMENT` folded into the existing table                                                             |
| `23eecc90` | connector-sync | duplicate `SYNC_QUEUE` producer                                                                                          | duplicate removed; one producer, as live                                                                 |

Live variable values are unchanged. After the repair, `wrangler deploy --dry-run` passes for
every `services/*` production lane.

## D1 owner schema (approved database change)

The planner in `scripts/release/production-owner-schema.mjs` (hash-pinned sources, drift and
refusal checks) found 18 D1 migrations pending: 17 absent and 1 partial, with no drift and
nothing refused. All 76 statements are additive: 30 tables, 20 indexes, 13 columns with
defaults and 12 triggers. The single `UPDATE` (109) targets a table that the same plan
creates, so it changed no rows.

- Applied 15 migrations to `spineworkspace-spine-cache` and 3 Govern migrations to
  `spineworkspace-canonical-spine`. An independent re-inventory shows all 18 `applied`.
- Time Travel bookmarks taken before the apply (restore points) are in
  [d1-owner-schema-applied.json](d1-owner-schema-applied.json).
- After the apply, these preflights pass: continuity, pipeline-cache, memory,
  managed-connections, and owner-schema verify for govern, hermes and platform.

The 6 PostgreSQL owner migrations (`pg-100` … `pg-113`) are **unverified**. No
`PRODUCTION_SCHEMA_DATABASE_URL` was available, and cloud sessions cannot open TCP 5432 to Neon.

## Released (13 Workers, source `23eecc90`)

Before publishing, these gates passed: deployment policy, release contracts, architecture,
governed wiring, fabric, governed chain, runtime boundaries (local Postgres 16), web
authority, signals and evidence. Each service also passed its build, `release:check` and dry
run.

The release order follows `releaseDeploymentTargets`: spine, govern, signals, continuity,
mcp-connector, loader, connector-sync, knowledge, iw-agent-runtime, hermes, workflow,
mcp-pool, mcp-gateway. Each service was checked for a concurrent version change before
deploy and for a changed active version after it. Previous and deployed version IDs are in
[backend-release-receipt.json](backend-release-receipt.json).

Live after release: `gateway /health` 200, `mcp.spineworkspace.com` 200, and
`mcp-gateway /health` healthy. `frontend-smoke.mjs web prod` and `platform prod` pass
(rendered entry, sign-in handoff, protected Platform API returns 401).

Rollback: `wrangler rollback <previousVersionId> -c <config> --env prod` (mcp-gateway:
`--env production`) for each service in the receipt, in reverse order.

## Not released, and why

| Target                          | Blocker                                                                                                                                                                                               |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pipeline, intelligence, gateway | PostgreSQL owner schema unverified (credential + TCP 5432)                                                                                                                                            |
| tenants                         | live Worker has no `CONTEXT_GATEWAY_ASSERTION_SECRET`; Gateway has no matching `TENANTS_GATEWAY_ASSERTION_SECRET`                                                                                     |
| connector                       | release stages `NANGO_PROD_API_KEY` and `GATEWAY_CONNECTOR_AUTH_SECRET` with the code; values are in the vault only                                                                                   |
| context-fetch                   | depends on pipeline                                                                                                                                                                                   |
| platform, web, marketing        | built and dry-run clean at `8c26ec11`. The session proxy replaces the `Authorization` header on `api.cloudflare.com`, so Workers asset-upload JWTs return 401 (reproduced with a single 4-byte asset) |

## Not verified

No authenticated user journey was run (signup, workspace landing, approved action and
readback). Health and entry smoke tests do not prove it.
