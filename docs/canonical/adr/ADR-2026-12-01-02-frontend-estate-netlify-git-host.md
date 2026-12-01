# ADR-2026-12-01-02 — Frontend estate Git previews on Netlify

**Status:** Accepted (founder directive, 2026-12-01)  
**Context:** PR checks from legacy Netlify sites (`integratewise*`) and blocked Vercel team projects are noisy and not authoritative. Production frontends remain on Cloudflare Workers per existing release hygiene.  
**Decision:** Use **Netlify** (one site per frontend app, base directory under `apps/`) for **Git-connected preview builds** of the six estate surfaces. Disable automatic **Vercel Git** deployments from this repository.

## In scope

| App | Package | Netlify config |
|-----|---------|----------------|
| Platform | `@spineworkspace/platform` | `apps/platform/netlify.toml` |
| Admin | `@spineworkspace/admin` | `apps/admin/netlify.toml` |
| Agentic Home | `@spineworkspace/agentic-home` | `apps/agentic-home/netlify.toml` |
| Marketing | `@spineworkspace/marketing` | `apps/marketing/netlify.toml` |
| Docs | `@spineworkspace/docs` | `apps/docs/netlify.toml` |
| Web (workbench) | `@spineworkspace/web` | `apps/web/netlify.toml` |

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