# Platform Console — knowledge documents mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/knowledge`

**Posture:** **Connected (L)** for the document list. Knowledge board → Board `knowledge` → `GET /api/v1/knowledge/documents`, which the Gateway rewrites to Knowledge `GET /v1/knowledge/documents`. The sample is one labeled document. It is not an ingested tenant document. The bare path `GET /api/v1/knowledge` has no list owner and is not called.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/knowledge/documents` | `.cursor/mock-platform-console.mjs` (`mockPlatformKnowledgeDocuments`) |
| Board | `knowledge` | `loadGatewayList` reads `data[]`, title, and `entity_type` |
| Console | `/knowledge` | “Northwind renewal brief (mock)” plus the labeled-fixture fact |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/board/gateway-mock-knowledge-documents-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Knowledge board"
```

Trace: SPINE-MEM, SPINE-UI, SPINE-OPS
