# Work route runtime — mock gateway (Customer Zero local)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local)

## Setup

- Mock gateway: `http://127.0.0.1:8786` (`.cursor/mock-gateway.mjs`)
- Web dev: `http://127.0.0.1:3000` with gateway env (tmux `web-dev-live`)
- Onboarding cookie minted via `POST /api/onboarding/state` (completed + tenant-demo)

## WB-WORK — authorized compose path

```bash
curl -c /tmp/iw-cookies.txt -X POST -H 'content-type: application/json' \
  -d '<onboarding completed payload>' \
  http://127.0.0.1:3000/api/onboarding/state

curl -b /tmp/iw-cookies.txt -o /tmp/work-tickets.html \
  http://127.0.0.1:3000/workspace/work/tickets
```

**Result:** HTTP 200. HTML contains `Tickets`, `Support tickets`, and `work-region`. Does not contain `Gateway target`, `Access denied`, or `View not found`.

Server log (Next.js): `GET /workspace/work/tickets 200` (~560ms).

## Tenant/role denial — wrong projection host

```bash
curl -b /tmp/iw-cookies.txt -o /tmp/work-marketing.html \
  http://127.0.0.1:3000/workspace/work/marketing/dashboard
```

**Result:** HTTP 200 shell with forbidden state in HTML (`forbidden` present; marketing dashboard not rendered as authorized compose).

## WB-WORK — L1 hydrate (CS Accounts Hub + BizOps Cockpit)

Mock gateway compose envelopes aligned to `parseAuthorizedProjectionPayload` (authorized entities, memory records, relationships). VIEW_PROFILES: `cs-accounts-hub` → account-success; `cockpit` → bizops.

**SSR (curl):** `/workspace/work/account-success/cs-accounts-hub` → `l1-domain-view`, `Accounts Hub`, `Customer Zero Renewal Co.` (no TechCorp/DataFlow).

**Playwright:** `tests/playwright/suites/10-work-l1-hydrate.ui.ts` — 2/2 pass (2026-10-03, config `tests/playwright/playwright.config.ts`, mock gateway `:8786`).

**Client crash fix:** mock `interactionPolicy.controls` used `approve-twin`; shell expects `approve-twin-action` (`workspace-ooda-bar.tsx`). Wrong id caused Next.js overlay and hidden L1 region in browser.

## Boundary

Mock compose payload is not live Hyperdrive/Neon Spine data. Proves server loader → gateway URL → profile + compose → L1 hydrate wiring only.

## Trace

SPINE-UI → SPINE-PROJ → SPINE-AUTH
