# Cursor handoff — Next BFF governed-hop (2026-10-03)

**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- Extracted `startGovernedGatewayHttpServer` to `governed-workbench-harness.ts`.
- Added `route.governed-hop.integration.test.ts`: real BFF `POST` + `iw_session` → harness gateway → reconciled.
- `apps/web/vitest.config.ts`: `cloudflare:workers` stub + node environment.

## Proof

```bash
pnpm --filter ./apps/web exec vitest run \
  "app/api/v1/workbench/[...path]/route.integration.test.ts" \
  "app/api/v1/workbench/[...path]/route.governed-hop.integration.test.ts"
# 3/3
```

## Verdict

FULL-STACK WIRING NOT YET PROVEN — Playwright/browser still on mock :8786.

## Next

- Playwright Skills approve with `IW_GATEWAY_URL` = governed harness (or wrangler dev).
- Live Hyperdrive + signed prod session for surface PROVEN rows.
