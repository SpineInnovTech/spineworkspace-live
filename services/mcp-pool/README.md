# MCP Pool (`integratewise-mcp-pool`)

Internal control plane for capability routing and MCP lifecycle. The Pool
registers pre-wired MCP services (over Cloudflare service bindings), health-checks
them, and routes capability invocations to the right backend.

**The Pool is internal-only.** It has no public route and no `workers.dev` URL;
it is reached exclusively from sibling Workers (gateway, task-management) through
Cloudflare service bindings. Client-facing MCP access belongs to the MCP
Connector / stdio bridge, not the Pool. Keeping the Pool off the public edge is a
Spine Network boundary invariant.

## Routes

| Route | Method | Guarded | Purpose |
|---|---|---|---|
| `/` | GET | no | Pool info (counts) |
| `/health` | GET | no | Registration/health summary |
| `/ready` | GET | no | Required-binding readiness (503 if any missing) |
| `/capabilities` | GET | no | Discover registered capabilities |
| `/health/check` | POST | **yes** | Trigger outbound health checks |
| `/invoke` | POST | **yes** | Invoke a capability |
| `/register` | POST | **yes** (dev only) | Register an MCP service |
| `/unregister` | POST | **yes** | Unregister an MCP service |

`/register` and the local-LLM tool routes additionally return 404 in `test`/`production`.

## API-key guard (opt-in)

The guarded routes honour an optional bearer secret, `MCP_POOL_API_KEY`, as
defense-in-depth on top of the service-binding boundary.

- **Unset (default):** the guard is **dormant** — requests pass through
  unchanged. This preserves the internal worker-to-worker path and existing
  callers (gateway, task-management) that do not send an `Authorization` header.
- **Set:** guarded routes require `Authorization: Bearer <MCP_POOL_API_KEY>`.
  A missing token yields `401 unauthorized`; a wrong token yields
  `403 forbidden`. Read-only discovery/health routes stay open so health probes
  and the deploy-time binding verifier keep working.

The token is compared in constant time (`timingSafeEqual` in `src/auth.ts`).

### Enabling the guard (deliberate two-step action)

1. Set the secret on the Pool for the target environment:

   ```bash
   cd services/mcp-pool
   wrangler secret put MCP_POOL_API_KEY --env test    # or --env prod
   ```

2. Make **every HTTP caller** forward the same secret. Callers that reach the
   Pool over a service binding must add the header to their request:

   ```ts
   await env.MCP_POOL.fetch("http://mcp-pool/invoke", {
     method: "POST",
     headers: {
       "Content-Type": "application/json",
       Authorization: `Bearer ${env.MCP_POOL_API_KEY}`,
     },
     body: JSON.stringify({ capability, args, context }),
   });
   ```

   Current internal callers to update before enabling: `services/gateway`
   (`/api/v1/mcp-pool` proxy, `MCP_POOL` binding) and `services/task-management`
   (`scheduler-do.ts` — `/invoke` fallback and notification dispatch).

Enable in order — set the secret only after every caller forwards it — or
in-flight invocations from a caller that does not yet send the header will start
returning 401.

## Deploy

The Pool is part of the canonical release surface (`CORE_SERVICES` in
`scripts/release/deploy-platform.sh`), deployed after the services it binds to
and before the Gateway. After deploy, binding attachment is verified by
`scripts/verify-mcp-pool.sh <env>` (also run automatically inside the deploy
script). Worker names are `integratewise-mcp-pool` (dev),
`integratewise-mcp-pool-test`, and `integratewise-mcp-pool-prod`.

```bash
pnpm run deploy:mcp-pool:test     # deploy + verify bindings (customer-zero)
pnpm run verify:mcp-pool:test     # verify bindings only
```

## Tests

```bash
cd services/mcp-pool && npx vitest run
```

Covers registry, invocation routing, the internal control-plane surface, and the
API-key guard (`src/auth.test.ts`).
