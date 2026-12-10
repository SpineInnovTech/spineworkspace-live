# My Connections target — Bitbucket port

Date: 2026-12-09
Status: Proven locally
Trace: SPINE-UI → SPINE-ECO

## Decision

`resolveSharedConnectionsHref()` is the single Workbench target for My Connections:

- control plane configured → `{origin}/integrate?view=connections` (`external`)
- otherwise → `/platform/integration-manager`
- never `/platform/connector-marketplace?view=mine`

Onboarding “Review existing connections” uses `/auth/platform?target=connections`, which `platformConsoleDestination` maps to `/integrate?view=connections` on the configured console origin.

## Wired

- Connect apps callout (“My connections”)
- Marketplace Integration Manager tab
- Activation Hub, Capability Manager, onboarding in-app Integration Manager
- Authorized Platform nav and legacy sidebar integration-manager item
- Admin Console integrations link

## Proof

`node --experimental-strip-types` against `resolveSharedConnectionsHref` and `platformConsoleDestination`: 5/5 pass (missing origin, configured origin, rejected `javascript:` origin, connections handoff, extra-query rejection). Vitest is not installed in this sparse checkout; the same cases live in `shared-connections.test.ts` and `platform-handoff.test.ts`.

## Boundary

No deployment. No live Gateway connection list. `apps/platform` is not present in this Bitbucket working tree, so the console page that renders `view=connections` was not executed here.
