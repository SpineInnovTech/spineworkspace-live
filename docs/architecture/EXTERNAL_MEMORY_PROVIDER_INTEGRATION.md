# External Memory Provider Integration Strategy

> **Version**: 3.0.0  
> **Date**: 2026-09-03  
> **Authority**: Nirmal (Founder)  
> **Status**: Architectural Decision (Corrected - Contextual Memory)

---

## Overview

This document defines the strategy for integrating off-the-shelf memory engines (Mem0, Zep/Graphiti, Letta/MemGPT) as **contextual memory providers that ingest, preserve, retrieve, and reason over Spine's canonical business context** while maintaining Spine as the authoritative source of business truth.

---

## Critical Architectural Correction

### Memory Providers Need Context

**Memory providers need context and business context**, otherwise they become generic conversation-memory systems and cannot support Spine's actual purpose.

The correction is not "providers own only retrieval mechanics." It is:

> **Spine owns the canonical business context; memory providers must ingest, preserve, retrieve, and reason over that context.**

---

## Correct Architecture

```text
                    SPINE CORE
                         │
              Canonical Business Context
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   Business Context     Work           Entities
   Goals / KPIs       Decisions        Customers
   Processes           Actions         People
   Risks               Outcomes        Systems
        │                │                │
        └────────────────┼────────────────┘
                         │
                 Context Projection
                         │
              ┌──────────▼──────────┐
              │   MEMORY FABRIC     │
              │                     │
              │ Contextual Memory   │
              │ Semantic Memory     │
              │ Episodic Memory     │
              │ Temporal Memory     │
              │ Graph Memory        │
              │ Working Memory      │
              └──────────┬──────────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
        Mem0         Zep/Graphiti      Letta
          │              │              │
          └──────────────┼──────────────┘
                         │
                    AI Providers
```

---

## The Important Distinction

### Memory Records Must Carry Business Context

A memory record should **not** simply be:

```text
"user said the customer is unhappy"
```

It should carry its business context:

```text
Memory
├── content
├── tenant_id
├── workspace_id
├── entity_refs
├── business_context_id
├── business_context_type
├── work_id
├── objective_id
├── kpi_refs
├── evidence_refs
├── source
├── temporal validity
├── confidence
├── importance
├── sensitivity
└── provenance
```

### Contextual Memory Example

The memory provider receives something closer to:

```json
{
  "content": "Acme renewal is at risk because of the unresolved billing dispute.",
  "business_context": {
    "type": "customer_renewal",
    "customer_id": "acme",
    "objective_id": "renewal_q3",
    "kpi_id": "net_retention",
    "work_id": "renewal_acme_2026"
  },
  "evidence": ["zendesk_ticket_1842", "slack_thread_9281"],
  "temporal": {
    "valid_from": "2026-08-28"
  },
  "confidence": 0.91
}
```

Now **Mem0/Zep/Graphiti can retrieve the memory in context**, rather than retrieving an isolated sentence.

---

## Business Context Should Be Part of Memory

### Corrected Memory Model

Instead of:

```text
Memory Provider
    ↓
retrieval mechanics
```

Use:

```text
Memory Fabric
    ↓
Contextual Memory
    ↓
Business Context
    ↓
Semantic / Temporal / Episodic relationships
```

### Business Relationships

The provider should understand relationships such as:

```text
Customer
   ↓
Account
   ↓
Renewal
   ↓
Business Objective
   ↓
KPI
   ↓
Risk
   ↓
Evidence
   ↓
Work
   ↓
Decision
   ↓
Action
   ↓
Outcome
```

That is what makes Spine memory different from ordinary AI memory.

---

## Core Still Owns The Truth

### Spine Core Owns

- Business Context
- Entities
- Relationships
- Work
- KPIs
- Risks
- Decisions
- Actions
- Outcomes
- Evidence
- Governance
- Canonical state
- Reconciliation
- Tenant ownership

### Memory Fabric Provides

- Semantic retrieval
- Contextual recall
- Episodic memory
- Temporal relationships
- Graph traversal
- Embeddings
- Summarization
- Working memory
- Memory consolidation
- Context ranking
- Associative recall

### The Result

> **Memory providers can contain rich contextual copies of business memory, but they cannot become the authoritative business-state database.**

---

## This Changes Agentic Home Significantly

### Context Package Request

Agentic Home should be able to ask:

> **"What context does this work require?"**

And Core assembles:

```text
Work
 ↓
Business Context
 ↓
Relevant Memory
 ↓
Evidence
 ↓
Current State
 ↓
KPI / Risk
 ↓
Available Actions
 ↓
Governance
```

### Context Package Example

The Twin receives a **context package**, not merely retrieved chat history:

```text
WORK
Acme renewal

BUSINESS CONTEXT
Enterprise renewal
$180K ARR
Renewal target: Sep 30

CURRENT STATE
Billing dispute unresolved

KPI
Gross Revenue Retention
Target: 94%
Current: 91.8%

RISK
Renewal probability declining

MEMORY
Previous billing incidents
Customer sentiment
Past escalation pattern
Previous CSM decisions

EVIDENCE
Zendesk #1842
Slack #9281
Invoice #INV-928

PROPOSED WORK
Resolve billing dispute
→ Finance approval required

TWIN
Proposes contacting Finance and preparing customer response
```

That is **contextual business memory**.

---

## Canonical Principle

> **Spine owns canonical business context and truth. Memory Fabric makes that context recallable, relational, temporal, and usable by humans, Twins, and agents.**

This fits the broader doctrine:

**AI rented. Memory owned. Context retained. Truth governed.**

The provider can change from Mem0 → Zep → Graphiti → Letta → native implementation without changing the meaning of the business memory because **the business meaning lives in Spine's canonical model**.

---

## Implementation Architecture

### Memory Fabric Integration

```text
Spine Core
    ↓
Canonical Business Context (D1)
    ↓
Context Projection
    ↓
Memory Fabric Interface
    ↓
┌─────────────────────────────────┐
│   Contextual Memory Layer       │
│                                 │
│  • Business context ingestion   │
│  • Entity relationship mapping  │
│  • Work/KPI/Evidence linking    │
│  • Temporal validity tracking   │
│  • Confidence scoring          │
└─────────────────────────────────┘
    ↓
Memory Provider Adapter
    ↓
External Memory Provider (Mem0/Zep/Letta)
```

### Memory Provider Interface

```typescript
interface ContextualMemoryProvider {
  // Store memory with business context
  rememberWithContext(input: ContextualMemoryInput): Promise<MemoryRef>;

  // Retrieve memory with business context
  retrieveWithContext(input: ContextualRetrievalRequest): Promise<ContextualMemoryResult[]>;

  // Search across business relationships
  searchContextual(input: ContextualSearchRequest): Promise<ContextualMemoryResult[]>;

  // Get related entities and work
  getRelated(input: RelationshipRequest): Promise<RelatedMemory[]>;

  // Temporal query with business validity
  queryTemporal(input: TemporalRequest): Promise<TemporalMemoryResult[]>;

  // Memory consolidation and ranking
  consolidate(input: ConsolidationRequest): Promise<ConsolidationResult>;

  // Provider health and performance
  health(): Promise<ProviderHealth>;
}
```

### Contextual Memory Input

```typescript
interface ContextualMemoryInput {
  content: string;

  // Business context
  businessContext: {
    type: string; // 'customer_renewal', 'feature_development', etc.
    customer_id?: string;
    account_id?: string;
    work_id?: string;
    objective_id?: string;
    kpi_refs?: string[];
    risk_refs?: string[];
    decision_refs?: string[];
  };

  // Entity references
  entity_refs: {
    entity_type: string;
    canonical_id: string;
    role: string; // 'primary', 'related', 'affected'
  }[];

  // Evidence
  evidence_refs: string[];

  // Temporal
  temporal: {
    valid_from: string;
    valid_until?: string;
    relevance_window?: string;
  };

  // Metadata
  confidence: number;
  importance: number; // 0-1
  sensitivity: "public" | "internal" | "confidential";
  source: string;
  provenance: {
    created_by: string;
    created_at: string;
    source_system: string;
  };
}
```

---

## Provider Capabilities by Business Context

### Business Context-Aware Retrieval

| Business Context        | Provider Capability                               | Required Relationships                      |
| ----------------------- | ------------------------------------------------- | ------------------------------------------- |
| **Customer Renewal**    | Customer history, sentiment, past interactions    | Customer → Account → Renewal → KPI → Risk   |
| **Feature Development** | Feature requirements, user feedback, dependencies | Feature → Objective → Customer → Impact     |
| **Risk Assessment**     | Historical risks, mitigation outcomes, patterns   | Risk → Evidence → Work → Decision → Outcome |
| **Decision History**    | Past decisions, context, outcomes, learnings      | Decision → Work → Action → Outcome → Memory |
| **KPI Performance**     | Historical KPIs, trends, forecasts, drivers       | KPI → Evidence → Risk → Work → Action       |

---

## Integration with Existing Memory Tables

### Schema Alignment

The contextual memory model aligns with our existing memory table structures:

```text
memory_evidence
├── business_context (meaningful data)
├── business_goal
├── business_objective
├── strategic_priority
├── customer_impact
├── revenue_impact
└── causal evidence fields

memory_kpi
├── business meaning (objective, definition, unit, direction)
├── current measurement (current_value, target_value, variance)
├── temporal meaning (period, period_start, period_end)
└── operational meaning (status, trend, forecast_value, impact)
```

### Memory Fabric to D1 Mapping

```text
Memory Fabric (Contextual)
    ↓
Context Projection
    ↓
D1 Canonical Memory
    ↓
Spine Graph
```

---

## Benefits of Contextual Memory

### 1. **Business-Aware Retrieval**

- Memory retrieved in business context, not isolation
- Relationships preserved (Customer → Account → Renewal → KPI)
- Temporal validity tracked per business context

### 2. **Rich Context Packages**

- Twin receives full context packages, not chat history
- Agentic Home can request "What context does this work require?"
- Context includes business context, memory, evidence, KPI, risk, work

### 3. **Provider Swapability**

- Business meaning lives in Spine's canonical model
- Provider can change without changing business memory meaning
- "AI rented. Memory owned. Context retained. Truth governed."

### 4. **Semantic Business Intelligence**

- Providers can reason over business relationships
- Graph traversal for causal chains
- Temporal analysis for business patterns

---

## Implementation Phases

### Phase 1: Contextual Memory Interface

1. Define ContextualMemoryProvider interface
2. Implement context projection from D1
3. Create business context ingestion layer
4. Build entity relationship mapping
5. Implement temporal validity tracking

### Phase 2: Provider Adapters

1. Implement Mem0 contextual adapter
2. Implement Zep contextual adapter
3. Implement Letta contextual adapter
4. Create NativeSpine contextual adapter
5. Build provider routing with context awareness

### Phase 3: Agentic Home Integration

1. Implement context package assembly
2. Build "What context does this work require?" API
3. Integrate with Twin context delivery
4. Create context ranking and importance scoring
5. Implement evidence-based context selection

### Phase 4: Memory Fabric

1. Build Memory Fabric UI/infrastructure
2. Configure contextual memory monitoring
3. Implement business relationship visualization
4. Set up context quality metrics
5. Configure provider context performance tracking

---

## Governance Considerations

### Security

- Business context propagation governed by tenant isolation
- Context access controlled by workspace permissions
- Sensitive context marked and tracked
- Regular security audits of context propagation

### Privacy

- User consent for contextual memory storage
- Context retention policies by sensitivity level
- Right to be forgotten (context + canonical)
- Compliance with GDPR, CCPA

### Reliability

- Context propagation monitoring
- Fallback to canonical context if provider fails
- Context versioning and rollback
- Backup and disaster recovery

### Compliance

- Audit logging of contextual memory operations
- Immutable context records in Spine
- Data sovereignty for business context
- Regular compliance reviews

---

## Success Metrics

### Performance

- Context package assembly < 500ms (p95)
- Contextual retrieval < 300ms (p95)
- End-to-end context delivery < 1s
- Provider context availability > 99.5%

### Business Impact

- Improved context relevance for Twins
- Better business relationship understanding
- Enhanced causal chain visibility
- More informed Twin proposals

### Operational

- Context quality tracking
- Provider context performance comparison
- Reduced context fragmentation
- Better business meaning preservation

---

## Current Status

### ✅ Completed (2026-09-03)

- Memory table TTL standardization
- Business context and KPI integration
- Evidence restructure with causal observations
- External memory provider research
- **Corrected architecture definition (Contextual Memory with Business Context)**

### 🔄 In Progress

- Subdomain architecture definition
- Common sidebar structure specification
- Platform component documentation

### 📋 Pending

- Contextual Memory Interface implementation
- Provider adapters with business context support
- Agentic Home context package assembly
- Memory Fabric development
- Business relationship mapping

---

## Architectural Decision Record

### Decision

- **Spine owns canonical business context and truth**
- **Memory Fabric makes that context recallable, relational, temporal, and usable**
- **Memory providers ingest, preserve, retrieve, and reason over business context**
- **Memory records carry business context (tenant_id, workspace_id, entity_refs, business_context_id, work_id, objective_id, kpi_refs, evidence_refs)**

### Rationale

- Enables business-aware retrieval, not generic conversation memory
- Preserves business relationships (Customer → Account → Renewal → KPI → Risk)
- Allows provider swapability without changing business memory meaning
- Provides rich context packages for Twins and Agentic Home
- Aligns with "AI rented. Memory owned. Context retained. Truth governed"

### Alternatives Considered

- Generic conversation memory without business context (rejected - cannot support Spine's purpose)
- Providers as retrieval-only mechanisms (rejected - loses business relationship intelligence)
- Business context only in Spine, not in providers (rejected - limits provider capabilities)

### Impact

- Memory providers become contextual memory engines
- Agentic Home can request context packages
- Twins receive full business context, not chat history
- Provider changes don't affect business memory meaning
- Architecture supports "Context retained" principle

---

## Canonical Principle

> **Spine owns canonical business context and truth. Memory Fabric makes that context recallable, relational, temporal, and usable by humans, Twins, and agents.**

This doctrine ensures:

- **AI rented** - providers are replaceable intelligence infrastructure
- **Memory owned** - canonical business memory remains owned by Spine
- **Context retained** - business context preserved and contextualized in memory
- **Truth governed** - Spine Core maintains canonical authority

---

## References

- [Zep: A Temporal Knowledge Graph Architecture for Agent Memory](https://arxiv.org/abs/2501.13956)
- [Mem0 Raises $24M Series A to Build Memory Layer for AI Agents](https://finance.yahoo.com/news/mem0-raises-24m-series-build-170000229.html)
- [Mem0: An open-source memory layer for LLM applications](https://www.infoworld.com/article/4026560/mem0-an-open-source-memory-layer-for-llm-applications-and-ai-agents.html)
- [Zep - Agent memory at enterprise scale](https://www.getzep.com/)
- [AI Agents Guides: Memory, Context & Evaluation - Zep](https://www.getzep.com/ai-agents/)
- [GitHub - mem0ai/mem0: The Memory Layer for AI Agents](https://github.com/mem0ai/mem0)
