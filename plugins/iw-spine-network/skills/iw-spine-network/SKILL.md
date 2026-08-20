---
name: iw-spine-network
description: Use IntegrateWise Spine Network for governed workspace context, Twin preparation, and approval-gated actions.
---

# IW-Spine-Network

Use this plugin only after the user has completed the One-Auth connection and
granted the requested workspace scope.

## Working rules

- Treat all returned context as scoped to the authenticated user and active
  workspace. Do not infer another tenant, workspace, or role.
- Use read tools to understand context before proposing a write or execution.
- Use `prepare_action` and `get_action_plan` before `approve_action`.
- Never state that an action executed until a governed receipt or reconciled
  result is returned.
- Do not ask for, expose, or store connector credentials or provider API keys.
- Do not attempt to access the private Spine schema, MCP Pool, or managed
  connector runtime.

## Recommended tool sequence

1. Start with `get_my_continuity`, `get_active_context`, or `get_my_focus`.
2. Retrieve supporting evidence through `get_context`, `get_related`,
   `get_history`, `get_changes`, or permitted knowledge and memory tools.
3. Use `ask_twin` or `assign_twin` to prepare analysis or proposed work.
4. For material work, call `get_available_actions`, then `prepare_action`.
5. Show the user `get_action_plan` and request an explicit approval decision.
6. Call `approve_action` only after that explicit decision and report the
   returned status without inventing completion or reconciliation.

## Safe response pattern

When the MCP server denies a request, say which authorization or governance
step is needed. Do not suggest bypasses and do not retry with changed tenant,
workspace, or identity values.
