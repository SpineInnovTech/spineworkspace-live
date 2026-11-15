# Historical plan — apps/web → Workbench Static Assets

**Superseded delivery plan, 2026-11-01:** OpenNext is now configured directly in `apps/web`, whose production Worker is `spineworkspace-web`. Do not execute this old plan to create a second Workbench Worker. The current Web configuration and protected release registry govern delivery; this file records the earlier adapter evaluation only. See the [current runtime ownership map](../../docs/operations/current-runtime-ownership.md) and [Web Worker configuration](../../apps/web/wrangler.jsonc).

## Purpose

Wire the Next.js 16 Workbench (`apps/web`) build output into
`services/workbench` Workers Static Assets so preview/prod serve the real UI
through the Edge BFF (ADR-2026-10-03-01).

## Owner

Workbench / SPINE-OPS · SPINE-UI

## Does not own

- Business Context, Govern, Hermes, capability resolution
- DNS / custom hostname attach (founder instruction)

## Upstream dependencies

- ADR-2026-10-03-01
- Cloudflare OpenNext / vinext (or Vite SPA migration) adapter evaluation
- `services/workbench` Edge BFF (Implemented)

## Downstream consumers

- `workbench.spineworkspace.com` and Work host aliases

## Activation criteria

- [x] Choose adapter: **OpenNext / vinext preferred** (Vite SPA deferred; Vercel rejected as product host)
- [x] Inventory load-bearing Next features — see evidence below
- [x] Asset sync script: `scripts/sync-workbench-static-assets.mjs`
- [ ] Install adapter package and produce Worker-compatible output
- [ ] Local `wrangler dev` serves built Workbench through ASSETS + `/api/*` proxy
- [ ] Preview deploy (not prod) with Service Binding to Gateway
- [ ] Prove login cookie + Work projection compose on preview URL

## Current maturity

**Planned (evaluation Proven locally).** Edge BFF + placeholder `public/index.html`.
Evaluation evidence: `docs/evidence/2026-10-03/workbench-opennext-eval.md`.
OpenNext package not installed yet — Next 16.3.x compatibility must be measured
in a dedicated adapter PR before claiming Workers SSR readiness.

## Sync command

```bash
# After OpenNext/vinext build produces apps/web/.open-next/assets:
node scripts/sync-workbench-static-assets.mjs
# or:
WORKBENCH_ASSETS_SRC=/path/to/assets node scripts/sync-workbench-static-assets.mjs
```
