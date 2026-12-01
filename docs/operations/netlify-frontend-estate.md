# Netlify — frontend estate previews

**ADRs:** [ADR-2026-12-01-02](../canonical/adr/ADR-2026-12-01-02-frontend-estate-netlify-git-host.md) (previews), [ADR-2026-12-02-01](../canonical/adr/ADR-2026-12-02-01-estate-unified-frontend-deployable.md) (deployable split)  
**Production** frontends still publish through Cloudflare (see [MONOREPO_DEPLOYMENT_HYGIENE.md](./MONOREPO_DEPLOYMENT_HYGIENE.md)).

## Deployables vs legacy `apps/*` folders

| Deployable | Netlify base directory | Config in repo |
|------------|------------------------|----------------|
| Estate unified (marketing + platform + agentic-home + docs) | `apps/estate` (planned) | `apps/estate/netlify.toml` (planned) |
| Admin console | `apps/admin` | `apps/admin/netlify.toml` |
| One Auth | `apps/one-auth` (planned) | `apps/one-auth/netlify.toml` (planned) |

Until `apps/estate` exists, rely on **Make** / Figma preview for the unified bundle; do not recreate six Netlify sites under `apps/marketing`, `apps/platform`, etc. (`check:external-hosting` forbids those configs).

**Out of scope for this preview split:** `apps/web` (Human Workbench) — separate worker per ADR-2026-12-02-01.

Repository: `SpineInnovTech/spineworkspace-live`. Production branch: `main`. Deploy previews: team default.

## Admin site setup

1. Netlify site base directory: `apps/admin`.
2. Build reads `apps/admin/netlify.toml`.
3. Operator secrets stay **only** on this site / worker — never on the estate unified preview.

## Disconnect legacy noise

Remove or unlink Netlify sites still named `integratewiseai`, `integratewisea`, `rococo-*`, etc. They are not estate targets and will keep failing PR checks until the **org** Netlify GitHub App stops posting checks for this repo.

## Environment variables

Set per site in Netlify (never commit values):

- `CLOUDFLARE_GATEWAY_URL` / public gateway URLs as required by each app’s Next server routes.
- Clerk / session vars per [ADR-2026-12-01-01](../canonical/adr/ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md) when previews need sign-in (One Auth site only for mint secrets).

## Verify

1. `pnpm run check:external-hosting` — pass locally.
2. Push a branch — only **deployable-aligned** Netlify sites should report status (after legacy unlink).
3. Production cutover remains a separate approved Cloudflare publish — Netlify preview green does not imply prod live.