# ADR-2026-11-04-01: Two frontend tiers over one gateway contract

**Status:** Accepted
**Superseded in part (2026-11-16):** ADR-2026-11-16-01 lifts the split of frontend tiers by tool. The Gateway
contract table and the "gateway is the only coupling" rule below still hold.
**Date:** 2026-11-04
**Decider:** Founder (direction given in the v0 consolidation chat, 2026-11-04)
**Relates to:** ADR-2026-11-03-01 (Neon Auth is product login), AUTH-01 hardening (PR #785),
`docs/canon/PLATFORM-URL-BINDINGS.md`, `packages/workbench-config/src/domain-catalog.ts`

## Context

PR #785 consolidated five v0 branches into `main`. One of them
(`v0/integrate-existing-workbenches`, commits `2e3ac8a3`, `5b20e02ba`) added platform-operator
surfaces to `apps/web`: an EstateHub (`/estate/*`: cumulative plan, capabilities, pricing,
commercial playbook, intelligence/memory) and a "manage everything" command center that
**replaced** the identity-backed tenant admin at `apps/web/app/admin/page.tsx`
(`a5a098b52`, 2026-10-11). `apps/web` is the commercial workbench entry; those pages are not.

The founder's standing plan is two frontend tiers over one backend:

- **Tier 1a — Commercial workbenches** (Account Success, Technical Account Success, Business
  Ops, …) built in Lovable and hosted on Lovable Cloud. They are already built.
- **Tier 1b — Platform control apps** (console, platform admin, Connector Marketplace Hub) built
  in v0 and hosted on Vercel.
- **Tier 2 — the Cloudflare Workers behind `gateway.spineworkspace.com`** (44 services, Neon,
  Hyperdrive, Vectorize, R2, Durable Objects). Every frontend speaks to Tier 2 over HTTPS with a
  Bearer JWT. Nothing is duplicated into a frontend.

The Vercel team also carried three projects still Git-linked to this repo under the old org name
(`code-base-analysis`, `code-base-analysis-9400`, `integratewise-live-kpwl`); each failed the
required Vercel check on every PR.

## Decision

1. **Platform control apps live in `apps/platform`** of this repo, deployed by the existing Vercel
   project `spinewokspaceplatform` (root `apps/platform`). The EstateHub and the command center
   moved there (`apps/platform/app/estate/*`, `apps/platform/app/admin`). `apps/web/app/admin`
   is restored to the identity-backed tenant admin. No new Vercel project is created.
2. **Commercial workbenches stay in Lovable.** This repo does not reimplement them. The repo's
   job for them is the Tier 2 contract below, the services behind it, and the data model.
3. **The gateway contract is the only coupling between tiers.** A workbench frontend, Lovable or
   v0, integrates by satisfying the contract; it never receives direct database, R2 or Durable
   Object access.
4. The three stale Vercel projects were unlinked from Git on 2026-11-04 (projects kept, Git link
   removed). Only `spineworkspace-live` and `spinewokspaceplatform` deploy from this repo.

## Gateway contract for a workbench frontend

Verified against `services/gateway/src/lib/jwt.ts`, `packages/types/src/neon-auth.ts`,
`services/gateway/src/cors-policy.ts`, `services/gateway/wrangler.toml` on `main@2026-11-04`.

| Concern | Requirement |
|---|---|
| Base URL | `https://gateway.spineworkspace.com/api/v1/...` (route families: `workbench`, `workspace`, `auth`, `knowledge`, `intelligence`, `cognitive`, `continuity`, `billing`, `support`, `agents`, `spine-network`). |
| Login | Neon Auth, **the same Neon Auth project the gateway trusts** (`NEON_AUTH_URL` in `[env.prod.vars]`, host `ep-aged-tooth-awmhna1n…`; dev lane uses `ep-young-dream-b7m5yj7w…`). Issuer and audience are exact-match (AUTH-01); a token from any other Neon Auth project is rejected. |
| Credential | `Authorization: Bearer <Neon session JWT>` on every request. |
| Tenant | `x-tenant-id: <tenant id>` (the header name is `TENANT_HEADER`). |
| Idempotency / tracing | `x-idempotency-key` on writes, `x-correlation-id` optional; both are already in `DEFAULT_CORS_HEADERS`. |
| CORS | Exact-origin allowlist, `ALLOWED_ORIGINS` in `[env.prod.vars]`. `http://localhost:5173` (Vite / Lovable dev) is already allowed. **Production workbench origins are not yet allowed** — see "Open item" below. |
| Public forms | `POST /api/v1/public/contact` and `/newsletter` only, credential-less, for the marketing doors. Never used by a workbench. |

## Open item: workbench origins

The production domain hosts (`account-success.`, `technical-account-success.`, `businessops.`,
… `.spineworkspace.com`) are **marketing solution doors** on the credential-less public-form lane.
`services/gateway/src/cors-public-form.test.ts` asserts they are never in `ALLOWED_ORIGINS`, by
design: granting a door origin a credentialed app grant would merge the two lanes. The Lovable
workbenches therefore need **dedicated app origins** (for example `cs-app.spineworkspace.com`, or
the Lovable-issued hosts) before they can call the gateway from the browser. Once chosen, the
change is one line per origin in `[env.prod.vars] ALLOWED_ORIGINS`. Until then, Lovable can call
the gateway from its server side (no CORS) with the same Bearer + tenant headers.

## Consequence

- `AGENTS.md` / canon statements that `apps/web` is *the* Workbench describe the entry shell and
  the in-repo reference implementation, not an exclusivity rule. Lovable workbenches are the
  commercial surface.
- `PLATFORM-URL-BINDINGS.md` binds `admin.spineworkspace.com` to `apps/web` (tenant admin). The
  platform-operator admin lives at `spinewokspaceplatform` `/admin` and is not bound to that host.
  Re-binding `admin.*` is a separate decision.
- The "build in 1 repo, archive 58" cumulative plan still holds for Tier 2 and the control apps;
  it does not cover the Lovable workbenches, which were never in those 58.

## Not decided here

- The dedicated production origins for the Lovable workbenches (see Open item).
- Whether `apps/web` keeps a full workbench UI alongside Lovable or shrinks to login,
  onboarding and routing. The founder deferred this on 2026-11-04.
- DNS ownership of the 13 domain hosts (Cloudflare Worker routes today).
