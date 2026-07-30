# Capability Resolver & Agent Mesh — Customer Zero

> **Status:** Design spec. Composes existing fragments into the missing
> resolution + communication layer. Introduces **no new platform concept** —
> it wires together the Capability Fabric, Handoff, Spine, and Memory that are
> already frozen. [`ARCHITECTURE_LOCK.md`](ARCHITECTURE_LOCK.md) wins on conflict.
> Companion to [`ALIGNMENT_DECISIONS_2026-07-29.md`](ALIGNMENT_DECISIONS_2026-07-29.md) (D2/D3).

## The missing point

Customer Zero needs **one MCP call + Spine to reach everything**. The pieces
exist but are not connected by a resolver:

| Piece            | Where it is today                                                                                                               | What it does                                               | What's missing                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Routing resolver | `services/mcp-pool/src/registry.ts` (`resolveWithGovernance`) → `invocation-router.ts`                                          | Resolves a capability name → `targetBinding`, governed     | Only routes to internal **service bindings**; no intent resolution, no remote upstreams |
| Handoff (A2A)    | `packages/handoff-adapters/` (`HandoffPackage`, `DispatchTarget`) + `coordination.ts` in `agent-registry` / `twin-orchestrator` | Serializes/dispatches an agent-to-agent handoff            | Not driven by the resolver; no capability lookup for "who can do this"                  |
| MCP cache        | `services/mcp-connector/src/agent/spine-cache.ts` (`putAgentContext`/`getAgentContext`)                                         | Operational agent context (D1 `integratewise-spine-cache`) | Resolver does not read it for context                                                   |
| Agent memory     | `packages/hermes-spine-memory/` (`MemoryScope`, namespaces, continuity-objects)                                                 | Scoped operational/canonical memory + promotion            | Resolver does not consult memory to bias resolution                                     |

**The Capability Resolver is the brain that joins them.**

## What the Capability Resolver is

A single resolution service (extend `mcp-pool`, do not fork) that, given an
**intent + context**, returns a **governed, ranked resolution** of _who or what
can serve it_ — across three target kinds — reading the MCP cache and agent
memory for context, and emitting the right **communication primitive**.

```
Intent + Context (tenant, actor, focus entity)
        │
        ▼
┌─────────────────────────────────────────────────────────┐
│  CAPABILITY RESOLVER  (services/mcp-pool)                 │
│  1. Load context   → spine-cache (MCP cache)             │
│  2. Bias by memory → hermes-spine-memory (scoped)        │
│  3. Match intent   → capability registry (three kinds)  │
│  4. Govern         → resolveWithGovernance (hard gate)  │
│  5. Version        → version-resolver                    │
└─────────────────────────────────────────────────────────┘
        │ resolution.kind
   ┌────┴─────────────┬────────────────────┐
   ▼                  ▼                     ▼
binding            remote-upstream       agent
(internal MCP)     (Playwright,          (handoff-adapters
 via Fetcher        AgentMail, …)         → HandoffPackage)
```

### Three resolvable target kinds (registry extension)

Extend `Registration` in `services/mcp-pool/src/types.ts` from one kind to three:

1. **`binding`** — internal Cloudflare Worker MCP (today's only kind): Provider
   Management, Integration Management, Task Management (the 55 pool capabilities).
2. **`remote-upstream`** — external MCP server: `{ transport: "streamable-http",
url, auth }`, tenant-scoped credentials, tool namespace (`playwright.*`,
   `agentmail.*`). This is the federation gap.
3. **`agent`** — another agent, reached via a **HandoffPackage** dispatched
   through `packages/handoff-adapters`. This is agent-to-agent.

### The two communication modes fall out of resolution

- **Tool → tool**: a resolved capability's output becomes the next intent; the
  resolver chains invocations through the router, each independently governed.
  Spine holds the intermediate state so tools never call each other directly.
- **Agent → agent (A2A)**: when resolution.kind = `agent`, the resolver builds a
  `HandoffPackage` (context bundle + intent + provenance) and dispatches it via a
  `HandoffAdapter` to the target agent — governed, audited, idempotent
  (`handoff-adapters/idempotency.ts`).

### Governance stays a hard gate

Every resolution passes `resolveWithGovernance`. Agent-to-agent and tool-to-tool
communication do **not** bypass it: no approval token → no external mutation.
The Twin still never acts without approval; A2A handoffs that would mutate
externally require `prepare_action` → `approve_action`.

### Public boundary is unchanged

All of this lives in the **internal MCP Pool (Customer Zero / Platform only)**.
The public surface stays the **19 IW Spine Tools**; they _route through_ the
resolver. The Pool grows without bound; the public contract does not.

## Execution slices

1. Registry: add `kind` + `remote-upstream` / `agent` variants to
   `types.ts` / `registrations.ts` (keep `binding` behavior identical).
2. Router: add remote-fetch and handoff-dispatch paths beside the binding path
   in `invocation-router.ts`; health-check remotes in `health-monitor.ts`.
3. Resolver context: read `spine-cache` + `hermes-spine-memory` before matching.
4. Wire one `remote-upstream` (reference) and one `agent` handoff end to end.
5. Everything tenant/actor-scoped; emit governance + audit events.

---

## Appendix — Customer Zero connector lifecycle inventory

Connectors IntegrateWise needs to operate **IntegrateWise as a complete
organization**, mapped to the org lifecycle. `[C]` = in `marketplace/index.json`
today (23); `[F]` = future/mentioned, to add. `MCP` = true MCP server
(remote-upstream); everything else attaches via the **connector** path.

| Lifecycle stage                | Connectors / tools                                                                            |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| **Foundation / infra**         | Cloudflare `[F]`, GitHub `[C]`, GitLab `[C]`, DNS/domain                                      |
| **Identity / auth**            | Clerk `[F]`, Descope `[F]`                                                                    |
| **Engineering / build**        | GitHub `[C]`, Jira `[C]`, Confluence `[C]`, Linear `[F]`, **Playwright MCP** `[F]`, CI        |
| **Data / warehouse**           | Neon (canonical), Snowflake `[C]`, BigQuery `[C]`, Postgres `[C]`, MySQL `[C]`                |
| **Collaboration / docs**       | Slack `[C]`, Notion `[C]`, Coda `[C]`, Google Drive `[C]`, Google Calendar `[C]`, Gmail `[F]` |
| **Sales / GTM**                | Apollo `[F]`, HubSpot `[C]`, Salesforce `[C]`, Stripe `[C]` (billing)                         |
| **Marketing**                  | Resend `[F]` (email), web analytics `[F]`                                                     |
| **Customer success / support** | Zendesk `[C]`, Intercom `[C]`, Freshdesk `[F]`                                                |
| **Ops / project mgmt**         | Asana `[C]`, Monday `[C]`, internal Task Management MCP                                       |
| **Cognitive / AI**             | OpenAI `[C]`, Anthropic `[C]`, Perplexity `[C]`, OpenRouter `[F]`, local Ollama `[F]`         |
| **Agent tooling (MCP)**        | **AgentMail MCP** `[F]`, **Playwright MCP** `[F]`, browser automation                         |

**Attach rule (from `ALIGNMENT_DECISIONS` D3):** SaaS software (Apollo, Freshdesk,
HubSpot…) attaches via the **connector** path (`connections.invoke`); true MCP
servers (Playwright, AgentMail) attach via the **remote-upstream** path defined
above. Both become reachable through one Pool + Spine, tenant-scoped, never public.

> Next inventory step: promote each `[F]` into `marketplace/index.json` with its
> attach kind (connector vs remote-upstream) and lifecycle stage, so the Customer
> Zero catalog reflects the full operating org.
