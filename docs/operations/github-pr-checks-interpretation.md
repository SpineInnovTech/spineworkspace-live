# Interpreting GitHub PR checks (SpineWorkspace)

**Trace:** SPINE-OPS  
**Canonical hosting:** **Cloudflare Pages** (frontend) + **Workers / Durable Objects** (compute) — see [`cloudflare-platform-strategy.md`](./cloudflare-platform-strategy.md). CircleCI `deploy_component=pages|gateway|services` → `publish-surface.sh`. **Netlify** (integratewise*, rococo-*) = **legacy marketing / dev-stage** only. **Vercel** is not a deploy target for this repo.

| Check family | Meaning for this repo |
|--------------|------------------------|
| **CircleCI `ci/circleci: gate`** | Authoritative build/test gate for merge readiness |
| **Netlify (9×)** | Optional legacy sites; investigate only if that site is still in scope |
| **Vercel (many)** | Often blocked on org/hobby limits for private repos — not Cloudflare deploy truth |
| **GitHub Actions `startup_failure`** | Workflow did not start jobs — inspect `.github/workflows` separately from CircleCI |
| **Cursor agents (neutral)** | Did not run (e.g. spending limit) — not a code verdict |

For agent/Work merges, prefer **CircleCI green + targeted `apps/web` tests + bounded live trace** at the deployed revision over Netlify/Vercel noise.
