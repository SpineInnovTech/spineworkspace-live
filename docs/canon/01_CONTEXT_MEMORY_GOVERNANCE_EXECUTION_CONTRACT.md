# 01 — Context, Memory, Governance & Execution Contract

**Status:** CANON-ADJACENT CONTRACT — normative; semantics defer to the Founder Canon
**Authority:** Founder Canon > 00-CANON > ADR-2026-09-03-03 > this contract
**Implements:** ADR-2026-09-03-03 (memory provider abstraction, L1–L8 level model)
**Scope:** the boundary between shared business context, the Memory Fabric, providers, governance, and execution
**Non-goals:** storage DDL (doc 14), UX (doc 10), connector tool manifests (doc 07)

---

## 1. Ownership model

| Plane             | Owner                                    | Rule                                                                                                                                                        |
| ----------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine Core**    | Shared business context (governed)       | Business Context (goals/KPIs/processes/risks), Entities (customers/people/systems), Work (decisions/actions/outcomes), Evidence, Governance, Reconciliation — source systems remain authoritative for their domains |
| **Memory Fabric** | Recallable, relational, temporal context | Six kinds: contextual · semantic · episodic · temporal · graph · working. Providers hold rich contextual **copies** — never authoritative business state    |
| **Agent Home**    | Runtime working state                    | Twin orchestration + continuity; scoped specialist runs                                                                                                     |
| **Fortress**      | Trace + integrity evidence               | Hashes, references, approvals, traces; retention-governed                                                                                                   |

**The principle:** _Spine assembles and governs shared business context. The Memory Fabric makes that context recallable, relational, temporal, and usable by humans, Twins, and agents — without replacing source-system records._

**AI rented. Memory owned. Context retained. Context governed.**

## 2. L1–L8 level model (memory planes by kind)

| Level | Kind                     | Served by                                                                                                   | Authority                                  |
| ----- | ------------------------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| L1    | Interaction              | Memory Fabric (provider)                                                                                    | Non-authoritative                          |
| L2    | Working Context          | Memory Fabric (provider)                                                                                    | Non-authoritative                          |
| L3    | Episodic Memory          | Memory Fabric (provider)                                                                                    | Non-authoritative                          |
| L4    | Semantic Context         | Memory Fabric (provider)                                                                                    | Non-authoritative                          |
| L5    | Evidence                 | Spine-governed memory (`memory_evidence`)                                                                   | Governed — evidence refs required          |
| L6    | Governed Knowledge       | Spine-governed memory (`memory_knowledge`, `memory_risk`, `memory_signal`, `memory_forecast`, `memory_kpi`) | Governed — approval required for promotion |
| L7    | Canonical Business State | Spine Core native (`spine_*`)                                                                               | Spine Core only                            |
| L8    | Reconciled Truth         | Spine Core native                                                                                           | Spine Core only                            |

Provider-backed adapters may serve **L1–L4 only**. L5–L6 writes pass through
promotion validation. L7–L8 are written only by the governed pipeline writers.

## 3. Context projection → Memory Fabric

```text
SPINE CORE (canonical business context: goals/KPIs · entities · work · decisions · risks)
      ↓
Context Projection
      ↓
MEMORY FABRIC — contextual · semantic · episodic · temporal · graph · working
      ↓
Mem0 adapter | Zep/Graphiti adapter | Letta adapter | NativeSpine adapter
      ↓
AI Providers
```

Every memory **ingested into the Fabric carries its business context**. A
record without business context is a contract violation at `remember()`.

## 4. MemoryRecord — meaning + business context, not metadata

```ts
interface BusinessContextEnvelope {
  type: string; // e.g. "customer_renewal"
  entityId?: string; // e.g. "acme"
  objectiveId?: string; // e.g. "renewal_q3"
  kpiId?: string; // e.g. "net_retention"
  workId?: string; // e.g. "renewal_acme_2026"
  processId?: string;
}

interface MemoryRecord {
  id: string;
  tenantId: string;
  workspaceId?: string;
  level: "L1" | "L2" | "L3" | "L4" | "L5" | "L6" | "L7" | "L8";
  kind:
    | "interaction"
    | "working"
    | "episodic"
    | "semantic"
    | "evidence"
    | "knowledge"
    | "risk"
    | "signal"
    | "forecast"
    | "kpi";
  content: string; // "Acme renewal is at risk because of the unresolved billing dispute."
  businessContext?: BusinessContextEnvelope;
  entityRefs: string[];
  workId?: string;
  objectiveId?: string;
  kpiRefs: string[];
  evidenceRefs: string[]; // zendesk_ticket_1842, slack_thread_9281, invoice_inv_928
  why?: string; // "billing dispute unresolved"
  impact?: { description?: string; arrAtRisk?: number; currency?: string };
  confidence?: number; // 0..1
  importance?: number; // 0..1 retrieval weighting
  sensitivity?: "public" | "internal" | "confidential" | "restricted";
  temporal?: { validFrom?: string; validUntil?: string };
  governance?: { requiredApproval: boolean; policyRefs: string[]; approvedBy?: string };
  nextAction?: string; // "resolve billing dispute"
  ownerRef?: string;
  source: string; // generating surface: twin, slack-ingest, human
  generatedBy: string; // actor id
  episodeId?: string;
  status: "active" | "superseded" | "expired" | "rejected" | "corrected" | "promoted";
  createdAt: string;
  updatedAt?: string;
}
```

**Fabric queries are contextual**: `retrieve({ businessContext, query })`
returns memories related through the business chain — Customer → Account →
Renewal → Objective → KPI → Risk → Evidence → Work → Decision → Action →
Outcome — not isolated sentences.

## 5. MemoryProvider interface

```ts
interface MemoryProvider {
  readonly id: string; // "mem0" | "zep" | "graphiti" | "letta" | "native-spine"
  readonly levels: readonly ("L1" | "L2" | "L3" | "L4")[]; // L5+ is native/governed only
  remember(input: RememberInput): Promise<MemoryRef>;
  retrieve(input: RetrieveInput): Promise<MemoryRecord[]>;
  search(input: SearchInput): Promise<MemoryRecord[]>;
  relate(input: RelateInput): Promise<MemoryRelation[]>;
  forget(input: ForgetRequest): Promise<void>;
  health(): Promise<ProviderHealth>;
}
```

Adapters: `Mem0Adapter` · `ZepAdapter` · `GraphitiAdapter` · `LettaAdapter` ·
`NativeSpineAdapter`. The Memory Fabric registry selects by level + health +
policy; callers never know which is active. **No direct Mem0/Zep SDK usage
outside `packages/memory`.**

## 6. Promotion pipeline (core primitive)

```text
Source (conversation · event · tool result)
  ↓  Memory Fabric remember() at L1–L4
Semantic extraction → Candidate fact (with business context attached)
  ↓  Evidence attached (refs, corroboration — CRM, support, billing)
Validation (confidence ≥ policy threshold; corroboration count)
  ↓  Governance (approval where policy demands)
L5 Evidence / L6 Governed Knowledge (Spine-governed memory tables)
  ↓  Governed pipeline writers
L7 Canonical Business State / L8 Reconciled Truth (spine_*)
  ↓
Business Context → Work / KPI / Risk / Decision
```

**Invariants (enforced in `packages/memory`):**

- `remember()` rejects records at L5+ from non-native providers.
- Promotion to L5 requires ≥1 `evidenceRefs`.
- Promotion to L6 requires `governance.approvedBy`.
- L7/L8 writes exist only on `NativeSpineAdapter`.
- No Twin-generated material becomes organizational truth by proximity,
  confidence, or repeated use.

## 7. Agentic Home context package

Agent Home asks Core: _"What context does this work require?"_ Core assembles
the **context package** (not chat history): Work → Business Context → Relevant
Memory (Fabric, in context) → Evidence → Current State → KPI/Risk → Available
Actions → Governance. Example (Acme renewal): work = renewal; business context
= enterprise renewal, $180K ARR, target Sep 30; current state = billing
dispute unresolved; KPI = GRR 91.8% vs 94% target; risk = renewal probability
declining; memory = past billing incidents, sentiment, escalation patterns;
evidence = Zendesk #1842, Slack #9281, Invoice #INV-928; proposed work =
resolve billing dispute → Finance approval required.

## 8. Failure, health, degradation

- Provider `health()` feeds the Fabric registry; unhealthy providers are
  routed around while **degraded ≠ empty**: callers receive
  `source: "fabric_degraded"` with reasons, never a silent empty set.
- Provider outage for L1–L4 degrades recall quality only — L5+ truth lives in
  Spine and remains fully available.
- `forget()` is scoped, audited, and respects retention/legal hold; mass
  forgetting requires governance approval.

## 9. Acceptance criteria

1. A memory remembered via any provider adapter round-trips with its business context intact and retrievable _by context_ (`retrieve({businessContext})`).
2. A record at L5 without evidence refs is rejected; L6 without approval is rejected; L7/L8 via a non-native adapter is rejected.
3. Swapping the active provider (Mem0 → NativeSpine) changes no caller code and no record meaning.
4. Fabric outage returns `degraded` with reasons — never an empty set that reads as "no memory."
5. The Acme example traces end-to-end: Slack message → fabric (L1–L4) → candidate fact with business context → evidence corroboration → governance → `memory_risk` (L6) → customer context → renewal work.

## 10. Example trace (normative)

```text
Slack: "Acme billing dispute still unresolved, renewal in 18 days"
  → Fabric.remember (L1 interaction, businessContext: customer_renewal/acme,
     work renewal_acme_2026, kpi net_retention; evidence: slack_thread_9281)
  → extraction: candidate fact "renewal at risk" confidence 0.91
  → corroboration: CRM + Zendesk #1842 + Invoice #INV-928 (L5 evidence)
  → governance: CS policy — risk promotion requires CS-lead approval
  → approved → memory_risk (L6): impact ₹18.4L ARR, next action: resolve dispute
  → governed writer → Spine: renewal work flagged at-risk
  → context package for renewal_acme_2026 updated → Twin proposes contact Finance
  → Approve Twin Action → governed execution → reconciliation
```
