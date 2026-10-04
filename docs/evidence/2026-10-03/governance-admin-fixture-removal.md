# Governance and Admin L1 fixture removal

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What changed

- `apps/web/components/l1/bizops/views/governance-view.tsx` — removed mock audit log and policy gate rows; empty/projection-denied states only.
- `apps/web/components/l1/it-admin/views/admin-view.tsx` — removed mock user directory and fabricated system health metrics.
- `apps/web/components/domain-views/registry.ts` — governance/admin dynamic imports point at canonical `components/l1/*` views.
- `apps/web/components/domain-views/bizops/views/governance-view.tsx` and `it-admin/views/admin-view.tsx` — thin re-exports to L1 (no duplicate mock copies).
- `apps/web/components/operational-timeline.tsx` — removed simulated timeline events.

## Proof

```bash
pnpm --filter ./apps/web exec vitest run components/l1/production-fixture-guard.test.tsx
```

Expected: 12/12 pass (includes Governance, Admin, and domain-views re-export guard cases).

## Boundary

No govern audit API or One Access directory read bound; surfaces remain BLOCKED in full-stack ledger.
