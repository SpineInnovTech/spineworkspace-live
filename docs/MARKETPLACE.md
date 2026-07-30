# IntegrateWise — Marketplace View (how the product is acquired and activated)

> **Start here.** This is the outermost entry point: a user discovers
> IntegrateWise in a marketplace, installs it, and is activated into a governed
> workspace. Everything else — [`PRODUCT.md`](PRODUCT.md),
> [`PLATFORM.md`](PLATFORM.md), [`LOGICAL_VIEW.md`](LOGICAL_VIEW.md) — is what
> happens _after_ this funnel completes.
>
> **Authority.** Derived view. Doctrine:
> [`architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
> and [`architecture/ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md).
> The lock wins on any disagreement.

---

## 1. Two marketplaces, two products, one backend

The public distribution identity is **IW-Spine-Network**. It ships as **two
channel-native products** — never as one blurred thing:

|                                   | **Plugin marketplace / directory**                                                                      | **MCP marketplace / registry**                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Product**                       | **IW-Spine-Network Plugin**                                                                             | **IW-Spine-Network MCP**                                         |
| **What it is**                    | An **MCP-backed app that runs** — focused embedded control surface, workflow skills, optional templates | A **remote MCP server** exposing the exact **19 IW Spine Tools** |
| **Who controls the conversation** | The host (e.g. ChatGPT) stays the conversational controller                                             | The client; text/JSON fallback, optional widgets                 |
| **Escape hatch**                  | Launch path to the full browser Workbench                                                               | `Open Workbench` → full browser product                          |
| **Artifact in repo**              | `.claude-plugin/marketplace.json`, `plugins/iw-spine-network/`                                          | `services/mcp-connector/server.json`                             |

Both point at **one governed Cloudflare backend** (`mcp.integratewise.ai`).
One backend, many frontends.

> **Never published:** the internal **MCP Pool** (55 capabilities). It is
> Customer Zero / Platform only. Public = 19 tools. See §6.

## 2. The acquisition funnel

```mermaid
flowchart LR
    D["① DISCOVER<br/>marketplace listing"] --> I["② INSTALL<br/>plugin or MCP connect"]
    I --> ID["③ IDENTITY<br/>who is this actor?"]
    ID --> WS["④ WORKSPACE<br/>resolve / create tenant"]
    WS --> CO["⑤ CONSENT<br/>scopes + permissions"]
    CO --> B["⑥ BINDING<br/>attach tenant + credentials"]
    B --> HY["⑦ HYDRATING<br/>apply reference profile"]
    HY --> A(["⑧ ACTIVE<br/>19 tools live"])
    A --> LOOP["→ enters the platform loop<br/>LOGICAL_VIEW.md"]

    classDef done fill:#0b3d2e,stroke:#0b3d2e,color:#fff
    class A done
```

This is a real state machine, not a diagram —
`services/marketplace-installation/src/index.ts`:

```
initiated → identity_required → workspace_required → consent_required
         → binding → hydrating → active
```

| Endpoint                                     | Stage  |
| -------------------------------------------- | ------ |
| `POST /api/v1/marketplace/installations`     | start  |
| `GET  /api/v1/marketplace/installations/:id` | status |
| `POST .../identity`                          | ③      |
| `POST .../workspace`                         | ④      |
| `POST .../consent`                           | ⑤      |
| `POST .../activate`                          | ⑥⑦⑧    |

Persisted in D1, tenant-isolated by the `x-tenant-id` header injected by the
Gateway. Supported channels: `vercel`, `chatgpt`, `github`, `notion`, `coda`,
`mcp-directory`.

## 3. What activation actually does

**Installing does not clone Customer Zero.** Activation:

1. **Resolves or creates an isolated customer tenant** — never shared, never
   Customer Zero's data, credentials or evidence.
2. **Applies the Customer Zero-proven reference configuration** — the runtime
   profile that was validated internally first.
3. **Hydrates** the workspace: projections, connector catalogue, capability
   manifest, initial context.
4. Leaves the tenant **governed from the first call** — Governance is a hard
   gate from `active` onward, not something enabled later.

## 4. Activation × three runtime profiles

The same funnel must resolve to **one of three isolated profiles**:

| Profile                 | Purpose                                                             | Isolation                                                           |
| ----------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **Development**         | Engineering the platform                                            | Dev tenant + dev bindings                                           |
| **Customer Zero**       | IntegrateWise operating itself — production-shaped, validated first | Fully isolated tenant, credentials, Pool, queues, evidence, audit   |
| **Customer Production** | External customers                                                  | Tenant-scoped everything; no access to Development or Customer Zero |

Promotion is one-way: **Development → Customer Zero → Customer Production.**

> **Current gap:** the installation runtime is **profile-agnostic** — it does not
> yet branch on these three. Tracked as D3 in
> [`architecture/ALIGNMENT_DECISIONS_2026-07-29.md`](architecture/ALIGNMENT_DECISIONS_2026-07-29.md).

## 5. From `active` into the loop

Once active, the marketplace surface becomes stage ⑤ (**COMMUNICATE**) of the
platform loop: the client calls the 19 tools, which read projections and submit
governed actions. The loop then runs exactly as in
[`LOGICAL_VIEW.md`](LOGICAL_VIEW.md) — ingest → process → store → compose →
communicate → think → govern → act → loop.

The same 19 tools serve both directions: `get_context` / `get_changes` read,
`store_in_spine` / `prepare_action` / `approve_action` write. A marketplace
client never needs a second toolset.

## 6. The boundary that must never blur

| Audience                                | Surface                               | Size                |
| --------------------------------------- | ------------------------------------- | ------------------- |
| **Users** (external, any marketplace)   | IW-Spine-Network **MCP** + **Plugin** | **19 tools**        |
| **Customer Zero / Platform** (internal) | **MCP Pool**                          | **55 capabilities** |

The Pool may grow without limit — every connector and MCP server you ever
attach — while the public contract stays fixed at 19. That is what lets the
internal fabric expand without leaking.

## 7. Connectors are not tools

A recurring confusion worth stating plainly:

- **19** = public MCP **tools** (the semantic contract).
- **23** = **connectors** in `marketplace/index.json` — 20 operational
  (GitHub, Slack, Salesforce, HubSpot, Notion, …) + 3 cognitive (OpenAI,
  Anthropic, Perplexity).
- **55** = internal Pool **capabilities** (15 + 28 + 12).

Three different axes. A connector is a _system you connect_; a tool is a
_semantic operation_; a capability is an _internal implementation_.

## 8. Publication status

| Item                                           | State                                                                                  |
| ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| Backend on Cloudflare (`mcp.integratewise.ai`) | ✅ deployed, OAuth protected-resource + DCR endpoints                                  |
| 19-tool public surface                         | ✅ correct, guarded by `services/mcp-connector/src/public-contract.test.ts`            |
| Claude plugin marketplace manifest + plugin    | ✅ in repo, installable                                                                |
| MCP Registry `server.json`                     | ✅ colocated with the runtime                                                          |
| **External OAuth**                             | ⛔ `MCP_EXTERNAL_OAUTH_ENABLED=false` — the one remaining gate for Customer Production |
| Marketplace 3-profile branching                | ⛔ not implemented (§4)                                                                |

Customer Zero and authorized installs work today. Details:
[`../CLAUDE_MARKETPLACE.md`](../CLAUDE_MARKETPLACE.md) and
[`../marketplace/PUBLISHING.md`](../marketplace/PUBLISHING.md).
