# Platform Console — access grants mock chain (hosts surface)

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix row: Board `hosts` (`/integrate/hosts`)

**Posture:** **Connected (L)** — Console Board BFF `surfaces/hosts` → Gateway `GET /api/v1/access/grants` → `parseAccessGrants` scope check → tenant host inventory table. Mock samples are labeled; they do not prove production Tenants persistence.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/access/grants` | `.cursor/mock-platform-console.mjs` |
| Board | `/api/v1/board/surfaces/hosts` | `SourcePanel` on `/integrate/hosts` |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/board/gateway-mock-access-grants-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Connected hosts"
```

Gateway smoke:

```bash
curl -sS -H "authorization: Bearer customer-zero-local" \
  -H "x-tenant-id: tenant-demo" \
  -H "x-expected-workspace-id: workspace-tenant-demo" \
  http://127.0.0.1:8786/api/v1/access/grants | head -c 300
```

Trace: SPINE-ECO, SPINE-AUTH, SPINE-UI