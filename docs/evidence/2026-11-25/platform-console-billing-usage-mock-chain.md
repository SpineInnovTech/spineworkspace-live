# Platform Console — billing usage mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/usage`

**Posture:** **Connected (L)** for the usage read. Usage → `GET /api/v1/billing/usage/{tenantId}` → billing `GET /v1/usage/:tenantId`. The sample is one labeled meter, `console.reads (mock)`, with total `0` and count `0`. A request for another tenant is refused. No usage event is recorded and no invoice is issued.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/billing/usage/tenant-demo` | `.cursor/mock-platform-console.mjs` (`mockPlatformBillingUsage`) |
| BFF | Board `usage` | `loadSurface` |
| Console | `/usage` | “console.reads (mock)” and “Labeled fixture. This meter is not a live charge.” |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/board/gateway-mock-billing-usage-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Usage shows"
```

Trace: SPINE-OPS, SPINE-UI
