# Platform Console — workspace discovery mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix row 3 (`/configure/discovery`)

**Posture:** **Connected (L)** — `DiscoveryFindings` → Platform BFF `GET /api/v1/workspace/discovery` → Gateway `platform-discovery.ts` contract shape. Mock gateway returns `workspace-discovery.v1` navigation and capability samples scoped to the fixture tenant and workspace.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/workspace/discovery` | `.cursor/mock-platform-console.mjs` (`mockPlatformWorkspaceDiscovery`) |
| BFF | `GET /api/v1/workspace/discovery` | Adapts gateway envelope → `WorkspaceDiscoveryProjection` |
| Console | `/configure/discovery` | `DiscoveryFindings` table + SourceStamp |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-workspace-discovery-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Configure discovery"
node scripts/probe-mock-governance-console.mjs
```

Trace: SPINE-ECO, SPINE-UI, SPINE-OPS