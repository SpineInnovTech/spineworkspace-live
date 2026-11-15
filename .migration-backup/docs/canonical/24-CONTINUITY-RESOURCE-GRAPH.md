# SpineWorkspace — Continuity Resource Graph

**Status:** Canonical architecture — founder model
**Date:** 20 September 2026
**Authority:** Founder Canon — extends `21-CONNECTED-ECOSYSTEM-FABRIC.md`, `22-CONNECTED-ECOSYSTEM-CONTROL-PLANE.md`, `23-FINAL-UNIFIED-PLATFORM-CANON.md`

## 1. The product concept

MCP is only one resource type. The actual product is a **unified continuity fabric across the entire working ecosystem**.

The object being unified is not "MCP connections." It is the full operational state of every host, agent, tool, and workspace.

> **Do not centralize the tools. Centralize continuity.**

SpineWorkspace does not replace the user's existing AI, tools, memory, workflows, automations or connections. It discovers the existing ecosystem, understands how its resources relate to the same people, accounts, entities and Work, eliminates unnecessary duplication, and establishes continuity across them.

## 2. The canonical model

```text
                    SPINEWORKSPACE CONTINUITY FABRIC

                              WORK
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
      CONTEXT                MEMORY                IDENTITY
        │                      │                      │
        └──────────────────────┼──────────────────────┘
                               │
                        RESOURCE GRAPH
                               │
 ┌──────────┬─────────┬────────┬──────────┬───────────┬────────────┐
 │          │         │        │          │           │            │
Chats     MCPs     Plugins    Skills   Workflows   Automations   Agents
 │          │         │        │          │           │            │
Models    Tools      APIs    Prompts    Jobs      Schedules     Hosts
```

The same lifecycle applies to **all of them**:

> **Discover → Identify → Link → Deduplicate → Preserve → Unify → Govern → Continue**

## 3. Hosts hold their own estate — continuity links it, never absorbs it

Each host keeps what it owns:

```text
Claude                    Devin                   ChatGPT                 OpenCode
├─ chats                  ├─ sessions             ├─ conversations        ├─ coding sessions
├─ project memory         ├─ repo context         ├─ memory               ├─ local files
├─ Apollo MCP             ├─ GitHub connection    ├─ plugins              ├─ MCP servers
├─ GitHub MCP             ├─ browser              ├─ Gmail                ├─ commands
├─ skills                 ├─ automations          ├─ Calendar             └─ agents
└─ workflows              └─ skills               └─ Drive
```

SpineWorkspace builds **relationships across them** — it does not migrate them into one replacement system:

```text
Work: "Implement customer continuity runtime"
├─ ChatGPT conversation   → architecture decision
├─ Claude session         → design analysis
├─ Devin session          → implementation
├─ OpenCode session       → local debugging
├─ GitHub PR              → execution artifact
├─ Coda document          → approved specification
└─ Spine                  → continuity record
```

Different systems; **one Work graph**.

## 4. Object semantics

### Chats are continuity sources

Not isolated histories — `ChatGPT chat`, `Claude chat`, `Devin session`, `Perplexity thread` — but:

```text
Conversation
├─ host
├─ participant
├─ Work
├─ entities
├─ decisions
├─ evidence
├─ generated artifacts
└─ continuation pointers
```

If a conversation starts in ChatGPT and implementation moves to Devin, Devin never asks the user to repeat it. Spine resolves the relevant continuity bundle.

### Work remains the primary coordination object

```text
Work
├─ conversations   ├─ tasks        ├─ decisions    ├─ context
├─ memories        ├─ files        ├─ agents       ├─ tools
├─ workflows       ├─ executions   ├─ approvals    └─ outcomes
```

Continuity is not "sync Claude to Devin." It is: **Claude and Devin both participate in the same Work.**

### Context is federated

Context may live in a Claude project, a ChatGPT conversation, a Devin repo session, GitHub, Notion, Coda, Slack, Drive, CRM, or Spine. The system discovers and resolves it into an `ActiveContextBundle` without copying every source into Spine. Spine holds **relationships, authority, provenance, normalized state and continuity**; source systems retain native content.

### Memory is federated, never replaced

```text
ChatGPT memory · Claude memory · Devin knowledge · OpenCode session state
agent memory · org memory · conversation memory · Spine memory
vector memory · host-local memory
```

Each memory carries `source`, `type`, `owner`, `scope`, `authority`, `TTL`, `provenance`, and its Work/entity relationships. The runtime determines which memory is useful for a particular Work — **memory federation**, not memory replacement.

### Capability Source — the unifying abstraction for tools

Plugins, MCPs, tools, APIs, skills and connectors are all **capability sources**:

```text
Capability: crm.contact.search
Available through:
├─ Claude → Apollo MCP
├─ ChatGPT → Apollo plugin
├─ Devin → custom Apollo API tool
└─ IW → remote Apollo connector
```

Different implementations of the **same business capability**. The primary object is the Capability; MCP is just one adapter.

### Workflows and Automations are discovered, not recreated

Existing GitHub Actions, Devin playbooks, ChatGPT automations, n8n/Pipedream workflows, Cloudflare Workflows, Temporal runs, scripts and cron jobs are discovered and normalized:

```text
Workflow / Automation
├─ host        ├─ owner       ├─ trigger      ├─ inputs
├─ outputs     ├─ capabilities├─ side effects ├─ permissions
└─ Work relationships
```

If a working workflow exists, SpineWorkspace calls or coordinates it rather than rebuilding it.

## 5. Two forms of deduplication

### Semantic deduplication

Same logical thing across surfaces resolves to one canonical entity:

```text
"SpineWorkspace" · "spineworkspace.com" · CRM account X · Apollo org X · Salesforce org X
→ canonical entity
```

Two chats about the same Work are linked, not deleted. The same fact in three agents gains provenance + authority ordering, not blind merge. The same Salesforce capability in Claude and ChatGPT is two routes to one account — neither is uninstalled.

### Execution deduplication

Prevent Claude, Devin and Pipedream each running what is logically **one intended action**. Every consequential execution carries an idempotency identity:

```text
work_id · intent_id · execution_id · capability_id · target_account · side_effect_hash
```

This is where **Govern → Execution Engine → Observe → Reconcile** is load-bearing: the same execution identity arriving through multiple hosts resolves to one governed execution; divergent results reconcile as evidence.

Automation collisions additionally require owner resolution — two schedulers firing the same operation must be detected and a single intended owner determined.

## 6. The Continuity Resource Graph

The long-term registry is not "MCP global" — it is the **Ecosystem Registry** (internally, the Continuity Resource Graph), containing:

```text
Host · Agent · Model · Conversation · Memory · Context · Work · Task
Skill · Tool · Plugin · MCPServer · API · Connector · Workflow · Automation
Prompt · Artifact · Knowledge · Account · Identity · Capability
Execution · Approval · Evidence
```

The relationships are what make it useful.

## 7. Architecture

```text
                         HUMAN
                           │
                           ▼
                       DESCOPE
                  Unified Identity (One Auth)
                           │
                           ▼
                         SPINE
                Work / Context / Memory
                           │
                           ▼
               CONTINUITY RESOURCE GRAPH
                           │
          ┌────────────────┼─────────────────┐
          │                │                 │
        HOSTS           RESOURCES        CAPABILITIES
          │                │                 │
 Claude / Devin      Chats / MCPs       normalized
 ChatGPT / etc.      Plugins / Skills   business actions
                     Workflows / etc.
          │                │                 │
          └────────────────┼─────────────────┘
                           ▼
                        GOVERN
                           │
                           ▼
                   EXECUTION ENGINE
                     route resolver
                           │
                           ▼
              EXISTING EXECUTION SURFACE
                           │
                           ▼
                Observe / Reconcile
                           │
                           ▼
                         SPINE
```

*(Naming per `23-FINAL-UNIFIED-PLATFORM-CANON.md`: Hermes is the Twin runtime; the governed consequential-execution stage is the Execution Engine.)*

## 8. Dedup rules

- **Connections stay with their owning host.** A host report never transfers ownership; it publishes a projection.
- **Same account unifies.** `(provider, account)` reported by any host collapses to one binding; different accounts remain distinct pieces.
- **Same object across hosts = one object, many bindings.** A skill in `.claude/skills`, `.cursor/skills` and `.agents/skills` is one Skill with three host bindings.
- **Persist broadly, activate narrowly.** Discovery records everything; the Twin activates only what current Work requires.
- **Discovery ≠ authorization ≠ execution.** A discovered object is visible, not usable; a unified binding is shareable, not executed.
- **Credentials never travel.** Reports carry identity, status, scope and provenance — never secrets.
- **Nothing is deleted by dedup.** Dedup establishes canonical identity and links; source objects persist in their owning host.
