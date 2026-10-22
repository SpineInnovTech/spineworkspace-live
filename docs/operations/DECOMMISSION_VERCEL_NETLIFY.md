# Decommission Vercel and Netlify for `spineworkspace-live`

**Trace:** SPINE-OPS  
**Status:** Required hygiene — product plane publishes on **Cloudflare** only.

> **2026-10-22 — pending org owner.** The repo side is clean: no `netlify.toml`,
> no `.vercelignore`, no `netlify/` functions, no Vercel/Netlify workflow deploy
> steps, no ruleset or branch-protection status check naming Vercel/Netlify, no
> Vercel GitHub App installed, and the root `vercel.json` safety rail is in place.
> The org-wide **Netlify GitHub App** (installation `124285122`,
> `repository_selection: all`) still posts the `integratewiseai` PR checks
> (`Header rules`, `Pages changed`, `Redirect rules`). Its removal is **UI-only
> and requires an org owner** — see
> [evidence/2026-10-22/remove-vercel-netlify-bindings.md](../evidence/2026-10-22/remove-vercel-netlify-bindings.md).

GitHub PR checks from **Vercel** and **Netlify** are **not** deploy truth for this monorepo. They fire when those vendors’ **GitHub Apps** remain installed on the repository, even if builds are skipped in config.

This repo enforces **no Netlify/Vercel deploy bindings in git** (`pnpm run check:external-hosting`). You must also **disconnect** the integrations in GitHub so checks stop entirely.

---

## 1. Disconnect in GitHub (stops PR checks)

Do this for **SpineInnovLabs/spineworkspace-live** (org admin or repo admin):

1. **GitHub** → **Repository** → **Settings** → **Integrations** → **Applications**.
2. **Vercel** — **Configure** → remove access to this repository (or uninstall the app from the org if nothing else needs it).
3. **Netlify** — same: revoke this repo (unlink all Netlify sites tied to this repo).

Also review **Installed GitHub Apps** under the **organization** settings if checks persist after repo-level removal.

**Branch protection:** If any required status check names `Vercel` or `Netlify`, remove them from required checks on `main` / `staging` / `dev`. Merge gates should use **CircleCI `ci/circleci: gate`** and repo policy scripts, not legacy host checks.

---

## 2. Disconnect in vendor dashboards (stops deploy attempts)

### Vercel

For each project still linked to this repo (historical names include `integratewise-live`, `marketing`, `platform`, `code-base-review`, etc.):

1. **Vercel** → Project → **Settings** → **Git**.
2. **Disconnect** the Git repository (or delete the project if retired).

Root `vercel.json` sets `"git": { "deploymentEnabled": false }` as a **safety rail** if a link is recreated by mistake. Per-app Vercel projects that use a subdirectory root need the same flag in **that** root or must stay disconnected.

### Netlify

For each site (e.g. legacy `integratewiseai`, `rococo-*`):

1. **Netlify** → Site → **Site configuration** → **Build & deploy** → **Continuous deployment**.
2. **Stop builds** or **unlink** the GitHub repository.

Do **not** keep `netlify.toml` in this repo “to skip builds” — that still invites Netlify status checks on every PR.

---

## 3. Verify

After disconnect:

1. Open a test PR — **no** `Vercel – …` or `Netlify – …` checks should appear (allow a few minutes for GitHub to refresh).
2. Locally: `pnpm run check:external-hosting` and `pnpm run test:external-hosting` — pass.
3. Releases use **CircleCI deployment markers** (Smart Deployments) — one component per run; see [`MONOREPO_DEPLOYMENT_HYGIENE.md`](./MONOREPO_DEPLOYMENT_HYGIENE.md).

---

## 4. What stays

| Surface | Mechanism |
|--------|-----------|
| CI test gate | CircleCI `ci` pipeline + GitHub Actions validate-only workflows |
| Workers / Gateway | Manual `deploy-workers.yml` / `deploy-gateway.yml` / CircleCI `deploy_component=services\|gateway` |
| Frontends (`web`, `marketing`) | Manual `deploy-cloudflare.yml` / CircleCI `deploy_component=pages` + `deploy_pages_target` |

No push-triggered publish to any host — enforced by `scripts/check-deployment-policy.mjs`.
