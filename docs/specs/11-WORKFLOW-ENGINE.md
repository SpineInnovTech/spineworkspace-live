# 11: Workflow Engine

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Workflow Engine** orchestrates multi-step automations triggered by Signals, user actions, or time-based schedules. It coordinates Capabilities, manages retries, and tracks completion.

---

## 1. Responsibilities

The Workflow Engine owns:

- **Workflow Definition**: Step sequences, branching logic, error handlers
- **Execution**: Multi-step orchestration with stateful progress
- **Event Triggers**: Signals, webhooks, schedules, user actions
- **Retries & Backoff**: Exponential backoff, max retry policies
- **Conditional Branching**: If/else logic based on Capability outputs
- **Audit Trail**: Every workflow step logged to timeline

---

## 2. Workflow Definition

```json
{
  "id": "wf_close-deal-followup",
  "workspaceId": "wsp_sales-2024",
  "name": "Close Deal Follow-Up",
  "trigger": {
    "type": "signal",
    "signalId": "sig_budget-approved"
  },
  "steps": [
    {
      "id": "step_1",
      "name": "Request Approval",
      "type": "capability",
      "capability": "cap_request-approval",
      "input": { "entityId": "$.signal.entityId", "approver": "vp_sales" },
      "timeout": 3600,
      "retry": { "max_attempts": 3, "backoff": "exponential" }
    },
    {
      "id": "step_2",
      "name": "If Approved",
      "type": "branch",
      "condition": "$.step_1.approved == true",
      "then": [
        {
          "id": "step_2a",
          "name": "Execute Close",
          "type": "capability",
          "capability": "cap_close-deal",
          "input": { "dealId": "$.signal.entityId", "terms": "$.step_1.terms" }
        }
      ],
      "else": [
        {
          "id": "step_2b",
          "name": "Notify Rejection",
          "type": "capability",
          "capability": "cap_send-notification",
          "input": { "message": "Deal approval denied" }
        }
      ]
    }
  ],
  "status": "active"
}
```

---

## 3. Execution Model

### Workflow Instance
```json
{
  "id": "wf_instance_001",
  "workflowId": "wf_close-deal-followup",
  "triggeredBy": "sig_instance_abc123",
  "entityId": "ent_deal123",
  "status": "running|completed|failed|paused",
  "startedAt": "2024-07-05T12:00:00Z",
  "completedAt": null,
  "steps": [
    {
      "id": "step_1",
      "status": "completed",
      "output": { "approved": true, "terms": {...} },
      "executedAt": "2024-07-05T12:05:00Z",
      "attempts": 1
    },
    {
      "id": "step_2",
      "status": "running",
      "executedAt": null,
      "attempts": 0
    }
  ],
  "errors": []
}
```

---

## 4. Trigger Types

- **Signal**: Automatically start when signal fires
- **Schedule**: Cron-based (e.g., "every Monday at 9 AM")
- **Manual**: User initiates from UI
- **Webhook**: External system triggers
- **Timeline Event**: Specific Spine event occurs

---

## 5. Inputs & Outputs

### Inputs
- **Workflow Definitions** (steps, branching, error handlers)
- **Trigger Events** (signals, webhooks, schedules)
- **Context** (entity_id, user, parameters)

### Outputs
- **Workflow Instances** (execution status, step outputs)
- **Capability Invocations** (to Capability Fabric)
- **Timeline Events** (audit trail of steps)

---

## 6. APIs

```
POST /workflows
  input: { name, trigger, steps: [...] }
  output: { workflow_id, created: true }

GET /workflows/{workflow_id}
  output: { id, name, trigger, steps, status }

POST /workflows/{workflow_id}/execute
  input: { entity_id?, context?: {...} }
  output: { instance_id, status: "queued" }

GET /workflows/{workflow_id}/instances
  input: { limit?: 100, filter?: "running|completed|failed" }
  output: { instances: [{id, status, startedAt, completedAt}...] }

GET /workflows/{workflow_id}/instances/{instance_id}
  output: { id, status, steps: [{...}...], errors: [...] }

POST /workflows/{workflow_id}/instances/{instance_id}/pause
  output: { paused: true }

POST /workflows/{workflow_id}/instances/{instance_id}/resume
  output: { resumed: true }
```

---

## 7. State Transitions

```
[NEW] --schedule_met|trigger_fired--> [QUEUED]
[QUEUED] --execution_started--> [RUNNING]
[RUNNING] --step_complete--> [RUNNING] (next step)
[RUNNING] --step_fails--> [RETRY_QUEUED]
[RETRY_QUEUED] --backoff_complete--> [RUNNING]
[RUNNING] --max_retries_exceeded--> [FAILED]
[RUNNING] --user_pause--> [PAUSED]
[PAUSED] --user_resume--> [RUNNING]
[RUNNING] --all_steps_done--> [COMPLETED]
[*] --error_unrecoverable--> [FAILED]
```

---

## 8. Error Handling

- **Capability Timeout**: Retry with exponential backoff
- **Capability Fails**: Execute error handler step or abort
- **Governance Rejection**: Pause workflow, notify user
- **Data Validation**: Skip step or branch to error handler

---

## 9. Builtin Workflows (MVP)

1. **Deal Close Follow-Up**: Signal → Approval → Close
2. **Lead Qualification**: New lead detected → qualification questions → assign to rep
3. **Churn Prevention**: Churn risk detected → engagement actions → escalate
4. **Monthly Sync**: Schedule → pull all connectors → generate report
5. **Contract Renewal**: Renewal date approaching → send notice → approval → execute

---

## Cross-References

- **[Capability Fabric](05-CAPABILITY-FABRIC.md)**: Step execution
- **[Signal Engine](10-SIGNAL-ENGINE.md)**: Trigger source
- **[Governance Engine](09-GOVERNANCE-ENGINE.md)**: Approval integration
