# Governance and Admin L1 fixture removal

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What changed

- `apps/web/components/l1/bizops/views/governance-view.tsx` — removed mock audit log and policy gate rows; empty/projection-denied states only.
- `apps/web/components/l1/it-admin/views/admin-view.tsx` — removed mock user directory and fabricated system health metrics.

## Proof

```bash
pnpm --filter ./apps/web exec vitest run components/l1/production-fixture-guard.test.tsx
```

Expected: 11/11 pass (includes Governance + Admin guard cases).

## Boundary

No govern audit API or One Access directory read bound; surfaces remain BLOCKED in full-stack ledger.
