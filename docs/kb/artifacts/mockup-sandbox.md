# Canvas and mockup sandbox

[Back to index](../README.md)

## Purpose

A Vite preview server that renders individual UI components at their own URLs so they can be embedded as iframes on the workspace canvas. Use it to compare design variants before changing the real apps.

## Preview and runtime

- Preview path: `/__mockup` (local port 8081)
- Workflow: `artifacts/mockup-sandbox: Component Preview Server` (`pnpm --filter @workspace/mockup-sandbox run dev`)

## Current mockups

`artifacts/mockup-sandbox/src/components/mockups/spine-core-shell` contains SignIn, WorkspaceOnboarding, PlatformOverview, and ActivityReadiness, with shared pieces in `_shared`.

## Rules

- Embed only the sandbox's own preview URLs on the canvas, never the main app URL.
- Mockups are references. Moving an approved mockup into an app is a separate step that must respect the canonical design system (see [Design system](../architecture/design-system.md)).
