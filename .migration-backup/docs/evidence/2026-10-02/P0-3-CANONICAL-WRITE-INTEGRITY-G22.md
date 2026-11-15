# P0.3 Canonical Write Integrity — G22

**Branch:** `remediation/p0-3-canonical-write-integrity` (stacked on P0.2 @ `42ac1dc6`)  
**Base:** `remediation/p0-2-scoped-continuity`  
**Date:** 2026-10-02  
**Disposition:** CODE CLOSED / WIRED CLOSED — production proof **PARTIAL**

## Governing invariant

> A canonical state mutation and the durable event/outbox record announcing that mutation must commit atomically or not commit at all.

Desired boundary:

```text
pending outbox intent (D1)
→ Neon transaction { invalidate version, insert entity, insert timeline }
→ mark outbox ready
```

Eliminated unsafe states:

- canonical write succeeds + outbox fails silently → unobservable truth change
- independent Neon statements → partial version/timeline divergence

## Changes

| Gap | Path | Fix |
| --- | --- | --- |
| G22 | `services/pipeline/src/canonical/canonical-writer.ts` | Batch invalidate + entity + timeline in `neonSql.transaction()`; record `pipeline_outbox_events` as **pending** before Neon; `markOutboxReady` only after Neon confirms; removed best-effort `operational_promotion_staging` swallow |
| G22 | `services/pipeline/src/canonical/canonical-writer.test.ts` | Fault-injection tests: transaction batching, outbox ordering, outbox-before-neon, neon-failure leaves pending, outbox-failure blocks neon |

## Exit tests (evidence)

| # | Criterion | Proof |
| --- | --- | --- |
| 1 | Version invalidation + entity + timeline share one Neon transaction | `transactionCalls === [3]` on update path |
| 2 | Pending outbox recorded before Neon commit | Order test: `outbox-pending` < `neon-transaction-start` |
| 3 | Outbox marked ready only after Neon success | Order test: `neon-transaction-end` < `outbox-ready` |
| 4 | Outbox insert failure prevents Neon commit | `failOutboxInsert` → `neon_written=false`, `transactionCalls` empty |
| 5 | Neon failure leaves outbox pending (never ready/sent) | `failOn: timeline` → pending row, no ready |
| 6 | No silent outbox drop on canonical success | Removed `operational_promotion_staging` catch/swallow path |

## Validation commands

```text
pnpm --filter ./services/pipeline exec vitest run src/canonical/canonical-writer.test.ts — 10/10 pass
```

## Boundary

- D1 edge cache writes remain best-effort (non-fatal) after canonical commit — R8 unchanged.
- Cross-substrate (Neon + D1) cannot be one database transaction; G-39 pending→ready→orphaned lifecycle applies.
- `services/pipeline/src/index.ts` D1-primary path outbox unchanged; canonical writer now owns Neon-path outbox.
- No deployment performed; live crash-injection proof deferred to P0.6.

## Trace

SPINE-CTX → SPINE-MEM → SPINE-OPS
