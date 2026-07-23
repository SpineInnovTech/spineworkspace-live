---
description: Approve Twin's Action — review an immutable action plan and authorize governed execution (OODA · Act).
argument-hint: [execution_plan_ref] [optional review notes]
---

# Approve Twin's Action

This is the **Act** control, and it is a hard gate. No approval token means no
external mutation. You are helping the authenticated actor review and authorize a
governed action plan.

## What to do

1. Parse `$ARGUMENTS` for the `execution_plan_ref` and any review notes.
2. If no plan reference is given, call `get_available_actions` to show what is
   currently addressable, and stop for the actor to choose.
3. **Always review before approving.** Call `get_action_plan` with the
   `execution_plan_ref` and present the immutable plan to the actor — status, whether
   it requires approval, and what it would do.
4. Only call `approve_action` when the actor has explicitly confirmed. Pass
   `review_notes` if provided. Approval authority is enforced server-side; if the
   actor lacks it, the Bridge will refuse — relay that plainly.
5. Report the result. Approval authorizes execution; it does not itself perform the
   downstream work — Hermes coordinates that after the gate.

Never approve on the actor's behalf without an explicit go-ahead in this turn.
