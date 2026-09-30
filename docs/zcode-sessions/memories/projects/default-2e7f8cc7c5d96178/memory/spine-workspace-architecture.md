---
name: spine-workspace-architecture
description: Canonical Spine Workspace operational architecture — Twin-centric,
  four semantics, three loops
metadata:
  node_type: memory
  type: reference
  originSessionId: sess_2e2e4d48-95da-47e3-9a38-921fd276dbb3
---

**Source**: ChatGPT design conversation (2026-08-24) — canonical reference for spineworkspace-live implementation.

## Core Architecture

**Twin as sole orchestrator** (Option A confirmed) — all agent coordination through Twin. Gives single point of control, complete audit trail, simplified security, consistent UX.

**Agent hierarchy**:

```
Twin (Orchestrator)
├── Triage Agent (Priority Interrupter) — triggers: confidence < 70% OR urgency = High
├── Coworker Agent (General Assistant) — cross-domain, user-facing tasks
└── Domain Agents (Specialists) — Finance, Sales, Support, etc.
External Agents — registered via Spine tokens, all comms through Twin
```

## Four Operational Semantics (not buttons)

| Semantic              | Implementation                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------- |
| **Store in Spine**    | All context/events/receipts → Spine Fabric                                                  |
| **Ask your Twin**     | Workbench click → Twin OODA → Spine query → projection                                      |
| **Approve your Twin** | Human decision → governance check → capability resolution → execution → receipt → reconcile |
| **Reject/Rework**     | Feedback into next OODA cycle (not terminal)                                                |

## Three Continuous Loops

1. **Context Loop**: Work → Observe → Spine → Assemble → Project
2. **Decision Loop**: Context → Twin → Proposal → Human → Decision
3. **Execution Loop**: Decision → Govern → Execute → Receipt → Reconcile → Spine → New Context

## Coordination Protocol

- **Transport**: Spine Message Bus (WebSockets + REST fallback)
- **Format**: Structured JSON + optional natural language
- **Addressing**: `spine://agent/{agent-id}/{capability}`
- **Reliability**: At-least-once delivery with dedup
- **Security**: Spine tokens + capability-based permissions

**All communication flows through Twin** — external agents cannot communicate directly with internal agents.

## Key Decisions Resolved

- **Observation model**: Hybrid (Option C) — automatic + explicit invocation
- **External agent auth**: Spine tokens (time-limited, scoped)
- **Work transfer**: Structured JSON + human-readable summary, validated against schema
- **Learning storage**: Spine Memory (auditable) + Agent Cache (performance)
- **Learning scope**: Per-user patterns + Domain best practices + Global insights (weighted: User > Domain > Global)
- **Tool priority**: Capability registry → best tool (API/MCP/Spine/ADK) → auth from Spine → execute → normalize → store receipt

## Tracing Mapping

The custom spans in `iw-agent-runtime` map directly:

- `invoke_agent` = Twin's OODA turn (one per user decision cycle)
- `chat` = `gatewayChat` → `env.AI.run()` model invocation
- `execute_tool` / `tool_approval` = capability execution / governance gates
- Identity attrs: `gen_ai.agent.name=id=twin`, `gen_ai.conversation.id=session`
- Payload recording: messages + tool args/results

## Documentation Wiki (Spineworkspace-docs-wiki)

**Location**: `/Users/nirmal/Github/Spineworkspace-docs-wiki.zip` → extracted at `/tmp/iw-docs-wiki/Spineworkspace-docs-wiki/`

**Three-View Abstraction Model** (from wiki README):

```
┌─────────────────────────────────────────────────────────────┐
│                    USER VISIBILITY PYRAMID                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   LEVEL 1: ONE VIEW  ← Public docs (docs.spineworkspace.com)  │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  User Experience + User Workbench                      │   │
│   │  "Self-Organizing Workspace"                          │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                             │
│   LEVEL 2: OPERATOR VIEWS  ← Partial visibility              │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  AI Working + AI Workbench                            │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                             │
│   LEVEL 3: HIDDEN SYSTEM  ← NOT IN PUBLIC DOCS             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │  System Working + Execution Path                       │   │
│   └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

**Internal agents documentation** (`internal/agents/`):

- `spine-agent-network.mdx` — Complete architecture: Twin-centric, 3-level hierarchy (~120+ agents), context-first handoffs, governed execution
- `core-agents.mdx` — 5 always-active foundation agents: Twin (Orchestrator), Schema (Librarian), Coworker (Sidekick), Discovery (Scout), Triage (Traffic Cop). Shared 3-layer architecture: Control → Execution → Integration
- `domain-agents.mdx` — 7 categories (Research 4, Browser 4, Coding 4, Software Factory 8, Marketing 4, Content 3, Personal 3) = 30+ specialists. Domain contract → Capability layer → Workflow engine → Integration layer

**Architecture index** (`architecture/README.mdx`): Canonical authority hierarchy with `SYSTEM_ARCHITECTURE_CANONICAL.md` as primary, constitutions (Governance, Twin, Capability, Connector, Projection, Runtime), data models, MCP/connector mesh, deployment.

## Unresolved Item

**apps/web pins `ai@5.0.115` + `@ai-sdk/*@^4.x`** — below Cloudflare-supported `ai@^6.0.0 || ^7.0.0` range. `wrapAISDK` requires v6/v7. **Do not upgrade silently** — ask before any web-app AI SDK migration.

**Why**: This is the canonical architecture doc that the spineworkspace-live repo implements. All agent/runtime code should conform to these invariants.

**How to apply**: Reference when designing new agents, modifying Twin behavior, or adding tracing spans. Verify new code doesn't violate Twin-centric orchestration or the three-loop model.
