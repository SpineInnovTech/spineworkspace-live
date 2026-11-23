> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `8894691150d744d6`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# Organizational Memory — Canonical Model

**Company:** IntegrateWise
**Product:** SpineWorkspace
**Foundation:** Spine Fabric

## Definition

Organizational Memory is the governed, provenance-bearing institutional knowledge that survives beyond a single session or agent and can be used as shared business context.

It is derived from organizational events, decisions, evidence, work outcomes and approved interpretations.

## It is not

- raw chat history;
- agent working memory;
- a model's prior answer;
- an unreviewed extraction;
- a provider-specific database;
- a UI table;
- a vector index by itself.

## Lifecycle

```text
Event / Evidence
    ↓
Context Assembly
    ↓
Triage
    ↓
Candidate
    ↓
Staging
    ↓
Governance
    ↓
Approval / Rejection / Defer
    ↓
Canonical Promotion
    ↓
Organizational Memory
    ↓
Index / Projection
    ↓
Human + Twin Context
```

## Memory scopes

```text
Personal → Conversational → Agent → Organizational Staging → Organizational Published
```

Only the governed promotion path can move material into Organizational Published.

## Memory contract

Every published memory item carries:

- tenant identity;
- memory ID;
- category;
- source evidence;
- entity references;
- provenance/lineage;
- author/approver where applicable;
- creation/update timestamps;
- lifecycle state;
- freshness;
- confidence dimensions;
- conflict status.

## Architectural law

> **Memory informs organizational truth; it does not silently become organizational truth.**


---

# 1. Extended Ontology Position

Organizational Memory is one lifecycle inside the larger Business Context continuum:

```text
Source State
 ↓
Event
 ↓
Evidence
 ↓
Context
 ↓
Interpretation
 ↓
Triage
 ↓
Candidate
 ↓
Governance
 ↓
Organizational Memory
 ↓
Projection
 ↓
Human + Twin Context
 ↓
Future Work
```

Organizational Memory is therefore a **governed knowledge layer inside Spine Fabric**, not a separate product memory database.

# 2. Relationship to Spine Fabric

```text
SPINE FABRIC
├── Current Business State
├── Events
├── Evidence
├── Work
├── Relationships
├── Decisions
├── Organizational Memory
└── Continuity
```

Organizational Memory supplies durable interpreted context back into future Context Assembly.

# 3. Relationship to AI

AI may:

- use published Organizational Memory;
- create candidate interpretations;
- create agent-scoped working memory;
- produce evidence;
- propose organizational memory.

AI may not:

- publish Organizational Memory;
- change canonical policy;
- change authority;
- widen memory scope;
- bypass the promotion gate.

# 4. Relationship to Communications

Communications such as Slack, email, meetings and calls can become evidence.

```text
Communication
 ↓
Source Evidence
 ↓
Context
 ↓
Interpretation
 ↓
Triage
 ↓
Governed Promotion
 ↓
Organizational Memory
```

Raw communication remains source evidence, not automatically institutional knowledge.

# 5. Relationship to Reconciliation

Execution results can generate organizational memory candidates only after actual state has returned and been reconciled.

```text
Intent
 ↓
Execution
 ↓
Source Result
 ↓
Re-ingestion
 ↓
Reconciliation
 ↓
Outcome
 ↓
Evidence / Interpretation
 ↓
Triage
 ↓
Organizational Memory
```

# 6. Published-memory contract

Every published item should retain:

- tenant identity;
- memory ID;
- category;
- source evidence;
- entity references;
- work references where applicable;
- provenance;
- lineage;
- author/approver where applicable;
- creation/update timestamps;
- lifecycle state;
- freshness;
- confidence dimensions;
- conflict status.

# 7. Core law

> **Memory informs organizational truth; it does not silently become organizational truth.**

