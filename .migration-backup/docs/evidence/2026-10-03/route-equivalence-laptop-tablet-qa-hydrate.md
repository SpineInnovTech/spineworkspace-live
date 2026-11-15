# Route equivalence — laptop/tablet QA hydrate

**Date:** 2026-10-03  
**Branch:** `cursor/route-equiv-kpi-viewport-0c7b`  
**Trace:** SPINE-UI · SPINE-VERIFY

## Symptom

Playwright route-equivalence reported empty `domain.kpiStates` on laptop/tablet
for Account fixtures while deep-link sometimes had KPI cards (or both sides
fingerprinted the SSR shell — false green).

## Root cause

1. `/workspace/work/account-360` resolves `loadProjectionRoute` → `status: "error"`
   (`invalid projection envelope` from mock/local compose parse).
2. `ProjectionRouteRuntime` computed `qaViewFor()` during the first client render
   while SSR emitted the gateway `RouteState` shell. That hydration mismatch
   could leave the error shell mounted — no `kpi-card` nodes.
3. Fingerprint at `networkidle` alone could sample before QA hydrate completed.

## Fix

- Activate QA domain views in `useLayoutEffect` (SSR + first paint match, then swap).
- Mirror deep-link fixture hydrate in `Account360DomainView` via `useLayoutEffect`.
- Wait for `[data-testid=kpi-strip]` before collecting fingerprints.

## Proof

```bash
# Production server (avoids Turbopack HMR handshake failures under Playwright)
IW_GATEWAY_URL=http://127.0.0.1:8786 \
NEXT_PUBLIC_IW_API_URL=http://127.0.0.1:8786 \
NEXT_PUBLIC_GATEWAY_URL=http://127.0.0.1:8786 \
  pnpm --filter @spineworkspace/web exec next build
IW_GATEWAY_URL=http://127.0.0.1:8786 \
NEXT_PUBLIC_IW_API_URL=http://127.0.0.1:8786 \
NEXT_PUBLIC_GATEWAY_URL=http://127.0.0.1:8786 \
  pnpm --filter @spineworkspace/web exec next start --port 3000 --hostname 0.0.0.0

BASE_URL=http://127.0.0.1:3000 npx playwright test \
  --config=tests/visual/playwright.config.ts \
  --project=laptop --project=tablet \
  tests/visual/suites/route-equivalence.ui.ts
```

**Result: 8/8 passed** (3 states × 2 projects + degraded-shell × 2).

Log artifact: `/opt/cursor/artifacts/route-equiv-prod-postfix.log`

Runtime NDJSON (redacted summary):

- `route runtime QA activate` → `status: "error"`, `hasQaView: true`
- `domain-view layout hydrate` → injected KPI counts match fixtures
- `pair compare` → `match: true`, non-zero `deepKpiLen` / `domainKpiLen`

## Boundary

- Mock gateway compose envelope for `account-360` remains invalid; QA fixture
  path covers the visual matrix.
- Turbopack `next dev` + Playwright HMR websocket failures can block hydration
  in this Cloud Agent environment — use `next start` or healthy HMR for local runs.
- Debug instrumentation (`/api/agent-debug-log`, folded `#region agent log`)
  still present until caller confirms and requests cleanup.
