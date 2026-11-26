# Platform Console — activation runs mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix: Activation (`/integrate/activate`), Board `surfaces/activation`

**Posture:** **Connected (L)** — `RuntimeActivation` → Platform BFF `/api/v1/activation/*` → Gateway `activation-run.ts` contract. Mock gateway serves list, detail, and `sources` samples scoped to the workspace session.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/activation/runs` (+ `?limit=1`) | `.cursor/mock-platform-console.mjs` |
| Gateway | `GET /api/v1/activation/runs/{64-hex}` | Run detail + step pipeline |
| Gateway | `GET /api/v1/activation/sources` | Start-run connection picker |
| Board | `/api/v1/board/surfaces/activation` | KPI / readiness projection (list + detail) |
| Console | `/integrate/activate` | `RuntimeActivation` workspace runs + detail |

Stable mock run id: `aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa` (`MOCK_ACTIVATION_RUN_ID`).

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/board/gateway-mock-activation-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Activation"
node scripts/probe-mock-governance-console.mjs
```

Trace: SPINE-ECO, SPINE-UI, SPINE-OPS