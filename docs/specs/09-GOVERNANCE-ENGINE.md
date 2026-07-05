# 09: Governance Engine

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Governance Engine** implements approval chains, audit trails, and policy enforcement. It sits between Twin decisions and execution—deciding what needs human sign-off before the system acts.

---

## 1. Responsibilities

The Governance Engine owns:

- **Approval Chains**: Multi-level authorization rules
- **Policy Enforcement**: Rule evaluation and token generation
- **Audit Trail**: Immutable record of who approved/rejected what
- **Escalation**: Route high-risk decisions to leadership
- **Delegation**: Users can pre-authorize certain action types
- **Compliance**: GDPR, SOC 2, export controls

---

## 2. Approval Policies

### Policy Definition
```json
{
  "id": "gov_policy-high-value-deals",
  "workspaceId": "wsp_sales-2024",
  "name": "High-Value Deal Approval",
  "trigger": {
    "capability": "cap_close-deal",
    "condition": "deal.value > 500000"
  },
  "chain": [
    { "role": "sales-manager", "required": true, "timeout_hours": 4 },
    { "role": "vp-sales", "required": false, "escalate_if_denied": true }
  ],
  "audit": true,
  "status": "active"
}
```

### Approval Token
```json
{
  "id": "tok_gov-chain-001",
  "policyId": "gov_policy-high-value-deals",
  "entityId": "ent_deal123",
  "status": "pending|approved|rejected|expired",
  "chain": [
    {
      "step": 1,
      "role": "sales-manager",
      "approver": "usr_bob@acme.com",
      "decision": "approved",
      "comment": "Looks good",
      "timestamp": "2024-07-05T12:30:00Z"
    },
    {
      "step": 2,
      "role": "vp-sales",
      "approver": null,
      "decision": null,
      "comment": null,
      "timestamp": null
    }
  ],
  "expiresAt": "2024-07-06T12:00:00Z"
}
```

---

## 3. Approval Triggers

Governance rules fire when:

1. **Twin decides to invoke a sensitive Capability** (e.g., close large deal)
2. **Capability requests approval via Governance.request_token()**
3. **Governance evaluates policies** → generates approval token
4. **Approver chain processes** token via UI or notification
5. **Last step approves** → Twin resumes execution
6. **Any step rejects** → Twin receives rejection, offers alternatives

---

## 4. Inputs & Outputs

### Inputs
- **Capability Invocation** (cap_id, entity_id, params)
- **Policy Definitions** (rules, chains, escalations)
- **Approver Decisions** (approve/reject + comment)

### Outputs
- **Approval Tokens** (status: pending/approved/rejected)
- **Audit Events** (who decided what when)
- **Notifications** (email, Slack, in-app)

---

## 5. APIs

```
POST /governance/request-token
  input: { capability_id, entity_id, params, context?: {...} }
  output: { token_id, status: "pending", next_approver: {...}, expires_at: "..." }

GET /governance/tokens
  input: { filter?: "pending|approved|rejected", assigned_to?: "usr_id" }
  output: { tokens: [{id, status, policy_name, entity, created_at}...] }

POST /governance/tokens/{token_id}/approve
  input: { comment?: "..." }
  output: { token_updated: true, next_step_assigned?: true }

POST /governance/tokens/{token_id}/reject
  input: { reason: "..." }
  output: { token_updated: true, capability_cancelled: true, audit_logged: true }

POST /governance/policies
  input: { name, trigger, chain: [{role, required, timeout}...] }
  output: { policy_id, created: true }

GET /governance/audit-trail
  input: { entity_id?, date_range?: {...} }
  output: { events: [{timestamp, approver, decision, token_id, context}...] }
```

---

## 6. State Transitions

```
[NEW TOKEN] --policy_evaluated--> [PENDING]
[PENDING] --assigned_to_approver--> [AWAITING_APPROVAL]
[AWAITING_APPROVAL] --step_approved--> [APPROVED_STEP_1]
[APPROVED_STEP_1] --more_steps--> [AWAITING_APPROVAL] (next step)
[APPROVED_STEP_N] --all_approved--> [APPROVED_COMPLETE]
[AWAITING_APPROVAL] --rejected--> [REJECTED]
[APPROVED_STEP_X] --escalated--> [ESCALATED]
[*] --expired--> [EXPIRED]
```

---

## 7. Pre-Authorization & Delegation

Users can pre-approve certain patterns:

```json
{
  "id": "deleg_001",
  "userId": "usr_alice@acme.com",
  "rules": [
    {
      "capability": "cap_close-deal",
      "condition": "deal.value < 100000",
      "auto_approve": true
    }
  ],
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

If a Capability matches a delegation rule, the approval token auto-advances.

---

## 8. Failure Handling

- **Approver Unavailable**: Escalate to next role in chain
- **Token Expired**: Require re-submission
- **Chain Circular**: Detect at policy creation, reject
- **Audit DB Down**: Queue events in-memory, replay on recovery

---

## 9. Compliance Hooks

- **Export Control**: Block deals with sanctioned countries
- **GDPR Right to Forget**: Approve deletion requests
- **SOC 2 Audit**: Archive all approval chains
- **Data Residency**: Enforce region-specific approvers

---

## Cross-References

- **[Twin Runtime](06-TWIN-RUNTIME.md)**: Requests tokens
- **[Capability Fabric](05-CAPABILITY-FABRIC.md)**: Waits for tokens
- **[Operational Spine](02-OPERATIONAL-SPINE.md)**: Audit trail storage
