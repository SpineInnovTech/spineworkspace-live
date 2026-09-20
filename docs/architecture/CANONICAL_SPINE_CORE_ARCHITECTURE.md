# Canonical Spine Core Architecture

> **Version**: 1.0.0  
> **Date**: 2026-09-03  
> **Authority**: Nirmal (Founder)  
> **Status**: Architectural Lock

---

## Overview

This document defines the canonical architecture for Spine Core, establishing the definitive boundaries between truth, interaction, work coordination, and AI execution.

---

## The Definitive Layer Hierarchy

```text
                     SpineWorkspace (The Product)
                           │
                    Spine Workbench (The Interaction Layer)
                           │
                    ┌──────┴──────┐
                    │             │
              Agentic Home     Role Lenses (Founder, CS, Sales...)
              ("What to do")   (Entity 360, Pipeline, Timeline...)
                    │             │
                    └──────┬──────┘
                           │
                       Spine Core (State & Work Coordination)
                     [Context • Work • Memory • Governance]
                           │
                      Spine Fabric (The Foundation)
                           │
          ┌────────────────┼────────────────┐
          │                │                │
     Connectors     Execution Engine   AI Provider Fabric
    (SaaS / Data)      (Hermes / MCP)   (Model Router: Grok/OpenAI/Anthropic)
          │                │                │
          └────────────────┼────────────────┘
                           │
                     Reconciliation
                           │
                           ▼
                       Spine Core
```

---

## What The Core Is

### Core Definition

> **Spine Core is the persistent business-context and Work coordination layer that maintains what is known, what needs to happen, who or what is responsible, what actions are authorized, and whether the resulting outcome is true.**

### Core's Actual Primitives

| Primitive          | Meaning                                                          | Architectural Role          | Authoritative Store                  |
| ------------------ | ---------------------------------------------------------------- | --------------------------- | ------------------------------------ |
| **Context**        | What the business currently knows and what it means              | Gives Work meaning          | Core Spine Graph (`spine_*`)         |
| **Memory**         | Persistent evidence, knowledge, decisions, signals and history   | Gives Work continuity       | D1 Typed Memory (`memory_*`)         |
| **Work**           | The unit through which business objectives get executed          | Central coordination object | Task / Objective Store               |
| **Decision**       | A meaningful choice made by human or governed AI                 | Explicit choice             | HITL Governance / Decision Records   |
| **Action**         | An authorized change to the business                             | Authorized mutation         | Execution / Dispatch Engine (Hermes) |
| **Outcome**        | What actually happened as a result                               | Observed result             | Re-ingestion pipeline                |
| **Governance**     | Who/what is allowed to decide and act                            | Authority & permissions     | Governance Plane (`services/govern`) |
| **Reconciliation** | Verification that external reality matches Spine's understanding | Reality verification        | Normalizer & Reconciliation Engine   |

### The Central Object

The central object is **Work**.

Therefore:

> **Context gives Work meaning. Memory gives Work continuity. Governance gives Work authority. Execution changes reality. Reconciliation brings reality back into Spine.**

---

## What The Core Is NOT

The Core is **not**:

- An AI model
- An agent platform
- A chatbot
- A collection of integrations
- A dashboard
- A memory database
- A provider
- Agentic Home itself

Those are either **inputs, consumers, execution mechanisms, or surfaces** around the Core.

---

## The Core Architecture

```text
                         SPINE CORE
                            │
             ┌──────────────┼──────────────┐
             │              │              │
          CONTEXT          WORK        GOVERNANCE
             │              │              │
             └──────────────┼──────────────┘
                            │
                         MEMORY
                            │
                     CONTINUITY LOOP
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
     Human                Twin                Agent
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                         ACTION
                            │
                     SOURCE SYSTEMS
                            │
                       RECONCILIATION
                            │
                            ▼
                         SPINE
```

---

## The Fundamental Loop

```text
KNOW
 ↓
UNDERSTAND
 ↓
DECIDE
 ↓
WORK
 ↓
ACT
 ↓
VERIFY
 ↓
LEARN
 ↓
KNOW
```

This is the **Core**. Everything else—**Agentic Home, Twin, agents, connectors, AI providers, Workbenches, projections and integrations**—should plug into that loop rather than redefine it.

---

## Where Agentic Home Fits

Agentic Home is the **front door to the Core**.

```text
                 AGENTIC HOME
                       │
          "What should I work on?"
                       │
                       ▼
                     WORK
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
        Human         Twin        Agent
          │            │            │
          └────────────┼────────────┘
                       ▼
                    ACTION
                       ▼
                 RECONCILIATION
                       ▼
                     CORE
```

Agentic Home should therefore **render Core state**, not become another independent data system.

---

## Where AI Providers Fit

They sit even further down:

```text
Agentic Home
      ↓
     Work
      ↓
 Capability
      ↓
 AI Runtime / Router
      ↓
 ┌──────────┬──────────┬──────────┐
 │ Provider │ Provider │ Provider │
 │    A     │    B     │    C     │
 └──────────┴──────────┴──────────┘
```

The Core should say:

> **"I need reasoning for this Work."**

It should **not** say:

> "Use Claude."

The provider layer decides how that capability is fulfilled.

---

## Where Spine Workbench Fits

Spine Workbench is the **primary interaction/rendering layer over Spine Core**.

```text
                         SPINEWORKSPACE
                              │
                    ┌─────────┴─────────┐
                    │                   │
             SPINE WORKBENCH       AGENTIC HOME
                    │                   │
                    └─────────┬─────────┘
                              │
                         SPINE CORE
                              │
        ┌─────────────┬───────┼────────┬─────────────┐
        │             │       │        │             │
     Context        Work    Memory  Governance    Reconciliation
                              │
                              ▼
                       Execution Fabric
                              │
                    ┌─────────┴─────────┐
                    │                   │
                  Human          Twin / Agents
                                      │
                                      ▼
                              AI Provider Fabric
```

### The Distinction

**Spine Core** = what the system **knows and does**.

**Spine Workbench** = where humans **see, understand, decide, and work with it**.

**Agentic Home** = the **default work-oriented entry surface** inside the Workbench.

---

## Workbench Should Not Be Another Database

It should consume **projections from Core**:

```text
Core State
    ↓
Projection
    ↓
Spine Workbench
    ↓
Human interaction
    ↓
Governed command
    ↓
Core
```

### Example

**Core:**

```text
Work #482
Context: Enterprise Renewal
Risk: High
Decision: Required
Twin proposal: Ready
```

**Workbench renders:**

```text
┌──────────────────────────────────────────┐
│ Enterprise Renewal                       │
│                                          │
│ Risk: HIGH                               │
│ Renewal probability: 61%                 │
│                                          │
│ WHY                                      │
│ • Usage ↓ 18%                            │
│ • Support escalation ↑                   │
│ • Renewal date in 21 days                │
│                                          │
│ TWIN                                     │
│ Proposed recovery plan                   │
│                                          │
│ [ Approve ] [ Modify ] [ Reject ]        │
└──────────────────────────────────────────┘
```

The buttons don't directly mutate the UI's local state as the source of truth.

They produce a **governed command against Core**.

---

## Workbench Layers

Workbench is conceptually:

```text
SPINE WORKBENCH
│
├── Agentic Home
│   ├── My Work
│   ├── Needs Attention
│   ├── Decisions
│   ├── Approvals
│   └── Twin Activity
│
├── Work
│   ├── Active
│   ├── Pending
│   ├── Blocked
│   └── Completed
│
├── Context
│   ├── Business Context
│   ├── Accounts
│   ├── Projects
│   ├── Objectives
│   └── Processes
│
├── Intelligence
│   ├── Twin
│   ├── Agents
│   ├── Signals
│   ├── Forecasts
│   └── Risks
│
├── Decisions
│   ├── Pending
│   ├── Approved
│   └── Rejected
│
└── Continuity
    ├── Evidence
    ├── History
    ├── Actions
    └── Reconciliation
```

These are **lenses**, not separate products.

---

## The Important Architecture

The clean hierarchy is:

```text
                     SpineWorkspace
                           │
                    Spine Workbench
                           │
                    ┌──────┴──────┐
                    │             │
              Agentic Home     Other Lenses
                    │             │
                    └──────┬──────┘
                           │
                       Spine Core
                           │
                    Spine Fabric
                           │
          ┌────────────────┼────────────────┐
          │                │                │
       Connectors       Execution        AI Providers
```

---

## Clear Boundaries

### 1. Spine Core is not an AI model or a chatbot

- It maintains operational truth, entity graphs, pending work, and reconciliation state
- It does not depend on any specific LLM provider

### 2. Agentic Home is not a separate database or competing product

- It is the **work-oriented front door** inside Spine Workbench
- It renders what needs attention, pending decisions, and active work without maintaining its own siloed operational state

### 3. AI Providers are replaceable execution infrastructure

- The Core requests: _"Reason over this Work and prepare a proposal."_
- The AI Router/Gateway (Cloudflare AI Gateway) fulfills that capability across Grok, Anthropic, OpenAI, or Perplexity without the Core caring which model executed the step

### 4. Workbench controls emit governed commands, not raw DB mutations

- When a user clicks `[ Approve ]`, it creates a signed, governed command sent to the Core
- Core dispatches through Hermes, awaits provider confirmation, reconciles the outcome, and updates the projection

---

## Canonical Core Statement

> **Spine Fabric is the foundation. Spine Core is the canonical state and work coordination engine. Spine Workbench is the interaction layer. Agentic Home is the primary work-oriented surface. AI providers are replaceable intelligence infrastructure.**

This doctrine cleanly locks the architecture: **truth, interaction, work coordination, and AI execution** each have an exact, unambiguous place in the system.

---

## Implementation Implications

### Memory Provider Integration

Given this architecture, external memory providers (Mem0/Zep/Letta) become:

```text
AI Provider Fabric
      ↓
Memory Provider Layer
      ↓
┌──────────┬──────────┬──────────┐
│  Mem0   │   Zep    │  Letta   │
└──────────┴──────────┴──────────┘
      ↓
Memory Provider Interface
      ↓
   Spine Core
```

The providers are **substrate for retrieval mechanics**, not authorities on business meaning.

### External Memory Provider Strategy

- **Spine owns meaning**: Business Context, Work, Decisions, Actions, Outcomes, Evidence, KPIs, Risks, Governance
- **Providers own retrieval**: embeddings, semantic retrieval, conversation memory, temporal retrieval, graph traversal
- **Canonical memory remains native**: Spine maintains authoritative representation
- **"AI rented. Memory owned"**: Semantic memory infrastructure can be rented, canonical business memory remains owned by Spine

---

## Governance Considerations

### Authority Boundaries

- **Spine Core**: Maintains canonical state and coordination
- **Spine Workbench**: Interaction layer that emits governed commands
- **Agentic Home**: Primary work-oriented surface
- **AI Providers**: Replaceable intelligence infrastructure
- **Memory Providers**: Substrate for retrieval mechanics

### Write Authority

- Workbench controls emit governed commands, not raw DB mutations
- All consequential operations go through Governance
- Spine Core is the canonical state authority
- External providers cannot become authorities on business meaning

---

## Success Metrics

### Architectural Clarity

- Clear separation between truth, interaction, work coordination, and AI execution
- No competing authorities for business meaning
- Provider swapability without architectural disruption
- User mental model: "Spine remembers" not "Zep remembered"

### Business Impact

- Improved operational truth consistency
- Better governance control
- Enhanced provider flexibility
- Reduced architectural complexity

### Operational

- Provider independence
- Simplified mental model
- Clear boundaries for development
- Better maintainability

---

## Current Status

### ✅ Completed (2026-09-03)

- Memory table TTL standardization
- Business context and KPI integration
- Evidence restructure with causal observations
- External memory provider research
- Corrected memory provider architecture
- **Canonical Spine Core architecture definition and lock**

### 🔄 In Progress

- Subdomain architecture definition
- Common sidebar structure specification
- Platform component documentation

### 📋 Pending

- Create 19 missing memory tables
- Fix role-to-projection mapping
- Fix endpoint truncation in generator

---

## Architectural Decision Record

### Decision

- **Spine Core** = canonical state and work coordination engine
- **Spine Workbench** = interaction layer over Core
- **Agentic Home** = primary work-oriented surface within Workbench
- **AI Providers** = replaceable intelligence infrastructure
- **Memory Providers** = substrate for retrieval mechanics, not authorities

### Rationale

- Establishes clear boundaries between truth, interaction, work coordination, and AI execution
- Preserves governance boundaries
- Enables provider swapability
- Simplifies user mental model
- Aligns with "AI rented. Memory owned" principle

### Alternatives Considered

- Agentic Home as Core (rejected - confuses interaction with coordination)
- Providers as authorities (rejected - governance boundary risk)
- Workbench as separate database (rejected - truth fragmentation)

### Impact

- Core maintains canonical authority
- Workbench renders projections, not truth
- Providers are implementation details
- Architecture remains stable regardless of provider changes
- Governance preserved across all layers

---

## References

- [ChatGPT - Workbench for Human AI Twin via Spine Business](https://chatgpt.com/g/g-p-69ff5004949881918e9c45b51e437475-workbench-for-human-ai-twin-via-spine-business/project)
- [ChatGPT - Workbench for Human AI Twin via Spine Business](https://chatgpt.com/g/g-p-69ff5004949881918e9c45b51e437475-workbench-for-human-ai-twin-via-spine-business/c/6a98c5f5-a728-83e8-8034-5587d73f19f9)
- [architecture/ROLE_WORKBENCH_PROJECTION_MEMORY_WRITEUP.md](architecture/ROLE_WORKBENCH_PROJECTION_MEMORY_WRITEUP.md)
