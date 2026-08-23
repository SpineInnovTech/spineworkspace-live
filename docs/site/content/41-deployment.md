# Deployment: Cloudflare Workers & Profiles

**Platform:** `cloudflare-workers` (`AGENTS.md`)  
**Account:** `a1bbbb12a32cdbb68dd170b09fe8b5f3`  
**Production URL:** `https://integratewise-gateway.connect-a1bbbb12a32cdbb68dd170b09fe8b5f3.workers.dev`

## 3-Profile System

| Profile | Env File | URL |
|---|---|---|
| dev | `env/.env.development` | local `wrangler dev` |
| test (customer-zero) | `env/.env.test` | `*.connect-a1b.workers.dev` (`-test` workers) |
| prod | `env/.env.production` | `*.integratewise.ai` |

```bash
./scripts/dev-app.sh <app> [profile]
./scripts/deploy-app.sh <app> <profile>
source scripts/load-env.sh <app> <profile>
pnpm release:check   # bash scripts/release/validate-platform-deployment.sh
pnpm release:deploy  # bash scripts/release/deploy-platform.sh
```

## Core Release Profile (11 services)

`pipeline → connector → mcp-connector → connector-sync → knowledge → continuity → intelligence → iw-agent-runtime → hermes → workflow → gateway` — validated via `scripts/release/validate-platform-deployment.sh`. Extend to 52 services after P0-1 token fix.

## Secrets

`SERVICE_SECRET` + `APPROVAL_SIGNING_SECRET` in Cloudflare Secrets Store. Missing in test → `hermes-test` degraded (expected).

## Blocked

P0-1 token `cfut_xbav...` lacks `Account→Secrets Store: Edit` → `code 10021` on any worker with `secrets_store_secrets`. Fix token before `ALLOW_LOCAL_PROD_DEPLOY=true bash scripts/release/deploy-platform.sh --environment prod --service core --confirm-production`.
