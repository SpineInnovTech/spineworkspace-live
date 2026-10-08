# Continuity handoff — L1 domain projections for a general user

**UTC:** 2026-10-03T16:36:00Z
**Branch:** `cursor/inbox-twin-no-fixtures-a59a`
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

1. Domain projections render the registered view from `apps/web/components/l1`.
   A view that is not registered stays unavailable. The views slot no longer
   substitutes the generic domain shell.
2. The app host asks for the Personal projection. A general user is not given
   a founder workbench. Sidebar work links are limited to registered L1 views.
3. The next Descope request looks up a provisioned external workspace by
   principal id.

## Proof

- web vitest for department provider, work-region slots, ia-sidebar, and the projection route loader — 31/31 pass
- gateway `src/external-workspace.test.ts` — 1/1 pass

## Boundary

No signed-in browser session. Live Spine rows were not rendered. Some L1 views
still read their own data hooks. Verdict remains FULL-STACK WIRING NOT YET PROVEN.
P0 ledger stays 0 proven / 16 blocked. No DNS or Worker deploy.

## Next agent

1. Run a real Descope signup through onboarding into My Work and confirm the
   Personal L1 view, then a department L1 view, against live Spine rows.
2. Do not mark the wiring goal complete until that session exists.
