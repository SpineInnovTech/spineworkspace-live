# 9-Month Memory Baseline — SpineWorkspace & SpineWorkspace

## Historical Build → Founder Canon 2026-08-31 → 6.1 Canonical Suite

**Class:** MEMORY-BASELINE — durable cross-session context anchor.
**Authority hierarchy:** Founder Canon (2026-08-31) > 6.1 Suite (00-, 02-, 06-) > this baseline > late-August specs > early January platform docs.
**Purpose:** restore full architectural and operating context for any future session without re-importing the 9-month raw artefact set.

> This file is the _indexed mental model_ the Founder worked from. It does not redefine architecture; it consolidates the 9-month history that produced the Canon. Where it disagrees with the Canon, the Canon governs.

---

# 0. Source-of-Authority Stack

```text
[1] Founder Canon, 2026-08-31   ← product framing, memory boundaries, governance
[2] 6.1 Canonical Suite          ← spine, mapping, capability, continuity contracts
    00-SPINEWORKSPACE-SPINEWORKSPACE-CANON-6.1.md
    02-BUSINESS-CONTEXT-SPINE-6.1.md
    06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md
[3] Late-August specs            ← 12-domain × 78-connector × 974-field universal spine
[4] January 2026 platform docs   ← Genspark implementation, MuleSoft-inspired, Phase 0 enterprise foundation
[5] 2026-08-23 frozen role workbench definitions (12 roles × 16 sections × 192 views)
[6] Role Workbench Mapping Master spreadsheets (Jul 25, 2026)
[7] Repository code (spineworkspace-live) — evidence of physical implementation
[8] Session logs (Codex, Claude, Gemini, ChatGPT) — narrative continuity
```

The baseline exists to translate every artefact from layers [3]–[8] into the vocabulary and structure of [1]–[2].

---

# 1. Constitutional Product Rule

```text
SPINEWORKSPACE
= Human Workbench
+ AI Workbench
+ Shared Business Context
+ Separate Human and AI Continuity
+ Governed Work and Execution
```

- **Product** = SpineWorkspace (visible to users; never called "SpineWorkspace" externally).
- **Platform** = SpineWorkspace (infrastructure substrate; never used as a product name).
- **Tier-0 principle:** Business Context is the _semantic foundation_ of everything else. Without it, SpineWorkspace has no meaning.

---

# 2. 9-Month Build Timeline (Jan 2026 → Sep 2026)

| Window           | Phase                           | Deliverable                                                                                                          | Status              |
| ---------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Jan 2026         | Phase 0 — Enterprise Foundation | MuleSoft-inspired package architecture, brand spec, colour tokens                                                    | Frozen              |
| Jan 2026         | Phase 1 — Loader Config         | 11 EntityTypes × 195 P1 fields × 42 P2 enrichment fields = 237 CANONICAL_FIELDS                                      | Frozen              |
| Feb–May 2026     | Domain expansion                | 12 Domains × 78 connector types × 44 EntityTypes × 974+ fields                                                       | Frozen              |
| Jun 2026         | Connector signal model          | 8 categories × 7 aggregation methods × accuracy curves × 3 conflict states                                           | Frozen              |
| Jul 2026         | Role Workbench Matrix           | 12 roles × 16 sections × 192 views × 22 anchors × 822 cross-view links                                               | Frozen              |
| Jul 25, 2026     | Role Workbench Mapping Master   | Per-role xlsx package + Definitive master xlsx                                                                       | Frozen              |
| Aug 1, 2026      | GitHub Canonical Freeze         | Initial code-aligned schema lock                                                                                     | Superseded by Canon |
| Aug 3, 2026      | Pipeline canon (two pipelines)  | Canonicalization (Loader→Normalizer→Writer) + Continuity (Ingest→Parse→Classify→Extract→Enrich→Route→Govern→Promote) | Frozen              |
| Aug 6, 2026      | Product Architecture            | One Auth → Connector projections → Product Package → Platform Backend → User Workbench                               | Frozen              |
| Aug 7, 2026      | Tenant Linked Views v2.0        | 18 shared anchors × 822 link rules                                                                                   | Frozen              |
| Aug 23, 2026     | Sidebar freeze                  | 16 canonical sections per role; 192 views; full gap analysis vs `apps/web`                                           | Frozen              |
| Aug 23, 2026     | Customer Zero requirements      | Founder Desk + 5 departments (Eng / Marketing / Sales / Finance / Growth & Investment)                               | Frozen              |
| **Aug 31, 2026** | **Founder Canon**               | Single authority for product framing, memory boundaries, governance                                                  | **CURRENT**         |
| Sep 1, 2026      | ADR-2026-09-01-02               | Reference Execution = next design target                                                                             | Active              |
| Sep 3, 2026      | 6.1 suite survey                | Added 5 evidence-backed gaps (G-17 → G-21) to the register                                                           | Active              |

---

# 3. The Two Pipelines (Locked)

```text
Canonicalization Pipeline         Continuity & Promotion Pipeline
─────────────────────────         ────────────────────────────────
Loader → Normalizer → Spine      Ingest → Parse → Classify →
                                 Extract → Enrich → Route →
                                 Govern → Promote
```

- Canonicalization handles the **data plane** (raw record → canonical entity).
- Continuity & Promotion handles the **control plane** (interpretation → governance → lifecycle).
- They compose: the Continuity Loop _contains_ the Canonicalization Pipeline as a subflow.

---

# 4. Universal Communication Fabric (N+M Unlock)

```text
External AI / Worker / Twin / Connector
           │
           ▼
    Registry  ── discover callable
           │
           ▼
    Capability Runtime  ── dispatch (MCP + ADK siblings)
           │
           ▼
    Spine Cache (KV)  ── low-latency reads
           │
           ▼
    D1 (canonical truth)  ── fall back
```

Every actor — human, AI, agent, connector — uses the **same** fabric. That is what collapses N×M integrations into N+M.

---

# 5. The 9-Layer System Stack (Memory Architecture)

| L   | Layer                               | Function                                                  | Stores / Outputs              |
| --- | ----------------------------------- | --------------------------------------------------------- | ----------------------------- |
| 0   | **Ingestion**                       | All raw intake; normalized before reaching storage        | Source payloads               |
| 1   | **Storage (5 primitives)**          | One coherent memory across 5 stores                       | D1, KV, R2, Vectorize, Queues |
| 2   | **Index & Retrieval**               | Search, vector, hybrid                                    | Indices, embeddings           |
| 3   | **Classification (5 memory types)** | working / episodic / semantic / organizational / proposed | Typed rows                    |
| 4   | **Reasoning (Agents)**              | Apply intelligence, return evidence                       | Decisions, plans              |
| 5   | **Governance**                      | Authority, policy, approval                               | Decisions, approvals          |
| 6   | **Value**                           | Projection to user/AI surfaces                            | Work, signals, briefs         |
| 7   | **Tenant Lifecycle**                | Identity, workspace, tenant state                         | Lifecycle, readiness          |
| 8   | **Workbench Surfaces**              | Human + AI + Twin L1/L2/L3                                | UI, briefs, agents            |
| 9   | **Continuity Model**                | Trust, freshness, retention                               | Continuity threads            |

Cardinal rule: **memory grows with usage**. Every connector hydrates L1, every session enriches L3, every agent decision teaches L4, every approval writes to L5.

---

# 6. The 12 Canonical Domains × Goals × Metrics

The Universal Spine v1.0:

```text
Goal → Metric → Outcome → Intervention
```

- **Cardinal rule:** "No metric without `goal_refs[]`." Database-enforced.
- **Dual-Context principle:** every AI recommendation shows both vendor-goal impact and client/customer-goal impact.
- **Normalize once, render anywhere:** same goal/metric records surface in L1 (facts), L2 (reasoning), all 12 domain workspaces.

Domain coverage as of 6.1:

| #   | Domain           | Headline tables                                       |
| --- | ---------------- | ----------------------------------------------------- |
| 1   | Sales / RevOps   | spine_deals, spine_accounts, spine_contacts           |
| 2   | Marketing        | spine_campaigns, spine_attribution                    |
| 3   | Customer Success | spine_health, spine_renewals                          |
| 4   | Support          | spine_tickets, spine_sla                              |
| 5   | Finance          | spine_invoices, spine_payments, spine_subscriptions   |
| 6   | Operations       | spine_processes, spine_workflows                      |
| 7   | Product          | spine_features, spine_roadmap                         |
| 8   | Engineering      | spine_repos, spine_eng_issues, spine_releases         |
| 9   | People           | spine_employees, spine_teams                          |
| 10  | Legal            | spine_contracts, spine_obligations                    |
| 11  | Platform / Admin | spine_connections, spine_capabilities, spine_policies |
| 12  | Executive        | spine_goals, spine_kpis, spine_decisions              |

---

# 7. Connector Signal Model (Trust by Category)

```text
[Provider]  →  [Category]  →  [Aggregation Method]  →  [Accuracy Curve]  →  [Conflict Resolution]
```

- **8 tool categories** determine authority (the category owns the trust, not the connector).
- **7 aggregation methods** are fixed at schema definition time (`WEIGHTED_AVERAGE`, `CORROBORATED`, `CONSENSUS`, `LATEST_SOURCE`, `SOURCE_OF_RECORD`, `HIGHEST_CONFIDENCE`, `TENANT_OVERRIDE`).
- **Accuracy curves** drive confidence labels, HITL permission gates, suppression thresholds.
- Below the minimum floor, a metric is **suppressed**, not computed.

Examples:

| Metric                     | Aggregation      | Min floor    |
| -------------------------- | ---------------- | ------------ |
| Account Health             | WEIGHTED_AVERAGE | 60% coverage |
| Deal Win Probability       | CORROBORATED     | 2 categories |
| Customer Churn Probability | CONSENSUS        | 3 categories |

---

# 8. The Transition Layer

```text
spine_signals  →  spine_interventions  →  spine_outcomes
    (detection)        (HITL + action)        (verified result)
```

10 steps — every action, every human approval, every outcome is bound to a Signal.

| #   | Step                     | Owner                  |
| --- | ------------------------ | ---------------------- |
| 1   | Signal produced          | Detection layer        |
| 2   | Signal classified        | Classifier agent       |
| 3   | Intervention proposed    | Reasoner agent         |
| 4   | Governance evaluated     | Governance service     |
| 5   | HITL queue built         | Twin workbench         |
| 6   | Human approves / rejects | Principal              |
| 7   | Capability executed      | Hermes                 |
| 8   | Outcome recorded         | Provider → Pipeline    |
| 9   | Verification             | Verifier               |
| 10  | Reconciliation → Spine   | Pipeline (sole writer) |

---

# 9. Role Workbench Matrix (12 × 16 × 192 × 22 × 822)

| Item                                | Count       | Source                                                                                                                                                                        |
| ----------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Roles                               | 12          | Founder, Sales, Marketing, CS, Support, Finance, HR, Legal, BizOps, Tech, PM, Personal                                                                                        |
| Canonical sidebar sections per role | 16          | Home, My Work, Portfolio, Entity 360, Pipeline, Timeline, Calendar, Communications, Documents, Signals & Risks, Approvals, Planning Canvas, Reports, Automation, Recent, Twin |
| Total views                         | 192         | 12 × 16                                                                                                                                                                       |
| Shared anchors                      | 22          | tenant, workspace, account, person, product_service, commercial, project, work_item, objective, document, conversation, decision, signal, risk, kpi, approval, event, user, … |
| Cross-view link rules               | 822         | e.g. `sales_to_cs_account`, `cs_to_support_cases`                                                                                                                             |
| Department → entity map             | 5 + Founder | Eng / Marketing / Sales / Finance / Growth                                                                                                                                    |
| Common KPI column (per role)        | 6           | Source connector + refresh cadence                                                                                                                                            |

The 16 sidebar sections are produced by the **Projection Engine**; no L1/L2/L4/L7 layers exist in the UI — only Operational + Platform.

---

# 10. The Three Constitutional Memory Scopes

```text
User Thought (Personal)   ≠   AI Inference (Continuity)   ≠   Organizational Truth (Spine)
```

| Scope                             | Lives in                                       | Lifetime                         | Governed by                         |
| --------------------------------- | ---------------------------------------------- | -------------------------------- | ----------------------------------- |
| **Personal Contextual Memory**    | `personal.*` namespace in the user's workspace | User-controlled                  | User, with role + policy projection |
| **AI Continuity Memory**          | `continuity.*`, `twin.*` namespaces            | Model- and session-bounded       | Work identity + ContinuityRun       |
| **Shared Business Context Spine** | `services/spine` + `services/store` (D1/Neon)  | Tenant-bounded, retention policy | `services/govern` + tenant policy   |

- The **Spine is the SSOT** for normalized, governed organizational business context.
- It is **not** SSOT for raw provider payloads, model-generated guesses, AI working memory, transient caches, or private personal memory.
- The **Single Writer Rule**: only `services/pipeline` writes to the Spine. Provider responses are _execution evidence_, not truth.

---

# 11. Tenant Operating State Equation

```text
Tenant Operating State
= Lifecycle Stage
+ Readiness State
+ Health State
+ Commercial State
+ Business Context
+ KPI Position
+ Effective Capabilities
+ Continuity Position
```

The contextual Twin request is an `active_context_bundle` containing:

- tenant + principal
- lifecycle stage
- selected business object
- related Spine objects
- selected evidence
- role + policy projection
- cognitive capabilities
- tool capabilities
- freshness status

---

# 12. Governed Execution Chain

```text
Capability Fabric (Catalogue)
   → Governance (Authority / Policy)
       → Hermes (Executor)
           → Provider API
               → Re-ingest
                   → Verify
                       → Reconcile
                           → Canonical Spine
```

- **Capability Fabric** is a _descriptive_ catalogue only. Resolution, governance and approval happen in `services/govern`.
- **Governance** owns `/v1/capability/prepare`, `/v1/approvals`, `/v1/authority/{decisions, approvals/consume, idempotency/claim, reconciliations}`.
- **Hermes** reads authority from Governance, never from itself. Fails closed on Governance outage.
- Provider API responses are _evidence_, never truth.

---

# 13. The 6.1 Canonical Entities and the 26-Field Universal Envelope

6.1 expands the late-August entity list to **23** canonical objects and **26** envelope fields.

```text
Universal envelope (26)
──────────────────────
id, tenant_id, workspace_id, entity_type, external_ids, source_record_refs,
status, lifecycle_stage, created_at, updated_at, first_seen_at, last_seen_at, deleted_at,
owner_id, team_id, department, role, responsible_principal,
currency, amount, contract_value, arr, mrr, price, quantity, payment_status,
start_date, end_date, due_at, renewal_date, effective_date, period_start, period_end,
health_score, risk_score, priority, severity, confidence, trend, impact,
parent_id, account_id, contact_id, related_entity_ids, dependency_ids, blocker_ids,
source_links, source_record_refs, evidence_refs, provenance, freshness_at,
available_capabilities, approval_required, required_authority, next_action, next_best_work, watchable, shareable,
visibility_scope, classification, policy_refs, authority_context, audit_ref
```

(26 _named_ groups, each capable of expanding; the literal 26 comes from §3 of 00-.)

23 canonical objects (00- §4) include the 20 primary plus `Payment`, `Team`, `Position` (per 02- canonical inventory). G-17 records that the repository's 16-Root-Concept model is narrower than 6.1.

---

# 14. Connector → Schema → Capability → Continuity (6.1 §6)

```text
Provider
   → 12-Stage Semantic Install
       1  Discover provider
       2  Discover objects
       3  Discover fields/events
       4  Classify source objects
       5  Match canonical objects
       6  Match canonical fields
       7  Define transformations
       8  Resolve identity/relationships
       9  Test sample records
      10  Activate sync + write policy
      11  Hydrate + verify
      12  Activate projection/capabilities
```

- **Conflict states** for canonical fields: `resolved`, `source_conflict`, `stale`, `unverified`, `missing`, `invalid`, `pending_promotion`. Never silently chosen.
- **Revocation lifecycle** (G-21) must stop sync, invalidate credentials, recompute route-dependent capability availability, mark source stale, retain audit, never silently delete historical canonical state.

---

# 15. Implementation Alignment Snapshot (2026-09-03)

Source: `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`.

| Plane                       | Status    | Notes                                                     |
| --------------------------- | --------- | --------------------------------------------------------- |
| 1 Identity & Authority      | Question  | `clerk-auth.ts` + `descope-auth.ts` need a stated reason  |
| 2 Ecosystem & Integration   | Aligned   | connector, connector-sync, mcp-connector, webhook-ingress |
| 3 Discovery & Activation    | Gap       | Activation Bridge has no presence by name                 |
| 4 Ingestion & Normalization | Aligned   | Flows A/B/C/D exist but not labelled                      |
| 5 Spine & Continuity        | Gap       | Only 2 of 3 memory scopes present                         |
| 6 Projection & Experience   | Naming    | "Workbench Contract" absent by name                       |
| 7 Cognitive & Agent Runtime | Partial   | Spine Agents not first-class                              |
| 8 Capability & Governance   | Strongest | Working as canon requires                                 |
| 9 Execution & Closure       | Aligned   | `services/pipeline/memory-promoter.ts` enforces invariant |

Active gap register (priority-ordered by structural consequence, not effort):

- **G-12 (CRITICAL · STARTED 2026-09-03)** Business context never reaches the action surface.
- **G-17 (HIGH)** Entity ontology and universal envelope do not match 6.1.
- **G-18 (CRITICAL)** Versioned field-mapping plane and conflict resolution are absent.
- **G-19 (HIGH)** KPI and Signal are not first-class business objects.
- **G-20 (HIGH)** Formal Work identity and ContinuityRun execution chain are missing.
- **G-21 (MEDIUM)** Connector revocation does not complete the degradation lifecycle.

---

# 16. Hard Architectural Invariants (do not redesign)

1. **One Auth** is the only ecosystem entry point. The host controls identity; SpineWorkspace projects it.
2. **The host remains authoritative** for identity, credentials, and connector authorization.
3. **Connectors are governed projections**, not duplicated connections.
4. **The Spine is the source of truth**; local caches are projections.
5. **Tool capabilities are explicit**, discoverable, permission-aware, and human-governable.
6. **The Workbench is an operational surface**, not a dashboard.
7. **Agents act only through registered capabilities** and governed execution paths.
8. **Writes require approval** where policy demands it, and complete only after reconciliation.
9. **Every action produces evidence, provenance, and an auditable execution chain.**
10. **The Product Package is embeddable**; the Platform Backend provides shared intelligence, continuity and control.
11. **Humans govern. AI helps. Spine preserves continuity.**
12. **Business Context is Tier-0** — it leads every surface, every action, every ranking.
13. **Priority is business priority** — objectives, goals and KPIs decide order.
14. **Single Writer Rule** — `services/pipeline` is the sole writer to the Spine.
15. **Fail-closed** on Governance outage (Hermes refuses rather than assumes authority).

---

# 17. Vocabulary Lock (avoid drift)

| Term                 | Meaning                                                                                                                |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Spine**            | Canonical business state, governed, persisted. Not "database."                                                         |
| **Spine Record**     | One canonical object with envelope + payload + provenance.                                                             |
| **Spine Entity**     | Provider-neutral type (Account, Contact, etc.).                                                                        |
| **Business Context** | Tier-0 meaning — org, customers, processes, policies, objectives, terminology, ownership, state.                       |
| **Capability**       | A discoverable, permission-aware _thing an actor can do_; descriptive only, not executable.                            |
| **Governance**       | Authority / policy / approval layer that decides whether a capability may execute.                                     |
| **Hermes**           | The executor; reads authority from Governance; never auto-promotes Spine writes.                                       |
| **Pipeline**         | Sole writer to the Spine. Re-ingests provider evidence, verifies, reconciles.                                          |
| **Work**             | Durable human–AI coordination object (6.1 §8).                                                                         |
| **ContinuityRun**    | One trace from intent → context → capability → governance → execution → verification → reconciliation → Spine refresh. |
| **Signal**           | First-class business object (6.1 §9) — not a bus event.                                                                |
| **KPI**              | Governed measurement with target, actual, thresholds, ownership, period, trend, alert policy.                          |
| **Decision**         | A human-authorized commitment that becomes evidence.                                                                   |
| **Commitment**       | A follow-on obligation owned by a principal.                                                                           |
| **Twin**             | The AI's grounded representation; reads from Spine, never writes to it.                                                |
| **Workbench**        | The human L1 surface; the only UI users directly see.                                                                  |
| **Projection**       | A role- and policy-shaped view of canonical state.                                                                     |

---

# 18. Anti-Patterns to Watch For

- Auto-promotion of organizational state without an authorized principal (forbidden — see `services/pipeline/src/memory-promoter.ts`).
- Treating raw provider payloads as truth (forbidden — only Spine is).
- Treating a model output as continuity (forbidden — Continuity is bound to Work + evidence).
- Silently choosing a value when a tenant policy requires resolution (forbidden — must surface `source_conflict`, `stale`, `unverified`, `pending_promotion`).
- Adding a new connector without the 12-stage semantic install and sample-record gate.
- Stale projections rendered indistinguishable from live data after a revocation (G-21).
- Bypassing the Capability Fabric from inside an agent.
- Calling SpineWorkspace the product, or SpineWorkspace the company.
- Hard-coding external benchmark claims into the KPI catalog (forbidden — targets are tenant-owned).

---

# 19. How to Re-Hydrate This Baseline in a New Session

1. Read Founder Canon (00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md) and this file.
2. Read 6.1 suite (00, 02, 06) for spine, business context and connector contracts.
3. Open Implementation Alignment (17) for the current gap register.
4. Read `services/capability`, `services/govern`, `services/hermes` to ground the _Capability → Governance → Hermes_ chain in code.
5. Read `services/spine`, `services/continuity`, `services/signals`, `services/pipeline` to ground memory scope and sole-writer invariants.
6. Read `packages/projection-engine`, `packages/context-contracts`, `packages/workbenches` to ground the Workbench surface.
7. Read `apps/web` against the 16-section sidebar to gauge implementation completeness.

The repository already has 5 of 16 sections fully implemented, 10 partial, 1 missing — see `GAP_ANALYSIS_APPSWEB.md`.

---

# 20. Pointer Index for Future Sessions

| Need                         | Pointer                                                                                      |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| Product framing              | `docs/canonical/FOUNDER-CANON-2026-08-31.md`                                                 |
| Canonical spine              | `docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON-6.1.md`                                |
| Business context contract    | `docs/canonical/02-BUSINESS-CONTEXT-SPINE-6.1.md`                                            |
| Connector & mapping contract | `docs/canonical/06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md`                            |
| Implementation alignment     | `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`                             |
| Sidebar structure            | `SpineWorkspace_Role_Workbench_Mapping_Package/IW_CANONICAL_SIDEBAR_STRUCTURE.md`             |
| Role dashboards              | `SpineWorkspace_Role_Workbench_Mapping_Package/DOMAIN_DASHBOARDS.md`                          |
| Domain gap analysis          | `SpineWorkspace_Role_Workbench_Mapping_Package/GAP_ANALYSIS_APPSWEB.md`                       |
| Tenant lifecycle v1.1        | `SpineWorkspace_Role_Workbench_Mapping_Package/SpineWorkspace_Tenant_Lifecycle_Schema_v1.1.md` |
| Linked views schema          | `SpineWorkspace_Role_Workbench_Mapping_Package/tenant-view-link.schema.json`                  |
| Canonical record envelope    | `SpineWorkspace_Role_Workbench_Mapping_Package/canonical-saas-record.schema.json`             |
| Universal Spine 12 domains   | `files (2).zip / SpineWorkspace_Universal_Spine_Schema_12Domains.docx`                        |
| Connector signal model       | `files (2).zip / SpineWorkspace_Connector_Signal_Model.docx`                                  |
| Memory architecture          | `files (2).zip / SpineWorkspace_Memory_Architecture.docx`                                     |
| Transition layer             | `files (2).zip / SpineWorkspace_Transition_Layer_Schemas.docx`                                |
| Continuity & UI              | `files (2).zip / SpineWorkspace_Continuity_UI_Architecture.docx`                              |
| Customer Zero                | `files (2).zip / SpineWorkspace_CustomerZero_Requirements.docx`                               |
| System architecture docs     | `files (3).zip / 01_SYSTEM_ARCHITECTURE_DOCS.md`                                             |
| Layered architecture         | `files (3).zip / SPINEWORKSPACE_LAYERED_ARCHITECTURE.md`                                      |
| Phase 0 foundation           | `files (4).zip / 00-phase0-enterprise-foundation.md`                                         |

---

# 21. Closing Mental Model

```text
Connect once (N)
   ↓
Authorize any AI (M)
   ↓
Own memory, governance, continuity
```

```text
Connector → Loader → Normalizer → Pipeline (sole writer)
   ↓
Canonical Spine (23 objects × 26 envelope fields)
   ↓
Projection Engine (12 roles × 16 sections × 192 views)
   ↓
Workbench + Twin
   ↓
Capability Fabric (catalogue) → Governance (authority) → Hermes (executor)
   ↓
Evidence → Verify → Reconcile → Spine refresh
```

If a future contributor remembers only one paragraph, it should be this one.

> **Humans govern. AI helps. Spine preserves continuity.** Business Context is the semantic foundation, the Spine is the source of truth, the Pipeline is the only writer, and every action is bound to evidence, governance and reconciliation.
