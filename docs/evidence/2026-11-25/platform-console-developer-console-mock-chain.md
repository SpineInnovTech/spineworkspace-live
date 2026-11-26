# Platform Console — developer usage mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/developers/usage`

**Posture:** **Connected (L)** for the developer snapshot read. `DeveloperConsole` → `GET /api/v1/developers` → Gateway. The sample records zero checks and an unavailable delivery runtime. It does not run a check or register a webhook.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/developers` | `.cursor/mock-platform-console.mjs` (`mockPlatformDeveloperConsole`) |
| BFF | `GET /api/v1/developers` | `parseDeveloperConsoleSnapshot` |
| Console | `/developers/usage` | Observed check usage, empty period |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-developer-console-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Developer usage"
```

Trace: SPINE-UI, SPINE-OPS
