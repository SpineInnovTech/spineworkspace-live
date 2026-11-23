> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `d72b24e4a1ab0ddf`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# SpineWorkspace — Communications Over the Bridge

**Status:** CANONICAL TARGET  
**Product:** SpineWorkspace  
**Platform:** IntegrateWise  
**Primary purpose:** Governed communication and contextual work continuity across humans, Twin, agents and external systems

## 1. Definition

> **The Bridge is the governed communication substrate through which work-related messages, context references, decisions, approvals, requests, agent handoffs and execution signals move between the human Workbench, Twin, agents and connected systems while retaining identity, Work, provenance and authority context.**

The Bridge is not:

- a fourth memory store;
- a canonical database;
- a replacement for Slack/email/Teams;
- an authority bypass;
- an unrestricted agent bus.

## 2. Bridge topology

```text
                         SPINE FABRIC
                              │
                        BUSINESS CONTEXT
                              │
                    ┌─────────┴─────────┐
                    │                   │
             HUMAN WORKBENCH       TWIN WORKBENCH
                    │                   │
                    └─────────┬─────────┘
                              │
                    COMMUNICATION BRIDGE
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
        HUMAN              AGENTS             SYSTEMS
          │                   │                   │
    Slack / Email       ACP / Agent        APIs / Webhooks
    Chat / Meetings     Handoffs           Workflows / MCP
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                         Work / Context
                              │
                              ▼
                            SPINE
```

## 3. Bridge message envelope

Every governed Bridge message should carry or resolve to:

```text
Tenant
Principal
Sender
Recipient
Work ID
Task ID where applicable
Communication Type
Purpose
Context Reference
Capability Reference where applicable
Authority Context
Source Channel
Correlation ID
Causation ID
Timestamp
Provenance
Sensitivity
Status
```

## 4. Channel taxonomy

```text
Human Channels
├── Workbench Chat
├── Slack
├── Email
├── Teams
├── Meetings
└── Calls

Agent Channels
├── ACP
├── Work Handoff
├── Context Reference
├── Agent Result
└── Escalation

System Channels
├── API
├── Webhook
├── Event Bus
├── Workflow Event
├── MCP
└── Connector Event
```

The Bridge standardizes the semantic work context without replacing the underlying transport.

## 5. Communication is attached to Work

A message is not isolated from business context.

```text
Communication
 ↓
Work
 ↓
Entity / Customer / Account / Project
 ↓
Context
 ↓
Decision / Assignment / Outcome
```

Example:

```text
Slack
 ↓
Manager approves discount
 ↓
Communication Event
 ↓
Work ID
 ↓
Approval Event
 ↓
Governance
 ↓
Capability Execution
```

## 6. Human-to-Twin communication

```text
Human
 ↓
Workbench / Chat
 ↓
Bridge
 ↓
Twin
 ↓
Context Assembly
 ↓
Response / Proposal / Action
```

The Twin receives user intent plus the relevant Work/Context reference.

## 7. Twin-to-agent communication

```text
Twin
 ↓
Work Allocation
 ↓
ACP
 ↓
Domain Agent
 ↓
Scoped Context
 ↓
Agent Work
 ↓
Result + Evidence
 ↓
ACP
 ↓
Twin
```

The agent does not become the owner of the Work.

## 8. Human-to-human communication

The user may consult a manager or teammate through Slack, email, chat or meetings.

```text
User
 ↓
Bridge
 ↓
External Communication Channel
 ↓
Response
 ↓
Bridge
 ↓
Work / Decision / Evidence
 ↓
Twin
```

The Work remains continuous even when the human leaves SpineWorkspace to communicate in another channel.

## 9. Context sharing

The Bridge carries a **reference to governed context**, not arbitrary raw organizational memory.

```text
Context Reference
├── Work
├── Purpose
├── Relevant Entities
├── Current State
├── Allowed Evidence
├── Authority Scope
├── Freshness
└── Expiry
```

Context is assembled from Spine and filtered before being handed to an external participant.

## 10. ACP vs MCP

```text
MCP
AI ↔ Tool / Resource / Capability

ACP
Agent ↔ Agent / Agent ↔ Twin
through Work and Context handoff
```

MCP does not establish organizational authority.

ACP does not establish organizational authority.

Governance establishes whether consequential actions are permitted.

## 11. Communication-derived evidence

Communication may become:

```text
Message
 ↓
Evidence
 ↓
Context
 ↓
Decision / Interpretation
 ↓
Triage
 ↓
Candidate
 ↓
Governed Promotion
 ↓
Organizational Memory
```

Raw messages are not automatically Organizational Memory.

## 12. Approval through the Bridge

An approval received through Slack or another connected channel must be converted to a verified approval event:

```text
Channel Response
 ↓
Authenticated Principal
 ↓
Tenant Check
 ↓
Work ID
 ↓
Candidate / Action Version
 ↓
Policy Check
 ↓
Immutable Approval Event
 ↓
Governed Execution / Promotion
```

A Slack reaction alone is never a canonical authority bypass.

## 13. Execution through the Bridge

```text
Human / Twin Intent
 ↓
Bridge / Work Context
 ↓
Capability
 ↓
Governance
 ↓
Execution Fabric
 ↓
API / MCP / Workflow / Tool
 ↓
Source System
```

## 14. Return path

```text
Source System
 ↓
Webhook / Event / Polling / API
 ↓
Connector
 ↓
Loader
 ↓
Normalizer
 ↓
Business Context
 ↓
Reconciliation
 ↓
Spine
```

This guarantees that outbound execution and inbound state remain part of one continuity thread.

## 15. Knowledge evolution through the Bridge

```text
Communication
       +
Execution Outcome
       ↓
Evidence
       ↓
Context
       ↓
Interpretation
       ↓
Triage
       ↓
Governance
       ↓
Organizational Memory
       ↓
Future Context
```

This is how communications and executed work can enrich organizational knowledge without allowing raw communications or agent output to become truth automatically.

## 16. Bridge reliability

Required properties:

- authenticated delivery;
- tenant isolation;
- correlation;
- causation;
- idempotency;
- deduplication;
- replay control;
- provenance;
- delivery status;
- audit;
- expiry where applicable;
- ambiguity handling;
- reconciliation for consequential effects.

An ambiguous outbound result must be reconciled before retrying.

## 17. Bridge laws

1. Bridge communication is not canonical truth.
2. Bridge context is scoped to Work and purpose.
3. Bridge messages retain source provenance.
4. External channels cannot bypass governance.
5. Agent communication does not grant authority.
6. Approved consequential actions traverse Execution Fabric.
7. Source-system results re-enter through ingestion and reconciliation.
8. Communication-derived knowledge enters Organizational Memory only through governed promotion.
9. The Bridge preserves Work continuity across applications and agents.
