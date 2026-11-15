# TEST data delivery and frontend release preparation

Date: 2026-10-27. Branch: `fix/test-substrate-and-frontend-publisher`.
Trace: SPINE-OPS → SPINE-CTX → SPINE-MEM → SPINE-UX.

Continues [TEST Hyperdrive and resource reconciliation](test-hyperdrive-and-resource-reconciliation.md).
The TEST D1 additions below are applied. Pipeline delivery fixes and the frontend
publisher are verified locally; no Worker publication or complete user journey
is established by this evidence.

## Applied TEST D1 additions

Cloudflare account: `3b815e3cd31a7ce892c2c65ea8873387`.
Immediately before application, the operational target had 16 application tables,
all empty, and the canonical target had no application tables. The additions were
compiled from reviewed repository DDL by `scripts/release/test-data-schema.mjs`
and applied through Cloudflare. Every submitted statement reported success.

| Target | Database ID | Verified state after application |
| --- | --- | --- |
| Operational: `spineworkspace-spine-test` | `6d70293f-713a-4545-98be-0f45a3b339d4` | 28 application tables; every table empty |
| Canonical: `spineworkspace-canonical-spine-test` | `de954165-974e-48cc-ab45-a1fcd3f2939b` | 7 application tables; only `spine_root_concepts` populated, with 23 static reference rows; every other table empty |

Both targets returned a clean foreign-key check. No customer, business, membership,
OAuth, host-observation or memory fixture rows were inserted by this application.
The canonical reference rows describe 16 root concepts and 7 operational primitives.

Applied artifact SHA-256 digests, also reproduced by the current compiler:

```text
operational b0f308429516f27a1c66e45c63c143ec55be9dc2a3095c20ab0c77b51c4dca48
canonical   b5736729bb77551d6ac39aa0aa6cceb43375eead3beba5e9a4851668e57985ee
```

Operational additions cover the current org-memory contract, promotion audit and
outbox, five domain tables with required tenant scope, Work retry outbox, entity360
cache, quarantine and schema registry. Canonical additions cover entity versions,
relationships, timeline, resolution, tenant configuration, root-concept references
and the promotion outbox.

Historical destructive rebuilds, cleanup DELETE statements and duplicate ALTERs
were excluded. The canonical resolution index was corrected to stop referencing
the nonexistent `valid_until` column. The compiler is an additive bootstrap, not
an existing-schema reconciler: `IF NOT EXISTS` does not repair drift in tables
that already exist. The earlier onboarding baseline was not replayed remotely.

## Pipeline transport and durable delivery

Pipeline previously selected `HYPERDRIVE.connectionString` and passed it to Neon's
HTTP driver. The new canonical SQL factory uses `pg.Client` for Hyperdrive TCP
and reserves Neon HTTP for an explicit direct database URL. Runtime call sites
and availability checks now accept a Hyperdrive-only environment, including
canonical writes, Work/signals/goals, normalizer host push, continuity reads and
scheduled recovery.

Tagged queries stay lazy until awaited or included in a transaction. Transaction
statements execute on one client between BEGIN and COMMIT, with rollback on
failure. Foreign, reused and duplicate query descriptors are rejected. Connection
and query timeouts are configured; client cleanup is bounded and runs on both
success and failure. No connection is cached across Worker requests.

Promotion drainage now processes both the operational and canonical D1 outboxes,
deduplicates binding aliases and records database failures independently so one
store cannot prevent delivery from the other. Tenant-scoped drains also scope
their orphan sweep; they no longer mutate another tenant's pending events.
Scheduled promotion drainage is separate from Work retry recovery. TEST cron
configuration is prepared in source but is not armed by an undeployed change.

## Frontend release implementation

The frontend publisher builds the selected web or marketing OpenNext application,
validates its Worker and asset output, and runs a Wrangler dry run. Live TEST
publication requires a clean checkout at the selected immutable source SHA and
the expected Cloudflare account. It records the source SHA, artifact digest and
previous/deployed Worker versions. Production publication remains in the
protected production executor.

The browser smoke checks rendered TEST entry pages and keeps signup destinations
inside the TEST environment. This is an entry check, not an authenticated user
journey. A publication or smoke failure attempts rollback to the recorded prior
Worker version and verifies that version. Receipt-storage failure cannot prevent
the recovery attempt. Ambiguous or missing prior deployment versions fail closed;
first publication needs a separate bootstrap. Legacy rollback jobs no longer
rebuild the current checkout while claiming to restore a selected version.

## Verification recorded for this phase

| Check | Result |
| --- | --- |
| Pipeline suite | 302 passed; 139 pre-existing skipped tests remain |
| Pipeline TypeScript check | Passed |
| Pipeline TEST Wrangler dry run, including the new `pg` bundle | Passed; no upload |
| Onboarding and additive-schema tests | 4 passed |
| Frontend publisher tests | 17 passed |
| Existing release-policy tests | 21 passed; 38 release tests including publisher coverage |

Schema tests exercise actual SQLite, repeated application, required tenant scope,
identity/OAuth preservation, and canonical resolution/index compatibility.
Pipeline coverage includes transport transactions and cleanup, canonical outbox
delivery, queue failure/retry, database-failure independence and tenant filtering.
Publisher tests cover source/environment gates, dry-run boundaries, deployment
receipts, exact-version rollback, rollback failure and receipt I/O failure. These
tests use controlled release dependencies and do not prove a live rollback.

## Remaining proof and known gaps

- Frontend build is currently failing and under diagnosis. Local screenshots
  are illustrative previews, not evidence of a successful release or live data.
- No Worker was published in this phase and no new cron trigger was armed.
  The deployed Workers therefore do not yet establish these source changes.
- No Neon DDL was applied. Migration 107 remains unapplied live. The D1 bootstrap
  does not establish Neon business-schema readiness or an authorized host action.
- Legacy `/links` remains pending. Its historical schema needs consolidation,
  and its current global-ID upsert can move a colliding link between tenants.
  Table creation alone cannot make that path safe. Canonical `/relationships`
  uses the tenant-scoped relationship table provided by this bootstrap.
- `conversational_memory` remains absent from this operational bootstrap. Its
  current writer extensions need consolidation before conversational search and
  returning-user conversational continuity can be claimed. The optional
  activation insight lookup tolerates the absence.
- Complete the rendered frontend build, publish the reviewed TEST artifacts,
  verify deployed bindings/cron behavior, and prove the authenticated solution
  page → signup/login → host connection → first useful workspace data → action
  → independent readback → returning-user continuity journey. Local passing
  tests and empty ready schemas are preparation for that proof.

For recovery from a failed Worker publication, use the recorded prior Worker
version. Do not drop these additive D1 tables as a routine code rollback, and do
not restore the superseded nonexistent Hyperdrive IDs.

## Final phase checks

The combined schema/publisher/release-policy run passed 42 tests. All 31 architecture
checks passed. TEST frontend inventory returned HTTP 404 / Worker not found for both
`spineworkspace-web-test` and `spineworkspace-marketing-test`. The replacement publisher
therefore correctly requires a separately reviewed first-deployment path; automatic
rollback cannot be claimed before a previous version exists.

The local marketing Next build compiled and typechecked after correcting the workspace's
nested pnpm executable to the repository-pinned 10.4.1. OpenNext bundling then encountered
native Sharp imports through this worktree's shared node_modules symlink. Build isolation
is being investigated; there has been no frontend upload or publication.
