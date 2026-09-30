---
name: testing-apps-web
description: Run and end-to-end test the apps/web Next.js app locally — dev server, gateway requirement, onboarding cookie, demo-mode quirks, and the GUI-terminal workaround when the exec tool is broken.
---

# Testing apps/web end-to-end

Setup for browser-based E2E testing of the Next.js app in this repo.

## Dev server

```bash
export PATH=$HOME/.local/share/pnpm:$PATH   # pnpm is NOT on PATH by default
cd apps/web && pnpm dev                     # Next.js 16 + Turbopack → http://localhost:3000
```

- `@spineworkspace/contracts` dist must be built (`pnpm --filter @spineworkspace/contracts build`) or the web build fails.
- Demo mode is active when `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is unset — /login, /signup, /, /onboarding render without real auth. OAuth buttons are inert in demo mode.

## /workspace & /platform are guarded by proxy.ts

`apps/web/proxy.ts` (Next.js 16 middleware) guards `/workspace`, `/inbox`, `/app`, `/platform`. Without a valid `iw_onboarding` cookie → 307 → `/onboarding?next=<path>`. The cookie is HMAC-SHA256-signed (`payload.signature`, base64url); forged values fail closed. Cookie must have `completed:true` — partial progress still redirects.

To unlock without completing the UI flow, mint a cookie via the app's own API (works in devtools console or curl):

```js
fetch('/api/onboarding/state',{method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({completed:true,tenantId:'tenant-demo',
  steps:{identity:{completed:true,skipped:false},organization:{completed:true,skipped:false},
   'work-profile':{completed:true,skipped:false},discover:{completed:true,skipped:false},
   connect:{completed:true,skipped:false},resolve:{completed:true,skipped:false},
   configure:{completed:true,skipped:false},activate:{completed:true,skipped:false},
   hydration:{completed:true,skipped:false},'workspace-ready':{completed:true,skipped:false}},
  profile:{name:'Demo',email:'demo@test.local',role:'sales-lead',department:'sales',industry:'saas'}})})
```

or with curl: `curl -c jar -X POST -H 'content-type: application/json' -d '<same json>' http://localhost:3000/api/onboarding/state` then `curl -b jar`.

## /workspace/work/* needs a gateway URL — NO localhost fallback

`lib/projection-route-loader.ts` requires `IW_GATEWAY_URL`, `GATEWAY_URL`, or `NEXT_PUBLIC_IW_API_URL` — with none set, every `/workspace/work/*` page renders "The server Gateway target is not configured." No `.env*` files exist in the repo by default.

For testing, run a mock gateway on :8786 replicating the unit-test fixtures (`GET /api/v1/projections/profile?view=X`, `GET /api/v1/projections/compose/:id?view=X`, `POST /api/v1/tenants`, `PUT /api/v1/tenants/:id/onboarding`, permissive CORS) and start dev with:

```bash
IW_GATEWAY_URL=${VITE_API_BASE_URL} NEXT_PUBLIC_IW_API_URL=${VITE_API_BASE_URL} NEXT_PUBLIC_GATEWAY_URL=${VITE_API_BASE_URL} pnpm dev
```

Bind the mock to ONE projection authority (e.g. sales) — that mirrors the real contract and makes wrong-projection tests honest (`/workspace/work/marketing/dashboard` → forbidden).

## Known local quirks

- Sidebar shows "Workbench unavailable" on localhost — expected; the profile only loads when a `*.spineworkspace.com` subdomain hint exists.
- Organization-step Continue may 400 (`name, slug, and email are required`) — client bug (slug never sent); mint the cookie via the state API to test later steps.
- Route through the dev server, not the static export — `pnpm dev` is the honest runtime surface for route/middleware testing.

## If the exec tool is broken (env E2BIG)

When every `exec` call fails with "This shell may not be functional", the box env is too large (E2BIG). Use a GUI terminal (Konsole/xterm) instead: purge env (`unset AGENT_SKILLS_TGZ_B64`, remove huge vars, restore PATH), then run commands there. Verify server state with `curl` from that terminal.
