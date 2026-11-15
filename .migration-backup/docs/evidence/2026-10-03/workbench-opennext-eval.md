# Evidence — apps/web → Workbench Static Assets (OpenNext / vinext eval)

**Date:** 2026-10-03  
**ADR:** ADR-2026-10-03-01  
**Status:** Proven locally (evaluation) · asset wire-up still In progress

## Decision (evaluation)

Keep **Next.js 16 on Cloudflare Workers** via an OpenNext / vinext-class
adapter. Do **not** introduce Vercel as a product host. Do **not** migrate the
Workbench to a Vite SPA in this phase — App Router + `proxy.ts` (middleware)
+ projection route loaders remain load-bearing.

## Load-bearing Next surface inventory

| Feature | Present in `apps/web`? | Workers impact |
| --- | --- | --- |
| App Router | Yes | Supported via OpenNext / vinext path |
| `proxy.ts` middleware (onboarding cookie) | Yes | Must run on Worker edge |
| RSC / Server Components | Yes (route loaders) | Adapter required |
| Server Actions (`"use server"`) | **None found** | Low risk |
| `output: "standalone"` | Yes (`next.config.mjs`) | Compatible with Workers adapters |
| `next/image` / ISR | Used lightly | Validate during first preview |
| Node-only libs in route handlers | Gateway calls via env URL | BFF Service Binding replaces public API hops |

## Chosen topology (unchanged)

```text
Browser → workbench Worker (Static Assets + thin Edge BFF)
       → Service Binding → Gateway → Spine services
```

`scripts/sync-workbench-static-assets.mjs` copies a built asset tree into
`services/workbench/public/` once an OpenNext (or interim static) build exists.
Until then the placeholder SPA shell remains.

## Activation checklist (gap 9b)

- [x] Evaluate OpenNext vs Vite vs Vercel — **OpenNext/vinext preferred**
- [x] Document load-bearing Next features
- [x] Add asset sync script (no-op / dry-run without build output)
- [ ] Install `@opennextjs/cloudflare` (or vinext) and produce Worker-compatible output
- [ ] `wrangler dev` serves real Workbench UI through ASSETS + `/api/*`
- [ ] Preview deploy (not prod) with Gateway Service Binding
- [ ] Prove onboarding cookie + Work projection on preview URL

## Boundary

No DNS attach. No production deploy. No Vercel product path.
`pnpm install` of OpenNext deferred until a dedicated adapter PR measures
Next 16.3.x compatibility against this monorepo’s workspace packages.
