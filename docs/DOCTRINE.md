# IntegrateWise Doctrine

> Version: 1.0 — May 2026
> Authority: Nirmal (Founder)
> This document is the canonical language reference for the entire repo.

---

## The Core Insight

The system does not tell you what is true. The system gives you the context to decide what is true.

---

## Foundational Definitions

| Component      | Definition                                                            |
| -------------- | --------------------------------------------------------------------- |
| **Spine**      | Context Substrate                                                     |
| **MCP**        | Context Protocol                                                      |
| **Twin**       | Context Reconstruction and Reasoning                                  |
| **Operator**   | Context Operations                                                    |
| **Governance** | Controlled Context Mutation                                           |
| **Memory**     | Preserved Context                                                     |
| **Continuity** | Context surviving across time, systems, models, providers, and people |

---

## What the Spine Holds

Not truth. Context.

The Spine holds all context — explicit and hidden, confirmed and contradictory, approved and rejected. A customer complaint is context. A sales note is context. A support interpretation is context. A founder hypothesis is context. A rejected proposal is context. A contradictory memory is context. None of those are truth. All of those are context.

```
SPINE (Context Substrate)
├── Explicit Context
│   ├── Contacts, deals, tickets, documents, tasks
│   ├── Data that came from tools
│   └── Data that was entered directly
│
├── Hidden Context
│   ├── Patterns across entities
│   ├── Signals from agents
│   ├── Anomalies detected by the Operator
│   └── Drift detected by the Continuity agent
│
├── Relationships
│   ├── Which contact belongs to which account
│   ├── Which deal depends on which project
│   ├── Which ticket relates to which feature
│   └── Graph of how entities connect
│
├── History
│   ├── How entities changed over time
│   ├── What decisions were made and when
│   ├── What proposals were approved and rejected
│   └── What patterns emerged and faded
│
├── Signals
│   ├── AI-generated detections
│   ├── Risk indicators
│   ├── Opportunity indicators
│   └── Anomaly flags
│
├── Decisions
│   ├── Approved proposals
│   ├── Rejected proposals
│   ├── Governance outcomes
│   └── Policy changes
│
└── Memory
    ├── Organisational (institutional context)
    ├── Conversational (reasoning context)
    └── Personal (individual preference context)
```

---

## What the Twin Does

The Twin reconstructs context. Not truth.

It assembles the pieces — the complaint, the note, the interpretation, the hypothesis, the rejection, the decision, the contradiction — into a coherent picture. Then it reasons over that picture. The human decides what is true. The Twin surfaces the context needed to decide.

The Twin does not hallucinate. It reads from the Spine. It shows the reasoning chain. The human decides.

---

## The Four Agents

### Triage Bot — Intake Agent

Sits between the external world and the Spine. Receives content, processes it through governance, and gets it into memory. Nothing enters memory without passing through the Triage Bot. Nothing enters memory without governance approval.

### Twin — Context Reconstruction and Reasoning

Reads from the Spine and reconstructs the context needed to make a decision. Generates proposals and insights. Does not execute without governance approval. Does not hallucinate.

### Operator — Context Operations

Monitors the entire system and keeps it running. Detects failures, stalls, drift, and anomalies. Corrects automatically where possible. Escalates to the human when it cannot.

### Continuity — Context Integrity Agent

Ensures context is never lost. Runs drift detection, memory consistency checks, and context integrity audits. Creates reconciliation proposals when it finds problems. The human approves. The Pipeline fixes.

---

## The Three Data Paths

### Sync Path (External → Spine)

Tools sync into the Spine through the Loader and Normalizer. Creamy layer (onboarding), Background sync (full history), Delta sync (every 6 hours), Cron discovery (every 5 minutes). All data is normalized before it enters the Spine.

### Read Path (Spine → Surfaces)

Every surface, every agent, every user reads from the Spine. Not from external APIs. Not from connectors. From the Spine. Fast, local, governed, always available.

### Write-Back Path (Spine → External)

Approved proposals execute write-backs through the Pipeline to connectors to external APIs. Rarest path. Always governed. Always logged with full lineage.

---

## Governance

The system proposes. The human approves. No mutation occurs without explicit consent.

Every agent that wants to change something must first create a proposal. The proposal enters the governance queue. A human reviews it with full context. The human approves or rejects. Only approved proposals are executed. Every execution is logged with full lineage.

---

## Memory

Three layers. All preserved context.

- **Organisational memory** — Approved knowledge and decisions. Institutional context that survives when team members leave.
- **Conversational memory** — Session-level reasoning and interaction history. The why behind the what.
- **Personal memory** — Patterns and preferences that make the Twin adaptive to each user.

---

## The Language Rules

When writing about this system, use this language:

| Say this                             | Not this                          |
| ------------------------------------ | --------------------------------- |
| Spine is the context substrate       | Spine is the source of truth      |
| Spine holds context                  | Spine holds truth                 |
| canonical context                    | canonical truth                   |
| context substrate                    | single source of truth            |
| Twin reconstructs context            | Twin reconstructs truth           |
| Governance controls context mutation | Governance controls truth         |
| Memory preserves context             | Memory stores truth               |
| Continuity ensures context survives  | Continuity ensures truth persists |

---

## The Doctrine, Stated Once

Most systems manage data.
Knowledge systems manage information.
Memory systems manage memory.

**IntegrateWise manages context.**

Continuity is how that context endures — across time, across systems, across models, across providers, and across people.

The Spine is the context substrate — where context lives.
MCP is the context protocol — how context moves.
The Twin is context reconstruction and reasoning — how context becomes useful.
The Operator is context operations — how context flows are protected from infrastructure failure.
Governance is controlled context mutation — how context changes safely.
Memory is preserved context — how context survives across sessions and time.
Continuity is the property that prevents context from being lost.

---

_This document supersedes all prior language about "source of truth" in the context of the Spine._
_The architecture does not change. The framing does._
