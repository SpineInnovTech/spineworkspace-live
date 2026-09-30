# ADR-2026-09-19-01 — Hermes Agent is the initial Twin runtime

**Status:** ACCEPTED — Founder decision, 2026-09-19

## Context

SpineWorkspace has one Human↔AI coordination surface: the **Twin**. The Twin is a persistent product identity, not a model, provider, tool, MCP server, or specialist agent.

The platform already has a Cloudflare-native `TwinAgent` and an older SpineWorkspace service named `services/hermes` that coordinates approved execution. Separately, **Hermes Agent** provides a mature agent runtime with persistent sessions, memory, skills, delegation, MCP, plugins, toolsets, cron, checkpoints, and a machine-readable API surface.

The founder decision is to use **Hermes Agent as the initial Twin runtime**, grounded in SpineWorkspace doctrines, canon, Business Context, Work, and continuity. Models remain hidden implementation-level compute and are not selected by the user.

## Decision

### 1. One Human↔AI surface

```text
Human ↔ Twin
```

The Twin is the sole user-facing AI coordinator. Role/domain/specialist agents remain behind the Twin. Delegation goes out through the Twin and results converge back to the Twin.

### 2. Initial Twin runtime

```text
Twin product identity
        ↓
Hermes Agent runtime
        +
SpineWorkspace doctrines/canon
        +
Business Context + Work
        +
Continuity
        +
Authorized Agent Fleet
        +
Connected Ecosystem
```

Hermes Agent is the initial implementation of the Twin runtime. It does not become the permanent product identity and may be replaced without changing the Twin contract.

### 3. Models are not a product surface

No normal SpineWorkspace surface exposes a model picker for Twin or delegated agents. Cognitive compute is selected automatically beneath the runtime according to capability, policy, availability, latency, cost, privacy, and context requirements.

Hermes provider/model facilities are implementation mechanisms only. Where possible, Hermes should use the SpineWorkspace model-routing boundary through an OpenAI-compatible OmniRoute endpoint rather than becoming a second independent product-level router.

### 4. Configuration Agent learns Hermes as a runtime capability profile

The Configuration Agent is silent and non-authoritative. It learns a normalized, non-secret capability snapshot from host-connected discovery and compiles desired Twin runtime configuration.

It MUST NOT store provider credentials, session cookies, API keys, raw OAuth tokens, or model choices as user-facing configuration.

It evaluates:
- identity/context surfaces;
- sessions and session search;
- persistent memory;
- skills and auto-load;
- toolsets;
- subagent delegation;
- MCP connectivity;
- plugins;
- scheduled work;
- checkpoints;
- API capability discovery;
- continuity readiness.

It emits readiness as **READY / PARTIAL / BLOCKED** and a desired runtime profile. Activation remains a separate concern.

### 5. Hermes continuity is evidence, not automatic Spine truth

Hermes session history is a continuity source.

The preservation path is:

```text
Hermes sessions/state
  → read-only preservation
  → normalize + dedupe + identity bind
  → classify/extract continuity
  → governed memory promotion
  → reconciled operational facts may enter Spine
```

Historical sessions, messages, tool calls, summaries, and learned memory MUST NOT be bulk-promoted into canonical Spine truth and MUST NOT all be injected into an active prompt.

### 6. SpineWorkspace authority boundaries remain intact

Hermes may reason, delegate, use skills, call read capabilities, and propose actions. Consequential action still follows SpineWorkspace authority and closure:

```text
Twin / Agent
  → CapabilityIntent
  → Capability Fabric
  → One Auth / policy
  → Governance / approval
  → governed execution runtime
  → MCP / Connector / Tool / API
  → Observe
  → Reconcile
  → Spine
  → Twin
  → Human
```

No Hermes feature, plugin, skill, terminal, browser, MCP, or delegated agent may bypass these boundaries.

### 7. Naming collision

The repository's existing `services/hermes` is an **execution coordinator**, not Hermes Agent.

From this ADR forward:

- **Hermes Agent** = initial Twin runtime.
- **Governed Execution Runtime** = canonical architectural name for the older execution-plane responsibility currently implemented by `services/hermes`.
- Existing code paths may retain the `services/hermes` directory/service name temporarily for compatibility, but new product/canonical documentation MUST NOT use “Hermes” alone for the execution plane.

A mechanical service rename is a separate migration and is not performed by this ADR.

### 8. Transition rule

The existing Cloudflare `TwinAgent` becomes a **legacy/fallback implementation during cutover**. It must not evolve into a parallel user-facing Twin once Hermes Agent is verified.

Cutover requires:
1. Hermes runtime discovery is reachable through a host-connected binding.
2. Required Hermes capabilities are runtime-verified, not merely documented.
3. Existing Hermes sessions are preserved before mutation.
4. IW doctrines/canon and Twin identity are loaded.
5. One Auth and tenant/workspace context reach the runtime.
6. Connected Ecosystem capabilities are available through governed semantic bindings.
7. Consequential writes are proven through Governance → execution → Observe/Reconcile.
8. Twin responses and delegated-agent results return through the same human-facing Twin channel.

## Consequences

- Product UX becomes simpler: the user works with the Twin, not models or agent selectors.
- Hermes' mature runtime primitives are reused instead of rebuilt.
- The Configuration Agent becomes the compiler of runtime desired state, not another AI assistant.
- Session continuity can be preserved without treating chat history as truth.
- Existing execution-plane safety separation remains intact.
- A temporary dual-runtime implementation may exist only for migration/fallback; it is not a product architecture.
