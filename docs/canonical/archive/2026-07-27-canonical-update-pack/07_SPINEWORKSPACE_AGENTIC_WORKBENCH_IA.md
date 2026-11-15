> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `3960394bc6624df6`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# SpineWorkspace — Agentic Workbench Information Architecture

**Status:** CANONICAL TARGET  
**Product:** SpineWorkspace  
**Surface:** Twin / Agentic Workbench  
**Foundation:** AI Operational Sandbox + Work Graph + Spine Context

## 1. Purpose

The Agentic Workbench is the operating environment of the user's bounded Twin.

It is not a generic AI playground.

It is where the Twin:

- understands Work;
- assembles context;
- reasons;
- plans;
- allocates;
- delegates;
- communicates;
- invokes capabilities;
- monitors execution;
- verifies results;
- reports to the user.

## 2. IA model

```text
TWIN WORKBENCH
│
├── CURRENT WORK
│   ├── Active Work
│   ├── Assigned Work
│   ├── Waiting Work
│   └── Escalations
│
├── CONTEXT
│   ├── Active Context
│   ├── Related Entities
│   ├── Relevant Memory
│   ├── Communications
│   ├── Decisions
│   ├── Policies
│   └── Evidence
│
├── REASONING
│   ├── OODA
│   ├── Intent
│   ├── Orientation
│   ├── Plan
│   ├── Alternatives
│   └── Recommendation
│
├── WORK ALLOCATION
│   ├── Human
│   ├── Twin
│   ├── Coworker
│   ├── Domain Agent
│   ├── Specialist Agent
│   ├── Workflow
│   └── System
│
├── AGENT WORK
│   ├── Delegated
│   ├── In Progress
│   ├── Blocked
│   ├── Completed
│   └── Failed
│
├── CAPABILITY EXECUTION
│   ├── Capability
│   ├── Tool Binding
│   ├── MCP
│   ├── API
│   ├── Workflow
│   ├── Pipeline
│   └── ADK
│
├── COMMUNICATION
│   ├── User Chat
│   ├── Slack
│   ├── Email
│   ├── Approval Request
│   └── Agent Communication
│
├── EVIDENCE / RESULTS
│   ├── Evidence
│   ├── Receipts
│   ├── Results
│   ├── Errors
│   └── Reconciliation
│
└── EXCEPTIONS
    ├── Missing Context
    ├── Ambiguous Outcome
    ├── Policy Block
    ├── Approval Required
    └── Escalation
```

## 3. Twin lifecycle

```text
UNDERSTAND
 ↓
CONTEXTUALIZE
 ↓
TRIAGE
 ↓
ALLOCATE
 ↓
PLAN / PROPOSE
 ↓
DELEGATE
 ↓
EXECUTE THROUGH GOVERNED CAPABILITIES
 ↓
VERIFY
 ↓
REPORT
 ↓
ADAPT
```

OODA operates internally:

```text
OBSERVE → ORIENT → DECIDE → ACT
```

## 4. Context boundary

The Twin receives:

```text
Canonical Spine
 ↓
Context Assembly
 ↓
Permission
Purpose
Freshness
Relevance
 ↓
AI Operational Sandbox
 ↓
Twin
```

The Twin never directly queries canonical Spine.

## 5. Agent hierarchy

```text
USER
 ↓
TWIN
 ├── Coworker
 ├── Triage
 ├── Domain Agents
 ├── Specialist Agents
 ├── Research Agents
 ├── Workflow Agents
 └── External Agents
```

The Twin remains the orchestration boundary.

## 6. ACP

ACP is the work/context handoff protocol.

```text
Twin
 ↓
ACP Work Handoff
 ↓
Agent
 ↓
Scoped Context
 ↓
Result + Evidence
 ↓
Twin
```

ACP communication does not create authority.

## 7. Work assignment contract

Every agent assignment should identify:

- Work ID;
- Task ID;
- objective;
- assignee;
- capability;
- authority envelope;
- context reference;
- constraints;
- dependencies;
- expected outcome;
- evidence requirement;
- escalation condition.

## 8. Completion contract

An agent result must contain:

- status;
- result;
- evidence;
- actions taken;
- errors;
- confidence;
- attribution;
- timestamp;
- recommended next step.

The Twin validates it against Work and Spine context before reporting completion.

## 9. Human intervention

The Twin stops and asks the human when:

- authority is insufficient;
- policy requires approval;
- context is materially ambiguous;
- risk exceeds allowed threshold;
- external outcome is ambiguous;
- reconciliation fails;
- a consequential judgment remains human-owned.

## 10. Agentic Workbench is not autonomous truth

The Agentic Workbench may contain:

- working memory;
- agent plans;
- drafts;
- temporary context;
- tool results;
- workflow state.

None of these become organizational truth automatically.

## 11. Acceptance criteria

1. Twin is user-scoped.
2. Twin operates only on bounded sandbox context.
3. Twin is the primary orchestrator.
4. Agents are bounded workers.
5. ACP is communication, not authority.
6. Capabilities are separate from tool implementations.
7. Consequential execution traverses governance.
8. Completion requires verification/reconciliation where applicable.
9. Results return to the Twin.
10. Organizational Memory promotion remains outside the Twin.
