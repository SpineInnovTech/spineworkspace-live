# Owner-schema release tooling and migration 113 repair

Date: 2026-11-11 · Trace: SPINE-OPS, SPINE-EXEC, SPINE-VERIFY
Redaction: names, IDs, counts and statuses only. No credentials, connection strings or row data.

## Why

The production readback (`production-readiness-readback.md`) found the pending migrations
for Gateway 037–040, Govern 001–003, Pipeline 0016–0019 plus root 100/103/109,
Intelligence 0005, and PostgreSQL 100/110–113 absent from production, with no reviewed
apply path. The protected release job had no PostgreSQL schema step or credential at all,
and migration 113 could not be applied to production as written.

## Changes

1. **Migration 113** (`sql-migrations/113_canonical_intake_event_receipts.sql`).
   `public.spine_entities.id` is `uuid` in production: 001 created it, and 080's
   `CREATE TABLE IF NOT EXISTS` never replaced it. It is `text` where 080 created the table
   (fresh and test databases). The receipt table now declares `entity_id` with the owner's
   actual key type, read from `pg_attribute` and limited to `uuid`/`text`. The function
   variable uses `public.spine_entities.id%TYPE`. The owner key is never converted.
2. **`scripts/release/production-owner-schema.mjs`**, with 21 SHA-256-pinned sources.
   - Modes: `preflight` is read-only. `apply` runs only inside the protected publication job
     (`assertManagedConnectionsApplyAuthority`), then performs an independent readback.
   - Targets are resolved from the release lanes. A D1 database ID must be bound by one of the
     entry's production owners. The PostgreSQL credential (`PRODUCTION_SCHEMA_DATABASE_URL`) must
     reach the endpoint and database behind the production Hyperdrive
     (`41b0649f…` → `ep-polished-meadow-awdoz02w` / `neondb`). The default Neon branch can never be targeted.
   - Planning is per statement. Existing objects are skipped. An existing object whose definition
     differs from the reviewed source is reported as drift and blocks the run. Data statements run
     only in a file's first application, and only against tables created by the same plan or
     empty at preflight.
   - PostgreSQL files must be re-runnable (checked statically). Each is applied in its own session
     and transaction, with a 5 s lock timeout. Function bodies are compared with `pg_proc.prosrc`,
     so a stale body is re-applied rather than certified by presence.
   - 101/102 are recorded as superseded by D1 026 and are never applied.
3. **`scripts/release/circleci-production.sh`**: owner-schema `preflight` runs with the other
   preflights, before any mutation. `apply` runs after the production marker, following the
   Tenants apply. The test file is added to the release job's test step.
4. **`services/pipeline/src/canonical/canonical-intake-uuid-key.postgres.test.ts`**: a production-shaped
   UUID-key regression test, opt-in like the other local PostgreSQL suites.

## Classification against running code

| Migration | Effect on deployed code |
| --- | --- |
| PG 100 index, 111 intelligence runs, 112, 113 | New objects only |
| PG 110 | New columns default to 0; the trigger fires only when an existing `write_revision > 0`, which old code never sets |
| PG 111 fortress | `continuity_episodes` has 0 rows, and no deployed or candidate service writes it |
| D1 Govern 003 | Trigger on `execution_reconciliations` fires only when a refusal exists (new, empty table) |
| D1 109 | Its `UPDATE` touches only `pipeline_work_retry_events`, which 103 creates in the same plan |
| PG 104–106, 107, 108 | Already applied in production; not in the manifest |

## Proof

- Before the fix, the new UUID-key test fails 3/3 with
  `foreign key constraint "canonical_intake_events_entity_id_fkey" cannot be implemented`.
  After the fix, all four local PostgreSQL 16 suites pass 30/30 (TEXT-key and UUID-key).
- `production-owner-schema.test.mjs` passes 14/14: pins, parsing, target pinning, partial/drift/data
  planning, stale-function detection, refusal outside the protected job, protected apply → readback →
  idempotent preflight, and release-script ordering.
- Release, CircleCI, parity and evidence suites: 533/533, after rebuilding a stale local `contracts` dist.
  Deployment policy 6/6 plus check; architecture boundaries pass; Pipeline typecheck clean.
- Live read-only D1 plan: 15 files. `d1-100` is partial (the existing `tenant_spine_config` columns
  are skipped); the rest are absent. No drift, no refusals.
- D1 rehearsal: production DDL was rebuilt locally (spine-cache 63 objects, canonical-spine 260;
  no data). All 15 files applied; readback clean; re-plan 0 statements.
- PostgreSQL rehearsal on Neon branch `br-proud-resonance-awv1qrvs`, copied from `br-empty-dream`:
  - All 6 files applied, and all 35 objects present with function bodies matching (MD5).
  - 110 re-ran without error, and old-style updates on 7 `work_records` passed the new trigger.
  - The 113 function wrote a synthetic event whose receipt `entity_id` is `uuid` and references
    exactly 1 row; the replay returned the original receipt with 1 canonical version.
  - The branch expires automatically on 2026-11-13.
- Production was verified unchanged after the rehearsal (`canonical_intake_events` and
  `work_records.write_revision` absent).

## Release prerequisites this introduces

- Add `PRODUCTION_SCHEMA_DATABASE_URL` to the restricted CircleCI `spine-production` context. It must be
  a DDL-capable role on endpoint `ep-polished-meadow-awdoz02w`, database `neondb`, with TLS required.
  Without it, any release including Pipeline, Gateway or Intelligence fails closed at preflight.
- Run the first application in a release that publishes the dependent code. The apply step runs after the production
  marker and before any Worker upload, so every required structure exists before a new writer activates.
- Rollback keeps the additive schema. After the new Pipeline writes fenced Work rows (`write_revision > 0`), an older
  Pipeline version fails on those rows by design (110). Use the containment procedure in the readback (pause Work
  writers, roll forward), not a version rollback. Never reset the D1 revision ledger independently of Neon.

## Boundary

No production schema, credential or Worker was changed. A migration ledger is still absent;
state remains inferred from objects, and receipts are release-job artifacts. Tenants, memory and
managed-connection schemas stay with their existing reviewed tools.
