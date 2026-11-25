# Platform Console — MCP inventory mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Surface: `/capabilities/mcp-pool`

**Posture:** **Connected (L)** for the inventory read. `McpInventoryPanel` → `GET /api/v1/mcp-inventory` → Gateway `GET /api/v1/mcp-inventory`. The sample is labeled. Discovery is not configured, and execution stays `dynamic_endpoint_adapter_unavailable`. This does not activate a server or accept credentials.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/mcp-inventory` | `.cursor/mock-platform-console.mjs` (`mockPlatformMcpInventory`) |
| BFF | `GET /api/v1/mcp-inventory` | `parseMcpInventorySnapshot` |
| Console | `/capabilities/mcp-pool` | Server name, fixture error text, discovery-not-configured banner |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-mcp-inventory-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "MCP pool"
node scripts/probe-mock-governance-console.mjs
```

Trace: SPINE-ECO, SPINE-UI, SPINE-OPS
