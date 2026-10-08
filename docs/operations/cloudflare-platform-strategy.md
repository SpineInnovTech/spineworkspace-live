# Cloudflare operations guide (SpineWorkspace)

**Trace:** SPINE-OPS  
**Architecture canon:** [`../canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md`](../canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md) — **Cloudflare = substrate, Spine = governance**. Read that first; this file is deploy/CI checklist only.

**Workbench:** `workbench.spineworkspace.com` → **Workers + Static Assets + Edge BFF** (ADR-2026-10-03-01). **Not** Vercel/Netlify for product Workbench.

**Marketing / legacy:** optional **Pages** only; **Netlify/Vercel git deploys are decommissioned** ([`DECOMMISSION_VERCEL_NETLIFY.md`](./DECOMMISSION_VERCEL_NETLIFY.md)).

---

## Publish surfaces (CircleCI)

| `deploy_component` | Delivers | Deploy marker `component_name` |
|--------------------|----------|-------------------------------|
| `services` | Core Workers profile (`release:deploy`) | `services` |
| `gateway` | `services/gateway` + smoke + rollback guard | `gateway` |
| `pages` | Static export → `wrangler pages deploy` (`web` \| `marketing`) | `pages` |

Each real publish records a **Smart Deployments** marker (`plan_name=spineworkspace-release`). See [`MONOREPO_DEPLOYMENT_HYGIENE.md`](./MONOREPO_DEPLOYMENT_HYGIENE.md).

Environments: `dev` \| `test` \| `prod` — see [`circleci-deploy-environments.md`](./circleci-deploy-environments.md).

Verify: `bash scripts/circleci/verify-deploy-environments.sh` (environments + components).

---

## Infisical → CircleCI → Wrangler

Pages build env (`NEXT_PUBLIC_*`, Cloudflare token) via Infisical `iw-providers` → CircleCI project vars → `scripts/circleci/publish-surface.sh`.

After rotating **`CLOUDFLARE_API_TOKEN`** in Infisical, push to CircleCI (values never echoed):

```bash
bash scripts/circleci/verify-cloudflare-deploy-auth-from-infisical.sh
bash scripts/circleci/sync-cloudflare-secrets-from-infisical.sh
```

Requires `CIRCLECI_PAT` or `CIRCLE_TOKEN` with permission to manage project env vars. Project slug: `.circleci/deploy-environments.json` → `project_slug`.

Then trigger a release: `deploy_component=gateway`, `deploy_environment=test`, `dry_run=true` then `dry_run=false` (see [`MONOREPO_DEPLOYMENT_HYGIENE.md`](./MONOREPO_DEPLOYMENT_HYGIENE.md)).

---

## Checklist

- [ ] `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` synced Infisical → CircleCI (`sync-cloudflare-secrets-from-infisical.sh`)  
- [ ] CircleCI components: `services`, `gateway`, `pages` registered  
- [ ] Datadog validate webhook live (`docs/evidence/2026-10-05/circleci-datadog-validation-live.md`)  
- [ ] Complete GitHub/Vercel/Netlify **disconnect** ([`DECOMMISSION_VERCEL_NETLIFY.md`](./DECOMMISSION_VERCEL_NETLIFY.md)) — repo policy enforced via `pnpm run check:external-hosting`
- [x] Workbench Worker envs: `dev` → `spineworkspace-workbench-dev` (GATEWAY → `spineworkspace-gateway-dev`); `preview` legacy alias; `prod` → `spineworkspace-workbench`
- [ ] Deploy `spineworkspace-gateway-dev` + `spineworkspace-workbench-dev` before first live governed proof  
- [ ] AI Gateway pilot on Gateway model router  
- [ ] Adapter ports documented in contracts (no raw CF SDK in domain code)
