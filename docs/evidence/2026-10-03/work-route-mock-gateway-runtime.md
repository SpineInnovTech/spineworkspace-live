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

## Boundary

Mock compose payload is not live Hyperdrive/Neon Spine data. Proves server loader → gateway URL → profile + compose wiring only.

## Trace

SPINE-UI → SPINE-PROJ → SPINE-AUTH
