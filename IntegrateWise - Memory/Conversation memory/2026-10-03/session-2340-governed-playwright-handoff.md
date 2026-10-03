# Cursor handoff — Governed Salesforce Playwright proxy (2026-10-03)

**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- `createGovernedWorkbenchDb` + `:8789` hang server (`GOVERNED_PLAYWRIGHT_HANG=1`) writes JWT to `.cursor/.governed-e2e-jwt`.
- Mock gateway proxies `salesforce.account.update` invoke/approve to governed listener; reconciled approve still feeds compose Memory.
- Playwright `11-workbench-capability-approve-governed.ui.ts` (`PLAYWRIGHT_GOVERNED=1`).
- Gateway strips work-region invoke meta keys before Zod validation; UI sends default `industry` for Salesforce skill.

## Proof

```bash
pnpm --filter @spineworkspace/gateway exec vitest run \
  src/governed-playwright-gateway.integration.test.ts \
  src/workbench-capability-governed-approve.integration.test.ts \
  src/workbench-bff-hop.integration.test.ts
# 5/5

PLAYWRIGHT_GOVERNED=1 pnpm exec playwright test \
  tests/playwright/suites/11-workbench-capability-approve-governed.ui.ts \
  --config tests/playwright/playwright.config.ts
# 1/1
```

## Verdict

**FULL-STACK WIRING NOT YET PROVEN** — browser Govern→Hermes proven locally via mock→`:8789` proxy; no deployed gateway/Hyperdrive/live session.

## Next

- Signed prod `iw_session` + wrangler gateway for CAP-WORKBENCH PROVEN row.
- Extend governed capability set beyond Salesforce-only dispatch.
- Real provider outcome → reconcile → projection rehydration on live KV/Neon.
