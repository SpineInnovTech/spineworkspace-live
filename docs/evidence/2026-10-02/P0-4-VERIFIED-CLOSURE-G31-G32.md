# P0.4 Verified Closure — G31, G32

**Branch:** `remediation/p0-4-verified-closure` (stacked on P0.3 @ `45ea9546`)  
**Base:** `remediation/p0-3-canonical-write-integrity`  
**Date:** 2026-10-02  
**Disposition:** CODE CLOSED / WIRED CLOSED — production proof **PARTIAL**

## Governing invariant

> No Workbench execution may be treated as completed merely because a provider acknowledged the request. Completion requires observation, independent verification, reconciliation, and an evidence-backed outcome state.

## Changes

| Gap | Path | Fix |
| --- | --- | --- |
| G31 | `services/gateway/src/workbench-capabilities.ts` | After provider ack, call shared `verifyOutcome()`; persist `verified_at` + verification envelope on `outcome_events`; API returns `acknowledged` + `closureStatus` (`verification_pending` / `reconciled` / `divergent`) — never terminal success from ack alone |
| G31 | `services/gateway/src/host-execution.ts` | Gate `reconciliation.work_status` on `verification.state === reconciled \| promoted` so reporters cannot bypass verification |
| G32 | `services/gateway/src/workbench-capabilities.ts` | `reconcileWorkbenchOutcome()` writes `execution_evidence` to D1 edge + canonical Neon (when `HYPERDRIVE` bound); updates focused entity `last_verification`; projection cache invalidation via `CACHE` |
| G32 | `apps/web/components/projections/work-entity-detail.tsx` | Honest executing/terminal copy — distinguishes ack, verifying, verified, divergent |

## Exit tests (evidence)

| # | Criterion | Proof |
| --- | --- | --- |
| 1 | Provider ack alone never returns `reconciled` | Regression guard test `never returns terminal reconciled success from provider acknowledgement alone` |
| 2 | Slack (no semantic verifier route) stays `verification_pending` / `unverifiable` | Approve test expects `status: verification_pending`, `reconciled: false` |
| 3 | Salesforce ack + post-dispatch projection match → `reconciled` | Match test with `HYPERDRIVE`; `verification.state === reconciled`; canonical write recorded |
| 4 | No observable state after ack → `verification_pending` | Stale/missing projection test |
| 5 | Reporter `work_status` cannot complete Work without verification | `host-execution.test.ts` new case |
| 6 | `verified_at` stamped only on reconciled verdict | Outcome UPDATE bind assertions in substrate test |

## Validation commands

```text
pnpm --filter ./services/gateway exec vitest run src/workbench-capabilities.test.ts src/host-execution.test.ts — 28/28 pass
pnpm --filter ./packages/capability exec vitest run src/outcome-verification.test.ts src/return-path.test.ts — 21/21 pass
pnpm --filter ./services/gateway exec tsc --noEmit — clean
```

## Boundary

- Workbench path does not yet enqueue `services/pipeline` promotion envelopes (Hermes handoff remains separate; G32 Hermes→Pipeline durable retry still partial).
- Work entity closure requires explicit work binding; focused-entity context updates only when `activeContext.entityId` resolves.
- No deployment performed; live provider read-back / cross-tenant proof deferred to P0.6.

## Trace

SPINE-EXEC → SPINE-VERIFY → SPINE-WORK → SPINE-UI
