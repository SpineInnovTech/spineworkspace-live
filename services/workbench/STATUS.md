# Status: Implemented (Edge BFF) — Static Assets deepening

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
