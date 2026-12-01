# Decommission Vercel and Netlify for `spineworkspace-live`

**Trace:** SPINE-OPS  
**Status (updated 2026-12-02):** Estate **publish** shape is [ADR-2026-12-02-01](../canonical/adr/ADR-2026-12-02-01-estate-unified-frontend-deployable.md). Root `vercel.json` has **Git deploy off** for all branches when `apps/admin/netlify.toml` is present (estate Netlify preview mode). **Legacy** org Netlify sites (`integratewise*`, `rococo-*`) and **stale Vercel projects** still post failing PR checks until org owners unlink them. Production frontends publish via Cloudflare, not Netlify/Vercel.

GitHub PR checks from **Vercel** and **Netlify** are **not** deploy truth. They fire when vendor **GitHub Apps** remain installed and old projects stay linked, even when `vercel.json` disables Git deploys or builds would not succeed (`deployment blocked`).

`pnpm run check:external-hosting` in Netlify estate mode requires `git.deploymentEnabled` all-false in root `vercel.json`, allows only deployable-aligned `apps/*/netlify.toml` (admin today; estate unified when `apps/estate` exists), and **forbids** split configs under `apps/marketing`, `apps/platform`, `apps/agentic-home`, and `apps/docs`. Root `netlify.toml` stays forbidden.

**Required PR gates:** [Bitbucket Pipelines](bitbucket-ci.md) **Required gates** on `iworg/spineworkspace-live` — **not** GitHub Vercel/Netlify status names. CircleCI is retained for manual release workflows only (see `.circleci/config.yml` header).

---

## 1. Disconnect in GitHub (stops PR checks)

For **SpineInnovTech/spineworkspace-live** (org admin or repo admin):

1. **GitHub** → **Repository** → **Settings** → **Integrations** → **Applications**.
2. **Vercel** — **Configure** → remove this repository (or uninstall if unused org-wide).
3. **Netlify** — revoke this repo for **legacy** sites (`integratewiseai`, `integratewisea`, `rococo-*`). Estate previews use **new** sites per [netlify-frontend-estate.md](netlify-frontend-estate.md) when wired.

Also review **organization** → **Installed GitHub Apps** if checks persist.

**Branch protection:** Remove any required check naming `Vercel` or `Netlify`. Use **CircleCI `ci/circleci: gate`** and repo validators.

---

## 2. Disconnect in vendor dashboards

### Vercel

For each project still linked to this repo (e.g. `spinewokspaceplatform`, `campaignhub-marketing-campaig`, historical `integratewise-*`):

1. **Vercel** → Project → **Settings** → **Git** → **Disconnect** (or delete retired projects).

Blocked-account URLs (`why-is-my-account-deployment-blocked`) still report **failure** on every push until disconnect.

### Netlify

For legacy sites only (not future `apps/estate` / `apps/admin` estate sites):

1. **Netlify** → Site → **Build & deploy** → **Continuous deployment** → unlink GitHub.

---

## 3. Verify

1. Test PR — no legacy `Vercel – …` or `Netlify – …` checks (allow GitHub refresh time).
2. `pnpm run test:external-hosting` and `pnpm run check:external-hosting` — pass.
3. Releases: CircleCI Smart Deployments + Cloudflare publish (see [MONOREPO_DEPLOYMENT_HYGIENE.md](./MONOREPO_DEPLOYMENT_HYGIENE.md)).

---

## 4. What stays

| Surface | Mechanism |
|--------|-----------|
| CI test gate | CircleCI + GitHub Actions validate workflows |
| Workers / Gateway | Manual deploy workflows / CircleCI component deploy |
| Frontends | Cloudflare Workers / approved publish; estate Git previews Netlify when linked |

No push-triggered production publish to Vercel/Netlify — see `scripts/validate/check-deployment-policy.mjs`.