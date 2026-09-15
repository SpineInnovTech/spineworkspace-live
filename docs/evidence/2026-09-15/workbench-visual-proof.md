# Workbench visual proof — 2026-09-15

## Change

The Workbench visual gate now runs and passes for the Account loop:

- **Fixed the dev-server blockers** (pre-existing, unrelated to the KPI
  work): `app/sign-in/page.tsx` + `app/sign-up/page.tsx` conflicted with the
  legacy Clerk optional catch-alls `[[...sign-in]]` / `[[...sign-up]]` —
  Next 16 refuses to boot. Removed the dead Clerk catch-alls; the canonical
  redirect pages remain.
- **Fixed canonical `/home` shadowing**: `next.config.mjs` redirected
  `/home` → `/work`, and `/work` is a legacy `app/work/page.tsx` (old
  AppShell + old Sidebar) outside the `(workspace)` projection shell — so the
  canonical Home surface was unreachable and `/work` bypassed the projection
  runtime. Removed the redirect.
- **QA-mode profile synthesis**: `DepartmentProvider` now synthesizes a
  `ResolvedProjectionProfile` from the injected `__WORKBENCH_PROJECTION__`
  navigation in `__WORKBENCH_QA_MODE__`, so the fixed sidebar renders its
  real nav grammar under fixtures instead of "Workbench unavailable".
- **`data-testid="ia-sidebar"`** on the shell sidebar + `mobile-nav-toggle`
  on the hamburger; the shell contract asserts sidebar visibility on
  desktop/laptop/tablet and toggle presence + attached nav on mobile.
- **`workbench:projection-refresh` event**: the Account 360 page re-reads
  the injected projection (QA) or re-fetches (live) on the refresh event —
  the spine-to-screen causality test now proves a canonical state change
  produces a visible UI update, with hard assertions (KPI text must change;
  verified state must render).
- `SignalCard` fixture enriched with canonical lifecycle/coverage/quality/
  linkedWork fields — the rendered chain (signal → linked work chip with
  owner/status/verification) is exercised in the matrix.

## Proof

- `npx playwright test --config=tests/visual/playwright.config.ts` —
  **76/76 pass** across 4 breakpoints (desktop 1440, laptop 1280, tablet
  1024, mobile 390): 4 shell surfaces, all 11 Account fixture states,
  DOM invariants (KPI strip, work surface, context header, freshness,
  distinct action lifecycle), and spine-to-screen causality.
- 60 screenshots captured under `tests/visual/screenshots/` (gitignored).
- `npx tsc --noEmit` — clean (apps/web).

## Boundary — what this does NOT prove

- Fixture-driven: the live-backend projection schema match is still pending
  (release-gate step 5).
- Vision-model review not run (`VISION_API_KEY` not configured — the runner
  exists at `tests/visual/runners/vision-reviewer.ts`).
- Accessibility: no automated axe run yet — release-gate step 4 pending.
- Human walkthrough pending — release-gate step 8.
- The legacy `/work` top-level route (old AppShell) still exists and still
  shadows the `(workspace)` catch-all — removing it is a separate decision.

## Trace

SPINE-PROJ → SPINE-UI
