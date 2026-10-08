# Workbench gateway service binding (Phase 1.5)

**Date:** 2026-10-08  
**Trace:** SPINE-PROJ, SPINE-UI  
**Status:** Integrated locally; deploy proof pending

## Intent

Server-side OpenNext/RSC paths should call Gateway via `env.GATEWAY.fetch` (service binding), not public `https://gateway.test.spineworkspace.com` subrequests from the same Worker fleet.

## Changes

- `apps/web/lib/server/gateway-transport.ts` — `resolveGatewayFetcher()`, `createGatewayBindingFetcher()`, shared `configuredGatewayOrigin()`.
- Wired into `projection-route-loader.ts`, `fetch-business-context.ts`, `load-home-business-context.ts`.
- `apps/web/wrangler.jsonc` — `env.test.services` binding `GATEWAY` → `gateway-test`.
- `apps/web/cloudflare-env.d.ts` — `GATEWAY?: Fetcher` on `CloudflareEnv`.

## Proof (local)

```text
pnpm --filter @spineworkspace/web exec vitest run lib/server/gateway-transport.test.ts lib/projection-route-loader.test.ts
```

## Boundary

- Browser still uses same-origin HTTP; binding is Worker-only.
- `services/workbench` already proxies `/api/*` via GATEWAY; `spineworkspace-web-test` is a separate Worker — both should bind to `gateway-test` on test lane.
- `global_fetch_strictly_public` remains enabled; service binding `Fetcher.fetch` is not restricted by that flag.
- Deploy + compare p95: re-run after `pnpm deploy:cf:test` with timing on `/workspace/home`.

## Not migrated yet

- `apps/web/lib/gateway/proxy.ts` (Clerk-era BFF helpers)
- Marketplace BFF routes under `app/api/marketplace/**`
