# context-fetch live dependencies (v1)

**Date:** 2026-10-03
**Status:** Schema live, worker fail-closed by design
**Trace:** SPINE-OPS · SPINE-CTX
**Branch:** `cursor/spine-context-query-6413`

## Live dependency checks (all via `cloudflare.request`)

- `spineworkspace-spine` worker: exists (GET 200) — SPINE binding target live.
- Vectorize index `integratewise-knowledge`: exists (GET 200).
- D1 `spineworkspace-spine-cache` (`ed1f534a-…`): reachable; 60+ tables
  present but the 12 context-fetch view tables were absent.

## Prod D1 findings

- `tenants` used prod-local keys (`id`, `slug`, …) with no `tenant_id`
  column, while the worker authorizes via
  `SELECT status FROM tenants WHERE tenant_id = ?1`.
- `workspaces` had no `workspace_id` column.
- FK enforcement is ON (`PRAGMA foreign_keys` = 1), so dangling parent
  keys would fail writes rather than stay latent.
- No `iw-customer-zero` tenant row exists (only `iw-proof-*` slugs). Tenant
  plus workspace provisioning is an operator step — not fabricated here.

## Changes applied (idempotent, verified per statement)

- `ALTER TABLE tenants ADD COLUMN tenant_id TEXT` + backfill
  `tenant_id = slug` (40 rows, 0 nulls, 0 dup slugs) +
  `CREATE UNIQUE INDEX idx_tenants_tenant_id`.
- `ALTER TABLE workspaces ADD COLUMN workspace_id TEXT` + backfill
  `workspace_id = id` (0 nulls, 0 dup ids) +
  `CREATE UNIQUE INDEX idx_workspaces_workspace_id`.
- 12 context-fetch tables + indexes from
  `services/context-fetch/migrations/0001_tenant_linked_views.sql`
  (`entity_spine`, `external_identities`, `spine_relationships`,
  `tenant_view_registry`, `view_context_snapshots`, `memory_entries`,
  `source_links`, `entity_context_unresolved_links`,
  `entity_context_uncertainties`, `evidence_bound_ai_outputs`,
  `entity360_projection_snapshots`, `context_gateway_assertion_nonces`):
  24/24 statements returned 200; post-check shows 12/12 present, 0 missing.

## Latent notes (no action, recorded)

- `memory_entries.approval_id` and `source_links.approval_id` reference an
  `approvals` table that was not created (out of this worker's scope).
  Enforcement skips NULL FKs and this worker never writes `approval_id`,
  so current paths are unaffected.
- `entity_spine`/`view_context_snapshots`/`memory_entries` writes require
  provisioned tenant + workspace rows under FK enforcement — the worker
  fails closed (`TENANT_NOT_FOUND`, FK violation) until the operator
  provisions `iw-customer-zero`.

## Smoke test

Direct HTTPS to
`spineworkspace-context-fetch.connect-a1b.workers.dev` returns edge
404/1042 before worker code: the service worker has no public HTTP
ingress, which matches its gateway-only design (public access was
deliberately not enabled for the test). Live invocation proof therefore
awaits the gateway `CONTEXT_FETCH` wiring. Gateway redeploy is an
operator step: a raw API PUT would drop the gateway's existing secrets,
so it must go through a secrets-preserving deploy with operator-held
credentials.

## Proof

```text
GET workers/scripts/spineworkspace-context-fetch/settings → 4 bindings (prior evidence)
GET workers/scripts/spineworkspace-spine → 200
GET vectorize/v2/indexes/integratewise-knowledge → 200
D1 tenants ALTER/backfill/index → 200; tenant_id present, 0 nulls
D1 workspaces ALTER/backfill/index → 200; workspace_id present, 0 nulls
D1 schema batches → 24/24 statements 200; 12/12 tables verified present
curl workers.dev route → edge 404/1042 (no public ingress by design)
```

## Addendum — worker SQL vs live schema audit (same day)

Every column referenced by the deployed worker's D1 statements was
checked against live `PRAGMA table_info` for all 13 tables it touches
(`tenants`, `tenant_view_registry`, `entity_spine`,
`external_identities`, `spine_relationships`, `source_links`,
`entity_context_unresolved_links`, `entity_context_uncertainties`,
`memory_entries`, `evidence_bound_ai_outputs`,
`entity360_projection_snapshots`, `view_context_snapshots`,
`context_gateway_assertion_nonces`): SELECT lists, INSERT columns,
UPDATE targets, WHERE/ORDER BY/GROUP BY keys, the relationship
traversal CTE, and `json_extract(attributes_json, …)` predicates.

Result: **zero drift** — all referenced columns exist with compatible
roles, and all FK parents (`tenants.tenant_id`,
`workspaces.workspace_id`, `entity_spine.*`) exist for enforcement.
Runtime FK compliance now depends only on provisioned rows (operator
checklist above), never on missing schema.

Known gap, now closed (same day): the integration tests used a
hand-written sqlite schema subset. `setupDatabase` now executes the
shipped `0001`/`0002` migration files (with FK enforcement, as in prod
D1), all fixture INSERTs use explicit column lists, and the suite
covers both catastrophic paths: missing view registry → generic 500
with correlation, missing auth substrate → generic 503. 61/61 pass.

## Boundary

Schema and bindings are live; no tenant data was invented and no live
context was fetched. C00–C14 are not PRODUCTION PROVEN. Remaining:
`iw-customer-zero` tenant + workspace provisioning, view-registry seed,
gateway redeploy, and the rest of the preflight freeze.
