# Evidence — KT pack persist + shared My Connections surface

**Date:** 2026-12-09  
**Branch:** `cursor/act-queue-platform-gaps-638e`

## 1) KT pack

- Full Dec 9 KT bodies are on this branch (`819fabd06` / `12cdd9cb2` / `7d403fe88`).
- This session adds `CURRENT_STATE.md` plus entry pointers in `docs/canon/README.md` and `AGENTS.md`.

## 2) Platform gap — My Connections shared surface + route-manifest vitest

### Gap A (shared surface)

Workbench `ConnectAppsCallout` linked **My connections** to `/platform/connector-marketplace?view=mine`, which is not the Platform Integration Manager connections view (`/integrate?view=connections`).

**Change:** prefer control-plane `/integrate?view=connections`; without origin, fall back to `/platform/integration-manager`. Added Workbench handoff target `connections`.

### Gap B (route-manifest vitest)

`apps/platform` vitest failed with `Cannot find package '@spineworkspace/spine-fabric-ui'` when the workspace link was absent. Restored via `pnpm install --filter @spineworkspace/platform...` and added a durable Vitest resolve alias (same pattern as `cloudflare-adapters` / `types`).

## Proof

- `pnpm --filter ./apps/platform exec vitest run lib/platform-route-manifest.test.ts` — 12/12 pass
- Same suite still 12/12 after temporarily removing `apps/platform/node_modules/@spineworkspace/spine-fabric-ui` (alias-only resolution)
- `pnpm --filter ./apps/web exec vitest run lib/auth/platform-handoff.test.ts components/views/connector-lookup-state.test.tsx` — 49/49 pass
- No Gateway live proof claimed; no production deploy.

## Boundary

- KT body text remains MISSING until the founder package is dropped in.
- Authenticated live My Connections / Gateway contract still unproven.
