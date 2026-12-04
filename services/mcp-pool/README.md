# MCP Pool (`spineworkspace-mcp-pool`)

Internal control plane for capability routing and MCP lifecycle. The Pool
registers pre-wired MCP services (over Cloudflare service bindings), health-checks
them, and routes capability invocations to the right backend.

**The Pool is internal-only.** It has no public route and no `workers.dev` URL;
it is reached exclusively from sibling Workers (gateway, task-management) through
Cloudflare service bindings. Client-facing MCP access belongs to the MCP
Connector / stdio bridge, not the Pool. Keeping the Pool off the public edge is a
Spine Network boundary invariant.

## Routes

| Route           | Method | Guarded            | Purpose                                         |
| --------------- | ------ | ------------------ | ----------------------------------------------- |
| `/`             | GET    | no                 | Pool info (counts)                              |
| `/health`       | GET    | no                 | Registration/health summary                     |
| `/ready`        | GET    | no                 | Required-binding readiness (503 if any missing) |
| `/capabilities` | GET    | no                 | Discover registered capabilities                |
| `/health/check` | POST   | **yes**            | Trigger outbound health checks                  |
| `/invoke`       | POST   | **yes**            | Invoke a capability                             |
| `/register`     | POST   | **yes** (dev only) | Register an MCP service                         |
| `/unregister`   | POST   | **yes**            | Unregister an MCP service                       |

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

Both internal callers already forward the secret when it is provisioned on them
(opt-in on the caller side too — no header is sent while the caller's own secret
is unset):

- `services/gateway` — the `/api/v1/mcp-pool` proxy attaches
  `Authorization: Bearer <MCP_POOL_API_KEY>` when `MCP_POOL_API_KEY` is set on
  the Gateway.
- `services/task-management` — `scheduler-do.ts` attaches the header on the
  `/invoke` pool fallback and on notification dispatch when set on that worker.

Enable in this order:

1. Set the secret on **every HTTP caller** first, for the target environment:

   ```bash
   cd services/gateway           # then services/task-management
   wrangler secret put MCP_POOL_API_KEY --env test    # or --env prod
   ```

   While the Pool's own secret is still unset the guard is dormant and the
   header is simply ignored, so this step is safe to roll out first.

2. Set the same secret on the Pool — the guard activates:

   ```bash
   cd services/mcp-pool
   wrangler secret put MCP_POOL_API_KEY --env test    # or --env prod
   ```

Future HTTP callers must add the same opt-in forwarding before the guard can
stay enabled:

```ts
await env.MCP_POOL.fetch("http://mcp-pool/invoke", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    ...(env.MCP_POOL_API_KEY ? { Authorization: `Bearer ${env.MCP_POOL_API_KEY}` } : {}),
  },
  body: JSON.stringify({ capability, args, context }),
});
```

Enabling the Pool before its callers forward the header will make in-flight
invocations from those callers return 401.

## Deploy

The Pool is part of the canonical release surface (`CORE_SERVICES` in
`scripts/release/deploy-platform.sh`), deployed after the services it binds to
and before the Gateway. After deploy, binding attachment is verified by
`scripts/smoke/verify-mcp-pool.sh <env>` (also run automatically inside the deploy
script). Worker names are `spineworkspace-mcp-pool-dev` (`[env.dev]` sets no name,
so Wrangler appends the environment), `spineworkspace-mcp-pool-test`, and
`spineworkspace-mcp-pool` (prod).

Development and test never route to production. For dev and test, the verifier
also resolves prod's bindings and fails if a data-plane binding
(`PROVIDER_MANAGEMENT`, `INTEGRATION_MANAGEMENT`, `TASK_MANAGEMENT`, `SPINE`,
`CONTINUITY`) shares prod's target. Dev and test bind the `-test` workers.
`DEPLOYMENT` and `DEV_MCP` are single, operator-only control-plane workers that
serve every environment, so they are not compared.

```bash
pnpm run deploy:mcp-pool:test     # deploy + verify bindings (customer-zero)
pnpm run verify:mcp-pool:test     # verify bindings only
```

## Capability contract

The Pool invokes every capability as `POST http://mcp/invoke { capability, version, args, context }` on the bound
Worker. A pre-wired registration may advertise only names that Worker's `/invoke` dispatcher serves.
`src/registrations.contract.test.ts` checks every registration against its Worker's source, parsed with the TypeScript
compiler:

- the Worker registers `POST /invoke` (`app.post("/invoke", …)` or `pathname === "/invoke"`);
- every advertised name is a key of the dispatcher that route calls, declared per binding in `WORKERS`.

Comments, other strings, tests, specs and fixtures do not count. A new Worker or a moved dispatcher needs its entry in
`WORKERS`.

| Registration | Bound Worker | Status |
| --- | --- | --- |
| `provider-management` (15) | `provider-management-mcp` | Served (`providers.list` and `providers.health` renamed to match the Worker) |
| `integration-management` (27) | `integration-management-mcp` | Served |
| `task-management` (16) | `task-management` | Served |
| `deployment` (5) | `deployment-mcp` | Served |
| `dev-mcp` (15) | `dev-mcp` | Served |
| `spine` (22) | `spine` | **Unserved**: Spine has no `/invoke`; its REST API is `/api/v1/spine/*` |
| `memory-mcp`, `session-mcp`, `tool-mcp` (20) | `continuity` | **Unserved**: Continuity has no `/invoke`; the Continuity Bridge lives in `mcp-connector` |

The unserved registrations are listed in `UNSERVED_PENDING_DECISION`, which may only shrink. Each one needs an owner
decision: wire its capabilities to the Worker that implements them, or retire the advertisement.

## Tests

```bash
cd services/mcp-pool && npx vitest run
```

Covers registry, invocation routing, the internal control-plane surface, and the
API-key guard (`src/auth.test.ts`).
