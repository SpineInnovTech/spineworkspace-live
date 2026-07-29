# Remote MCP Pool Control Plane Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `https://mcp.integratewise.ai` the only client MCP endpoint and complete the internal Cloudflare MCP Pool routing boundary.

**Architecture:** The MCP Connector remains the authenticated 19-tool semantic ingress. It delegates governed internal capability invocation to `integratewise-mcp-pool` via a Cloudflare service binding. The Pool is non-public, deterministic, fail-closed, and routes only to approved internal MCP Workers.

**Tech Stack:** TypeScript, Hono, Cloudflare Workers service bindings, Vitest, Wrangler TOML, Codex TOML.

## Global Constraints

- One remote client MCP endpoint: `https://mcp.integratewise.ai`.
- No local stdio MCP processes in generated client configuration.
- No direct vendor MCP endpoints in generated client configuration.
- Public tool contract remains exactly 19 semantic tools.
- MCP Pool is internal and has no public route or `workers.dev` endpoint.
- TypeScript only; no Python in the product path.
- Tenant and user identity come from the authenticated ingress actor, never tool arguments.
- Governance denial never falls back to a direct provider call.

---

## File Structure

- `services/mcp-pool/src/index.ts` — internal Pool HTTP surface: health, readiness, discovery, invocation.
- `services/mcp-pool/src/registrations.ts` — required deterministic internal MCP registrations.
- `services/mcp-pool/src/invocation-router.ts` — timeout-aware internal service-binding invocation.
- `services/mcp-pool/src/types.ts` — typed routing errors and invocation metadata.
- `services/mcp-pool/src/index.test.ts` — route and fail-closed behavior.
- `services/mcp-pool/src/invocation-router.test.ts` — timeout, unavailable binding, and successful routing.
- `services/mcp-pool/wrangler.toml` — internal-only Worker and required service bindings.
- `services/mcp-connector/src/pool-client.ts` — single adapter for invoking the internal Pool from the authenticated ingress.
- `services/mcp-connector/src/continuity-bridge.ts` — semantic-tool mapping to Pool discovery/invocation.
- `services/mcp-connector/src/index.ts` — add `MCP_POOL` binding to the runtime environment.
- `services/mcp-connector/src/pool-client.test.ts` — identity and error propagation tests.
- `services/mcp-connector/wrangler.toml` — bind `MCP_POOL` in default/test/prod environments.
- `scripts/generate-codex-config.mjs` — generate the remote-only Codex MCP configuration.
- `scripts/generate-codex-config.test.mjs` — assert exactly one MCP server and no stdio commands.
- `config/codex/customer-zero.remote.toml` — checked-in remote-only Customer Zero config template.

### Task 1: Make the Pool Internal and Deterministic

**Files:**
- Modify: `services/mcp-pool/src/index.ts`
- Modify: `services/mcp-pool/src/registrations.ts`
- Modify: `services/mcp-pool/wrangler.toml`
- Create: `services/mcp-pool/src/index.test.ts`

**Interfaces:**
- Consumes: `registerPreWired(pool, env)`.
- Produces: `GET /health`, `GET /ready`, `GET /capabilities`, `POST /invoke`.

- [ ] **Step 1: Write route tests**

Create tests that instantiate the Hono app and assert:

```ts
expect((await app.request('/register', { method: 'POST' }, env)).status).toBe(404);
expect((await app.request('/unregister', { method: 'POST' }, env)).status).toBe(404);
expect((await app.request('/tools/local_llm_health', {}, env)).status).toBe(404);
expect((await app.request('/ready', {}, env)).status).toBe(503);
```

Use an environment with no required service bindings for the readiness failure.

- [ ] **Step 2: Run the focused test and verify failure**

Run:

```bash
pnpm --filter @integratewise/mcp-pool test -- src/index.test.ts
```

Expected: tests fail because mutation/local routes exist and `/ready` is absent.

- [ ] **Step 3: Remove public mutation and local LLM routes**

Delete the `localLlmChatTool`/`localLlmHealthTool` import, `/register`, `/unregister`, `/tools/local_llm_chat`, and `/tools/local_llm_health` routes from `index.ts`.

- [ ] **Step 4: Add fail-closed readiness**

Export `REQUIRED_BINDINGS` from `registrations.ts`:

```ts
export const REQUIRED_BINDINGS = [
  'PROVIDER_MANAGEMENT',
  'INTEGRATION_MANAGEMENT',
  'TASK_MANAGEMENT',
  'SPINE',
] as const;
```

Add `missingRequiredBindings(env): string[]`, and implement `GET /ready` returning `503` with `{ success: false, error: 'required_bindings_missing', data: { missing } }` when any binding is absent.

- [ ] **Step 5: Make the Worker internal-only**

In `services/mcp-pool/wrangler.toml` add:

```toml
workers_dev = false
```

Add the missing `PROVIDER_MANAGEMENT` service binding in default/dev/prod sections targeting `integratewise-provider-management-mcp`.

- [ ] **Step 6: Run tests and typecheck**

```bash
pnpm --filter @integratewise/mcp-pool test
pnpm --filter @integratewise/mcp-pool typecheck
```

Expected: both pass.

- [ ] **Step 7: Commit**

```bash
git add services/mcp-pool

git commit -m "fix(mcp-pool): make control plane internal and fail closed"
```

### Task 2: Add Bounded Internal Invocation

**Files:**
- Modify: `services/mcp-pool/src/types.ts`
- Modify: `services/mcp-pool/src/invocation-router.ts`
- Create: `services/mcp-pool/src/invocation-router.test.ts`

**Interfaces:**
- Consumes: `InvocationRequest`, `CapabilityResolution`, Cloudflare `Fetcher`.
- Produces: `InvocationResult` with `code`, `targetService`, `correlationId`, and `durationMs`.

- [ ] **Step 1: Write invocation-router tests**

Cover:

```ts
expect(result).toMatchObject({ status: 'error', code: 'binding_unavailable' });
expect(result).toMatchObject({ status: 'error', code: 'downstream_timeout' });
expect(result).toMatchObject({ status: 'success', targetService: 'scoped-service' });
```

Use a never-resolving Fetcher plus fake timers for timeout coverage.

- [ ] **Step 2: Run the focused test and verify failure**

```bash
pnpm --filter @integratewise/mcp-pool test -- src/invocation-router.test.ts
```

Expected: failure because result codes and timeout handling do not exist.

- [ ] **Step 3: Extend result types**

Add:

```ts
export type InvocationErrorCode =
  | 'capability_not_found'
  | 'governance_denied'
  | 'binding_unavailable'
  | 'downstream_timeout'
  | 'downstream_error'
  | 'invalid_downstream_response';
```

Add optional `code`, `targetService`, and `correlationId` to `InvocationResult`.

- [ ] **Step 4: Implement timeout-aware fetch**

Use `AbortSignal.timeout(15_000)` on the internal request. Preserve `request.version`, propagate `x-correlation-id`, and classify non-retryable governance errors separately from downstream failures.

- [ ] **Step 5: Run tests and typecheck**

```bash
pnpm --filter @integratewise/mcp-pool test
pnpm --filter @integratewise/mcp-pool typecheck
```

Expected: pass.

- [ ] **Step 6: Commit**

```bash
git add services/mcp-pool/src

git commit -m "feat(mcp-pool): add bounded typed invocation routing"
```

### Task 3: Bind the Public Ingress to the Pool

**Files:**
- Create: `services/mcp-connector/src/pool-client.ts`
- Create: `services/mcp-connector/src/pool-client.test.ts`
- Modify: `services/mcp-connector/src/index.ts`
- Modify: `services/mcp-connector/src/continuity-bridge.ts`
- Modify: `services/mcp-connector/wrangler.toml`

**Interfaces:**
- Consumes: authenticated `ContinuityBridgeActor`, Pool service binding.
- Produces:

```ts
invokePoolCapability(env, actor, capability, args, options?): Promise<unknown>
listPoolCapabilities(env, actor): Promise<string[]>
```

- [ ] **Step 1: Write Pool client tests**

Assert the adapter sends:

```ts
{
  capability: 'capabilities.list',
  args: {},
  context: {
    tenantId: actor.tenant_id,
    userId: actor.user_id,
    correlationId: 'corr-1',
    plane: 'operational',
    isMachineClient: false,
  },
}
```

Assert missing binding throws `capability_control_plane_unavailable` and Pool governance errors preserve their code.

- [ ] **Step 2: Run the focused test and verify failure**

```bash
pnpm --filter @integratewise/mcp-connector test -- src/pool-client.test.ts
```

Expected: failure because `pool-client.ts` does not exist.

- [ ] **Step 3: Implement `pool-client.ts`**

Create the internal request using `env.MCP_POOL.fetch('http://mcp-pool/invoke', ...)`. Build identity solely from the authenticated actor. Do not accept tenant or user in `args`.

- [ ] **Step 4: Add the binding type and Wrangler bindings**

Add `MCP_POOL?: Fetcher` to the connector `Bindings` type. Add default/test/prod service bindings targeting `integratewise-mcp-pool`.

- [ ] **Step 5: Route capability discovery through the Pool**

Change `get_available_actions` to read the Pool capability list and filter it to the actor's permitted semantic actions. If the Pool is unavailable, return a typed degraded response rather than direct vendor capabilities.

- [ ] **Step 6: Route governed execution through the Pool**

Map approved internal operations through `invokePoolCapability`. Preserve the 19 public tool names and schemas. `prepare_action` remains non-executing and uses Pool discovery/resolution only.

- [ ] **Step 7: Run tests and typecheck**

```bash
pnpm --filter @integratewise/mcp-connector test
pnpm --filter @integratewise/mcp-connector typecheck
```

Expected: pass.

- [ ] **Step 8: Commit**

```bash
git add services/mcp-connector

git commit -m "feat(mcp-connector): route semantic ingress through MCP pool"
```

### Task 4: Generate a Remote-Only Codex Configuration

**Files:**
- Create: `config/codex/customer-zero.remote.toml`
- Create: `scripts/generate-codex-config.mjs`
- Create: `scripts/generate-codex-config.test.mjs`
- Modify: root `package.json`

**Interfaces:**
- Produces a Codex TOML containing exactly:

```toml
[mcp_servers.iw-mcp]
url = "https://mcp.integratewise.ai"
enabled = true
```

plus non-MCP Codex settings and trusted project entries.

- [ ] **Step 1: Write generator assertions**

Assert the output:

```js
assert.equal(serverSections.length, 1);
assert.match(output, /\[mcp_servers\.iw-mcp\]/);
assert.doesNotMatch(output, /^command\s*=/m);
assert.doesNotMatch(output, /filesystem|playwright|ollama|node_repl|127\.0\.0\.1|localhost/i);
```

- [ ] **Step 2: Run and verify failure**

```bash
node --test scripts/generate-codex-config.test.mjs
```

Expected: failure because the generator does not exist.

- [ ] **Step 3: Implement the template and generator**

Generate from the checked-in template. Never copy secrets. Preserve the model, approval, sandbox, display, plugin, and trusted-project settings independently from the MCP section.

- [ ] **Step 4: Add root scripts**

```json
{
  "codex:config:generate": "node scripts/generate-codex-config.mjs",
  "codex:config:test": "node --test scripts/generate-codex-config.test.mjs"
}
```

- [ ] **Step 5: Run tests**

```bash
pnpm codex:config:test
pnpm codex:config:generate -- --output /tmp/customer-zero-config.toml
```

Expected: one remote MCP server and no local command entries.

- [ ] **Step 6: Commit**

```bash
git add config/codex scripts package.json

git commit -m "fix(codex): use only the remote IntegrateWise MCP ingress"
```

### Task 5: Deployment and Contract Verification

**Files:**
- Modify: deployment workflow that deploys MCP services
- Modify: `docs/operations/CF_WORKERS_AUDIT.md`

**Interfaces:**
- Produces deployment order: provider management → integration/task/spine → pool → connector → gateway.

- [ ] **Step 1: Add deployment-order checks**

Ensure Provider Management MCP deploys before the Pool so the service binding is resolvable. Ensure the Pool deploys before MCP Connector.

- [ ] **Step 2: Run repository checks**

```bash
pnpm --filter @integratewise/mcp-pool test
pnpm --filter @integratewise/mcp-pool typecheck
pnpm --filter @integratewise/mcp-connector test
pnpm --filter @integratewise/mcp-connector typecheck
pnpm codex:config:test
```

Expected: all pass.

- [ ] **Step 3: Validate deployed contracts**

```bash
curl -fsS https://mcp.integratewise.ai/health
curl -fsS https://mcp.integratewise.ai/config/mcp-server
```

Then run authenticated MCP `tools/list`, one continuity read, and one `store_in_spine` proposal. Confirm there is no externally reachable Pool URL.

- [ ] **Step 4: Update the audit document**

Record exact deployed Worker names, binding targets, and validation timestamps. Do not claim deployment until the live checks succeed.

- [ ] **Step 5: Commit**

```bash
git add .github docs/operations/CF_WORKERS_AUDIT.md

git commit -m "ops: enforce MCP control-plane deployment order"
```

## Final Verification

```bash
pnpm --filter @integratewise/mcp-pool test
pnpm --filter @integratewise/mcp-pool typecheck
pnpm --filter @integratewise/mcp-connector test
pnpm --filter @integratewise/mcp-connector typecheck
pnpm codex:config:test
pnpm run check:architecture
```

Expected: all commands pass; Codex configuration exposes only `iw-mcp`; local and direct vendor MCP definitions are absent.
