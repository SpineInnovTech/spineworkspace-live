# Platform Console — knowledge search mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix: Context / knowledge (`/context/knowledge`)

**Posture:** **Connected (L)** — `KnowledgePanel` → Console BFF `GET /api/v1/console/knowledge-search` → Gateway `GET /api/v1/knowledge/search`. Mock gateway returns `success` + `data.results` shapes that survive `readKnowledgeSearch`.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/knowledge/search?q=&limit=` | `.cursor/mock-platform-console.mjs` (`mockPlatformKnowledgeSearch`) |
| BFF | `GET /api/v1/console/knowledge-search?q=` | Adapts gateway envelope → `KnowledgeSearchEvidence` |
| Console | `/context/knowledge` | `KnowledgePanel` search form + result list. `?q=` is the submitted query, including a browser form GET before the client handler attaches. |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-knowledge-search-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Context knowledge"
node scripts/probe-mock-governance-console.mjs
```

Trace: SPINE-UI, SPINE-MEM, SPINE-OPS

Recorded 2026-11-25: mock gateway tests 20/20, knowledge chain vitest included in a 7/7 run with continuity and governance-console chains, platform production build succeeded, Playwright suite 18/18.