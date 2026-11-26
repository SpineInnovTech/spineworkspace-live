# Platform Console — pipeline observation mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/pipelines`

**Posture:** **Connected (L)** for the observation read. Pipelines → `GET /api/v1/pipeline-console` → `pipeline-console.v1`. The sample is one labeled HubSpot webhook observation at the analyze stage. A checkpoint is not canonical acceptance. Intake pause and resume are not served.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/pipeline-console` | `.cursor/mock-platform-console.mjs` (`mockPlatformPipelineConsole`) |
| BFF | `GET /api/v1/pipeline-console` | `parsePipelineConsoleEvidence` |
| Console | `/pipelines` | “hubspot (mock)” and “1 recorded runs” |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-pipeline-console-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Pipelines shows"
```

Trace: SPINE-OPS, SPINE-UI
