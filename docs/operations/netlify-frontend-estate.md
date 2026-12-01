# Netlify — frontend estate previews

**ADR:** [ADR-2026-12-01-02](../canonical/adr/ADR-2026-12-01-02-frontend-estate-netlify-git-host.md)  
**Production** frontends still publish through Cloudflare (see [MONOREPO_DEPLOYMENT_HYGIENE.md](./MONOREPO_DEPLOYMENT_HYGIENE.md)).

## One site per app

Create **six** Netlify sites on the SpineInnovTech team. For each site:

| Site purpose | Base directory (Netlify UI) | Build uses |
|--------------|----------------------------|------------|
| Platform console | `apps/platform` | `apps/platform/netlify.toml` |
| Admin | `apps/admin` | `apps/admin/netlify.toml` |
| Agentic Home | `apps/agentic-home` | `apps/agentic-home/netlify.toml` |
| Marketing | `apps/marketing` | `apps/marketing/netlify.toml` |
| Docs | `apps/docs` | `apps/docs/netlify.toml` |
| Web / workbench | `apps/web` | `apps/web/netlify.toml` |

Repository: `SpineInnovTech/spineworkspace-live`. Production branch: `main`. Deploy previews: all branches (or team default).

## Disconnect legacy noise

Remove or unlink Netlify sites still named `integratewiseai`, `integratewisea`, `rococo-*`, etc. They are not estate targets and will keep failing PR checks until the **org** Netlify GitHub App stops posting checks for this repo.

## Environment variables

Set per site in Netlify (never commit values):

- `CLOUDFLARE_GATEWAY_URL` / public gateway URLs as required by each app’s Next server routes.
- Clerk / session vars per [ADR-2026-12-01-01](../canonical/adr/ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md) when previews need sign-in.

## Verify

1. `pnpm run check:external-hosting` — pass locally.
2. Push a branch — only **new** estate Netlify sites should report status (after legacy unlink).
3. Production cutover remains a separate approved Cloudflare publish — Netlify preview green does not imply prod live.