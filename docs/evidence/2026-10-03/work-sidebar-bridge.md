# Work sidebar ↔ compose profile bridge (localhost)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment / Customer Zero local

## Problem

SSR for `/workspace/work/tickets` (mock gateway `:8786`, onboarding cookie) rendered Tickets compose in the document, while the client Work sidebar stayed on preview **Founder / Executive** or **Resolving work views…** when no subdomain projection hint was present.

## Change

- `parseWorkRoutePathname` mirrors work route segment rules (`/workspace/work/tickets` → `tickets`).
- `department-profile-bridge` publishes the routed compose profile via a `globalThis` singleton store (avoids split module instances under Turbopack).
- `WorkRegionSlots` calls `publishRoutedDepartmentProfile` in `useLayoutEffect` after hydration.
- `DepartmentProvider` merges `useSyncExternalStore` routed profile over preview/fetch profile; localhost preview is not cleared when `departmentSlug` is null.

## Proof

```text
pnpm --filter ./apps/web exec vitest run lib/work-route-path.test.ts components/providers/department-provider-localhost.test.tsx — 5/5 pass

Production server (:3001, IW_GATEWAY_URL=http://127.0.0.1:8786):
Playwright headless after POST /api/onboarding/state → GET /workspace/work/tickets
  bridgeProjection: "support"
  bridgeLabels: ["Tickets"]
  resolving: false
  founder sidebar labels: 0
```

## Boundary

- Turbopack dev on `:3000` showed broken HMR WebSocket and did not run client effects in this environment; production `pnpm start` was used for browser proof.
- WB-WORK remains **BLOCKED** on the wiring ledger (no live Hyperdrive rows, no signed-in prod session).
