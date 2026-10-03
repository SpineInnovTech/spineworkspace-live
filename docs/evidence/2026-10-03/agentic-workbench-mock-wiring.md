# Agentic workbench mock wiring + Memory depth

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-TWIN · SPINE-CAP · SPINE-UI · SPINE-MEM

## What changed

1. **`.cursor/agentic-bindings.json`** — Skills / Agents / Workflows extracted from
   all 26 `apps/web/lib/projection-registry/work/*` manifests.
2. **`.cursor/mock-gateway.mjs`** — compose/profile attach agentic bindings + Twin
   OODA controls by projection id; `POST …/workbench/capabilities/{id}/invoke`
   returns `pending_approval` for local Propose path.
3. **Memory slot** — links to Platform Memory & Continuity and Personal notes/knowledge.
4. **Nest L1 guidelines** — HR / Legal / FounderOps / Ops search inputs use
   `focus-visible`, `type="search"`, `autoComplete="off"`, ellipsis placeholders.
5. **Gateway compose** — brandstore added to estate compose/authorize matrix
   (116/116).
6. **Audit gaps** refreshed (compose certify + Canvas/Memory closed; execute/vision/DNS remain).

## Live mock probe (this session)

```text
GET /api/v1/projections/compose/sales?view=pipeline
  skills 3 agents 2 workflows 3 controls 3
  skill ids: deal-analysis, prospect-research, email-draft

POST /api/v1/workbench/capabilities/twin.deal-analysis/invoke
  status: pending_approval
```

## Proof commands

- `pnpm --filter ./apps/web exec vitest run components/projections/work-region-slots.test.tsx` — 3/3
- `pnpm --filter ./services/gateway exec vitest run src/projections.test.ts` — 116/116
- `node --experimental-strip-types scripts/audit-domain-estate.mjs --write` — L1 21/0/0/0/1

## Boundary

- Mock gateway is Cloud Agent local only — production gateway already resolves
  bindings via ProjectionEngine when entitlements/capabilities match.
- Propose ≠ approve/execute (Govern hard gate).
- No DNS / prod deploy. Vision gate still open.
