# Platform Console — intelligence console mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/intelligence/routing`

**Posture:** **Connected (L)** for the policy read. Model routing → `GET /api/v1/intelligence-console` → `intelligence-console.v1`. The sample is the default policy: routing, contributors, and memory disabled, with no admitted route and no preflight. Policy saves and preflight runs are not served.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/intelligence-console` | `.cursor/mock-platform-console.mjs` (`mockPlatformIntelligenceConsole`) |
| BFF | `GET /api/v1/intelligence-console` | `parseIntelligenceConsoleEvidence` |
| Console | `/intelligence/routing` | “default policy: routing, contributors and memory disabled” |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-intelligence-console-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Model routing"
```

Trace: SPINE-TWIN, SPINE-UI
