# Platform Activation Wiring P1 — evidence

**Date:** 2026-10-06  
**Profile:** Development Environment  
**Trace:** SPINE-ECO · SPINE-UI · SPINE-CAP · SPINE-GOV

## What changed

- Shared Platform contracts in `@spineworkspace/contracts` (connected ecosystem evidence, MCP pool evidence, surface bindings).
- Gateway `GET /api/v1/workbench/mcp-pool` (read-only pool evidence via service binding).
- Workbench-config `PLATFORM_SURFACE_BY_ID` + shell nav surfaces (`embedded` | `control_plane` | `planned`).
- Web: canonical `useConnectedEcosystem()`, Platform section pages for ecosystem / activation / capabilities / MCP pool, sidebar external control-plane links, browser guard on direct MCP `/tool/` calls.

## Proof (local)

```text
pnpm --filter @spineworkspace/contracts build — success
pnpm --filter @spineworkspace/workbench-config test — 89/89 pass
pnpm --filter @spineworkspace/gateway exec vitest run src/workbench-mcp-pool.test.ts src/connected-ecosystem.test.ts — 6/6 pass
pnpm --filter @spineworkspace/web exec vitest run lib/platform/resolve-platform-nav.test.ts — 4/4 pass
```

## Merge

- **PR:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/336 (merged to `dev`)
- **Merge commit:** `27e0e3ba4f36f8b52e846d6391bbe094136d7050`

## Boundary

- No production deploy; MCP pool binding must exist in target Worker for live pool evidence.
- Control-plane sections require `NEXT_PUBLIC_PLATFORM_ORIGIN` (or `NEXT_PUBLIC_PLATFORM_URL`) in the browser env.
- Browser visual QA not run in this evidence pass (IronBee DevTools MCP unavailable in agent session).

## Local dev follow-up

Mock gateway (`:8786`) now stubs `auth/me`, `workbench/connected-ecosystem`, `workbench/mcp-pool`, `host-estate`, and `pipeline/entities` for Platform panel smoke tests with `IW_GATEWAY_URL=http://127.0.0.1:8786`.

## Acceptance checklist

- [x] Connected Ecosystem does not call host-discovery for authority
- [x] No `NEXT_PUBLIC_TENANT_ID` on ecosystem surfaces
- [x] MCP pool read path is Gateway/BFF only
- [x] Planned Platform items marked inactive in shell
- [ ] End-to-end authenticated UI walk (pending manual / IronBee)
