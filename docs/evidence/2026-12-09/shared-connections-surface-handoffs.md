# Evidence — shared My Connections / Integration Manager handoffs

**Date:** 2026-12-09  
**Branch:** `cursor/shared-surfaces-638e`  
**Base:** `cursor/act-queue-platform-gaps-638e` @ `850eb898f`

## Gap

Workbench and Platform still had Integration Manager / My Connections entry
points that hardcoded Workbench `/platform/integration-manager` (or auth
`target=integrations`) without a single preferred control-plane target. The
prior callout fix preferred `/integrate?view=connections`, but marketplace,
activation, capability, and onboarding links were not aligned. Platform Integrate
nav also lacked an explicit My Connections destination.

## Change

- Shared helper `resolveSharedConnectionsHref()` — control-plane
  `/integrate?view=connections` when origin is configured, else Workbench
  `/platform/integration-manager` (never `marketplace?view=mine`).
- Wired callout, marketplace Integration Manager tab, Activation Hub, Capability
  Manager “Integrations” link, and onboarding “Review existing connections” /
  in-app IM handoff (`target=connections`).
- Platform nav: Integrate → **My Connections** → `/integrate?view=connections`.
- KT pack: README + SHA256SUMS + CURRENT_STATE mark
  `Replit_First_Session_Runbook.md` as MISSING (no invented body).

## Proof

- `pnpm --filter ./apps/web exec vitest run lib/platform/shared-connections-surface.test.ts lib/auth/platform-handoff.test.ts components/views/connector-lookup-state.test.tsx app/platform/[section]/connector-discovery.test.tsx components/onboarding/workspace-setup.test.tsx` — 65/65 pass
- `pnpm --filter ./apps/platform exec vitest run lib/platform-route-manifest.test.ts lib/platform-ux.test.ts` — 14/14 pass

## Boundary

- No Gateway live proof; no production deploy; no auth migration.
- Sidebar Platform children still embed Workbench IM as a local surface; this
  increment only aligns explicit connections handoffs and Platform Integrate nav.
- `Replit_First_Session_Runbook.md` remains MISSING (noted only; body not invented).
