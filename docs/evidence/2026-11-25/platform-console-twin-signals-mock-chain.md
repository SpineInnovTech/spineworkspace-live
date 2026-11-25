# Platform Console — Twin signals mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/intelligence/twin`

**Posture:** **Connected (L)** for the admitted-record read. Twin Home → `GET /api/v1/workspace-twin/signals` → Gateway `POST /api/v1/cognitive/twin/signals`. The sample is one admitted account record. `inferencePerformed` is false. Ask, assign, and saved proposals are not fixture-succeeded.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `POST /api/v1/cognitive/twin/signals` | `.cursor/mock-platform-console.mjs` (`mockPlatformTwinSignals`) |
| BFF | `GET /api/v1/workspace-twin/signals` | `parseTwinOutput("signals")` |
| Console | `/intelligence/twin` | “1 admitted records… This read performs no inference.” |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-twin-signals-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Twin Home"
```

Trace: SPINE-TWIN, SPINE-UI, SPINE-OPS
