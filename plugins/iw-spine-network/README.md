# IW-Spine-Network (Claude plugin)

Connect Claude (Claude Code, and Claude.ai / Claude Desktop via the remote MCP)
to your IntegrateWise Workbench. One governed Cloudflare backend
(`https://mcp.integratewise.ai`) powers every surface.

## Install (Claude Code plugin marketplace)

```
/plugin marketplace add integratewise/integratewise-live
/plugin install iw-spine-network@integratewise
```

This registers the remote MCP server declared in [`.mcp.json`](./.mcp.json).

## Connect (Claude.ai / Claude Desktop connector)

Add a custom connector pointing at the remote server:

- **URL:** `https://mcp.integratewise.ai/mcp`
- **Transport:** streamable HTTP
- **Auth:** OAuth 2.1 (protected resource `https://mcp.integratewise.ai`,
  issuer `https://auth.integratewise.ai`)

## The 19 IW Spine Tools (canonical public contract)

`get_my_continuity` · `get_active_context` · `get_my_focus` · `get_context` ·
`get_changes` · `get_related` · `get_history` · `get_commitments` ·
`get_decisions` · `get_permitted_memory` · `get_relevant_knowledge` ·
`ask_twin` · `assign_twin` · `get_prepared_work` · `get_available_actions` ·
`prepare_action` · `get_action_plan` · `approve_action` · `store_in_spine`

Source of truth: [`docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md` §6](../../docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md).

### What the three Twin tools return

The Bridge grounds a Twin request against the caller's real continuity and
context; it does **not** run the Twin. That is deliberate, not unfinished: the
Bridge holds a delegated read identity and will not mint a second execution
identity for a marketplace client. Concretely:

| Tool                | Returns                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| `ask_twin`          | `status: "requires_interactive_twin"` plus the grounded active context — no answer.              |
| `assign_twin`       | `status: "preparation_requested"` plus active context — the objective is recorded, not executed. |
| `get_prepared_work` | Prepared work when an authenticated Twin runtime has produced any; otherwise empty.              |

Reasoning, delegation and execution happen on the authenticated Workbench Twin
surface. Use these tools to hand a grounded request across; expect a status, not
a completion.

## Governance

The Twin never acts without approval. `prepare_action` → `approve_action` is a
hard gate: no approval token means no external mutation. All actions are
audited. Internal MCP Pool, provider operations, and transport details are
**not** exposed as public tools.

## Activation profiles

The same backend serves three isolated runtime profiles — **Development →
Customer Zero → Customer Production (external)**. The server already exposes
exactly the canonical 19 tools; external activation is gated only on the
platform's public OAuth being enabled (see the repo's `CLAUDE_MARKETPLACE.md`).
