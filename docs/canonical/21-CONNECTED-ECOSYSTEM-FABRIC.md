# Connected Ecosystem Fabric

**Status:** Canonical contract  
**Authority:** Founder Canon and canonical contracts in `docs/canonical/`  
**Date:** 2026-09-19

This contract defines how SpineWorkspace treats every MCP server, connector,
plugin, skill, agent, workflow, automation, tool, and host-provided capability
source: **one logical Connected Ecosystem over many authoritative registries —
not one giant always-connected runtime.**

> **Discover broadly. Persist once. Deduplicate semantically. Preserve
> authentication and existing bindings. Keep capabilities dormant by default.
> Resolve and activate only what the current Work requires. Never require every
> MCP, connector, Skill, Agent or Plugin to be connected everywhere.**

Shorter form: **Persist everything known. Load only what is needed.**

## Ecosystem lifecycle

```text
EXTERNAL / HOST ECOSYSTEM
MCP · Connector · Plugin · Skill · Agent · Workflow · Tool
                    │
                    ▼
                 DISCOVER      inspect manifest / tools / resources / capabilities
                    │
                    ▼
                   AUTH        establish ownership, tenant, scopes, grants
                    │
                    ▼
                NORMALIZE      vendor-specific → IW semantics
                    │
                    ▼
                 DEDUPE        identity + semantics; never delete valid bindings
                    │
                    ▼
                 PERSIST       Connected Ecosystem registry / graph
                    │
                    ▼
                 DORMANT       not loaded by default
                    │
                    ▼ relevant to Work?
                 RESOLVE       One Auth + scopes + health + policy + tenant binding
                    │
                    ▼
                 ACTIVATE      for this Work / session / workflow
                    │
                    ▼
             CapabilityIntent → Govern → Execution Engine → Execute / Observe
                    │
                    ▼
               Reconcile → Spine
```

## Persisted does not mean connected

Lifecycle state and activation state are separate axes.

```text
registered · configured · authenticated · available · degraded
revoked · disabled · unreachable · deprecated
```

```text
dormant · eligible · active
```

A binding can be `registered + authenticated + available + dormant` until Work
requires a capability it provides; it returns to dormant afterward. Fifty MCPs
do not sit inside every agent's tool list.

## Discovery is additive and idempotent

Deduplication applies to identity and semantics — never by deleting valid
alternative bindings.

```text
SOURCE DUPLICATE    same endpoint + same tenant + same integration identity
                    → one connection
MANIFEST DUPLICATE  same plugin/skill/agent ID + same version
                    → one registry entry
CAPABILITY DUPLICATE different tools describing equivalent business action
                    → map both to one semantic capability
EVIDENCE DUPLICATE  same discovered source/tool/version already observed
                    → update freshness/health, don't recreate
```

Multiple providers satisfying one semantic capability are **alternative
bindings**, not duplicates:

```text
crm.account.update
    ├── salesforce_update_account
    ├── hubspot_update_company
    └── attio_update_record
```

## Authentication is preserved

Rediscovery must never force re-authentication. Persist:

```text
connection_id · tenant_id · workspace_id · source_id · auth_owner
credential_binding_ref · authorization_status · granted_scopes
expiry metadata · health · last_verified
```

Never raw credentials in the ecosystem graph. On rediscovery:

```text
existing valid binding? → reuse
scope changed?          → request incremental authorization
revoked?                → mark revoked; never silently reconnect
```

One Auth governs the SpineWorkspace principal; external provider authorization
remains a separate governed connection binding:

```text
ONE USER AUTH + MANY GOVERNED CONNECTION BINDINGS
```

## Canonical component responsibilities

| Component | Canonical responsibility |
| --- | --- |
| One Auth | Who are you, which tenant/workspace, what may you access |
| Connector | Connection to an external system/provider |
| MCP | Standard protocol for exposing/invoking tools/resources |
| Tool | Concrete callable operation |
| Capability | Semantic statement of what can be done |
| Skill | Reusable knowledge for how to accomplish a task |
| Agent | Responsibility-bearing AI worker |
| Twin | User-facing coordinator |
| Workflow | Defined multi-step execution/process |
| Automation | Trigger + conditions that start Work/workflow/skill |
| Plugin | Installable bundle of ecosystem pieces |
| Memory | Continuity carried across work/time |
| Storage | Physical persistence mechanism |
| Spine Tools | Governed APIs/tools for interacting with Spine |
| Spine Fabric | Business context, truth, Work, relationships, continuity |
| Capability Fabric | Resolves semantic intent to usable runtime capability |

> Capability defines WHAT. Skill defines HOW. MCP provides ACCESS. Plugin
> provides PACKAGING. Workflow defines SEQUENCE. Automation defines WHEN.
> Agent defines WHO. One Auth defines WHO MAY. Memory defines WHAT CARRIES
> FORWARD. Storage defines WHERE BYTES/STATE LIVE. Spine defines WHAT IS TRUE.

## Perplexity: ecosystem center, not authority

Perplexity MCP is the **Connected Ecosystem Command Center**: it discovers,
indexes, composes, activates, and delegates across MCP servers, tools,
capabilities, Skills, Agents, Plugins, Workflows, Automations, and Spine Tools.

Its ingestion loop is `DISCOVER → IDENTIFY → AUTH STATUS → NORMALIZE → DEDUPE
→ MAP CAPABILITIES → PERSIST → HEALTH CHECK → DORMANT/ELIGIBLE` — never
`DISCOVER → CONNECT EVERYTHING → LOAD EVERYTHING`.

It does **not** own identity, business truth, credentials, policy, memory
authority, or consequential execution.

```text
Perplexity decides:          What is available and relevant?
Spine decides:               What is true?
One Auth decides:            Who is this?
Capability Resolver decides: How can this intent be fulfilled?
Govern decides:              May this happen?
Execution Engine decides:              How is the authorized action executed?
Reconcile decides:           Did it actually happen?
```

Perplexity consumes the ecosystem as **registries/projections** — one logical
catalog over many authoritative registries — and reaches memory only through
authorized context assembly, never direct store access.

Separately, **Perplexity Web via OmniRoute** is a cognitive/model provider
plane (`source_kind: host-session`, `trust_tier: customer-zero/experimental`,
`auth_mode: browser-session`, `tool_calling: false`, `refresh_mode:
explicit-resync`). It is reasoning/search/synthesis capacity only — action
still goes through the capability path. The two Perplexity integrations must
not be collapsed.

## Host Connected Environment — canonical onboarding narrative

> **A Host Connected Environment is an individual AI or execution host operating with its complete discovered estate of agents, tools, MCP servers, plugins, skills, applications, provider connections, and native capabilities, with IW Spine MCP and Spine Tools connected into that same environment to provide governed Business Context and continuity—where humans and AI agents share Work and memory, resulting in business goals moving forward.**

Canonical shorthand:

```text
HOST CONNECTED ENVIRONMENT
=
HOST CAPABILITY ESTATE
+
IW SPINE BUSINESS CONTEXT
+
CONTINUITY
+
SHARED HUMAN–AI WORK
→
BUSINESS GOALS MOVE FORWARD
```

This definition is host-local: each host independently discovers and uses its own connected estate. It does not require a host-to-host mesh. The Spine contributes governed Business Context and continuity; the host retains its native reasoning and execution environment.

## Host-connected bindings

A `HostConnectedBinding` can point to any host-owned capability source — MCP
server, API, connector runtime, tool, agent, skill provider, workflow engine,
or automation surface — and is translated into capabilities before product
logic sees it.

## Agent execution model: config + code mode, not commands

MCP calls, tool calls, and skill calls are **agent/runtime decisions driven by
configuration and runtime policy** — not `/commands`.

```text
User / Event / Work
        ↓
      Agent          config: skills · capabilities · mcp_policy · execution · memory
        ↓
   CODE MODE         semantic composition
        ↓
 Skill Call / Tool Call / MCP Call
        ↓
CapabilityIntent → Resolver → One Auth/scopes/binding/health → Govern → Execution Engine
```

Agents invoke **semantic contracts** (`crm.account.read`,
`sales.renewal-review`). The Resolver knows MCP topology; agents do not select
servers directly. Skills are first-class runtime objects
(`skill.search/describe/invoke`) that compose capabilities internally under
the same governance.

Slash commands may exist as optional human UX aliases resolving into the same
runtime contract. They are never runtime authority.

## Unified resolution law

```text
MCP · Plugin · Tool · Skill · Agent · Workflow · Automation · Host Connection
        ↓
   CAPABILITY GRAPH → CapabilityIntent → Policy → Resolver
        ↓
 Govern → Execution Engine → Execution Source → Observe / Reconcile → Spine
```

## Frozen laws

1. **Humans express intent. Agents decide what intelligence and capabilities
   are required. Agent configuration constrains what is available. Code Mode
   composes Skills and semantic capabilities. Capability Resolver chooses
   MCPs, connectors, host tools, or IW-native implementations. One Auth and
   Governance determine what is permitted. Slash commands are optional UX
   aliases only and never runtime authority.**
2. **Perplexity discovers and composes. One Auth establishes authority. Spine
   provides context and truth. Memory provides continuity. Skills provide
   methods. Agents provide responsibility. Workflows provide sequence.
   Automations provide triggers. Plugins provide packaging. MCP and
   Connectors provide access. Capabilities provide semantic abstraction.
   Govern and Execution Engine authorize and execute. Observe/Reconcile prove
   outcomes.**
3. **Storage = where. Memory = what should be remembered. Spine = what is
   operationally true.** These never collapse.
