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
   - Modes: `preflight` and `verify` are read-only. `verify` reports `VERIFIED` or `SCHEMA_PENDING` and exits
     non-zero unless verified. `apply` is refused anywhere but the `schema-prerequisites` workflow
     (`assertOwnerSchemaApplyAuthority`: CI, `main`, `RELEASE_MODE=schema`, `RELEASE_SCHEMA_PUBLISH=true`,
     not validate-only, a workflow ID). Release, hotfix and rollback modes are refused. Apply ends with an
     independent readback that fails on any drift or refusal.
   - Targets are resolved from the release lanes. A D1 database ID must be bound by one of the
     entry's production owners. The PostgreSQL credential (`PRODUCTION_SCHEMA_DATABASE_URL`) must
     reach the endpoint and database behind the production Hyperdrive
     (`41b0649f…` → `ep-polished-meadow-awdoz02w` / `neondb`). The default Neon branch can never be targeted.
   - Planning is per statement. Existing objects are skipped. An existing object whose definition
     differs from the reviewed source is reported as drift and blocks the run. Tables are compared as the
     full normalized definition, including columns the plan's own `ADD COLUMN`s account for, so a
     column-level difference is drift rather than "present". Data statements run
     only in a file's first application, and only against tables created by the same plan or
     empty at preflight.
   - PostgreSQL files must be re-runnable (checked statically). Each is applied in its own session
     and transaction, with a 5 s lock timeout. Function bodies are compared with `pg_proc.prosrc`,
     so a stale body is re-applied rather than certified by presence.
   - 101/102 are recorded as superseded by D1 026 and are never applied.
3. **`.circleci/config.yml`**: a separate `schema-prerequisites` workflow, started on `main` with
   `schema_prerequisites=true` (optional `schema_targets`, comma or space separated):
   `validate-schema-prerequisites` (preflight) → `approve-schema-prerequisites` (human approval) →
   `apply-schema-prerequisites` (apply plus readback). The apply job holds the production release lock
   (`release/prod`), so it cannot overlap a code release. The workflow never runs in a pipeline that also
   carries a release, a dev deploy or the CI gate.
4. **`scripts/release/circleci-production.sh`**: a code release runs `verify` with the other preflights,
   before any mutation, and fails closed while owner schema is pending. It never applies owner schema.
   The strict continuity and pipeline-cache checks stay where the release design puts them, before
   validation stops and before the tag. The test file is added to the release job's test step.

   Why it is separate: an earlier revision applied schema inside the publication job, after the
   production marker. That put the change after those strict checks, so a release could not validate
   until the schema it was about to create already existed. Schema, secret bindings and deployment stay
   separately approved actions.
5. **`services/pipeline/src/canonical/canonical-intake-uuid-key.postgres.test.ts`**: a production-shaped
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
- `production-owner-schema.test.mjs` passes 17/17. It covers pins, parsing, target pinning, partial,
  drift and data planning, column-only drift, stale-function detection, and refusal of apply under
  release, hotfix, rollback, a non-`main` branch or a missing publish flag. It also covers apply →
  readback → `verify`, a release script that only verifies, and the workflow's structure, exclusivity
  and here-string escaping. The column-only drift test fails on the previous planner, and the
  exclusivity and escaping assertions fail when either is reverted.
- The CircleCI compile API (`compile-config-with-defaults`) accepts the config. It produces one workflow per
  parameter set:

  | Parameters | Workflow |
  | --- | --- |
  | none | `ci` |
  | `release_mode=release` | `on-demand-validation` |
  | `schema_prerequisites=true` | `schema-prerequisites` (validate → approval → lock → apply → unlock) |
  | `schema_prerequisites=true` + `release_mode=release` | the release only |
  | `deploy_vercel_dev=true` | `deploy-vercel-dev` |

  The first compile rejected an unescaped `<<<` here-string in the new job, which would have failed
  the workflow at config processing. It is escaped and covered by a test.
- Release, CircleCI, parity, evidence and `p0-6` script suites: 521/523.
  - The 2 failures also fail on `dev` `e72f043c`. Both come from the `p0-6` readiness audit, which
    reports `local_certification_gates` and `gateway_deploy_bindings` unmet.
  - Running those tests rewrites tracked evidence under `docs/evidence/2026-10-03/`. Those files were
    restored and are not part of this change.
  - Deployment policy 6/6 plus check; architecture boundaries pass; evidence check clean.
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
  Without it, the schema workflow fails at preflight, and any release including Pipeline, Gateway or
  Intelligence fails closed at `verify`.
- Apply through `schema-prerequisites` before the code release that needs it. Every change is additive
  against running code (table above), so schema can safely lead code. Each release's `verify` refuses
  to publish until the schema is present, so no new writer activates before its structures exist.
- Rollback keeps the additive schema. After the new Pipeline writes fenced Work rows (`write_revision > 0`), an older
  Pipeline version fails on those rows by design (110). Use the containment procedure in the readback (pause Work
  writers, roll forward), not a version rollback. Never reset the D1 revision ledger independently of Neon.

## Boundary

No production schema, credential or Worker was changed. A migration ledger is still absent;
state remains inferred from objects, and receipts are release-job artifacts. Tenants, memory and
managed-connection schemas stay with their existing reviewed tools.
