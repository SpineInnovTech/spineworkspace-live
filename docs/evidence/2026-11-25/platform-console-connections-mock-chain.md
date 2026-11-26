# Platform Console — connections overview ↔ mock gateway (L)

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Trace: SPINE-ECO, SPINE-UI

## Fix

Board overview **Connections** summary counted `row.cells.status`, but the connections surface reports `authorization` and fact columns (`connected`, …). Home KPI `(live)` for systems/connections could show **`0 of N`** even when the mock returned active connections.

`connectionSummaryValue()` now counts `authorization === "active"` or `connected === "yes"`.

## Proof

```bash
cd apps/platform
pnpm exec vitest run \
  lib/server/board/overview-connections.test.ts \
  lib/server/board/gateway-mock-connections-chain.test.ts
```

`gateway-mock-connections-chain` fetches `GET /api/v1/marketplace/connections` with the same envelope as `.cursor/mock-platform-console.mjs` and expects **1 of 2** on overview when integrated.

## Local operator demo (any admin workspace)

With mock gateway + Board overview: Home **systems** KPI should read **`1 of 2 (live)`** (one active HubSpot, one pending Slack).

Boundary: browser readback still requires verified Console session (One Auth); curl/BFF/vitest only.