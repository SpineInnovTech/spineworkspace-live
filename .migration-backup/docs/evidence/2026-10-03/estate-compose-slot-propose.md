# Evidence — Estate compose certify + Work slot governed propose

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-PROJ · SPINE-CAP · SPINE-UI  
**Blast:** L2

## What changed

1. Gateway compose/authorize tests expanded from focus five to the full Work
   estate (canonical labels + department aliases: cs, service, businessops,
   engineering, marketing↔content/campaigns, founder↔founderops).
2. `DOMAIN_DEPARTMENT_ALIASES` gained explicit entries for finance, revops,
   sales, business-intelligence, knowledge-management.
3. Work region Skills/Agents/Workflows `BindingSlot` now offers **Propose
   execution** for bindings with `capabilityRef` (or executable `bindingRef`),
   posting to `/api/v1/workbench/capabilities/{id}/invoke` and surfacing
   `pending_approval` via `aria-live` — no Hermes bypass.
4. L1 marketing, bizops, and product-engineering search/inputs use
   `focus-visible:ring` (Web Interface Guidelines) instead of always-on
   `focus:ring`.

## Proof

```text
pnpm --filter ./services/gateway exec vitest run src/projections.test.ts
→ 115/115 pass (estate compose/authorize + alias authorize)

pnpm --filter ./apps/web exec vitest run components/projections/work-region-slots.test.tsx
→ 3/3 pass (incl. Propose → pending_approval)

pnpm --filter ./services/gateway exec tsc --noEmit
→ clean
```

## Boundary

- Propose creates a governed plan; it does not execute or approve.
- DNS / distinct host deploys remain documented-only
  (`docs/evidence/2026-10-03/dns-deploy-readiness.md`).
- Formal vision gate (`tests/visual`) not re-run in this tranche.
- Empty Spine entity payloads remain expected without live Neon/D1.
