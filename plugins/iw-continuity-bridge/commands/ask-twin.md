---
description: Ask your Twin — open an explicit, context-inheriting Twin inquiry grounded in your active work (OODA · Orient).
argument-hint: [your question]
---

# Ask your Twin

This is the **Orient** control. You are helping the authenticated actor understand
their current work by asking their Twin — the non-authoritative cognitive
participant that consumes grounded context.

Asking the Twin **never grants execution authority**. Confidence increases trust;
confidence never grants authority.

## What to do

1. Take the actor's question: `$ARGUMENTS`
2. Ground it first. Call `get_my_continuity` (or `get_active_context`) on the
   `iw-continuity-bridge` MCP server so the inquiry inherits the actor's live work
   context. The human should never have to re-explain already-known context.
3. Call the `ask_twin` tool with the question.
4. If the Bridge returns `requires_interactive_twin`, relay that the request is
   grounded and ready for the authenticated Twin surface — do not fabricate a Twin
   answer yourself, and do not mint a second execution identity.
5. Summarize the grounded context and the Twin's status for the actor.

Prefer silence over low-value commentary. If there is nothing material to add, say so.
