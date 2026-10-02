# P0.2 Scoped Continuity — G49, G51, G54

**Branch:** `remediation/p0-2-scoped-continuity` (stacked on P0.1 @ `8c938316`)  
**Base:** `8c938316` (P0.1 code + release-control disposition)  
**Date:** 2026-10-02  
**Disposition:** CODE CLOSED / WIRED CLOSED — production proof **PARTIAL**

## Governing invariant

> No continuity read, resume, update, advance, or handoff may resolve by tenant-wide recency when a specific Work/owner-scoped continuity identity exists.

Identity chain: `tenant_id → workspace_id → principal/owner → work_id → continuity_run_id`

## Changes

| Gap | Path | Fix |
| --- | --- | --- |
| G49 | `services/mcp-connector/src/continuity-bridge.ts` | `get_context_continuity` scopes checkpoint to `(tenant_id, user_id)`; refuses tenant-wide baseline when no owner/work references; filters changes/salience via `continuityScopeReferences` helpers |
| G51 | `services/pipeline/src/canonical/work-continuity-writer.ts` | Work `ON CONFLICT` upsert refreshes `objective`, `related_kpi_ids`, `context_contract`, `last_context_at`, `previous_holder`, `continuity_thread_id`, `workspace_id`, `title` |
| G51 | `services/pipeline/src/canonical/work-ingestion.ts` | `normalizedRecordToWork` maps `context_contract` / `last_context_at` |
| G54 | `services/pipeline/src/canonical/work-continuity-writer.ts` | `appendStage(tenantId, runId, …)` requires tenant predicate; optional `workId` binding |
| G54 | `services/pipeline/src/index.ts` | `/v1/spine/continuity-run/advance` passes trusted `x-tenant-id` and optional `work_id` |

## Exit tests (evidence)

| # | Criterion | Proof |
| --- | --- | --- |
| 1 | Two Work items same tenant cannot resolve each other's continuity | `entityMatchesContinuityScope` + bridge test filters `work-b` out when scope is `work-a` |
| 2 | Two users cannot resume each other's owner-scoped continuity | Checkpoint query binds `user_id`; no tenant-only checkpoint |
| 3 | `continuity_run_id` alone insufficient for mutation | `appendStage` requires `tenantId`; optional `workId` adds `work_id` predicate |
| 4 | Tenant predicates on every continuity advance path | SQL assertions in `work-continuity-writer.test.ts` |
| 5 | Work upsert refreshes mutable continuity fields | Upsert SET clause test + `normalizedRecordToWork` mapping tests |
| 6 | Resumed Work resolves own continuity, not tenant-latest | `get_context_continuity` denies tenant-wide fallback without active scope |
| 7 | Cross-tenant negative tests fail safely | `appendStage` returns false for foreign tenant; empty scope returns denied baseline |
| 8 | Handoffs preserve Work identity | Out of slice — lineage preserved via existing `work_id` / `continuity_thread_id` fields (no handoff path changed) |
| 9 | P0.1 projection tests remain green | `packages/projection-engine` — 98/98 pass |

## Validation commands

```text
pnpm --filter ./services/pipeline exec vitest run src/canonical/work-continuity-writer.test.ts src/canonical/work-ingestion.test.ts — 28/28 pass
pnpm --filter ./services/mcp-connector exec vitest run src/continuity-bridge.test.ts — 20/20 pass
pnpm --filter ./packages/projection-engine exec vitest run — 98/98 pass
```

## Boundary

- `services/continuity/src/index.ts` D1 memory checkpoints not modified in this slice (mcp-connector D1 path fixed).
- No deployment performed.
- Handoff state-machine runtime binding unchanged; G54 covers Pipeline canonical advance seam only.
- Live multi-tenant negative test in deployed environment deferred to P0.6.

## Trace

SPINE-MEM → SPINE-WORK → SPINE-CTX
