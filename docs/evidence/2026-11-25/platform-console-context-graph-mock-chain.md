# Platform Console — context graph mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/context/graph`

**Posture:** **Connected (L)** for the admitted-graph read. Entity graph → `GET /api/v1/context-graph` → `context-graph.v1`. The sample is two labeled nodes and one recorded relationship. The graph does not infer missing links.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/context-graph` | `.cursor/mock-platform-console.mjs` (`mockPlatformContextGraph`) |
| BFF | `GET /api/v1/context-graph` | `parseContextGraphEvidence` |
| Console | `/context/graph` | “Northwind (mock)” and “2 admitted nodes · 1 relationships” |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-context-graph-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Entity graph"
```

Trace: SPINE-CTX, SPINE-UI
