# ADR-2026-12-01-02 — Frontend estate Git previews on Netlify

**Status:** Accepted; **amended 2026-12-02** by [ADR-2026-12-02-01](ADR-2026-12-02-01-estate-unified-frontend-deployable.md)  
**Context:** PR checks from legacy Netlify sites (`integratewise*`) and blocked Vercel team projects are noisy and not authoritative. Production frontends remain on Cloudflare Workers per existing release hygiene.  
**Decision:** Use **Netlify** for **Git-connected preview builds** aligned to **deployables**, not one site per legacy `apps/*` folder. Disable automatic **Vercel Git** deployments from this repository.

## In scope (post–ADR-2026-12-02-01)

| Deployable | Netlify config (when package exists) |
|------------|--------------------------------------|
| Estate unified (marketing + platform + agentic-home + docs) | `apps/estate/netlify.toml` (planned) |
| Admin | `apps/admin/netlify.toml` |
| One Auth | `apps/one-auth/netlify.toml` (planned) |

**Out of preview split:** `apps/web` (Human Workbench) — separate worker; not bundled into estate unified.

**Forbidden:** per-folder `netlify.toml` under `apps/marketing`, `apps/platform`, `apps/agentic-home`, `apps/docs` (split-deploy drift).

## Out of scope (unchanged)

- Cloudflare Worker production publishes (`deploy:cf:*`, CircleCI `deploy_component=pages`).
- Private Vercel `apps/vercel-gateway` transport definition in `vercel.json` (local `vercel dev` only; no Git auto-deploy).
- Identity plane (Clerk migration ADR-2026-12-01-01).

## Consequences

1. Root `vercel.json` sets `git.deploymentEnabled` to `false` for all branches.
2. `check:external-hosting` allows per-app `netlify.toml`; **forbids** root `netlify.toml`.
3. Org owners must **unlink** legacy Netlify sites tied to this repo and create SpineInnovTech team sites with correct base directories — see [netlify-frontend-estate.md](../../operations/netlify-frontend-estate.md).
4. Supersedes the “Netlify stays disconnected” banner in [DECOMMISSION_VERCEL_NETLIFY.md](../../operations/DECOMMISSION_VERCEL_NETLIFY.md) for **estate previews only**; production path unchanged.

## Proof

- `pnpm run test:external-hosting` — pass after this ADR lands.
- Netlify UI linkage — founder/operator; not proven by repo commit alone.

**Trace:** SPINE-OPS, SPINE-UI