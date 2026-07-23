# IW-Continuity-Bridge

A Claude Code plugin that connects a session to the **IntegrateWise Continuity
Bridge** — the single semantic, identity-resolved MCP surface for IntegrateWise.

> Truth you own. AI you rent. Approval in between.

## What it is

The Continuity Bridge is one governed boundary in front of the platform. Tools
receive no `tenant_id` or `user_id` arguments: **the authenticated actor is the
authority boundary.** Raw storage, provider APIs, and private agent reasoning stay
behind the facade. Only permitted memory crosses it; staging and private reasoning
never do.

This plugin does not reimplement any tools — it wires your session to the remote
governed server and adds thin, correct entry points onto the four canonical controls.

## Install

From the marketplace in this repository:

```
/plugin marketplace add integratewise/integratewise-live
/plugin install iw-continuity-bridge@integratewise
```

On first use the MCP server (`https://mcp.integratewise.ai`) negotiates OAuth
automatically; authenticate with your IntegrateWise identity when prompted. Access is
currently **private alpha**.

## The four controls (OODA)

| OODA        | Command             | Bridge tools                                                   |
| ----------- | ------------------- | ------------------------------------------------------------- |
| **Observe** | `/store-in-spine`   | `store_in_spine`                                              |
| **Orient**  | `/ask-twin`         | `ask_twin`, `get_prepared_work`                              |
| **Decide**  | `/assign-twin`      | `assign_twin`                                                 |
| **Act**     | `/approve-action`   | `get_available_actions`, `prepare_action`, `get_action_plan`, `approve_action` |

Plus `/my-continuity` for read-only retrieval, and the `continuity-analyst`
subagent for read-first grounding.

## Laws this plugin honors

- **Authority Law** — confidence never grants authority. Asking or assigning the Twin
  does not authorize execution.
- **Governance gate** — no approval token means no external mutation. `/approve-action`
  always reviews the immutable plan before authorizing.
- **Memory Law** — Spine owns truth; memory informs it. `/store-in-spine` *proposes*
  promotion; it does not write canonical state directly.
- **Silence Law** — the Twin prefers silence over low-value commentary.
- **Capability Law** — capabilities live in the Bridge; the plugin does not duplicate
  them.

## Surface exposed

All 23 governed Bridge tools are available to the session via MCP once installed —
11 read-only retrieval tools, the four controls above, and four bounded context-
exchange tools (`project_context`, `relay_state`, `handoff_agent`,
`delegate_action`). The commands and agent cover the common paths; every tool remains
directly callable, subject to your OAuth scope.
