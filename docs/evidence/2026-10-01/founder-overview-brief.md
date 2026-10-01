# Founder overview brief

**Status:** Proven locally  
**Trace:** SPINE-UI  
**Date:** 2026-10-01

## What changed

`FounderContextBrief` now lays out authorized founder context as an overview:
measure strip, goal, what changed, selected work, evidence, and needs attention.

It does not invent Twin steps, approvals, or sample accounts. `company-overview`
without an accepted adapter still renders the unavailable state.

## Proof

`pnpm --filter @spineworkspace/web exec vitest run components/projections/domain-view-shell.test.tsx -t Founder` — 2 passed, 20 skipped.

## What this does not prove

The workbench route was not opened in a browser. The attached layout image is a
static reading of the same composition, not a capture of the running shell.
