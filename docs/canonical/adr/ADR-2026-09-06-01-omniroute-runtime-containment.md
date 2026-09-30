# ADR-2026-09-06-01 — OmniRoute runtime containment

**Status:** SUPERSEDED — 2026-09-06 by
[ADR-2026-09-06-02](./ADR-2026-09-06-02-spineworkspace-runtime-fork-vendored-omniroute.md)
(SpineWorkspace Runtime: vendored OmniRoute fork)

> Containment was correct while the fork was unfunded. The founder subsequently committed to the
> fork preconditions listed under "Alternatives considered" below, so the vendored-fork option was
> taken and this ADR no longer describes the target. The evidence in the Context section remains
> valid and is the reason the fork — not a repoint of upstream — is the accepted path.

## Context

A proposal was raised to make OmniRoute the single AI/agent runtime and the single MCP surface:
load the SpineWorkspace capability bundle (Spine tools, agents, skills, workflows, cognitive
adapters, governance) into OmniRoute and repoint `mcp.spineworkspace.com` at that runtime.

Investigation of the installed OmniRoute (v3.8.49) established four facts:

1. **Third-party ownership.** `package.json` → author `diegosouzapw`, repository
   `github.com/diegosouzapw/OmniRoute`, MIT, homepage `omniroute.online`. It is not an
   SpineWorkspace product.
2. **No third-party MCP composition.** Its MCP surface exposes only its own code-defined
   `omniroute_*` tools (≈37–42: routing, combos, quota, cost, cache, compression/CCR, oneproxy,
   agent-skills, web search/fetch). The bundled OpenAPI contains no MCP aggregation/registration
   path. The only extension points are **OmniSkills** (inbound sandboxed executables injected
   into LLM requests — different semantics from MCP tools) and **AgentSkills** (outbound SKILL.md
   that teaches an external agent to drive OmniRoute). Composing IW tools into its public tool
   surface is upstream engineering, not configuration.
3. **Single-tenant runtime.** Local gateway on `localhost:20128` backed by local
   `storage.sqlite`. Spine is multi-tenant (`tenant_id` throughout).
4. **Perimeter conflation.** A single public surface would place customer business-context
   operations beside infrastructure controls (`omniroute_cache_flush`,
   `omniroute_set_budget_guard`, `omniroute_switch_combo`).

## Decision

**`iw-mcp` remains the SpineWorkspace-owned public MCP product surface. OmniRoute is an internal,
optional, replaceable model/runtime dependency accessed through an SpineWorkspace-owned adapter.**

```
mcp.spineworkspace.com  →  IW-owned iw-mcp gateway  →  Spine APIs / governed capability layer
OmniRoute             →  internal AI interaction fabric, behind an adapter, not the perimeter
```

Invariant: **OmniRoute may consume Spine context. Spine must not depend on OmniRoute to be the
product.**

### OmniRoute may own (behind an adapter)

Provider/model selection, fallback, cost/latency routing; model invocation; provider credentials;
runtime traces, route telemetry, cost signals; derived summaries and compression output
(explicitly non-canonical); local developer experimentation and internal agent trials.

### OmniRoute must not own

Customer authentication or tenant isolation; public MCP discovery and authorization; SpineWorkspace
tool-registration contracts; canonical business memory or continuity; approval-gated writes;
governance and audit records; durable workflow state; organizational entities, relationships,
decisions or work history; the DNS/edge contract for `mcp.spineworkspace.com`.

### Runtime state is derived, never authoritative

Artifacts imported from OmniRoute normalize into the Spine as `RuntimeTelemetry`,
`ExecutionTrace`, `ModelRouteProfile`, `DerivedMemory`, or `ContextArtifact`, each labelled
`authority: runtime-derived`, with source lineage and an expiry/revalidation policy. They never
outrank verified source-system facts.

### Adapter boundary

The orchestrator calls a provider-neutral interface, never OmniRoute directly across the codebase:

```
SpineWorkspace Orchestrator → Model Runtime Interface
                               ├── OmniRouteAdapter
                               ├── DirectProviderAdapter
                               └── FutureRuntimeAdapter
```

## Alternatives considered

- **One runtime / one MCP (OmniRoute hosts the IW bundle; `mcp.spineworkspace.com` → OmniRoute)** —
  **REJECTED pending a deliberate vendor/fork decision.** It conflates operational simplification
  with ownership and product-boundary simplification. Blocked by all four facts above.
- **Fork/vendor OmniRoute as the IW product runtime** — deferred; legitimate but a platform
  investment, not a migration. Requires: IW-owned fork and release process; a native MCP
  extension/registration contract; multi-tenancy with tenant-aware persistence, isolation, quotas
  and scoped authorization; separation of public customer tools from runtime/admin tools; audit,
  approval, observability, versioning; committed security patching and incident-response
  ownership. Only after those are funded and implemented could
  `mcp.spineworkspace.com → IW-owned OmniRoute fork` be sound.

## Consequences

- The public contract at `mcp.spineworkspace.com` terminates at an IW-controlled service and retains
  `SPINEWORKSPACE_MCP_TOKEN` / OAuth / Cloudflare Access, tenant claims, policy evaluation and
  audit generation. OmniRoute administration/infrastructure tools are never exposed through it.
- **Anti-duplication still binds.** No second model router, provider registry, generic MCP pool,
  generic agent runtime, or generic memory/routing infrastructure inside SpineWorkspace. Existing
  duplicate generic plumbing is retired rather than extended — notably the session/event store in
  `services/continuity/src/types.ts` (`session_containers`, `session_events`,
  `continuity_checkpoints`), which duplicates OmniRoute's runtime context/memory plane.
- Remaining IW engineering concentrates on the differentiators: business continuity, business
  situation assembly, Spine semantics, entity resolution, governance, and domain workflows.
- Supersedes nothing; reinforces the existing separation doctrine. The rejected one-runtime
  proposal is recorded here rather than merged into canonical doctrine.

## Implementation priorities

**P0 — preserve the public boundary.** Keep `mcp.spineworkspace.com` terminating at IW-owned
`iw-mcp`; document OmniRoute as an internal dependency explicitly prohibited from becoming the
canonical persistence, identity, policy or MCP product layer.

**P0 — surface business continuity.** `services/continuity/src/continuity-assembler.ts` already
provides `assembleContinuity()` and a `ContinuityBundle`
(`scopes{org,team,role,personal}`, `businessContext`, `entityBusinessContext`, `twinContext`,
`activationThresholds`) with tests, but no MCP tool exposes it and it does not yet meet the
business-continuity contract. Extend — do not rebuild, and do not treat session-memory containers
as organizational continuity — then expose `spine.get_continuity_bundle` returning at least:
`scope{tenant_id, workspace_id, project_id, entity_refs}`, `current_state`, `what_changed`,
`decisions`, `unresolved_items`, `active_work`, `pending_actions`, `relevant_relationships`,
`constraints_and_policies`, `recommended_next_context`, `sources`, `as_of`.

**P1 — enforce governed actions.** Expose `spine.propose_action`, `spine.request_approval`,
`spine.execute_approved_action`, `spine.record_outcome`, `spine.verify_outcome`. No external
mutation from an arbitrary agent tool call. Every write carries an idempotency key, actor
identity, tenant, policy decision, approval evidence where required, execution record and
result/provenance. Tool output distinguishes `proposed`, `awaiting_approval`, `approved`,
`executed`, `failed`, `reconciled`. This closes the current hole where `iw_memory_write` /
`iw_kb_write` bypass propose → approve → execute.

**P1 — entity and work surface.** `spine.resolve_entity`, `spine.get_entity_360`,
`spine.get_relationships` (populate/traverse the `BridgeKeys` defined in
`packages/spine-schema/src/account-anchor.ts`), plus `spine.get_active_work`.

**P1 — OmniRoute by adapter.** One controlled bridge: `invokeModel`, `selectRoute`, `getTelemetry`,
`deriveWorkingSummary`, `importCapabilityMetadata`.

**P2 — agent federation.** IW-owned specialist agents registered via A2A with IW-controlled agent
cards, tenant policy, capability authorization and task audit. OmniRoute-hosted internal agents
participate only as remote collaborators, never as embedded owners of product capability.
