# Workbench governed Playwright proxy (mock → real gateway)

**Date:** 2026-10-03  
**Profile:** Development Environment / Customer Zero local  
**Trace:** SPINE-GOV → SPINE-EXEC → SPINE-UI  

## What was proven

1. **HTTP invoke → approve** on a Node listener wrapping `gateway.fetch` with JWT auth, active work context, and in-memory D1 (`createGovernedWorkbenchDb`) — Govern → Hermes for `salesforce.account.update` without Nango proxy.
2. **Mock gateway selective proxy** (`IW_GOVERNED_GATEWAY_URL=http://127.0.0.1:8789`) forwards Salesforce workbench invoke/approve to the governed listener; on reconciled approve, mock compose still receives `RECONCILED_CLOSURES` for Memory rehydration.
3. **Browser path** (`PLAYWRIGHT_GOVERNED=1`): Next BFF → mock `:8786` → governed `:8789` → Govern → Hermes; Skills UI shows real `wcp_*` plan id, approve, Memory excerpt.

## Commands (actual results)

```text
pnpm --filter @spineworkspace/gateway exec vitest run \
  src/governed-playwright-gateway.integration.test.ts \
  src/workbench-capability-governed-approve.integration.test.ts \
  src/workbench-bff-hop.integration.test.ts
# 5/5 pass

PLAYWRIGHT_GOVERNED=1 pnpm exec playwright test \
  tests/playwright/suites/11-workbench-capability-approve-governed.ui.ts \
  --config tests/playwright/playwright.config.ts
# 1/1 pass

pnpm exec playwright test tests/playwright/suites/11-workbench-capability-approve.ui.ts \
  --config tests/playwright/playwright.config.ts
# 2/2 pass (mock twin path unchanged)
```

## Boundary (not proven)

- Deployed Cloudflare gateway with Hyperdrive/Neon and live signed production session.
- Projection cache invalidation against real KV.
- Capabilities beyond `salesforce.account.update` in browser.

## Verdict

**Governed workbench approve in browser is proven locally** through mock→governed proxy; ledger surface **CAP-WORKBENCH** remains **BLOCKED** for production until live infrastructure evidence exists.
