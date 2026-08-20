# 3-Profile Deployment System

## Overview

Each app supports 3 deployment profiles:

1. **dev** - Local development
2. **test** (customer-zero) - Test environment
3. **prod** (external) - Production environment

## Environment Files

Each app has an `env/` directory with:
- `.env.development` - Local dev config
- `.env.test` - Customer-zero (test) config
- `.env.production` - External (prod) config

## Usage

### Run dev server with profile
```bash
./scripts/dev-app.sh <app-name> [profile]
```

### Deploy to profile
```bash
./scripts/deploy-app.sh <app-name> <profile>
```

### Load environment manually
```bash
source scripts/load-env.sh <app-name> <profile>
```

## Apps (post-consolidation canonical shape)

Consolidation commit `703168494` removed the two duplicate roots:

- `apps/workspace/` — duplicate Next.js shell; `apps/web` is the single authenticated
  Spine Workspace/Workbench runtime.
- `apps/mcp-servers/` — placeholder worker with stale env model; `services/mcp-connector`
  is the sole public MCP release boundary.

| App | Type | Dev Port | Customer-Zero URL | Production URL |
|-----|------|----------|-------------------|----------------|
| web | Next.js | 3000 | app-customer-zero.integratewise.ai | app.integratewise.ai |
| auth | Next.js | 3010 | auth-customer-zero.integratewise.ai | auth.integratewise.ai |
| one-access | Next.js | 3000 | access-customer-zero.integratewise.ai | access.integratewise.ai |
| connector | Next.js | 3012 | connector-customer-zero.integratewise.ai | connector.integratewise.ai |
| platform | Next.js | 3002 | platform-app-customer-zero.integratewise.ai | app.integratewise.ai |
| platform-console | Next.js | 3001 | platform-customer-zero.integratewise.ai | platform.integratewise.ai |
| one-access-console | Next.js | 3013 | console-customer-zero.integratewise.ai | console.integratewise.ai |

Pending feature-preserving merges (not blind deletions):

- `apps/platform` + `apps/platform-console` — platform-control vs platform-admin UI
  (`apps/platform` is the canonical owner per deployment shape; console merge pending)
- `apps/one-access` + `apps/one-access-console` — identity/session vs identity-admin
  (canonical owner TBD; merge pending)

Public MCP endpoint is owned by `services/mcp-connector` (core release profile),
not by any app root.

## Deployment Scripts

- `scripts/load-env.sh` - Load environment variables
- `scripts/deploy-app.sh` - Deploy app to profile
- `scripts/dev-app.sh` - Run dev server with profile
