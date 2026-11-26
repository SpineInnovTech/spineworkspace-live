# Platform Console — continuity console mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix: Context and continuity (`/context/continuity`)

**Posture:** **Connected (L)** — `ContinuityConsole` → Console BFF `GET /api/v1/continuity-console` → Gateway pipeline console contract. Mock gateway returns strict `continuity-console.v1` evidence (no extra root keys).

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/continuity-console` | `.cursor/mock-platform-console.mjs` (`mockPlatformContinuityConsole`) |
| BFF | `GET /api/v1/continuity-console` | Validates scope → `{ scope, data }` envelope |
| Console | `/context/continuity` | `ContinuityConsole` run table |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-continuity-console-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Context continuity"
node scripts/probe-mock-governance-console.mjs
```

Trace: SPINE-MEM, SPINE-UI, SPINE-OPS