# 06: Twin Runtime

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Twin** is the AI-powered reasoning engine embedded in IntegrateWise. It implements the OODA loop (Observe → Understand → Decide → Execute → Learn) to autonomously act on behalf of users, guided by Capabilities and bounded by Governance rules.

---

## 1. Responsibilities

The Twin owns:

- **Observation**: Reading entity state from the Spine and external systems
- **Understanding**: Semantic reasoning via Claude/GPT with context from Memory System
- **Decision**: Choosing which Capabilities to invoke given observations
- **Execution**: Coordinating multi-step actions via Capability Fabric
- **Learning**: Updating Memory System with outcomes and patterns
- **Context Management**: Maintaining conversation state and user intent

---

## 2. Twin Architecture

### OODA Loop State Machine

```
Observe (read Spine → Signals)
    ↓
Understand (semantic reasoning + Memory)
    ↓
Decide (choose Capability → token request)
    ↓
[Approval Gate if gov_token required]
    ↓
Execute (invoke Capability → Connectors)
    ↓
Learn (record outcome → Memory update)
    ↓
[repeat or wait for user]
```

### Twin Instance

```json
{
  "id": "twn_sales-assistant-01",
  "workspaceId": "wsp_sales-2024",
  "userId": "usr_alice@acme.com",
  "name": "Sales Assistant",
  "persona": {
    "role": "Sales Engineer",
    "capabilities": ["cap_close-deal", "cap_qualify-lead"],
    "constraints": ["requires_approval_above_500k"]
  },
  "memory": {
    "conversationId": "conv_abc123",
    "context": [...],
    "lastUpdate": "2024-07-05T12:00:00Z"
  },
  "status": "active|inactive|suspended",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

## 3. Inputs & Outputs

### Inputs
- **User Intent** (text, voice, chat)
- **Spine State** (entities, relationships, timeline)
- **Signals** (anomalies, opportunities)
- **Memory** (conversation, patterns, preferences)
- **External Context** (calendar, emails, documents)

### Outputs
- **Action Proposals** (recommendations with confidence)
- **Approval Requests** (governance tokens)
- **Execution Logs** (what was done, why, when)
- **Learning Updates** (pattern storage in Memory System)
- **User Responses** (chat, notifications, UI updates)

---

## 4. Events (External)

- `twin.observation_complete` → Signal Engine
- `twin.decision_made` → Capability Fabric
- `twin.action_approved` → Workflow Engine
- `twin.action_executed` → Audit Trail
- `twin.learning_recorded` → Memory System

---

## 5. APIs

### Core APIs

```
POST /twin/{twinId}/chat
  input: { message, context?, locale?, metadata? }
  output: { action_proposals: [...], approval_requests: [...], response: "..." }

POST /twin/{twinId}/observe
  input: { entity_ids: [...], include_related?: bool }
  output: { entities: [...], signals: [...], memory_context: {...} }

POST /twin/{twinId}/decide
  input: { observations: {...}, available_capabilities: [...], constraints: {...} }
  output: { capability_id, confidence, approval_required, reasoning }

POST /twin/{twinId}/execute
  input: { capability_id, params: {...}, approval_token?: "tok_..." }
  output: { execution_id, status: "queued|running|done", logs: [...] }

GET /twin/{twinId}/memory
  input: { filter?: "recent|patterns|preferences" }
  output: { memories: [{id, type, content, createdAt, weight}...] }
```

---

## 6. State Transitions

```
[IDLE] --user_message--> [OBSERVING]
[OBSERVING] --signals_received--> [UNDERSTANDING]
[UNDERSTANDING] --decision_made--> [PROPOSING]
[PROPOSING] --user_approves--> [EXECUTING]
[PROPOSING] --needs_approval--> [WAITING_FOR_APPROVAL]
[WAITING_FOR_APPROVAL] --approval_granted--> [EXECUTING]
[EXECUTING] --execution_complete--> [LEARNING]
[LEARNING] --memory_updated--> [IDLE]
```

---

## 7. Failure Handling

- **Observation Timeout**: Fall back to stale Memory + Spine snapshot
- **LLM Rate Limit**: Queue decision in Workflow Engine, retry exponentially
- **Governance Rejection**: Return explanation + alternative Capabilities
- **Connector Unavailable**: Use cached Spine state + attempt async retry
- **Memory Corruption**: Fall back to semantic reconstruction from timeline

---

## 8. Extension Points

- **Custom Persona Plugins**: Extend decision logic via prompt engineering
- **Memory Adapters**: Swap Vector DB, weight functions
- **Capability Discovery**: Register dynamic Capabilities at runtime
- **Approval Chain Overrides**: Custom governance policies per workspace

---

## Cross-References

- **[Spine](02-OPERATIONAL-SPINE.md)**: State to observe
- **[Memory System](07-MEMORY-SYSTEM.md)**: Context storage
- **[Capability Fabric](05-CAPABILITY-FABRIC.md)**: Action execution
- **[Governance Engine](09-GOVERNANCE-ENGINE.md)**: Approval logic
- **[Signal Engine](10-SIGNAL-ENGINE.md)**: Anomaly detection
