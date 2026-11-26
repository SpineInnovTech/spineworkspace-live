# Platform Console — memory board mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/memory`

**Posture:** **Connected (L)** for the approved-memory list. Memory board → Board `memory` → `GET /api/v1/cognitive/memories`, which the Gateway rewrites to Knowledge `GET /v1/knowledge/memories`. The sample is one labeled note with status `active`. It is not a governed promotion.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/cognitive/memories` | `.cursor/mock-platform-console.mjs` (`mockPlatformCognitiveMemories`) |
| Board | `memory` | `loadGatewayList` reads `data[]` and renders `content` |
| Console | `/memory` | “Northwind renewal note (mock)” plus the labeled-fixture fact |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/board/gateway-mock-memories-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Memory board"
```

Trace: SPINE-MEM, SPINE-UI, SPINE-OPS
