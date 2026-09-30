# Capability-First Architecture — Canonical Repository Map

**Status:** Active
**Date:** 2026-09-14
**Authority:** Founder Canon v2 + Capability Resolution Inversion

---

## 1. Architectural center

After inversion, the repository is organized around this chain:

```
BUSINESS
   │
   ▼
Business Context
   │
   ▼
Spine Fabric
   │
   ├── Context
   ├── Continuity
   ├── Memory boundaries
   ├── Signals
   ├── Work
   ├── Evidence
   └── Capability knowledge
   │
   ▼
Workspace / Twin
   │
   ▼
CapabilityIntent
   │
   ▼
Capability Resolver
   │
   ├── Host-controlled
   ├── Managed provider
   └── IW-native
   │
   ▼
Governance
   │
   ▼
Hermes / Execution
   │
   ▼
Source Systems
   │
   ▼
Observe
   │
   ▼
Reconcile
   │
   ▼
Updated Spine
```

---

## 2. The two planes

### Ingestion plane

```
Source / Host / Event
        ↓
    Ingress
        ↓
     Loader
        ↓
  Normalizer
        ↓
Canonical Writer
        ↓
      Spine
```

### Execution plane

```
Business Context
        ↓
       Work
        ↓
CapabilityIntent
        ↓
   Resolver
        ↓
  Governance
        ↓
    Hermes
        ↓
External capability
        ↓
  Source system
```

Separation of these two planes removes large conceptual confusion.

---

## 3. Spine owns

```
Business Context
Entities
Relationships
Events
Signals
Work
Decisions
Commitments
Objectives
Goals
KPIs
Memory
Continuity
Evidence
Capability metadata
Execution provenance
Reconciliation state
```

Spine does **not** conceptually own:

```
Salesforce credentials
Slack credentials
Host OAuth
Customer MCP credentials
Provider token lifecycle
Every connector runtime
```

These belong to the connection owner. **Spine owns capability knowledge.**

---

## 4. The invariant

No app or service directly chooses:

```
Salesforce
HubSpot
Pipedream
Nango
MCP transport
Provider SDK
```

Instead:

```
App / Twin / Workflow
        ↓
CapabilityIntent
        ↓
Capability Resolver
        ↓
Governance
        ↓
Execution binding
        ↓
Source
```

---

## 5. Service taxonomy (41 Workers → 12 architectural concepts)

The 41 deployed Workers are **not** 41 architectural concepts. They normalize to:

| #   | Concept                           | Services                                                                                                                                                                            |
| --- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Gateway / Identity**            | gateway, auth, tenants                                                                                                                                                              |
| 2   | **Spine**                         | spine, store — business context, canonical state, relationships, evidence                                                                                                           |
| 3   | **Context / Continuity / Memory** | context, context-fetch, continuity                                                                                                                                                  |
| 4   | **Capability**                    | capability, connector, connector-sync, mcp-connector, mcp-pool — discovery, resolution, binding                                                                                     |
| 5   | **Governance**                    | govern — policy, authority, approvals                                                                                                                                               |
| 6   | **Execution**                     | hermes, workflow, iw-agent-runtime — Hermes, workflow, agent execution                                                                                                              |
| 7   | **Ingestion**                     | webhook-ingress, loader, pipeline, normalizer — ingress, loader, normalization, mapping                                                                                             |
| 8   | **Intelligence**                  | intelligence, twin-orchestrator, twin-local, ai-provider-mcp — Twin, agents, models, reasoning                                                                                      |
| 9   | **Projection**                    | projection — workspace, workbench, contextual UI                                                                                                                                    |
| 10  | **Knowledge**                     | knowledge, knowledge-management                                                                                                                                                     |
| 11  | **Signals / Work**                | signals, task-management                                                                                                                                                            |
| 12  | **Operations**                    | billing, telemetry, admin, schema-ai, folder-watcher, marketplace-installation, provider-management-mcp, integration-management-mcp, vercel-mcp, huggingface-inference, core-engine |

Individual Workers remain physically separate for deployment reasons.

---

## 6. App positioning

| App                         | Position                               |
| --------------------------- | -------------------------------------- |
| **apps/web**                | SpineWorkspace — primary human surface |
| **apps/platform**           | SpineWorkspace operator surface         |
| **apps/platform-console**   | SpineWorkspace administration surface   |
| **apps/auth**               | Identity subsystem surface             |
| **apps/one-access**         | Identity subsystem surface             |
| **apps/one-access-console** | Identity subsystem surface             |
| **apps/activation**         | Activation experience                  |
| **apps/connector**          | Capability / connection administration |
| **apps/mcp-servers**        | Host interface                         |
| **apps/marketing**          | External informational surface         |
| **apps/docs**               | External informational surface         |
| **apps/mobile**             | Future client projection               |
| **apps/desktop**            | Future client projection               |
| **apps/workspace**          | Probably absorb, repurpose, or retire  |
| **apps/portfolio**          | Personal portfolio (not product)       |

The main product must not appear fragmented because multiple app directories exist.

---

## 7. Next engineering milestone

### Capability-First Runtime Conformance

**Acceptance criterion:**

> Every externally consequential action initiated by
> apps/web, Twin, agent runtime, workflow, or MCP
> must enter through CapabilityIntent,
> resolve through packages/capability,
> pass governance,
> execute through the selected binding,
> produce evidence,
> and reconcile back into Spine.

### Three representative proofs

| Proof               | Source                                  | Capability path               |
| ------------------- | --------------------------------------- | ----------------------------- |
| **Host-controlled** | ChatGPT / MCP host                      | → CRM action                  |
| **Managed**         | Pipedream                               | → business application action |
| **IW-native**       | One exceptional native provider adapter | → provider action             |

All three execute the **same semantic capability contract**.

### Consolidation passes (future, after runtime conformance)

1. **Candidate scan** — classify every path in connector/mcp-connector/loader/hermes/workflow/iw-agent-runtime/twin-orchestrator into READ / OBSERVE / EXECUTE / RECONCILE
2. **Plane separation** — ingestion plane vs execution plane
3. **Spine boundary** — capability knowledge vs credential ownership
4. **Service reduction** — 41 Workers → 12 concepts (deployment stays separate)
5. **App positioning** — clear role per app directory

Don't merge services until runtime behavior follows:

- `intent → resolve → govern → execute → reconcile`
- `source → ingest → normalize → spine → project`

Then physical service consolidation becomes much easier and much safer.
