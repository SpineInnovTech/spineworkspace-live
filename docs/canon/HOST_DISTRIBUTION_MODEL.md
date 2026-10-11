# Host Distribution Model — How the Product Ships and Where It Runs

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`. Records the
founder-stated distribution model (2026-09-17); runtime conformance is
unproven. Capability federation semantics are owned by
`docs/canonical/09-CAPABILITY-FABRIC-AND-ADK.md` and ADR-2026-09-11-01 —
this document describes _packaging and placement_, not a second capability
model.
**Answers:** _"How does the product reach a user, and where does it run?"_

---

## Distribution: Plugin Marketplace

**Spine Network** is the one customer-visible MCP/plugin product, packaged for
compatible host and MCP marketplaces. IW Spine Tools and IW Continuity Bridge
are internal capability groups **within** Spine Network, not separately
required marketplace installations. The 29 public semantic tools currently
serve the remote MCP surface; governed cross-host continuity and ADK or
orchestration operations may expand the public catalog only after certified
boundary checks. See ADR-2026-10-10-01.

Activation flow:

```text
Spine Network published in a supported host/MCP marketplace
  → user/admin installs the plugin
  → the predeployed backend resolves or provisions a logical tenant
  → One Auth verifies actor, consent, tenant, workspace and entitlements
  → My Work appears in the host-supported UI or web Workbench
  → HCE discovery and capability hydration continue in background
```

### User journeys (target)

| Person | Entry | Backend | UI landing |
| ------ | ----- | ------- | ---------- |
| **New external user** | Spine Network install or marketing return from a host | One Auth + `MarketplaceInstallation` + authorized logical tenant provisioning | My Work once identity and membership are ready; discovery continues asynchronously |
| **Returning customer** | Host auth (One Access session) | Session resolves tenant; skip provisioning | `/workspace` (or deep `next` link) |

BFF entrypoints (browser never sends `tenantSlug` / `tenantId`):

- `POST /api/auth/session` → `resolvePostAuthReturnTo` (workspace vs onboarding)
- `POST /api/onboarding/start-workspace` / `provision-tenant` → Gateway `POST /api/v1/onboarding/workspace`
- `POST /api/marketplace/installations` or `activate` with `channel` → Gateway installation state machine

Installation channels in contract: `chatgpt`, `claude`, `perplexity`, `cloud`, plus connector directories (`github`, `notion`, `coda`, `mcp-directory`).

### Two authorized entry journeys

Both routes converge on **one Spine Network installation identity**, One Auth,
server-resolved membership and the same governed Spine Fabric. An entry hint
never grants a tenant, connector, capability or host execution authority.

1. **Host-first:** ChatGPT, Claude, Perplexity or a compatible MCP/IDE host
   lists Spine Network → Connect → supported OAuth/One Auth login (social,
   configured enterprise SSO or verified host identity) → server provisions
   or selects authorized tenant/workspace → My Work on a supported host surface
   or browser Workbench; HCE discovery proceeds in the background.
2. **Marketing-first:** Product/Solutions/industry page → contextual
   Sign up/Sign in → same One Auth/tenant authority → My Work/authorized
   projection; the user may connect Spine Network to a host afterward.

Hermes is an approved execution runtime, not a separate identity or
marketplace entry. Host tool visibility does not imply cross-host execution:
only the owning host or an explicitly authorized delegated route may act.

The product is not distributed as a standalone external agent stack. It runs
**on top of the host-controlled environment** — deployed for ChatGPT, for
Claude, for Perplexity, or other authorized hosts. Each host deployment is
the same governed product; the host is the surrounding environment, not the
authority.

## Two-host Spine Network federation — connection is a prerequisite, not authority

**Acceptance gap, 2026-10-11:** [Issue #440](https://github.com/SpineInnovLabs/spineworkspace-live/issues/440) records the reported Grok ↔ ChatGPT gap. This section is the intended contract, **not proof that ChatGPT or Grok has an installed Spine Network integration**.

- To participate as **two Spine Network clients** in the same business-context/continuity network, **each host must have its own functioning Spine Network installation or permitted client connection**, complete One Auth, resolve the same authorized tenant/workspace, and possess the required context/memory scopes.
- An upstream host may share *permitted promoted business context* with downstream host users who are independently authorized to read it. Spine Fabric is the shared context authority. This does **not** grant one host the ability to inspect or call private native tools belonging to the other host.
- **Cross-host tool/capability delegation is an additional boundary**: the owning host must expose a sanctioned API, handoff, MCP or agent-to-agent capability; Spine must register a healthy, granted `ConnectionBinding` with provenance, task scope and policy. The active route then follows existing Govern/Hermes execution and independent readback/reconciliation.
- If a target host is missing Spine Network, surface `spine_network_not_connected`; if not authorized, `not_authorized`; if accepted data has not reached canonical Spine, `context_not_promoted`; if a private tool was not explicitly delegated, `capability_not_delegated`. Do not substitute an empty Workbench for a connection/promotion error.
- One host can still ingest and project its authorized records into the web Workbench **without** a second host. Two-host installation is required for a two-client continuity handshake, **not for basic authorized host-to-Workbench ingestion**.
- Host support varies. The ChatGPT custom MCP descriptor exists in `services/mcp-connector/src/chatgpt-connector.ts`; the current declarative host adapter registry lacks a Grok session adapter. Do not infer live connector installation, Grok connector access, cross-host delegation or marketplace publication from source files.

**Proof:** same real Work/context IDs can be read with authorized scope from Grok-origin and ChatGPT clients; original host-produced Gmail/Calendar records are independently committed to Neon/D1 and visible in the Workbench; negative cross-tenant/revoked/private-host-tool attempts fail; any delegated action has a real host route, approval when needed, and source readback. A Gateway 202 or MCP `tools/list` alone does not complete this proof.

## One UI over the host's connected ecosystem

When the host is connected to N applications, the workspace exposes all N
through one UI — the user controls the applications already connected via
the host without managing connectors individually.

- Host-exposed capabilities become `ConnectionBinding`s feeding the
  Capability Fabric (ADR-2026-09-11-01).
- The host's private state — raw OAuth tokens, unexposed connectors,
  internal prompts/memory — is never accessed. Federation stops at what the
  host legitimately exposes through an authorized delegation interface.

## When a needed app is NOT host-connected

```text
Work requires data from an app not connected to the current host
  → Spine identifies the gap (never fake the data)
  → communication happens via Spine between hosts / agents
     (agent-to-agent transport, ADKs, permitted host routes)
  → the missing capability is resolved through another authorized
     host, managed provider, or IW-native path
  → data hydrates into permitted Spine context
  → Work continues
```

This is the canonical missing-context flow (`RUNTIME_FLOWS.md` §2)
specialized to the host-deployment case: the a2a/host_api transports in the
`09` spec exist precisely for this. No host connection is permission to
reach behind another host's delegation boundary.

## Ownership split across repos

| Repo                             | Manages                                                                                                                                               |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `spineworkspace-live` (this repo) | Operational memory, operational DBs, agent memory, continuity, Spine Fabric surfaces                                                                  |
| Platform repo                    | Shared platform concerns — identity, connector lifecycle, capability/tool registries, MCP infrastructure, model management, governance, observability |

Operational → canonical synchronization happens between the two planes:
the operational stores feed governed promotion into shared business context on the Spine;
neither repo unilaterally owns the other plane's semantics.

## Doctrine

> **"Builds successfully" is different from "what is actually needed."**

A compiling plugin, a deployed Worker, or a published listing is not a
proven capability. Proof requires the maturity ladder (Documented → Code
present → Statically verified → Runtime verified → Production certified)
— see `SERVICE_AND_CAPABILITY_CATALOG.md` § Status.

## Agent rules for this model

1. Never build code that assumes the workspace owns the host's connections.
   Connections stay with the environment that created them.
2. Never treat "deployed for host X" as "verified for host X" — a host
   deployment is a distribution event, not conformance evidence.
3. Cross-host data needs go through Spine-mediated routes, never direct
   host-to-host reads outside authorized bindings.
4. The plugin package, activation, and onboarding are backend-governed —
   no UI may request or hold host credentials.
