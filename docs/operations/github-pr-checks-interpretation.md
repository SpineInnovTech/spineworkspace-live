# Interpreting GitHub PR checks (SpineWorkspace)

**Trace:** SPINE-OPS  
**Canonical hosting:** **Cloudflare** (Workers + Pages / Static Assets) — see [`cloudflare-platform-strategy.md`](./cloudflare-platform-strategy.md) and [`MONOREPO_DEPLOYMENT_HYGIENE.md`](./MONOREPO_DEPLOYMENT_HYGIENE.md).

| Check family | Meaning for this repo |
|--------------|------------------------|
| **CircleCI `ci/circleci: gate`** | Authoritative build/test gate for merge readiness |
| **GitHub Actions `CI — Build & Validate`** | Validate-only; includes deployment + external-hosting policy |
| **Vercel / Netlify** | **Should not appear** — legacy; disconnect per [`DECOMMISSION_VERCEL_NETLIFY.md`](./DECOMMISSION_VERCEL_NETLIFY.md). Not deploy truth. |
| **GitHub Actions `startup_failure`** | Workflow did not start jobs — inspect `.github/workflows` separately from CircleCI |
| **Cursor agents (neutral)** | Did not run (e.g. spending limit) — not a code verdict |

For merges, prefer **CircleCI green + `pnpm run check:external-hosting` + targeted tests** for the changed surface. Do not block on Vercel Hobby / Netlify account errors once integrations are removed.
