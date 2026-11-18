# Handoff — Local MCP development

**Branch:** `cursor/local-mcp-development-a1ee`
**Date:** 2026-11-13

## Decision

- Mode 1, the in-project MCP server (`src/lib/mcp`, Vite `:8080`), stays in the Lovable workbench. ADR-2026-11-04-01 keeps that project out of this repo.
- Mode 2 is the gateway transport. Desktop clients use `/api/v1/mcp` and `/api/v1/mcp/sse` with a verified app session. Public `https://mcp.spineworkspace.com/mcp` is unchanged and still requires an MCP-audience token.
- `SPINE_GATEWAY_URL` and `SPINE_AUTH_TOKEN` are aliases. The legacy `SPINEWORKSPACE_*` contract remains.

## Files

- `services/gateway/src/index.ts`
- `services/gateway/src/mcp-endpoint-metadata.test.ts`
- `scripts/spineworkspace-mcp-bridge.mjs`
- `scripts/spineworkspace-mcp-bridge.test.mjs`
- `packages/mcp-bridge/`
- `docs/operations/local-mcp-development.md`
- `docs/evidence/2026-11-13/local-mcp-development.md`

## Proof

- Bridge tests 20/20.
- Gateway MCP endpoint tests 25/25.
- Architecture boundaries pass, including the 29-tool gate.

## Open

- Package is private. `npx -y @spineworkspace/mcp-bridge` works after a publish, which this change does not do.
- No production deploy. Live membership readback is still the connector's existing check.
- A session with an empty scope fails closed at the connector.
