# Domain-based Workbench entry

**Date:** 2026-12-02 · **Trace:** SPINE-UI → SPINE-PROJ
**Founder direction:** "The final build should be in domain based workbenches."

## What changed

1. **Root entry resolves the domain.** `apps/web/lib/root-entry.ts`:
   - shared doors (auth, onboarding/activation, platform, connector, marketplace) keep their
     existing destinations;
   - a single-label `<domain>.spineworkspace.com` origin resolves through the canonical
     host→projection map and redirects to `/workspace/work/<projection>/dashboard`;
   - `app.*`, unknown hosts, deeper hosts and lookalike hosts
     (`account-success.spineworkspace.com.evil.example`) keep `/workspace/my-work`.
   Authorization is unchanged: `/workspace/work/...` still checks the session and the domain
   grant in `renderWorkViewPage`.
2. **All 13 canonical domain hosts resolve.** `packages/workbench-config/src/domain-estate.ts`
   adds three work aliases that had no projection mapping:
   `executive → founderops`, `people → humanresources`, `marketing-workbench → marketing`.
   `platform` stays the Platform Console surface (shared door), not a Workbench.

## Coverage (D01–D13 → host → entry)

| Code | Domain app | Host | Workbench entry |
|---|---|---|---|
| D01 | executive | `executive.spineworkspace.com` | `/workspace/work/founderops/dashboard` |
| D02 | sales | `sales.spineworkspace.com` | `/workspace/work/sales/dashboard` |
| D03 | revenue-operations | `revops.spineworkspace.com` | `/workspace/work/revops/dashboard` |
| D04 | customer-success | `account-success.spineworkspace.com`, `cs.spineworkspace.com` | `/workspace/work/account-success/dashboard` |
| D05 | customer-support | `support.spineworkspace.com` | `/workspace/work/support/dashboard` |
| D06 | marketing | `marketing.spineworkspace.com`, `marketing-workbench.spineworkspace.com` | `/workspace/work/marketing/dashboard` |
| D07 | finance | `finance.spineworkspace.com` | `/workspace/work/finance/dashboard` |
| D08 | operations | `operations.spineworkspace.com`, `businessops.spineworkspace.com` | `/workspace/work/operations/dashboard` |
| D09 | product | `product.spineworkspace.com` | `/workspace/work/product/dashboard` |
| D10 | engineering | `engineering.spineworkspace.com` | `/workspace/work/productengineering/dashboard` |
| D11 | people | `people.spineworkspace.com`, `humanresources.spineworkspace.com` | `/workspace/work/humanresources/dashboard` |
| D12 | legal | `legal.spineworkspace.com` | `/workspace/work/legal/dashboard` |
| D13 | platform-administration | `platform.spineworkspace.com` | Platform Console (`/platform`) |

## Proof

| Check | Result |
|---|---|
| `packages/workbench-config` vitest | 264/264 pass (23 files) |
| `apps/web` `app/page.test.tsx` | 49/49 pass |
| `tsc --noEmit` in `packages/workbench-config` | exit 0 |
| ESLint on changed files | exit 0 |

`apps/web` full `tsc --noEmit` still reports its pre-existing, unrelated Clerk-module and
Neon-auth type errors. None are in the changed files.

## Boundary

- No Cloudflare host attachment, Netlify/Vercel deploy, or production acceptance was performed.
- Production domain hosts still attach to `spineworkspace-marketing`; until they are attached to
  the Workbench Worker, this routing is source-only.
- The `apps/workbench` one-runtime placeholder remains unused; `apps/web` is the runtime carrying
  the real domain views.
- Netlify is preview-only per ADR-2026-12-01-02; its six site configs live on the unmerged
  `cursor/frontend-estate-p0-8555` branch, not on `main`.

## Rollback

Revert the commit. The prior behavior was a single unconditional `/workspace/my-work` entry for
every non-shared-door origin; no data, schema, or deployment changed.
