# IntegrateWise — Solutions & Product Overview

## What IntegrateWise Is

IntegrateWise is a Knowledge Workspace built on the Spine, powered by governed AI. It connects every tool a business uses into one intelligent system that thinks, acts, and learns — with full human oversight.

## Core Architecture

```
Experience Layer → Gateway → Workspace Runtime → External Connectivity → Data Plane → Spine (SSOT)
```

### Three Data Flows

| Flow                    | Path                                          | Purpose                             |
| ----------------------- | --------------------------------------------- | ----------------------------------- |
| **Flow A** (Structured) | OAuth → Loader → Pipeline (8-stage) → Spine   | CRM, billing, support data          |
| **Flow B** (Context)    | OAuth → Loader → Pipeline → Spine + Knowledge | Emails, docs, meetings              |
| **Flow C** (AI)         | D1 Buffer → Triage → Knowledge UI → AI Chat   | AI reasoning, never writes to Spine |

### Cognitive Layer (Think → Act → Govern)

- **Think**: AI reasoning engine with SignalEngine, Twin triggers, brainstorm
- **Act**: Execution engine for approved actions
- **Govern**: Policy gate — every autonomous action requires approval

## Product Family

### MuleSoft Account Success (Primary Wedge)

- CSM Accounts Hub: daily operating view
- Intelligence Center: portfolio management for CS leaders
- Strategic Account Success: executive/board view

### BizOps Executive Suite

- Founder Ops: daily cockpit
- CEO Dashboard: company-wide performance
- COO Command Center: operations
- CIO/CTO Dashboard: technology landscape

## Key Differentiators

1. **Schema as Backend IP**: Frontend never sees entity_type or field names
2. **Entity 360**: Unified view assembling truth + context + signals + memory + goals
3. **Twin Triggers**: Evidence-backed insights with what/why/action/risk
4. **Identity Resolution**: S7.5 dedup with HITL merge/keep-separate/defer
5. **Trust Layer**: Every insight shows evidence chain, confidence, source flows
