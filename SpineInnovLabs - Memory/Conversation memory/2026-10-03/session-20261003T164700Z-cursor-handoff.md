# Continuity handoff — remove direct Supabase reads from L1 operational views

**UTC:** 2026-10-03T16:47:00Z
**Branch:** `main`
**Base:** `main`
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

Completed the conversion of remaining `apps/web/components/l1/*` views from
browser-side Supabase reads to authorized projection-based data via
`useHydrateProjection`.

Files changed (20 total, all on `main`):
- `apps/web/components/l1/salesops/views/client-detail-view.tsx`
- `apps/web/components/l1/salesops/views/clients-view.tsx`
- `apps/web/components/l1/salesops/views/sales-hub-view.tsx`
- `apps/web/components/l1/marketing/views/campaigns-view.tsx`
- `apps/web/components/l1/marketing/views/content-view.tsx`
- `apps/web/components/l1/marketing/views/website-view.tsx`
- `apps/web/components/l1/bizops/views/cockpit-view.tsx`
- `apps/web/components/l1/bizops/views/data-sources-view.tsx`
- `apps/web/components/l1/bizops/views/integrations-view.tsx`
- `apps/web/components/l1/bizops/views/iq-hub-view.tsx`
- `apps/web/components/l1/bizops/views/metrics-view.tsx`
- `apps/web/components/l1/bizops/views/strategic-hub-view.tsx`
- `apps/web/components/l1/product-engineering/views/features-view.tsx`
- `apps/web/components/l1/product-engineering/views/projects-view.tsx`
- `apps/web/components/l1/product-engineering/views/tasks-view.tsx`
- `apps/web/components/l1/service/views/knowledge-view.tsx`
- `apps/web/components/l1/service/views/sessions-view.tsx`
- `apps/web/components/l1/service/views/tickets-view.tsx`
- `apps/web/lib/__tests__/binding-coverage.test.ts`
- `docs/CHANGELOG.md`

Key changes:
- Removed all `@/lib/supabase/client` imports from the L1 surface.
- Replaced direct Supabase queries with `useHydrateProjection` reads.
- Replaced direct Supabase mutations with no-op handlers + comments explaining
  that writes must flow through governed capability invocation.
- Added `ProjectionStateView` for loading, empty, unavailable, unauthorized,
  and error states.
- Updated binding-coverage test to register 11 additional operational view
  bindings.

## Proof

- `pnpm --filter ./apps/web exec tsc --noEmit` — clean
- `pnpm --filter ./apps/web test` — 1220/1220 pass
- `pnpm --filter ./apps/web build` — success
- `rg "createClient|createBrowserClient|@/lib/supabase/client" apps/web/components/l1` — no matches
- `node scripts/check-commit-proof.mjs HEAD` — valid

## Next agent

- No live authorized session was available, so live rows were not rendered back.
- Governed write execution path remains unwired; mutations are no-ops.
- Work was pushed directly to `main` per user instruction; no feature branch or
  PR was created.
- If continuing UI work, verify other non-L1 surfaces still importing
  `@/lib/supabase/client` (e.g., `apps/web/components/views/*`) and convert
  them through the projection pipeline.
