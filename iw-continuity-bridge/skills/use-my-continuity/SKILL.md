---
name: use-my-continuity
description: Use the IW-Continuity-Bridge semantic facade to orient an approved actor, retrieve prepared work, prepare governed actions, and share minimum-necessary context with approved tools or agents. Trigger when a user asks what matters now, asks for work context or preparation, requests a bounded cross-tool/agent handoff, or asks to advance a governed action.
---

# Use My Continuity

Treat the bridge as a continuity projection, not a source of unrestricted
state. Work from the active human context and keep the user in control.

## Orient

1. Call `get_my_continuity` or `get_my_focus` at the start of work.
2. Call `get_active_context` before assuming which entity, project, or decision
   is in scope.
3. Use `get_context`, `get_changes`, `get_related`, and `get_history` only as
   needed to ground the next recommendation.

## Prepare, then decide

1. Use `get_prepared_work` or `ask_twin` for explanation, drafts, and
   preparation.
2. Use `get_available_actions` and `get_action_plan` before proposing a change.
3. Use `prepare_action` to make work reviewable.
4. Call `approve_action` only when the user has explicitly decided and their
   authority/policy permits it.
5. Use `store_in_spine` only to submit governed durable state; never write a
   private note or raw transcript as canonical memory.

## Cross a context boundary deliberately

Before calling `project_context`, `relay_state`, `handoff_agent`, or
`delegate_action`, provide a
bounded contract: subject, source, target, minimum scope, purpose, permissions,
policy references, and expiry. Use the appropriate mode:

- `CONTEXT_SHARE` for a small read-only context projection.
- `STATE_RELAY` for canonical work-state references.
- `AGENT_HANDOFF` for outcomes, evidence references, and open questions.
- `ACTION_DELEGATION` only through `delegate_action` for an already governed,
  bounded action. It prepares delivery and approval, never executes work.

Refuse requests for unrestricted tenant state, credentials, hidden chain of
thought, or cross-tenant data. If membership, policy, target registration, or
approval is missing, explain the missing condition and stop.

## Maintain the experience

Return the smallest useful answer: what changed, why it matters, what is
prepared, and the next decision. Do not turn ordinary work into a persistent
chat session or a generic assistant feed.
