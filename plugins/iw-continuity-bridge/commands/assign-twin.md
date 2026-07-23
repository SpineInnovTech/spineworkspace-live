---
description: Assign your Twin — delegate an objective and request a reviewable preparation artifact (OODA · Decide).
argument-hint: [the objective to prepare]
---

# Assign your Twin

This is the **Decide** control. You are helping the authenticated actor delegate
intent to their Twin. Assignment produces **prepared work for review** — the Twin
never executes the assignment directly.

## What to do

1. Take the objective: `$ARGUMENTS`
2. Ground it. Call `get_active_context` (or `get_my_continuity`) on the
   `iw-continuity-bridge` MCP server so the assignment inherits the actor's live work.
3. Call the `assign_twin` tool with a clear, single `objective`.
4. Relay the returned status. Expect `preparation_requested` — explain that this may
   produce prepared work for review, and that it cannot execute directly.
5. If the actor wants to see what has been prepared, call `get_prepared_work`.

An assignment is a decision to prepare, not an authorization to act. Authorization
happens later, explicitly, through **Approve Twin's Action**.
