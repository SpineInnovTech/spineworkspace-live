# Local MCP development — 2026-11-13

Source-only routing and bridge aliases. No deployment, no token material, no customer data.

## Checks

| Check | Result |
| --- | --- |
| `node --test scripts/spineworkspace-mcp-bridge.test.mjs` | 20/20 pass |
| `pnpm --filter @spineworkspace/gateway exec vitest run src/mcp-endpoint-metadata.test.ts` | 25/25 pass |
| `node scripts/check-architecture-boundaries.mjs --strict` | All rules pass, including R9 (29 ratified tools) and R27 |

## What the gateway test covers

- `POST /api/v1/mcp` with a signed app-audience session forwards to connector `/mcp`.
- Forged `x-tenant-id` and `x-user-id` are replaced by the token's tenant and subject.
- The same app-audience session is rejected on public `/mcp`.
- Unauthenticated `GET /api/v1/mcp/sse` returns 401 and does not call the connector.
- Authenticated SSE responses advertise `/api/v1/mcp/sse/message` or `/mcp/sse/message`, matching the path the client opened.
- `POST /api/v1/mcp/sse/message` forwards to connector `/sse/message`.
- `GET /api/v1/mcp-inventory` is not rewritten onto `/mcp`, `/sse`, or `/sse/message`.

## What the bridge test covers

- `SPINE_AUTH_TOKEN` satisfies the static-token check.
- A bare `https://gateway.spineworkspace.com` resolves to `https://gateway.spineworkspace.com/api/v1/mcp`.
- An unset URL still resolves to `https://mcp.spineworkspace.com/mcp`.
- Claude, Cursor, and Zed manifests contain no bearer secret.
- The Cursor header is `Bearer ${env:SPINE_AUTH_TOKEN}`. The serialized manifests do not contain the unexpanded `${SPINE_AUTH_TOKEN}` form.
- The script and `packages/mcp-bridge/bin/spineworkspace-mcp-bridge.mjs` both answer `initialize`. Stderr from the alias run does not echo the session value.

## Not proven

- A live connector membership lookup.
- An installed `npx -y @spineworkspace/mcp-bridge` from the public registry. The package is private in this workspace.
- The Lovable Vite server at `http://localhost:8080/mcp`. That server lives in the Lovable workbench project.

## Rollback

Revert this change. No schema, binding, or published package moves with it.
