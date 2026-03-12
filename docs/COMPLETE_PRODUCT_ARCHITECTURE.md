# Complete Product Architecture — IntegrateWise OS

> **Short canonical definition:** [ARCHITECTURE.md](ARCHITECTURE.md) — cognitive layer, Flow A/B/C, initial/delta load, sync, connectors.  
> **Full narrative:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md). This doc is the index and summary.  
> **External reference:** The Phase 2 analytics and AI integration plan (e.g. `cursor_phase_2_analytics_and_ai_integra.md`) was used to align and harden this architecture; its Spine-as-foundation section matches the repo’s canonical doc.

---

## 1. One principle: whatever happens in the workspace is based on the Adaptive Spine only

**The Spine is the Adaptive Spine** — the **adaptive schema** and single source of truth.  
**Whatever happens in the workspace** — connectors, onboarding, data schema, every screen, every module, every domain, every use case — must be **based on the adaptive schema only**. **Only then** is value delivered for that particular domain or that particular use case.

If the Spine is rich → Intelligence is rich → Workspace loads with value in 60s.  
If the Spine is shallow → Intelligence is shallow → Empty dashboards.

**Spine connects with each and every thing:** Context (storing and linking of context), AI Chats, AI, all intelligence layers (THINK, GOVERN, ACT, ADJUST), backend services, Loader, 8-stage pipeline, Normalizer, connectors — and the repeat loop. Everything connects through the Spine.

Everything — connectors, onboarding, data schema, ingestion, context, Intelligence layer (L2), every backend service, AI, every screen and every use case — is **based on the Adaptive Spine only**. No parallel schemas; no value from off-Spine data. If any part of the workspace runs outside the adaptive schema, it does not deliver real value for that domain or use case.

---

## 2. Stack overview

| Layer | Role |
|-------|------|
| **L0** | Onboarding: who/why/domain → tenant Spine config (`tenant_spine_config`), initialize, initialize-spine |
| **L1** | Workspace: Personal + Work (domain from L0); nav and content from Spine + Depth Matrix |
| **L2** | Intelligence: Entity 360, THINK, GOVERN, HITL, ACT, ADJUST — read/write **only** Spine tables/views |
| **L3** | Backend: Gateway, BFF (workflow), connector, pipeline (loader + 8-stage + normalizer), spine-v2, think, govern, act, knowledge; all Spine-shaped |

**Wiring:** L0→L3 (workspace.initialize on onboarding); L1→L2 (x-view-context, tenant-config); L2↔Spine only.

---

## 3. Three flows → Spine → Cognitive Loop

| Flow | What | Where it lands |
|------|------|----------------|
| **Flow A** | Structured tools (catalog connectors + Gateways + MCP + AI Connectors + Accelerators + Webhooks) | Connector → Loader (8 stages) → Normalizer → **Spine** |
| **Flow B** | Unstructured docs, emails | Context extractor → entity linking → **Spine** (context_extractions, files, entity_type/entity_id) |
| **Flow C** | AI connectors; AI chat / MCP sessions | MCP capture → ai_sessions / ai_session_memories → session/daily/weekly summaries (delta, accumulated) → **Knowledge UI** only. **Never** Spine or Entity 360; read-only Library + Knowledge UI → AI insights. BYOK. |

**Cognitive Loop:**  
Entity 360 (Spine + Knowledge + Signals) → **THINK** → action_proposals → **GOVERN** (hard gate) → **HITL** queue → Approve/Deny → **ACT** / **ADJUST** → Pipeline → Spine/Knowledge updated → Evidence Drawer.  
Value only when every step acts on **Spine only**.

---

## 4. Data flow stages (canonical)

1. **Stage 0 — Onboarding → Spine seed**  
   Category/domains chosen → tenant Spine schema + Depth Matrix created/selected → bound to `tenant_id`. All later stages resolve `(tenant_id, user_id)` → tenant’s Spine schema + Depth Matrix.

2. **Stage 1 — Connector → Loader → Normalizer → Spine UI**  
   Spine Schema Based Connector → 8-stage Loader (Analyze → Classify → Filter → Refine → Extract → Validate → Sanity → Sectorize) → Normalizer → Spine domain tables → Spine UI. Canonical fields and entity types from Spine only.

3. **Stage 2 — Context ingestion → Spine**  
   Docs/emails/chats → extract → link to Spine entities (`entity_type`, `entity_id`) → context_extractions, files; AI and L2 reason over that graph.

4. **Stage 3 — Spine → Intelligence layer**  
   Entity 360 (from Spine + Knowledge + Signals) → THINK → GOVERN → HITL → ACT/ADJUST; all read/write only Spine tables/views; tenant-scoped.

5. **Stage 4 — Intelligence → Spine UI**  
   HITL queue, real-time signals (e.g. SignalStreamDO), domain dashboards; value in 60s; no empty dashboards when Spine is populated.

---

## 5. Two-layer Spine

- **Fixed substrate:** Core entity types (account, deal, contact, invoice, ticket, contract, …), base grammar (account_id, deal_id, status, …), Goal/Metric/Outcome rules. Stable so all connectors join into one graph.
- **Adaptive depth:** Field activation (P1/P2, ENRICH/SIGNAL), connector-specific depth profiles, schema expansion driven by intelligence needs. **Spine Depth Matrix** per department: connectors → canonical fields → metrics/features (see [SPINE_DEPTH_MATRIX.md](SPINE_DEPTH_MATRIX.md)).

---

## 6. 12 departments and phases

**12 domains:** Sales/RevOps, Finance, CSM, Engineering, Marketing, Legal, HR/People, Supply Chain, Support, Freelancers, Healthcare, Education — plus Automotive (Phase 5 vertical). **Status:** Phase 1 and Phase 2 are **hardened with the Spine**; **UI is coherent.** Phase 3–5 and connector expansion per domain remain.

| Phase | Domains |
|-------|---------|
| **Phase 1** (Week 1–4) | Sales/RevOps, Finance, CSM — hardened with Spine |
| **Phase 2** (Week 5–8) | Engineering, Marketing, Legal — hardened with Spine; UI coherent |
| **Phase 3** (Week 9–12) | HR/People, Supply Chain, Support |
| **Phase 4** (Week 13–16) | Freelancers, Healthcare, Education |
| **Phase 5** (Week 17–20) | Automotive |

Connectors are expanded per department need; Spine and Depth Matrix support all 12. Per tenant: Spine schema + Depth Matrix drive which entities, fields, metrics, and modules apply.

---

## 7. Data and wiring: Supabase vs Cloudflare

- **Supabase (actual DB):** auth, profiles, Spine schema/observations, `tenant_spine_config`, actions, audit_log, decision_memory, connector tokens, pgvector/file store (Spine-linked).
- **Cloudflare (ops/edge):** D1 (e.g. conversion_events, funnel_sessions), KV (rate limits, session state), R2 (raw files), Queues (pipelines).

Wiring: direct Supabase for tenant config and Spine; Gateway → BFF/connector/intelligence for API; Cloudflare bindings for edge state.

---

## 8. Key metrics and practices

- **Spine health:** Field coverage >80%, cross-link density >50%, context ingestion real-time, intelligence latency <2s, Spine UI load <60s.
- **Initial load:** Phase 1 creamy (60s) → Phase 2 needed-information (~1 day) → delta load; no full sync/full migration.
- **Guardrails (in place):** Correlation ID, idempotency, missing-plane evidence, governance audit. See [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Best Practices.

---

## 9. Where to read more

| Topic | Document |
|-------|----------|
| **Full architecture (single source)** | [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) |
| **Wiring (Spine at center, layers, data flow, BFF, loop)** | [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Wiring |
| **Complete end-to-end wiring** (frontend → Gateway → Workers → Spine, ingest, cognitive loop, code) | [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Wiring → Complete end-to-end wiring |
| **Spine flow + 12 domains (depth, phases)** | [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Spine flow, § 12 domains and implementation phases |
| **Adaptive Spine creation and next steps** | [ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md](ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md) |
| **Docs → implementation map** | [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md) |
| **Depth Matrix (12 departments)** | [SPINE_DEPTH_MATRIX.md](SPINE_DEPTH_MATRIX.md) |
| **Happy paths and full repo wiring** | [FULL_REPO_WIRING_HAPPY_PATHS.md](FULL_REPO_WIRING_HAPPY_PATHS.md), [NAVIGATION.md](NAVIGATION.md) § Product Happy Paths |
| **Agent navigation** | [CLAUDE.md](../CLAUDE.md), [AGENTS.md](../AGENTS.md) |

---

*This index reflects the complete product architecture derived from the Spine-as-foundation design and the Phase 2 analytics and AI integration plan.*
