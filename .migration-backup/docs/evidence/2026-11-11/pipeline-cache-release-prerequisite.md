# Pipeline cache handoff publication prerequisite

This is local release-guard evidence for
`services/pipeline/migrations/0018_canonical_cache_handoffs.sql`. No hosted schema
inventory, migration application, cache backfill or production mutation was
performed in this change.

## Required before publishing Pipeline

The admitted canonical-cache repair requires
`pipeline_entity_cache_handoffs` in production Pipeline's `CACHE_DB`:
`spineworkspace-spine-cache` (`782ba037-7c68-4ac8-ad0a-9e7f2ceab63a`), account
`3b815e3cd31a7ce892c2c65ea8873387`. The reviewed migration hash is
`b70ec6c869e58442c4fdc955470400f1dfed615052a4344e65182d866d6a3fa6`.

The new `scripts/release/production-pipeline-cache-schema.mjs` guard:

- Verifies the exact production Worker, account and single `CACHE_DB` binding.
- Checks the reviewed migration hash, then compares independent `sqlite_master`
  readback with the local SQLite definition, including the composite tenant/type/
  record primary key, version and hash constraints, and implicit index. Missing,
  altered or extra table objects block publication.
- Performs only a schema-metadata SELECT. It has no apply mode and never reads
  customer records, creates tables or marks existing cache rows as accepted.
- Runs before the validation/approval boundary and again after validation, before
  the first publication mutation. The final release receipt refers to
  `pipeline-cache-schema-prepublish.json`; the initial receipt is
  `pipeline-cache-schema-preflight.json`.

A successful receipt means this one schema prerequisite matched. It explicitly
sets `dataReconciliationVerified: false`, `mutationPerformed: false` and
`backfillPerformed: false`. It is not full runtime or product readiness.

If the table is absent, an explicitly reviewed additive migration application
and independent readback are still required before this guard can pass. The
existing protected schema helpers do not silently apply migration0018. Rolling
back a Worker must preserve the additive table and any later handoff records.

## Existing data is not retroactively certified

Migration0018 creates an empty table; it contains no seed or backfill. Existing
unmarked domain cache rows and rows whose contents diverged from their retained
handoff marker intentionally fail closed in the new runtime path. They require
explicit reconciliation by the canonical owner against its current accepted
entity/version and independently read payload. Merely adding a marker, adopting
the existing row, or replaying an old admitted event is not proof that a row is
current. This guard neither performs nor certifies that reconciliation.

## Other release gaps remain separate

This bounded guard does not close the previously recorded publication coverage
gaps for Govern migrations001/002, Pipeline0017, Intelligence0005, Gateway
037/038/039/040 or PostgreSQL113. Their schema prerequisites, runtime bindings,
secrets metadata, operator enrollment, exact-head CI and authenticated hosted
acceptance still need their own reviewed evidence. No readiness claim is made
for those owners by this change.

## Local checks

- Existing memory/prerequisite baseline: **23 passed**.
- Affected release/schema suite, including the new guard: **153 passed**.
- CircleCI/GitHub/Vercel command-parity and reporter regressions: **12 passed**.
- Scoped ESLint and `git diff --check`: passed.

Tests cover an absent table with no mutation, exact schema with preserved
unmarked rows, ownership/check-constraint drift, unexpected triggers, failed
inventory, forbidden apply mode, wrong/duplicate database bindings and changed
migration contents. Local SQLite fixtures are not hosted migration evidence.
Logs are retained in the task scratch `work/pipeline-cache-release-*.log`.
