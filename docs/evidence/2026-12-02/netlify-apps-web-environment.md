# Netlify apps/web environment

**Date:** 2026-12-02 · **Trace:** SPINE-UI
**Site:** `spineworkspace-live` (`3dd68e67-dec2-4789-8102-c4946ca49f13`), account `integratewise-llp`
**Source:** Bitbucket `iworg/spineworkspace-live`, branch `main`

## Configuration applied

| Setting | Value |
|---|---|
| Base directory | `apps/web` |
| Build command | `cd ../.. && corepack enable && pnpm install --frozen-lockfile && pnpm exec turbo run build --filter=@spineworkspace/web^... && cd apps/web && pnpm run build` |
| Publish directory | `.next` |
| Framework | Next.js (detected) |
| Next runtime | `@netlify/plugin-nextjs` via `apps/web/netlify.toml` |
| Node | `22` |

Site environment keys (values omitted): `ENVIRONMENT`, `AUTH_COOKIE_DOMAIN`,
`PLATFORM_CONSOLE_URL`, `NEXT_PUBLIC_PLATFORM_ORIGIN`, `NEXT_PUBLIC_PLATFORM_URL`,
`NEXT_PUBLIC_GATEWAY_URL`, `NEXT_PUBLIC_MCP_GATEWAY_URL`, `IW_GATEWAY_URL`,
`GATEWAY_URL`, `MCP_GATEWAY_URL`, `NEXT_PUBLIC_NEON_AUTH_URL`, `NEON_AUTH_URL`,
`NODE_VERSION`.

## Observed before the Next runtime

Deploy `6b104f2abba0c9c6f8aed342` (commit `4db6b6158`) reached `ready` but served
HTTP 404: the build published `apps/web/.next` as static files (`/build_id`,
`/app-path-routes-manifest.json`, …) with no functions. The Next runtime was not
installed, so there was no server entry.

## Proof

- Netlify build `6b104f2abba0c9c6f8aed340` — done, no error.
- Deploy `6b104f2abba0c9c6f8aed342` — ready; `framework: "next"`, `functions: null`.
- Deploy URL `https://main--spineworkspace-live.netlify.app` — HTTP 404 before the runtime.
- `node scripts/validate/check-external-hosting-bindings.mjs` — pass (the check forbids a
  root `netlify.toml`; this config is under `apps/web`).

## Boundary

- Production frontends remain on Cloudflare; `spineworkspace.com` resolves to Cloudflare
  (`server: cloudflare`) and the Netlify site has no published apex deploy.
- No DNS, TLS, Worker or production publish changed.
- This configures the Netlify site the founder directed; it does not make Netlify the
  production host.
