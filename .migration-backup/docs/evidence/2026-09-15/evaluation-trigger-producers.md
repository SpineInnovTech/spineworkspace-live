# KPI evaluation trigger producers — 2026-09-15

## Change

All three declared trigger producers for `KPIEvaluationRequested` now exist:

| Trigger                    | Producer                                                                                                                                                                                               | Where                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| `sync_completed`           | Normalizer post-`sectorize` emit onto `SIGNAL_QUEUE`                                                                                                                                                   | services/pipeline normalizer (prior work)              |
| `freshness_check`          | `scheduled()` cron in the signals worker every 15 min; enumerates `(tenant, entity)` pairs holding non-terminal canonical signals via `GET /v1/spine/signal/due` and re-requests evaluation per entity | services/signals scheduled handler; new pipeline route |
| `reconciliation_completed` | `POST /v1/spine/work/verify` emits a re-evaluation request for the verified signal's entity after the chain reaches `verified`                                                                         | services/pipeline                                      |

The due-signals route is guarded to trusted service bindings only (cf-worker
allowlist) because it enumerates across tenants — a shared `SERVICE_SECRET`
is not sufficient, matching the resolver-guard pattern.

## Why it matters

- `freshness_check` lets time degrade a condition honestly: evidence older
  than its declared maxAge drives coverage→stale and lifecycle→expired
  rather than a signal persisting silently on dead evidence.
- `reconciliation_completed` closes the verified-outcome loop: when a Work
  verification lands, the KPI is re-evaluated against current evidence so a
  genuinely recovered condition can resolve — and a worsened one escalates.

## Proof

- `npx tsc --noEmit` — clean (services/signals)
- `npx tsc --noEmit` — 21 pre-existing errors, 0 new (services/pipeline)
- Both emissions construct the declared `KPIEvaluationRequested` contract
  (eventId, tenantId, trigger, entityRefs, correlationId, occurredAt).

## Boundary — what this does NOT prove

- `freshness_check` only re-evaluates entities that already hold a
  non-terminal signal — it cannot detect a _new_ condition on an entity with
  no signal history (e.g. a renewal window approaching on a quiet account).
  Tenant-wide entity enumeration is intentionally not done on a 15-minute
  cron; that requires a scheduled account-scan lane not yet built.
- `reconciliation_completed` fires only on the `/v1/spine/work/verify` path —
  provider webhooks and other reconciliation surfaces don't emit it yet.
- Not deployed: neither producer has been observed emitting in a live
  environment.
- Rate-limited on-demand refresh (contract trigger type) is still unwired —
  out of scope for the first slice.

## Trace

SPINE-VERIFY → SPINE-KPI → SPINE-SIG; SPINE-OPS (scheduled producer)
