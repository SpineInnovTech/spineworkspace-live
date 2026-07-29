# Remote MCP Pool Control Plane Design

**Status:** Approved by the frozen Customer Zero architecture decision: one remote `iw-mcp` ingress; MCP Pool internal.

## Goal

Make `https://mcp.integratewise.ai` the only MCP endpoint configured by clients. The public MCP Connector authenticates the actor and exposes the fixed 19-tool semantic contract. It delegates internal capability execution to the MCP Pool through a Cloudflare service binding. No MCP provider, filesystem server, memory server, local LLM, browser helper, or vendor MCP is launched by the client configuration.

## Boundary

```text
Codex / Claude / ChatGPT / Perplexity
              |
              | MCP + OAuth
              v
https://mcp.integratewise.ai
  MCP Connector / IW-Spine-Network
  - authenticates actor
  - resolves tenant and user
  - exposes exactly 19 semantic tools
  - maps semantic intent to internal capability names
              |
              | Cloudflare service binding: MCP_POOL
              v
integratewise-mcp-pool
  - deterministic service registry
  - capability/version resolution
  - tenant, user, plane, machine-client governance
  - health, timeout, and invocation routing
              |
              | Cloudflare service bindings only
              v
Provider Management MCP / Integration Management MCP /
Task Management MCP / Spine and approved internal runtimes
```

## Decisions

1. **One external MCP surface.** Client configuration contains one server named `iw-mcp` with URL `https://mcp.integratewise.ai`.
2. **No local bridge process.** The Node bridge script and all stdio MCP commands are removed from the generated Codex configuration.
3. **No direct vendor MCP fan-out.** GitHub, Cloudflare, Coda, Google, Apollo, Attio and other provider MCP endpoints are not listed in client configuration. Provider access is represented as governed internal capabilities.
4. **Pool is internal.** `integratewise-mcp-pool` has `workers_dev = false` and no public route. It is reachable only through Cloudflare service bindings.
5. **Static registration for V1.** The shipped internal MCP manifests are deterministic code registrations. Public `/register` and `/unregister` mutation routes are removed. Dynamic connector lifecycle remains owned by Provider Management MCP and Integration Management MCP.
6. **No local LLM in the Pool.** Local Ollama routes and imports are removed. Model routing belongs to the intelligence/model gateway plane.
7. **Fail closed.** Pool startup/readiness fails when required service bindings are missing. Optional registrations must be explicitly marked optional.
8. **Identity propagation.** The MCP Connector creates the invocation context from the authenticated actor. Tenant and user identifiers are never accepted from MCP tool arguments.
9. **Transport contract.** Internal capability calls use `POST /invoke` with `{ capability, version?, args, context }`. The Pool forwards to internal MCP workers over service bindings.
10. **Operational controls.** Health checks use bounded timeouts. Invocation results include correlation ID, target service, and duration without exposing secrets.

## Required Registrations

- `PROVIDER_MANAGEMENT` → `integratewise-provider-management-mcp`
- `INTEGRATION_MANAGEMENT` → `integratewise-integration-management-mcp-prod`
- `TASK_MANAGEMENT` → `integratewise-task-management`
- `SPINE` → `integratewise-spine`, scoped to `iw-customer-zero` until external promotion gates are met

## Public-to-Internal Mapping

The 19 public semantic tools remain stable. Only tools that require an internal capability invoke the Pool. Read-only context assembly may continue to use existing continuity bindings while those capabilities are migrated. Governed execution tools must route through the Pool before reaching Provider Management, Integration Management, Task Management, or Spine.

Initial mappings:

- `store_in_spine` → `spine.memory.propose` or the existing governed Spine proposal capability
- `prepare_action` → capability resolution only; no execution
- `approve_action` → governed proposal approval capability
- `get_available_actions` → Pool capability discovery filtered by actor scope
- `get_relevant_knowledge`, `ask_twin`, and `assign_twin` remain semantic facade operations until their canonical internal capability contracts are registered

No public tool name is changed by this work.

## Error Handling

- Missing `MCP_POOL` binding at the public ingress: return `503 capability_control_plane_unavailable`.
- Missing required downstream Pool binding: readiness returns `503`; invocation returns a typed routing error.
- Governance denial: return a typed `403`-class result to the ingress; do not retry.
- Downstream timeout or 5xx: mark service degraded, return a bounded error, and do not fall back to a direct vendor endpoint.
- Unknown capability or version: return deterministic `capability_not_found`.

## Testing

- Registry tests prove tenant/user/plane enforcement and deterministic resolution.
- Worker route tests prove `/register`, `/unregister`, and local LLM routes are absent.
- Readiness tests prove missing required bindings fail closed.
- MCP Connector tests prove actor identity is used to construct Pool invocation context.
- Configuration test proves the generated Codex config has exactly one MCP server and no `command =` MCP entries.

## Deployment Order

1. Deploy Provider Management MCP.
2. Deploy Integration Management MCP, Task Management MCP, and Spine if not already present.
3. Deploy MCP Pool with all required service bindings.
4. Deploy MCP Connector with `MCP_POOL` service binding.
5. Deploy Gateway after verifying its existing `MCP_POOL` binding.
6. Validate `https://mcp.integratewise.ai/health`, tools/list, one read invocation, and one governed write proposal.

## Out of Scope

- Exposing raw vendor MCP tools to clients.
- Local filesystem, local memory, Playwright, Docker, Ollama, or Node REPL MCP subprocesses.
- Adding new public tools beyond the frozen 19-tool contract.
- Moving model inference into the MCP Pool.
