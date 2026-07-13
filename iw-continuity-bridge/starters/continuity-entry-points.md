# Continuity entry points

Use these patterns as product entry points, not as a menu of raw data calls.

| Work moment | First call | Follow only when needed | Expected outcome |
| --- | --- | --- | --- |
| Beginning a work session | `get_my_continuity` | `get_my_focus`, `get_prepared_work` | A concise, role-aware starting point. |
| Opening an entity or work item | `get_active_context` | `get_context`, `get_changes`, `get_related` | Grounded context tied to the active work reference. |
| Preparing for a meeting or decision | `get_prepared_work` | `get_commitments`, `get_decisions`, `get_relevant_knowledge` | A brief with evidence and open decisions. |
| Explaining a material change | `get_changes` | `get_history`, `ask_twin` | An evidence-backed explanation, not speculative guidance. |
| Considering an action | `get_available_actions` | `prepare_action`, `get_action_plan` | A reviewable plan and its approval requirements. |
| Recording a durable outcome | `store_in_spine` | `get_action_plan` | A governance proposal, never an unreviewed write. |
| Sharing work with another tool | `project_context` | `relay_state` | A minimum-necessary projection with expiry. |
| Handing work to an agent | `handoff_agent` | `get_context` | Bounded outcome, evidence references, and open questions. |
| Delegating a governed action | `delegate_action` | `get_action_plan`, `approve_action` | A bounded delegation prepared for policy and human review; no direct execution. |

## Interaction examples

**“What needs my attention?”**
Call `get_my_focus`; bring in `get_changes` only for the selected item.

**“Prepare me for this customer renewal.”**
Confirm the active context, then call `get_prepared_work`, `get_commitments`,
and `get_decisions`. Present a brief and the next decision.

**“Let the forecasting tool use this account state.”**
Create a `CONTEXT_SHARE` projection with the forecasting tool as target, the
smallest required scope, an explicit purpose, policy references, and expiry.
Do not send full account records or any credentials.

**“Ask the pricing agent to validate this proposal.”**
Use `AGENT_HANDOFF` to send the proposal reference, permitted evidence
references, and open questions. Do not send another agent's private reasoning.

## Private-alpha prerequisite

These entry points require a server-resolved actor and verified tenant
membership. Until that authorization is enforced, do not expose the bridge in a
public marketplace or accept open client access.
