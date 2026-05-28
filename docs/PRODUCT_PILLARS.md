# IntegrateWise — Product Pillars

**v2.0 · May 28, 2026**
**Author:** Nirmal, Founder
**Status:** LOCKED — Core product definition
**Scope:** Product, marketing, sales, engineering. Every feature maps to one of these.

---

> These are not features. They are the reasons someone buys IntegrateWise.
> Every surface, every component, every API exists to deliver one of these.

---

## PRODUCT SEQUENCE

### The Cycle (How It Works)

```
Connect → Normalize → Store → Project → Act → Approve → Remember → Loop
```

1. **Connect** — Loader pulls from any tool, any format, any frequency
2. **Normalize** — 8-stage cognitive pipeline. LLM at stages 2, 3, 4, 6. Output = MCP tool calls
3. **Store** — Spine holds canonical truth. Entity resolution. Relationship graph. Signal layer
4. **Project** — Workbenches surface the right slice for the right human
5. **Act** — AI proposes actions based on full context
6. **Approve** — Human approves, rejects, or modifies. Nothing executes without say-so
7. **Remember** — Every decision, outcome, context captured. Memory compounds
8. **Loop** — Next cycle: Loader picks up changes. Spine grows. AI gets smarter

---

### The 7 Pillars

#### 1. One Surface — Stop Juggling Tools

**The pain:** Every morning starts with 12 tabs. CRM. Support desk. Slack. Docs. Email. AI chat. Six tools, six contexts, zero coherence. The human is the integration layer.

**What IntegrateWise delivers:** One surface where everything is connected. All your tools, one view. Your CRM data next to your support tickets next to your conversations. No more tab switching. No more copying context. No more "let me check three tools to answer that question."

**How it works:** The Loader pulls from every connected tool. The Normalizer resolves everything into one canonical schema. The Spine holds the unified truth. Every workspace reads from the same Spine. One surface. One context. Everything connected.

**The proof:** Open IntegrateWise. Ask about an account. It knows the CRM data, the support tickets, the last meeting, the open tasks — from every tool — without you assembling it.

---

#### 2. Memory — It Knows Everything, Always

**The pain:** AI forgets everything when the tab closes. Decisions made in ChatGPT vanish. Context built over months evaporates in seconds. Every session starts from zero. The organisation never learns.

**What IntegrateWise delivers:** Three layers of persistent memory that never reset.

```
PERSONAL MEMORY     — your private notes, preferences, decisions. Yours alone.
ORG MEMORY          — approved institutional knowledge. Shared with the team.
                      Survives people leaving. The organisation remembers.
CONVERSATIONAL AI   — every AI session, every model, every exchange.
                      Threaded, searchable, semantically indexed.
                      Switch from GPT to Claude to Gemini — it still remembers.
```

**How it works:** Every AI session writes to `memory.conversational_memory`. Approved insights promote to `memory.org_memory`. Personal notes live in `memory.personal_memory` — hard boundary, only you can read them. pgvector enables semantic search across all three layers. The Twin reads from all three before every response.

**The proof:** Close the tab. Come back tomorrow. Ask the Twin about a decision made three months ago. It knows. Because it read from org_memory, not from model weights.

---

#### 3. Operating Environment — AI Thinks in Context, Waits for Human Approval

**The pain:** AI tools are either too dumb (no context) or too autonomous (acts without asking). Either the AI doesn't know enough to be useful, or it does things you didn't approve. Works across all tools and all AI models.

**What IntegrateWise delivers:** An operating environment across all tools and AI models where every AI reasons over full context and proposes actions that wait for your approval before anything happens.

```
AI reads from Spine (full context — not 2%, not fragments, everything)
AI reasons over unified truth
AI proposes → human approves → system executes
Nothing executes without your say-so
Works with any model: GPT, Claude, Gemini, local models
```

**How it works:** The Twin assembles Entity 360 — Truth + Context + Memory + Signals — before every response. The Normalizer ensures every tool's data is in the same canonical schema. The Governed Proposal lifecycle (`draft → pending_review → approved → executing → completed`) enforces the approval gate. The Triage Bot is the only writer to memory — nothing enters the knowledge base without human confirmation.

**The proof:** The Twin surfaces "Acme Corp is at risk." It proposes three actions. You see the reasoning, the evidence, the expected impact. You approve. Only then does anything happen. The AI thought in context. You stayed in control.

---

#### 4. Governance & Control & Security — Nothing Happens Without Your Approval

**The pain:** AI systems act autonomously. You don't know what changed, when, or why. There's no audit trail. No way to reverse. No way to know if the AI did something you didn't want.

**What IntegrateWise delivers:** Every action, every memory write, every data change is governed. Full audit trail. Human approval required for every consequential action. Nothing executes without your say-so.

```
PROPOSAL LIFECYCLE:
  draft → pending_review → approved | rejected → executing → completed | failed

GOVERNANCE RULES:
  auto     — low-risk, high-confidence actions (notify, draft)
  manual   — human review required (create, update, escalate)
  restricted — senior approval required (destructive, financial, legal)

AUDIT TRAIL:
  Every action logged before it executes
  Immutable. Lineage preserved forever.
  Every decision traceable to its originating signal and evidence.

SECURITY:
  Personal memory: hard boundary — only you can read it
  Org memory: RLS — tenant isolation
  All writes: CF Worker → Triage Bot → Supabase (no direct DB access)
  No external entity touches Supabase directly
```

**How it works:** The Governance Rail sits between cognition and execution. Every proposal passes through it. The Triage Bot scores confidence, checks for conflicts, routes to the right approval level. The audit log is written before the action executes — not after. Lineage is immutable.

**The proof:** Six months from now, ask "why did we update this account record?" The system shows you: which signal triggered it, which proposal was created, who approved it, when it executed, what the outcome was. Full chain. Nothing hidden.

---

#### 5. Continuity — Between Systems, Work, and Your Memory

**The pain:** Context is lost constantly. Between tools. Between sessions. Between team members. When someone leaves, their knowledge walks out the door. When a project ends, the reasoning behind decisions evaporates. Every new session, every new hire, every new tool starts from scratch.

**What IntegrateWise delivers:** Continuity across everything. Between tools (MCP closes the loop automatically). Between sessions (memory persists). Between team members (org memory survives people). Between AI models (switch models, context stays). Between work and memory (every decision captured, every outcome recorded).

```
TOOL CONTINUITY:
  Operator acts in Jira → MCP reads Jira on next sync
  Spine updates → next playbook reflects what was done
  The loop closes automatically. No manual reporting.

SESSION CONTINUITY:
  Close the tab. Come back. The Twin remembers.
  Switch from GPT to Claude. The context stays.
  Memory doesn't reset. It compounds.

TEAM CONTINUITY:
  Someone leaves. Their knowledge stays in org_memory.
  New hire onboards with full institutional context.
  Decisions made before they joined are searchable.

WORK CONTINUITY:
  Every action logged. Every outcome recorded.
  Every decision traceable to its evidence.
  The organisation learns from everything that happens.
```

**How it works:** The MCP connector reads from every connected tool on every sync cycle. The Normalizer detects what changed. The Spine updates. The Twin's next response reflects the new state. Memory compounds with every cycle. The longer the system runs, the more valuable it becomes.

**The proof:** A team member leaves. Their replacement opens IntegrateWise. They ask the Twin about the accounts they inherited. The Twin knows every decision, every commitment, every risk — because it was all captured in org_memory. The knowledge didn't leave with the person.

---

#### 6. MCP — The Universal Connector

**The pain:** Every integration platform uses multiple protocols — REST for some tools, webhooks for others, custom SDKs for others. MCP is one lane in a multi-lane system. The LLM gets fragments, not full context. It hallucinates. It fills in what it cannot see.

**What IntegrateWise delivers:** One protocol. All tools. All directions. No exceptions. MCP is not a feature — it is the architecture. Every internal service is an MCP server. Every call is an MCP tool call. Every response is an MCP tool result.

```
External tool (any) speaks MCP
     ↓
MCP Server (universal bridge)
     ↓
Loader (fetches, source-agnostic)
     ↓
Normalizer (8 stages, identity erased)
     ↓
Spine (canonical entities, no tool identity)
```

**What MCP is NOT:**
- NOT a HubSpot connector
- NOT a Jira connector
- NOT a Figma connector
- NOT tied to any specific tool

**How it works:** The Normalizer's job is to understand what a piece of data *is* and what should happen to it — that is an LLM reasoning task. The output of that reasoning is in the language the LLM already speaks: MCP tool calls. No adapter. No mapper. No translation layer. The LLM processes faster because fewer tokens are spent, there is no ambiguity in what to do, and parallel batch tool calls are supported natively.

**The proof:** Other platforms: MCP for some tools, REST for others, webhooks for others. Translation happens 3-4 times across the pipeline. IntegrateWise: one lane. All tools. All directions. Source identity dies at the Normalizer. The Spine never knows which tool produced the data.

**The tagline:** Normalize Once, Render Anywhere.

---

#### 7. No Execution Surface — Handoff to User's AI

**The pain:** AI platforms either execute autonomously (risky) or just suggest (useless). There's no middle ground where the AI prepares everything and the human's own tools execute.

**What IntegrateWise delivers:** IntegrateWise does not provide an execution surface. It provides the handoff. The Twin assembles full context, proposes actions with evidence and reasoning, and hands the complete package to the user's AI for execution in their own tools.

```
IntegrateWise:
  Connects → Normalizes → Stores → Projects → Proposes

User's AI:
  Receives proposal + full context → Executes in user's tools
```

**How it works:** The Governed Proposal lifecycle produces a complete action package: what to do, why, with what evidence, at what confidence level, with what expected impact. This package is handed to the user's AI (Twin or external) which executes in the user's own environment. IntegrateWise never touches the execution surface.

**The proof:** The Twin says "Update Acme's health score in HubSpot from 78 to 65, flag for renewal risk, and schedule a CSM call." It shows the full reasoning chain. The user's AI executes in HubSpot. IntegrateWise records the outcome. The loop closes.

---

### The 7 Pillars — One Statement Each

| #   | Pillar                | One Line                                                                        |
| --- | --------------------- | ------------------------------------------------------------------------------- |
| 1   | One Surface           | Stop juggling tools. Everything connected, one place.                           |
| 2   | Memory                | It knows everything, always. Personal, org, and conversational — never resets.  |
| 3   | Operating Environment | AI thinks in context. Waits for your approval. Any model, full context.         |
| 4   | Governance & Control  | Nothing happens without your say-so. Full audit trail. Immutable lineage.       |
| 5   | Continuity            | Between systems, work, and memory. The loop closes automatically.               |
| 6   | MCP                   | The Universal Connector. One protocol. All tools. Normalize Once, Render Anywhere. |
| 7   | No Execution Surface  | Handoff to user's AI. IW proposes, your AI executes.                            |

---

## OPS SEQUENCE

### Founding IP (August 2025 — Immutable)

| Layer | What | IP |
|-------|------|----|
| Trait Detection | 18 traits. Objects identified by behavior, not label. | HubSpot Contact = Salesforce Lead = Jira Reporter = same Person |
| Resource Type | 7 canonical types: Person, Organization, Opportunity, Task, Event, Document, Financial | Any new tool: trait → type → schema → pool → neutralized |
| Loader | Universal intake membrane. MCP-native from first byte. | Source-agnostic. Tracks provenance. Backpressure handling. |
| Spine | Canonical single source of truth. | Adaptive schema, Entity resolution, Relationship graph, Signal layer |

### Infrastructure

| Component | Role |
|-----------|------|
| CF Workers (23+) | Stateless workflows, globally distributed |
| Supabase | Durable truth (memory.*, RLS, pgvector) |
| CF D1 | Read-only Spine mirror |
| CF KV | Hot cache (TTL 60-300s) |
| CF Queues (6) | Async work (pipeline, knowledge, accelerator, intelligence, ops-dlq, signals) |
| CF Durable Objects | Stateful services (Folder Watcher, HITL, Schema AI) |
| n8n (Railway) | Stateful/HITL workflows |
| Schema AI | Governs all DB formats, pool-gated |

### Data Flow

```
WRITES: Any Service → CF MCP Worker → Supabase (sole credential holder)
        Supabase REST disabled. Anon key revoked.

READS:  External → CF Gateway → CF D1 (cached) or Supabase (authoritative)
```

### The 5 Connections (Wires to Build)

| # | Connection | What |
|---|------------|------|
| 1 | Memory → Live | Filesystem vault → knowledge_documents |
| 2 | Folder Monitor → Live | Filesystem events → webhook-ingress → pipeline |
| 3 | Live → BrandDoc | Approved org_memory → GitHub API |
| 4 | Live → Ops | REST API → ops dashboard |
| 5 | BrandDoc → Docs | Sanitized subset → public docs |

### Build Order

| Week | Focus | Deliverables |
|------|-------|--------------|
| 1 | Connect the intake | Folder Watcher, Memory connector, CouchDB removal |
| 2 | Twin Memory | Persist chat, behavioral logging, prompt injection, Triage Bot |
| 3 | Surfaces | Founder Command Center, Ops Workbench, KB views, Schema AI |
| 4 | Publication + Wiring | BrandDoc pipeline, n8n migration, API policies, health dashboard |

---

### How Every Feature Maps

| Feature                        | Pillar                    |
| ------------------------------ | ------------------------- |
| Loader + Normalizer + Spine    | 1 — One Surface           |
| `memory.conversational_memory` | 2 — Memory                |
| `memory.org_memory`            | 2 — Memory                |
| `memory.personal_memory`       | 2 — Memory                |
| Entity 360                     | 3 — Operating Environment |
| Twin / Hermes                  | 3 — Operating Environment |
| Governed Proposal lifecycle    | 4 — Governance & Control  |
| Triage Bot                     | 4 — Governance & Control  |
| Audit log + lineage            | 4 — Governance & Control  |
| MCP sync (loop closes)         | 5 — Continuity            |
| Session persistence            | 5 — Continuity            |
| Org memory (survives people)   | 5 — Continuity            |
| MCP protocol layer             | 6 — MCP                   |
| Normalize Once, Render Anywhere| 6 — MCP                   |
| Proposal handoff               | 7 — No Execution Surface  |
| Intelligence Workspace         | 1 + 3                     |
| Execution Workspace            | 1 + 3 + 5                 |
| Knowledge Workspace            | 2 + 4 + 5                 |

---

### The Tagline

> **One surface. Persistent memory. AI that thinks in context. Nothing without your approval. Continuity across everything. One protocol. Handoff to your AI.**

---

_Document: IntegrateWise Product Pillars v2.0_
_Author: Nirmal, Founder_
_Status: Locked. Every product decision references these seven._
