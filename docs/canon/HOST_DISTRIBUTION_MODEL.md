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

SpineWorkspace is packaged as a **plugin** published in the Plugin
Marketplace. Activation flow:

```text
Plugin published in Plugin Marketplace
  → user/admin installs the plugin
  → deployment and provisioning happen in the backend
  → tenant + user onboarding completes
  → the workspace surfaces on top of the host environment
```

### User journeys (target)

**Entry priority (founder direction 2026-10-10):** Host **plugin** and **MCP** marketplaces are the
primary product entry. Publish **two separate surfaces** (founder 2026-10-10) — not one merged
“continuity tool” that subsumes Spine:

| Surface | Role | Typical marketplace shape |
| ------- | ---- | ------------------------- |
| **IW Spine Tools (MCP)** | Governed semantic tools: context, Work, memory reads/writes, capabilities (`iw-spine` → `https://mcp.spineworkspace.com/mcp`) | MCP / plugin listing for the **tool server** face |
| **IW Continuity Bridge** | Connectivity and communication: scoped handoffs, state relay, cross-host/session continuity (transport-agnostic: MCP, A2A, ACP, APIs, events — **not** “just another MCP server”) | Separate listing or host adapter where continuity/relay is exposed; shares One Access + Spine authority with Spine Tools |

Both participate in **one logical entry** (One Access, same tenant/workspace) but remain **distinct products/interfaces** per ADR-2026-10-08-04. The marketing site is secondary — explain the product and optional browser sign-in, not the default install path.

| Person | Entry | Backend | UI landing |
| ------ | ----- | ------- | ---------- |
| **New external user (host lane)** | Plugin or MCP marketplace install (ChatGPT, Claude, Perplexity, `cloud`, MCP directory) | Pre-deployed shared backend + warm/on-demand tenant; `MarketplaceInstallation` (`services/marketplace-installation`) + Gateway workspace provision; federated auth (host OAuth / social via One Access) | **Host shell first** — workspace UI on the host after install + auth; My Work without a connector-first wizard; HCE discovery in background |
| **New external user (web lane)** | Marketing site → lens sign-in door | Same provisioning when account is created | Browser Workbench (`apps/web`) — escalation / deep work, not required for host entry |
| **Returning customer** | Host auth (One Access session) or browser session | Session resolves tenant; skip provisioning | Host workspace UI or `/workspace` deep link |

BFF entrypoints (browser never sends `tenantSlug` / `tenantId`):

- `POST /api/auth/session` → `resolvePostAuthReturnTo` (workspace vs onboarding)
- `POST /api/onboarding/start-workspace` / `provision-tenant` → Gateway `POST /api/v1/onboarding/workspace`
- `POST /api/marketplace/installations` or `activate` with `channel` → Gateway installation state machine

Installation channels in contract: `chatgpt`, `claude`, `perplexity`, `cloud`, plus connector directories (`github`, `notion`, `coda`, `mcp-directory`). Dev-agent and IDE hosts (e.g. **Cursor**, **Devin**) typically enter via `mcp-directory` or host-specific plugin listings with the same One Access outcome. **Hermes** is the governed **execution runtime**, not a marketplace entry host — users do not “install Spine” through Hermes; Hermes runs approved actions after capability resolution.

### User journey entries (founder 2026-10-10)

Two front doors share the **same authentication plane** (One Access / Descope) and the **same post-auth spine** (tenant resolution → workspace → My Work on host or browser; HCE discovery async). They differ only in **where the user starts** and whether they read marketing copy before authenticating.

**Authorized AI hosts and agent surfaces (examples):** ChatGPT, Claude, Perplexity, Cursor, Devin, and compatible MCP/plugin marketplaces. Each lists **Spine Network** artifacts separately where required: **IW Spine Tools (MCP)** and, when applicable, **IW Continuity Bridge** — not one merged tool.

#### Entry 1 — Install-first (host marketplace)

```text
AI host marketplace / MCP directory
  → user discovers Spine Network listing (MCP and/or Plugin)
  → user clicks Install / Connect / Add
  → OAuth / OIDC dance with SpineWorkspace Auth (One Access)
       ├─ (A) Social login     (Google, Apple, … — consumer path)
       ├─ (B) SSO / workforce  (Okta, Entra, Google Workspace, … — tenant IdP)
       └─ (C) AI host identity (host-delegated OAuth / host session → mapped principal)
  → consent + tenant/workspace binding (MarketplaceInstallation state machine)
  → backend provision (warm tenant; no per-user app deploy)
  → workspace surfaces on the **host** (chat + plugin UI)
  → background: Flow D / HCE discovery → ConnectionBindings
```

#### Entry 2 — Explore-first (marketing, then signup)

```text
AI host marketplace / MCP directory (discovery only — user has not installed yet)
  → user opens marketing site (spineworkspace.com) to understand the product
  → user chooses Sign up / Sign in (lens door or app entry)
  → same One Access authentication:
       ├─ (A) Social login
       ├─ (B) SSO / workforce
       └─ (C) AI host identity (when returning from or linking a host)
  → account + tenant provision (same Gateway paths as host lane)
  → user may then install the host plugin/MCP **or** continue in browser Workbench
  → same post-auth spine: My Work; discovery async on host after install
```

#### Convergence after authentication (both entries)

| Step | Responsibility |
| ---- | -------------- |
| Identity | One Access resolves actor, tenant, workspace, roles (`29-UNIFIED-AUTHENTICATION-GRAPH.md`) |
| Install state | `MarketplaceInstallation` when entry was host install; session-only when web-only signup |
| First value | My Work / authorized projection — **not** blocked on connector completion |
| Deep work | Browser Workbench (`apps/web`) optional escalation |
| Execution | CapabilityIntent → Govern → **Hermes** (runtime — not an entry host) |

**BFF / API touchpoints (unchanged):** `POST /api/auth/session`, marketplace installation routes above, `resolvePostAuthReturnTo` (workspace vs marketing onboarding — host lane should prefer workspace when installation is `active`).

The product is not distributed as a standalone external agent stack. It runs
**on top of the host-controlled environment** — deployed for ChatGPT, for
Claude, for Perplexity, or other authorized hosts. Each host deployment is
the same governed product; the host is the surrounding environment, not the
authority.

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
