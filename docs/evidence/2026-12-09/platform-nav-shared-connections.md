# Evidence — Platform nav / sidebar shared connections handoff

**Date:** 2026-12-09  
**Branch:** `cursor/shared-surfaces-638e`  
**Base:** prior shared-surfaces handoff @ `8239d7821`

## Gap

Authorized navigation and blueprint/legacy Platform sidebar still hardcoded
Workbench `/platform/integration-manager` for Integrations Manager, so a
configured control-plane origin never received the shared My Connections
handoff (`/integrate?view=connections`). Admin Console Integrations tab had
the same hardcode. Workbench App Router also lacked `not-found.tsx` on this
lineage (hotfix on `cursor/fix-web-not-found-638e` / PR #912).

## Change

- `resolveAuthorizedNavigation()` builds Integrations Manager via
  `resolveSharedConnectionsHref()` (sets `external` when absolute).
- Blueprint `BlueprintSubNavItem` + legacy `toPlatformNavItem` use the same
  resolver for `integration-manager` (control-plane opens `_blank`).
- Admin Console Integrations link uses the same resolver.
- Copied `apps/web/app/not-found.tsx` from the not-found hotfix so this branch
  does not regress Workbench `/_not-found` ENOENT 500.

## Proof

- Focused vitest (authorized-navigation + sidebar blueprint + admin dashboard +
  shared-connections helper) — see commit Proof lines.

## Boundary

- No Gateway live proof; no production deploy; no auth migration.
- `Replit_First_Session_Runbook.md` remains MISSING (not invented).
- Embedded Workbench IM route and product-route aliases remain for same-origin
  fallbacks and deep links without a control-plane origin.
