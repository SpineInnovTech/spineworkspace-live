# Workbench BFF TCP hop — governed Salesforce approve

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local vitest)

## What this proves

- A Node `http.createServer` listener wraps `gateway.fetch` with the canonical origin `https://app.spineworkspace.com`.
- An HTTP client `fetch` (same shape as the Next.js BFF) posts approve with `Authorization: Bearer <JWT>` and receives `200` + `reconciled`.
- Govern → Hermes → connector provider dispatch runs without Nango proxy; projection cache keys invalidate as in the in-process gateway test.

## What this does not prove

- Live Cloudflare Worker deploy, Hyperdrive writes, or browser session against non-mock gateway.

## Next.js BFF extension (same day)

`apps/web/app/api/v1/workbench/[...path]/route.governed-hop.integration.test.ts` points `IW_GATEWAY_URL` at the harness HTTP server and calls the real `POST` handler with `iw_session=<JWT>` (no mocked global `fetch`).

```bash
pnpm --filter ./apps/web exec vitest run \
  "app/api/v1/workbench/[...path]/route.integration.test.ts" \
  "app/api/v1/workbench/[...path]/route.governed-hop.integration.test.ts"
```

**Result:** 3/3 pass (2 mocked-forward + 1 governed hop).

## Commands

```bash
pnpm --filter ./services/gateway exec vitest run \
  src/workbench-capability-governed-approve.integration.test.ts \
  src/workbench-bff-hop.integration.test.ts
```

**Result (2026-10-03):** 4/4 pass (3 governed approve + 1 TCP hop).

## Artifacts

- `services/gateway/src/test/governed-workbench-harness.ts`
- `services/gateway/src/workbench-bff-hop.integration.test.ts`
