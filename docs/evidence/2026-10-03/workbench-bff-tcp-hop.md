# Workbench BFF TCP hop — governed Salesforce approve

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local vitest)

## What this proves

- A Node `http.createServer` listener wraps `gateway.fetch` with the canonical origin `https://app.spineworkspace.com`.
- An HTTP client `fetch` (same shape as the Next.js BFF) posts approve with `Authorization: Bearer <JWT>` and receives `200` + `reconciled`.
- Govern → Hermes → connector provider dispatch runs without Nango proxy; projection cache keys invalidate as in the in-process gateway test.

## What this does not prove

- Next.js `POST` handler calling a remote gateway (still separate vitest with mocked global `fetch`).
- Live Cloudflare Worker deploy, Hyperdrive writes, or browser session against non-mock gateway.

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
