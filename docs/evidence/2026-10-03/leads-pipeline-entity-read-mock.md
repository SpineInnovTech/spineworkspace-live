# Leads L1 — pipeline entity read (mock-local)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Trace:** SPINE-CTX → SPINE-UI → SPINE-AUTH  

## What changed

- Mock gateway: `GET /api/v1/pipeline/entities?type=lead` → Customer Zero lead `Jordan Kim` (no fixture brands).
- `useLeads` / Leads Workbench: `loadStatus` denied/unavailable copy (same pattern as Support tickets).
- `mapSpineEntityRow`: maps Spine envelope `name` onto domain `name` (fixes Lead list crash).

## Proof

```text
pnpm --filter ./apps/web exec vitest run hooks/use-spine-entities.test.ts — 3/3 pass
pnpm exec playwright test -c tests/playwright/playwright.config.ts suites/10-work-l1-hydrate.ui.ts --project=ui — 6/6 pass
```

## Boundary

Live Neon/D1 lead rows and signed prod session not exercised. Full-stack ledger remains **NOT YET PROVEN**.
