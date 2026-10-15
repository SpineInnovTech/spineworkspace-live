# 34 — Spine Fabric Adaptive Context Intelligence Engine (ACIE)

**Status:** Canonical Target Architecture (ADR-2026-10-14-01)  
**Parent Entity:** Spine InnovLabs  
**Product Identity:** Spine Workspace (`spineworkspace.com`)  
**Subsystem:** Spine Fabric Adaptive Context Intelligence Engine (ACIE)  

---

## 1. Executive Summary & Purpose

The **Spine Fabric Adaptive Context Intelligence Engine (ACIE)** is a single, provider-agnostic, tenant-governed intelligence subsystem operating within Spine Fabric.

It combines traditional retrieval-augmented generation (RAG) with advanced RAG techniques, deterministic business relationships, semantic memory, and agentic multi-step retrieval.

ACIE operates **strictly within Spine Fabric** — not as a separate product, bolt-on tool, or collection of disconnected RAG microservices.

Its core mandate:
$$\text{Connected Business Systems} \xrightarrow[\text{ACIE}]{\text{Ingestion, Chunking, Traversal, Retrieval}} \text{Authorized, Evidence-Backed Business Context} \longrightarrow \text{Humans \& AI}$$

---

## 2. High-Level Architectural Flow

```
                                      ENTRY
                   Workbench · Spine Twin · Spine Network MCP
             ChatGPT · Claude · Gemini · Cursor · Compatible Hosts
                                       │
                                       ▼
                       One Auth + One Access + Host Discovery
             Identity · Tenant · Workspace · Role · Capabilities · Bindings
                                       │
                                       ▼
                   SPINE FABRIC — ADAPTIVE CONTEXT INTELLIGENCE
  ┌────────────────────────────────────────────────────────────────────────┐
  │ A. Knowledge Ingestion & Preparation                                   │
  │    Parse → Document Chunking → Semantic Chunking → Hierarchical        │
  │    Normalize → Embed                                                   │
  │                                                                        │
  │    Storage Placement:                                                  │
  │    • Business Truth: Neon Postgres / D1 Edge                           │
  │    • Vector Index: Cloudflare Vectorize (Versioned)                    │
  │    • Graph & Docs: Relationship Edges / Cloudflare R2                  │
  │                                                                        │
  │ B. Adaptive RAG Router                                                 │
  │    Select cheapest sufficient authorized retrieval strategy:           │
  │    • Hybrid RAG (Keyword + Vector)                                     │
  │    • Graph RAG (Entity + Bridge Key Relationships)                     │
  │    • Hierarchical RAG (Document + Parent/Child Sections)               │
  │    • Agentic RAG (Multi-step Bounded Investigation)                    │
  │                                                                        │
  │ C. Corrective RAG + Evidence Reranking                                 │
  │    Evaluate: Relevance · Coverage · Authority · Freshness · Conflicts  │
  │                                                                        │
  │ D. Multi-Model Routing + Self-RAG                                      │
  │    Specialized Model Selection → Generate → Ground Claims → Critique    │
  │                                                                        │
  │ E. Governed Context Assembly + Continuity                              │
  │    Truth · Relationships · Signals · Memory · Lineage · Uncertainty    │
  └────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
                              Spine Twin + Workbench
               Grounded reasoning · Insights · Action proposals
                                       │
                                       ▼
                         Govern + Mandatory S5 + Hermes
          Authorize → Approve → Execute → Readback → Reconcile → Promote
```

> [!IMPORTANT]
> **End-to-End Authorization:** Authorization is enforced throughout every layer of the pipeline, not only at entry or execution. Ingestion, search indexes, graph traversal, retrieved chunks, and assembled context must strictly preserve One Access tenant and profile boundaries.

---

## 3. Capability Stack: 14 Core Responsibilities

| Layer | Responsibility | Technology / Technique | Implementation Substrate |
| :--- | :--- | :--- | :--- |
| **1. Discovery** | Discover available authorized sources & connections | Host connectors, MCP, resources, traits | `services/connector`, `packages/capability` |
| **2. Ingestion** | Convert source content into governed ingestible material | Loader, document parsing, normalization | `services/loader`, `services/normalizer` |
| **3. Chunking** | Preserve meaningful, traceable content boundaries | Document, semantic, hierarchical chunking | `services/knowledge/src/chunking/` |
| **4. Embedding** | Generate semantic representations | General and domain-specific models | Cloudflare Workers AI, Lakebase Search |
| **5. Storage** | Separate canonical truth, documents, and retrieval indexes | Neon, D1, R2, Vectorize | Neon Postgres, D1, R2, Vectorize |
| **6. Retrieval** | Find relevant source material | Structured, keyword (BM25), vector, hybrid | `services/knowledge/src/search/` |
| **7. Adaptive RAG** | Select the cheapest sufficient retrieval plan | Query classification, policy routing | `services/knowledge/src/synthesis/` |
| **8. Graph RAG** | Multi-entity business context via bridge keys | Entity and relationship traversal | Neon relational spine, D1 `spine_relationships` |
| **9. Agentic RAG** | Multi-step cross-system investigation | Tool use, iterative bounded queries | `services/twin-orchestrator`, `services/intelligence` |
| **10. Corrective RAG**| Repair insufficient retrieval | Quality evaluation, fallback retries | `services/knowledge/src/search/` |
| **11. Self-RAG** | Grounding critique and revision | Claim verification against citations | `services/knowledge/src/synthesis/` |
| **12. Multi-Model RAG**| Task-specialized model routing | Model routing and cost/latency policy | Cloudflare AI Gateway, Workers AI |
| **13. Context Assembly**| Build the authorized `GovernedContextEnvelope` | Fabric truth, memory, evidence union | `packages/context-contracts`, `services/projection` |
| **14. Execution** | Perform authorized consequential operations | Govern, S5, Hermes, reconciliation | `services/govern`, `services/hermes`, Gateway |

---

## 4. Intelligent Retrieval Policy (Adaptive RAG)

Not every user or agent request triggers all 6 advanced RAG strategies. ACIE enforces a **Lowest-Sufficient-Cost** execution policy:

```mermaid
flowchart TD
    Req["Incoming Request / Query"] --> Classify["ACIE Adaptive Router\n(Query Type + Risk + Latency Budget)"]
    Classify -->|Exact Record| Exact["Structured Spine Lookup\n(Neon/D1 via Account Anchor/ID)"]
    Classify -->|Document Question| Doc["Hierarchical / Hybrid RAG\n(Vectorize + R2 Chunks)"]
    Classify -->|Relationship Question| Graph["Graph RAG\n(Bridge Keys + Relationship Traversal)"]
    Classify -->|Complex Investigation| Full["Adaptive + Agentic + Graph + Corrective + Self-RAG"]
    Classify -->|Consequential Action| Action["Context Assembly → CapabilityIntent → Govern / Hermes"]
```

### Strategy Selection Matrix

| Query Intent | Strategy Applied | Execution Budget | Target Latency |
| :--- | :--- | :--- | :--- |
| **Exact Record** (e.g. "Status of Deal-501") | Structured SQL / D1 Lookup | Minimal | < 50ms |
| **Policy / Document** (e.g. "What is our refund SLA?") | Hybrid RAG (BM25 + Vectorize) | Low | < 250ms |
| **Relationship** (e.g. "Which engineers touched features for Account X?") | Graph RAG (Bridge Keys traversal) | Medium | < 500ms |
| **Cross-System Investigation** (e.g. "Why is Account Y at risk?") | Adaptive + Agentic + Graph + Corrective + Self-RAG | High | 1s – 3s |
| **Consequential Action** (e.g. "Approve renewal plan") | Context Assembly $\rightarrow$ Govern $\rightarrow$ Hermes | Governed | Governed Approval SLA |

---

## 5. Business Context is More than RAG: The `GovernedContextEnvelope`

In standard naive RAG, text passages are retrieved and appended to an LLM prompt. In Spine Workspace, naive RAG is prohibited. ACIE constructs a **10-Facet GovernedContextEnvelope**:

```typescript
export interface GovernedContextEnvelope {
  /** 1. Canonical operational records owned by Spine Fabric */
  truth: AuthorizedSpineEntity[];
  /** 2. Graph edges, dependencies, and bridge key relationships */
  relationships: SpineRelationship[];
  /** 3. Strategic goals, quotas, and 71 canonical KPIs */
  goalsAndKpis: { goals: SpineGoal[]; metrics: SpineMetric[] };
  /** 4. Real-time attention signals derived from KPI movements */
  signals: SpineSignal[];
  /** 5. Retrieved document chunks and unstructured text passages */
  knowledge: SearchResult[];
  /** 6. Continuity memory: org_memory (governed) + Supermemory (episodic) */
  memory: { orgMemory: OrgMemoryRecord[]; episodic: EpisodicRecord[] };
  /** 7. Source citations, hashes, and lineage traces */
  evidence: EvidenceLineageTrace[];
  /** 8. One Access claims: tenant, workspace, actor ID, and allowed scopes */
  authority: OneAccessClaims;
  /** 9. Explicit conflicts, stale sync warnings, and missing evidence flags */
  uncertainty: UncertaintyNotice[];
  /** 10. Permitted execution capabilities and required approval policies */
  capabilities: BoundCapabilityRef[];
}
```

> [!NOTE]
> **Zero Fiction Invariant:** Model-generated confidence is never accepted as a substitute for actual provenance, validated reconciliation, or source freshness.

---

## 6. Two Discrete Operational Loops

Spine Workspace operates two distinct, coordinated execution loops:

### 1. Knowledge Loop
$$\text{Discover} \rightarrow \text{Ingest} \rightarrow \text{Normalize} \rightarrow \text{Chunk} \rightarrow \text{Embed} \rightarrow \text{Index} \rightarrow \text{Retrieve} \rightarrow \text{Correct} \rightarrow \text{Assemble} \rightarrow \text{Reason} \rightarrow \text{Verify} \rightarrow \text{Continuity}$$
*Purpose:* Improves business-context understanding, search recall, and multi-entity awareness.

### 2. Work Loop
$$\text{Context} \rightarrow \text{CapabilityIntent} \rightarrow \text{Govern} \rightarrow \text{Mandatory S5} \rightarrow \text{Hermes} \rightarrow \text{Provider} \rightarrow \text{Readback} \rightarrow \text{Reconcile} \rightarrow \text{Promote} \rightarrow \text{Refresh Context}$$
*Purpose:* Governs consequential mutations and ensures verifiable, authoritative outcomes.

> [!CAUTION]
> **Loop Boundary Safety:** The two loops share Fabric context, but they do not share authority indiscriminately. Knowledge retrieval never grants permission to execute.

---

## 7. Storage Authority & Cloudflare Deployment Architecture

| Storage Substrate | Physical Host | Ownership & Role |
| :--- | :--- | :--- |
| **Neon Postgres** | AWS Project Region | Spine canonical business context, department tables, bridge keys, Lakebase Search (pgvector) |
| **Cloudflare D1** | Edge Workers | Operational edge records, `spine_relationships`, connector bindings, staging/approved `org_memory` |
| **Cloudflare R2** | Global Edge Bucket | Ingested source files, raw blobs, uncompressed chunk bodies |
| **Cloudflare Vectorize** | Edge Vector Index | Versioned vector indexes partitioned by tenant and embedding space dimension |
| **Cloudflare Queues** | Edge Message Bus | Asynchronous ingestion pipeline, batch chunking, and index re-ranking |
| **Cloudflare AI Gateway** | Edge Proxy | Upstream model routing, caching, rate limiting, and inference audit logs |
| **External Systems** | Salesforce, GitHub, Stripe | Authoritative original records (source of truth) |
| **One Access** | Edge Security Plane | Identity resolution, profile resolution, claims enforcement, and entitlement boundaries |

---

## 8. Capability-Based Configuration Contract

ACIE configuration is provider-agnostic and resolved dynamically:

```yaml
spineFabric:
  contextIntelligence:
    mode: adaptive-governed

    ingestion:
      chunking:
        strategies:
          - structural
          - semantic
          - hierarchical
        preserve:
          - sourceId
          - version
          - parentChunkId
          - provenance
          - accessPolicy

    embeddings:
      resolver: capability-based
      defaultProfile: general
      profiles:
        general:
          capability: embedding.text
        business:
          capability: embedding.domain

    retrieval:
      strategies:
        - structured
        - keyword
        - vector
        - hybrid
        - graph
        - hierarchical
        - agentic

      adaptive:
        enabled: true
        policy: lowest-sufficient-cost

      corrective:
        enabled: true
        boundedRetries: true

      selfRag:
        enabled: true
        requireClaimGrounding: true

      authorization:
        requireTenantScope: true
        requireSourceAccess: true
        enforceAtEveryHop: true

    models:
      resolver: host-or-configured-capability
      multiModel: true

    output:
      contract: GovernedContextEnvelope
      include:
        - truth
        - relationships
        - evidence
        - sourceProvenance
        - freshness
        - uncertainty
```

---

## 9. Next Milestone & Delivery Validation

1. **Repository Capability-Gap Assessment:** Audit existing `services/knowledge/` and `services/intelligence/` against the 14 ACIE layers.
2. **Customer Zero E2E Validation:** Execute one authentic proof loop:
   $$\text{Ingest Document} \rightarrow \text{Hybrid/Graph Retrieval} \rightarrow \text{Grounded Twin Proposal} \rightarrow \text{Governed S5 Approval} \rightarrow \text{Hermes Execution} \rightarrow \text{Reconciliation}$$

---

## 10. Implementation Ledger: Proven vs. Target Architecture

In adherence to the **Evidence Over Assumption** (Invariant 19) and **Zero Fiction** operating principles, this ledger explicitly differentiates running, verified runtime services from forward-looking ACIE target architecture specifications. While this document defines the authoritative target contract, this section maintains operational truth regarding production readiness.

| Capability / Subsystem | Current Implementation Status | Verified Runtime Evidence | Target Architecture Gap / Roadmap |
| :--- | :--- | :--- | :--- |
| **Data Ingestion & Ingress** | **Live / Verified** | `services/loader`, `services/normalizer`, `services/pipeline` | Automated document parsing & multi-strategy (semantic/hierarchical) chunking pipeline |
| **Canonical Storage Authority** | **Live / Verified** | Neon Postgres (Department Spine), D1 Edge (`spine_entities`, `spine_relationships`), R2 storage | Automated Vectorize synchronization and unified graph entity projection |
| **Vector Indexing & Search** | **Target Architecture** | Basic relational & keyword search; Vectorize bindings defined in worker configs | Live embedding generation pipeline and production Vectorize index querying |
| **Adaptive Retrieval Routing** | **Target Architecture** | Direct entity queries (`services/spine`), deterministic SQL bridge joins | Dynamic heuristic router selecting cheapest sufficient strategy across 5 retrieval modes |
| **Graph Traversal (Graph RAG)** | **Partial / Verified** | Deterministic Bridge Keys (`linked_initiative_id`, `account_id`) across Neon & D1 | Automated multi-hop knowledge graph traversal and dynamic relationship-expanded context |
| **Memory & Continuity Plane** | **Live / Verified** | Supermemory integration (`spineworkspace` container tag), D1 `org_memory` | Autonomous Self-RAG reflection tokens and citation-grounded memory consolidation |
| **Governance & Safety (S5)** | **Live / Verified** | `services/govern`, `apps/web/lib/workbench/governed-capability-flow.ts` | Multi-agent recursive consensus and dynamic risk reranking |
| **Execution Runtime (Hermes)** | **Live / Verified** | `services/hermes` dispatching to registered manifest capabilities (`salesforce`, `slack`, etc.) | Multi-step speculative execution planning with automated rollback compensation |
| **Model Routing & Generation** | **Live / Verified** | `services/intelligence`, `services/twin-orchestrator` | Automated Self-RAG critique loops (`[Retrieve]`, `[IsRel]`, `[IsSup]`, `[IsUse]`) |
