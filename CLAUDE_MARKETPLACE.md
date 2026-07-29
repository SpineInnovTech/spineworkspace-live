# Publishing IW-Spine-Network to Claude

Claude is the **first** marketplace surface for IW-Spine-Network. Both the
**Plugin** and the **MCP tool** point at the single governed Cloudflare backend
(`https://mcp.integratewise.ai`) — one backend, many frontends. This mirrors the
frozen model in
[`docs/architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](docs/architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
and the canonical public contract in
[`docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md` §6](docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md).

## Two Claude surfaces, one backend

| Surface                                               | Artifact in this repo                                                                                                           | How users get it                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Claude Code plugin marketplace**                    | [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) + [`plugins/iw-spine-network/`](plugins/iw-spine-network/) | `/plugin marketplace add integratewise/integratewise-live` → `/plugin install iw-spine-network@integratewise` |
| **Claude.ai / Claude Desktop connector** (remote MCP) | [`services/mcp-connector/server.json`](services/mcp-connector/server.json) → deployed at `mcp.integratewise.ai/mcp`             | Add custom connector by URL; also publishable to the official MCP Registry                                    |

Both expose exactly the **19 IW Spine Tools**. The Plugin bundles the same remote
MCP via [`plugins/iw-spine-network/.mcp.json`](plugins/iw-spine-network/.mcp.json).

## What is ready now

- ✅ Backend deployed on Cloudflare at `https://mcp.integratewise.ai` (Worker `integratewise-mcp-connector`, prod route), with OAuth protected-resource and DCR endpoints (`/.well-known/oauth-protected-resource`, `/oauth/register`).
- ✅ Claude Code plugin marketplace manifest + plugin (installable by authorized users today — good for **Development** and **Customer Zero** profiles).
- ✅ MCP Registry `server.json` colocated with the runtime.

## The 19-tool surface is already correct ✅

The MCP protocol endpoint (`POST /` and `/mcp`) is served by
`createContinuityBridgeServer`, whose `tools/list` returns
`CONTINUITY_BRIDGE_TOOL_DEFINITIONS` — an alias of
`PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS`, _"the exact 19-tool contract"_ in
`services/mcp-connector/src/continuity-bridge.ts`. All 19 canonical tools are
implemented in `dispatchBridgeTool`, carry `annotations` (e.g. `READ_ONLY`), and
are scope-filtered per actor.

Guarded by `services/mcp-connector/src/public-contract.test.ts` (7 assertions:
exactly 19, canonical names in contract order, no duplicates, the endpoint's set
is the public set, no internal tool leaks, every tool annotated and described).

> `services/mcp-connector/src/mcp-server.ts` (`kb.*`, `memory.*`,
> `spine.entity.*`, …) and `mcp-connector/mcp-tools/mcp-tools.json`
> (`query_context`, `create_task`, …) are **internal/legacy surfaces, not the
> public MCP**. Do not treat them as the published contract.

## One gate before full EXTERNAL Claude publication

**External OAuth is disabled.** `MCP_EXTERNAL_OAUTH_ENABLED = "false"` in every
env of `services/mcp-connector/wrangler.toml` — "until browser identity is bound
to an active tenant membership." External (Customer Production) users cannot
authenticate until this is enabled with proper tenant binding. Flipping it is a
**security binding change** requiring operational approval and secrets — do not
bypass it without explicit approval.

Customer Zero and authorized installs work today.

## Recommended order

1. **Customer Zero first** — install the Claude Code plugin against the authorized
   backend; validate the 19-tool flow end to end (this matches the
   Development → Customer Zero → Customer Production promotion path).
2. **Enable external OAuth with tenant binding** (the one remaining gate), then submit:
   - Plugin → Claude Code plugin marketplace (this repo already serves it).
   - MCP → official MCP Registry via `mcp-publisher publish` using
     `services/mcp-connector/server.json` (namespace `ai.integratewise/*`
     requires DNS verification of `integratewise.ai`).

## Pre-submission checklist (per `marketplace/PUBLISHING.md`)

- `readOnlyHint` / `openWorldHint` / `destructiveHint` on every tool
- listing name, description, logo, category, website, support URL, privacy policy, terms
- starter prompts, five positive tests, three negative tests, release notes
- verified business identity + domain verification for `integratewise.ai`
