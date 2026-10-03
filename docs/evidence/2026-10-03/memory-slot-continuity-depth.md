# Memory slot continuity depth + Workbench design-qa tranche

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-MEM · SPINE-UI · SPINE-TWIN

## Ideology (locked)

Every external Work subdomain is a clean work state: **Views (L1) · Canvas ·
Memory · Agentic workbench** — stop juggling tools and tabs. Org memory stays
governed; user memory stays personal; agentic Skills/Agents/Workflows/Twin OODA
sweep the same projection state.

## What changed

1. **Memory slot** surfaces live continuity previews from ActiveContext
   (`organization` / `user` / `work`) and compose `workbench.memory`, plus
   Active Work / entity ids, context assembly state, and Twin proposal count.
2. **Mock gateway** seeds compose memory excerpts per projection for local sweep.
3. **`.cursor/agentic-bindings.json` tracked** (`!.cursor/agentic-bindings.json`)
   with regen via `node scripts/extract-agentic-bindings.mjs`.
4. **Design-qa** — content, TAS, support, leads workbench search/note inputs use
   `focus-visible`, `type="search"`, `autoComplete="off"`, ellipsis placeholders.

## Live mock probe

```text
GET /api/v1/projections/compose/sales?view=pipeline
  skills 3 agents 2
  memory[0] org-continuity-sales
  memory[1] work-continuity-sales
```

## Proof

- `pnpm --filter ./apps/web exec vitest run components/projections/work-region-slots.test.tsx` — 4/4 pass
- `node scripts/extract-agentic-bindings.mjs` — 26 projections, 26 with bindings
- `node --experimental-strip-types scripts/audit-domain-estate.mjs --write` — L1 21/0/0/0/1

## Boundary

Full org_memory browser remains Platform → Memory & Continuity / orgmemory host.
Propose ≠ execute. Vision gate + DNS still open. Brandstore donor.
