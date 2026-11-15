# Status: Legacy Edge BFF scaffold — not the current product deployment

**2026-11-01 ownership correction:** `apps/web` is the current OpenNext delivery unit, configured as `spineworkspace-web`. Its application routes use the Gateway service binding. `services/workbench` is not a required separate Worker in that path and is absent from the current protected release target registry. Do not deploy this scaffold as a second product host or treat the historical activation checklist below as a release requirement.

See [current runtime ownership](../../docs/operations/current-runtime-ownership.md), [Web Worker configuration](../../apps/web/wrangler.jsonc), and the [assembled-route implementation](../../apps/web/app/api/workbench/assembled-route/route.ts). Existing code and tests remain reference material; no runtime retirement or deletion is performed by this documentation update.

## Historical implementation plan

The following records the earlier separate-Worker plan, not current deployment ownership.

## Purpose

Thin Workbench Edge Worker: serve Static Assets shell, bootstrap session/
workspace hints, proxy `/api/*` to Gateway via Service Binding, apply security
headers and request correlation. Product path:
**Browser → Workbench Edge → Spine services** (ADR-2026-10-03-01).

## Owner

Workbench / SPINE-UI · SPINE-OPS

## Does not own

- Business Context authority (Spine)
- Capability resolution, Govern approvals, Hermes execution
- Provider credentials or a second backend (no Vercel Functions / frontend KV)

## Upstream dependencies

- `services/gateway` Service Binding (`GATEWAY`)
- One Access session claims (bootstrap deepening)
- `apps/web` Cloudflare-compatible build output for full Static Assets

## Downstream consumers

- Browser at `workbench.spineworkspace.com` and Work host aliases
- Local/preview agents hitting Edge BFF before Gateway

## Activation criteria

- [x] Edge routes: `/health`, `/bootstrap`, `/api/*` proxy, SPA asset fallback
- [x] Unit tests for routing / proxy / no-second-backend guardrails
- [ ] `apps/web` OpenNext/vinext (or Vite) build → `public/` / assets binding
- [ ] Preview custom domains + Work host aliases (founder DNS instruction)
- [ ] Prod deploy (founder instruction only)

## Current maturity

**Code present — Edge BFF statically verified locally.** Runtime unverified;
no production deploy from this scaffold.
