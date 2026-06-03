# IntegrateWise Architecture Document

**Status:** CANONICAL — Supersedes all prior architecture descriptions  
**Authority:** Nirmal, Founder  
**Date:** May 28, 2026

---

## Problem

Modern work is fragmented across CRMs, support desks, communication tools, documentation systems, project trackers, and AI interfaces, which forces the human to become the integration layer between systems that do not share context.

In this model, AI repeatedly starts cold, workflows break when context is missing, and the user must continuously re-inject knowledge that no system persists operationally.

IntegrateWise is designed to solve that deeper operating-model problem by creating persistent, operational, model-independent memory that keeps AI and human work aligned across sessions, tools, models, providers, and infrastructure changes.

---

## Architectural Thesis

IntegrateWise is built on a simple thesis: humans and machines enter through different channels, but both converge into the same Spine, the same memory system, and the same governed decision model.

The interaction layer is dual-channel, the persistence layer is singular, and the projection layer surfaces the same underlying truth into three product surfaces designed for different modes of work.

This architecture positions IntegrateWise not as a chat interface, not as a workflow engine, and not as a dashboard, but as an operating environment where context is unified, memory persists, continuity survives change, and governance remains intact.

---

## Interaction Model

IntegrateWise has two channels of entry.

| Channel         | Entry Actor                 | Interface                                                                                | Purpose                                                                      |
| --------------- | --------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Human channel   | User                        | Natural language plus direct tool interaction through the Twin and Operational Workbench | Lets the user reason, inspect, edit, approve, and operate on projected truth |
| Machine channel | External tools and software | MCP pipeline                                                                             | Lets connected systems send data into IntegrateWise in a canonical way       |

On the human side, the user speaks in natural language, invokes tools, and works directly on projected data in the Operational Workbench while the Twin reasons over the same Spine-backed memory.

On the machine side, connected systems enter through MCP, which serves as the primary protocol boundary for software-to-software communication into IntegrateWise.

---

## Connection Layer

The connection layer has three distinct components that together maintain ingestion and continuity across the ecosystem.

| Component                         | Role                                                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| MCP Pipeline                      | Primary connector for tools and software; protocol-level bridge for inbound and outbound tool communication                         |
| Folder / File / Location Watchers | Passive ingestion paths that fetch records and files from designated locations into the Spine                                       |
| AI Connectors                     | Active bidirectional read/write paths that maintain file continuity, data continuity, and tool-to-tool continuity through workflows |

Loader and Normalizer are not alternatives to MCP; they are internal stages of IntegrateWise's MCP implementation. Watchers complement that protocol path by bringing records and files into the system from designated locations, while AI connectors maintain active bidirectional continuity between tools and the Spine through workflow-driven interactions.

---

## MCP Pipeline

The inbound machine flow through the protocol layer is:

```
External Tool
│
▼
MCP ──── Loader (fetch) ──── Normalizer (transform) ──── Spine
```

MCP is the boundary contract, Loader is the fetch stage, and Normalizer is the transformation stage that reformats heterogeneous source data into a common internal shape before it lands in the Spine.

IntegrateWise uses real MCP. Loader and Normalizer are appended as part of its implementation rather than presented as a proprietary alternative.

---

## Data Flow

IntegrateWise operates as a continuous round trip, not a one-way ingestion system. Data enters from tools, watchers, and connected locations, gets normalized, lands in the Spine, is projected into product surfaces, gets acted on by the user, and then maintains continuity back across the ecosystem through governed handoff and bidirectional connector paths.

The top-level flow is:

```
HUMAN                                    TOOLS / SOFTWARE / LOCATIONS
│                                                  │
│ NLP + Tools                                      │ MCP / Watchers / AI Connectors
▼                                                  ▼
Operational Workbench / Twin                        Loader → Normalizer / Watchers / Connector Flows
└──────────────────────┬──────────────────────────────┘
                       ▼
                     Spine
                       ▼
             Projection into Surfaces
                       ▼
          User review, approval, planning
                       ▼
        Handoff to user's agentic claw
                       ▼
       User executes in their own stack
                       ▼
    Continuity returns through connectors/watchers
```

This round trip is central to the architecture because continuity is only real when the system can absorb change from tools and files, preserve memory through the Spine, and maintain aligned state across future cycles.

---

## Spine

The Spine is the core persistence layer of IntegrateWise. It is not a single database but a living record implemented as one logical memory layer across multiple physical storage systems, including Postgres, Redis, Cloudflare KV, Cloudflare R2, Cloudflare D1, and a Spine DB-managed database that is accessed only through a Cloudflare Worker.

Different data types live in different storage layers according to their access patterns, but the architecture presents them as one coherent memory to every layer above. This is what allows the system to survive model switches, provider switches, and infrastructure changes without forcing the user to re-explain context.

---

## Surface Model

IntegrateWise surfaces the Spine through three product surfaces.

| Surface               | What It Is                                                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operational Workbench | Primary work surface where projected truth is shown and work happens. Left sidebar navigation. The Twin is a collapsible sidebar that pops out only when needed — surfacing insights, requesting approvals, executing actions inline. |
| Twin Workbench        | Full AI ecosystem surface — skills, knowledge, agents, prompts, conversational library. OpenWebUI-style. Conversational memory lives here. Can be positioned at different locations in the shell.                                     |
| Memory View           | Personal, Organizational, and Conversational memory surfaced in a documentation-site style. Can be positioned at different locations.                                                                                                 |

The Operational Workbench is the primary work surface. Left sidebar navigation. Domain-specific views (BizOps, Account Success, Sales, Finance, etc.). The Twin is a collapsible sidebar that pops out only when needed — surfacing insights, requesting approvals, and executing actions inline without occupying permanent screen space. Business Operations is a department within the Operational Workbench — 14 modules, cross-department rollup, founder/CEO/COO/CTO lenses.

The Twin also exists independently in the Twin Workbench as the full AI ecosystem surface — skills, knowledge, agents, prompts, conversational library. OpenWebUI-style. Conversational memory lives here. Can be positioned at different locations in the shell.

---

## Memory Model

IntegrateWise uses three memory layers: Personal Memory, Organizational Memory, and Conversational Memory. These are persistent memory layers, not temporary context windows, and they survive model changes, provider changes, and session boundaries.

| Memory Layer          | Purpose                                                                                        | Surfacing and Sharing                                                                                              |
| --------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Personal Memory       | Private preferences, personal context, notes, and working patterns belonging to the user alone | Hard-separated from organizational memory; surfacable through internal views and user-owned connectors             |
| Organizational Memory | Shared institutional knowledge, decisions, patterns, doctrine, and team-level intelligence     | Shared at company level with governed promotion paths; surfacable through internal views and user-owned connectors |
| Conversational Memory | Staging layer for interactions, discussions, raw decisions, and working context                | Surfaced within the Twin Workbench; not a separate surface                                                         |

The key architectural principle is that memory stays independent by design; sharing is not automatic and is not an architectural leak path. Information moves between layers only through governed promotion, explicit user action, or AI recommendation followed by human approval.

Personal and Organizational Memory are surfacable not only inside IntegrateWise views but also through user-owned connectors, allowing users to access their memory from their own tools and systems without collapsing the underlying separation model. Conversational Memory lives inside the Twin Workbench and serves as the staging layer between interaction and permanent knowledge.

---

## Governance

Governance is not a wrapper added on top of the system; it is part of the architecture at every layer. The governing principle is simple: AI proposes, human approves, and execution happens only after handoff into the user's own environment.

Every action has lineage, every decision is recorded, approval gates exist before execution, and governed promotion ensures that memory movement is reviewed before becoming permanent. IntegrateWise reasons, plans, and prepares actions, but execution remains outside the product boundary and is carried out by the user through their own agentic claw and stack.

The handoff model is:

```
Twin reasons and plans
│
▼
Handoff to user's agentic claw
│
▼
User executes in their own stack
```

---

## Security and Control

IntegrateWise's security posture follows enterprise integration patterns by default, including secure access paths, network isolation, governed data flows, secrets management, and restrictive exposure of managed services such as Spine DB through Cloudflare Workers rather than public direct access. This means control is structural, not merely policy language layered on after the fact.

The result is a system where nothing operational happens without approval, nothing becomes permanent memory without governance, and no memory is shared across trust boundaries unless a user or team deliberately chooses it.

---

## Continuity Across Change

A defining property of the architecture is continuity across sessions, tools, files, models, providers, and infrastructure. The model is treated as a variable and the memory as a constant, which means switching from one LLM to another does not reset the system's understanding.

That continuity is maintained not only through the Spine but also through AI connectors and watcher-based ingestion paths that preserve file continuity, data continuity, and tool-to-tool continuity across the operating environment. In IntegrateWise, continuity is not a feature flag; it is the foundation that connects the Spine, the memory layers, the three-surface model, and the governance model into one coherent operating environment.

---

## Architectural Summary

IntegrateWise can be summarized as a top-down architecture with five linked layers.

1. **Problem layer:** fragmented tools, cold-start AI, and human-held context.
2. **Interaction layer:** humans enter through NLP and tools; machines and software enter through MCP, watchers, and connector paths.
3. **Processing layer:** Loader fetches, Normalizer transforms, and all inbound continuity paths converge into the Spine.
4. **Surface and memory layer:** the Spine persists truth and projects it into the Operational Workbench, Twin Workbench, and Memory View, backed by personal, organizational, and conversational memory.
5. **Governance layer:** every action, promotion, and handoff passes through approval, lineage, and control before the user executes in their own stack.

Together, these layers define IntegrateWise as a unified operating environment where users work in one place, memory persists across change, continuity extends across the ecosystem, and execution remains under explicit human control outside the product boundary.

---

_Document: IntegrateWise Architecture — Canonical_  
_Author: Nirmal, Founder_  
_Status: Supersedes ARCHITECTURE_V2.md and all prior architecture descriptions._  
_Date: May 28, 2026_
