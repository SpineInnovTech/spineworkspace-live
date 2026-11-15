# Customer Zero Account Loop — Live Run Report

**Date:** 2026-09-15 (UTC 17:36–18:56)
**Tenant:** `iw-customer-zero`
**Status:** Account context → KPI → Signal → Work chain **Demonstrated** end-to-end
on live test infrastructure.

## Trigger path exercised

```
POST gateway.test.spineworkspace.com/webhooks/salesforce?tenantId=iw-customer-zero
  → webhook-ingress-test (HMAC verified; enqueues {stage:"analyze"})
  → pipeline-process-test queue → pipeline-test normalizer S1–S8
  → sectorize: D1 grow_data upsert (acct_demo_001)
              + Neon canonical entity write (canon_3y9j5a) + timeline row
  → emits kpi_evaluation_requested → signals-test queue
  → spineworkspace-signals-test queue consumer
  → assembleEntityKpiContext (tenant-scoped entity reads via PIPELINE)
  → evaluateKPI × 5 account KPIs
  → persistEvaluationResult → spine.signal_records (dedupe-keyed upsert)
  → applySignalWorkPolicy → spine.work_records + spine.kpi_signal_links
```

## Observed trace (wrangler tail)

- `spine_write_canonical_id_extracted` → `spine_id=acct_demo_001`,
  `trace_id=9320ec8b-9178-4755-a60c-2d4937622311`
- `canonical_spine_write_success` → `canonical_id=canon_3y9j5a`,
  `d1_written=true`, `neon_written=true`, `version=1`
- `entities read account:acct_demo_001 status=200 count=1`
- Per-KPI gate decisions (all `iw-customer-zero account:acct_demo_001`):
  - `acct.renewal_timing` → **emitted** — "Required context is met and current."
  - `acct.escalation_exposure` → **emitted** — "Required context is met and current."
  - `acct.payment_risk` → **emitted** — "Required context is met and current."
  - `acct.commitment_completion` → **emitted** — "Required context is met and current."
  - `acct.usage_trend` → not emitted — "Required context is missing — the KPI
    cannot be fully evaluated." (Honest fail-closed: no ops_metric was seeded.)

## Neon canonical rows verified (`ep-polished-meadow` / `neondb`)

| Table                    | Rows (tenant) | Notes                                                                                                   |
| ------------------------ | ------------- | ------------------------------------------------------------------------------------------------------- |
| `public.spine_entities`  | 1             | `canon_3y9j5a` Account, version 1                                                                       |
| `public.spine_timeline`  | 1             | created event, correlation-linked                                                                       |
| `spine.signal_records`   | 5             | 4 KPI-derived + 1 ingress probe                                                                         |
| `spine.kpi_signal_links` | 4             | KPI→Signal chain rows                                                                                   |
| `spine.work_records`     | 4             | renewal_review (proposed), escalation_owner / payment_followup / commitment_followup (active, critical) |

Signal ids are stable dedupe keys (`tenant:entity:kpi:version`) — re-evaluation
upserts rather than duplicates (verified across two eval runs).

## Defects found and fixed during certification

| #   | Defect                                                                                                                                                  | Fix                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | `webhook-ingress-test` deployed as zero-binding stub                                                                                                    | Deployed real test env; `PIPELINE_QUEUE → pipeline-process-test`                      |
| 2   | sectorize preferred `MCP.invoke` (401 Bearer token) then `SPINE` self-fetch (401 internal-only — `cf-worker` not injected on same-worker binding calls) | In-process `writeToEntityCache` call (normalizer/index.ts)                            |
| 3   | `env.DATABASE_URL` is a Secrets Store binding (`Fetcher`), passed to `neon()` as a string                                                               | Added `resolveDatabaseUrl(env)` helper (`canonical-writer.ts`); rewired 12 call sites |
| 4   | Secrets-store `DATABASE_URL` value was literal `"not-configured"`                                                                                       | Updated store secret to the real `ep-polished-meadow` URL                             |
| 5   | `entity360_cache` table missing in test D1                                                                                                              | Created table (matches write contract)                                                |
| 6   | `ON CONFLICT` targets missing unique guards on `signal_records.signal_id`, `kpi_records.kpi_id`, `kpi_signal_links(tenant_id,signal_id)`                | Created unique indexes on live DB                                                     |
| 7   | `public.spine_entities` was legacy 001 shape (uuid tenant_id, timestamptz, missing writer columns)                                                      | Reconciled columns/types to writer contract                                           |
| 8   | sectorize legacy signal shape lacked `signal_type`/`tenant_id` → D1 bind error → retry/DLQ                                                              | Added canonical signal fields to emitted object                                       |
| 9   | `itty-router` v5 `router.handle()` hangs worker runtime                                                                                                 | `router.fetch()` (earlier session)                                                    |

## Governed action — renewal review (phase 2)

`run-cz-renewal-001` / `trace-cz-renewal-001` walked the canonical lifecycle
on `prepare_renewal_review` (work_id `wrk-renewal-review-001` equivalent —
signal-derived work record):

1. `context_assembly` → `governance` (allowed) → `execution` → `outcome` →
   `verification` → `reconciliation` → `canonical_refresh` — seven stages,
   each actor/outcome/timestamped in `stage_history`.
2. Owner assignment (`user-cz-cert-operator`) went through the canonical
   `/v1/spine/work` upsert — `chain_state` reached `verified`.
3. The `reconciliation_completed` trigger was consumed by the signals
   worker, which re-evaluated `acct.renewal_timing`: `updated_at`
   advanced, status stayed `detected`, and the work record was honestly
   re-proposed — **acknowledgement ≠ completion** semantics confirmed live.
4. The Account 360 projection refreshed and surfaced the new owner —
   canonical change → projection → screen, observed end to end.
   (`account-360-governed-action.png`)

Schema note: `spine.continuity_runs` was reconciled from the 084 shape to
the writer's 091 contract via `sql-migrations/098_continuity_runs_schema_reconcile.sql`
(additive; the live table was empty).

## Hardening — 2026-09-16

Post-certification gap closure, verified live on `pipeline-test`
(version `ab26c4e7`):

| Gap                                            | Resolution                                                                                                                                                                                                                           | Live evidence                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| No continuity-run creation endpoint            | `POST /v1/spine/continuity-run` added; requires `run` envelope (`run_id`, `work_id`, `intent_source`, `intent_description`) + `actor`; derives `trace_id`/`correlation_id` when absent; seeds `stage_history` with the created event | `run-cz-renewal-003` created 200 → `intent` stage, `trace-cz-renewal-003`, history carries actor `user-cz-cert-operator` |
| `appendStage` silent no-op on missing `run_id` | `appendStage` now returns match result (`RETURNING run_id`); `/advance` returns **404** when no run matches                                                                                                                          | `run-does-not-exist-999` → 404 `Continuity run not found`                                                                |
| Run creation against dangling `work_id`        | Create endpoint verifies `work_id` exists in `spine.work_records` for the request tenant before writing                                                                                                                              | `wrk-nonexistent` → 404 `Work not found for tenant`                                                                      |
| `wrk-renewal-review-001` missing canonical row | Created via canonical `POST /v1/spine/work` with `source_signal_id` → `kpi_signal_links` row `chain_state=work_created`                                                                                                              | Row exists: `status=proposed`, `owner_id=user-cz-cert-operator`                                                          |
| Axe `incomplete` contrast item                 | Manual contrast measured for all states of the sidebar collapse button                                                                                                                                                               | `a11y-contrast-manual-check.md`                                                                                          |
| Untracked `_probe{2,3,4}.ts` debug files       | Deleted from `services/signals/src/`                                                                                                                                                                                                 | `git status` clean                                                                                                       |

Test runs `run-cz-renewal-002`/`003` remain in the test tenant as endpoint
evidence. `run-cz-renewal-002` predates the stage_history seeding (created
event absent on that row only).

## Known remaining gaps (honest boundary)

- `spine.kpi_records` has 0 rows — KPI evaluation does not persist a kpi_record
  per run; `source_kpi_id` on signals carries the linkage. Whether a
  registration-time KPI row should exist is a separate design question.
- `accelerator-trigger-test` consumer throws `Unknown stage: undefined` on
  sectorize's `spine_write` trigger messages (pre-existing shape mismatch).
- D1 missing `pipeline_log`, `spine_schema_registry`, `spine_expected_fields`
  (all non-fatal fallbacks logged).
- `usage_trend` KPI needs an `ops_metric` record to evaluate — seedable for a
  fuller coverage demo.
- Vision review ran in dry-run mode (`VISION_API_KEY` unset) — real
  vision-model review still pending.
- IW MCP / Continuity Bridge servers unavailable — governed handoff path is
  the `handoff-checkpoint.md` file fallback.

### Loop 2 — memory promotion (2026-09-16)

The second closed loop (governed outcome → memory candidate → separate
review → published Organizational Memory → Twin grounding) is demonstrated
live. Full trace: `loop2-memory-promotion-trace.md`. Three defects fixed en
route: env-suffix queue misroute (`memory-promote-test` fell through to the
normalizer — also explains the pre-existing accelerator-trigger errors), the
canonical write path never emitting `spine.written`, and test-D1 schema drift
(migration `099`).
