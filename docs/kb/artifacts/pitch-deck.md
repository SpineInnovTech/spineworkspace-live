# Pitch deck

[Back to index](../README.md)

## Purpose

A nine-slide investor and buyer deck for SpineWorkspace, built as a Replit slides artifact.

## Preview and runtime

- Preview path: `/pitch-deck/` (local port 22327)
- Workflow: `artifacts/spineworkspace-pitch-deck: web`

## Slides

Slide components are in `artifacts/spineworkspace-pitch-deck/src/pages/slides`: Cover, ContinuityGap, PlatformArchitecture, BusinessContextFlow, WorkbenchSurface, TwinAuthority, GovernanceBoundaries, PlatformIntegrations, Closing. The order comes from the slides manifest in the artifact.

## Main source folders

- `artifacts/spineworkspace-pitch-deck/src/pages/slides` — one component per slide
- `artifacts/spineworkspace-pitch-deck/scripts/validate-slides.ts` — slide validation

## How to run

```bash
pnpm --filter @workspace/spineworkspace-pitch-deck run dev
pnpm --filter @workspace/spineworkspace-pitch-deck run validate-slides
```
