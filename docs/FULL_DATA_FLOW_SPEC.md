# Full Data Flow — Flow A, Flow B, Flow C, and Agent Execution

Single spec for **all data flows** (Flow A, B, C) and **agent execution** (Entity 360 → Think → Govern → HITL → Act → Adjust, plus Evidence, Workflow/BFF, AI Twin). The **Spine** is the single source of truth; only **Flow A** and **Flow B** update it. **Flow C** never writes to Spine or Entity 360.

**Truth boundary:** Only Flow A and Flow B can update the Spine. Entity 360 = Spine + Knowledge + Signals (Flow A + B only; optionally + Knowledge UI when `link_knowledge_ui_to_entity360` is true). Flow C lives in D1 + Knowledge UI only.

**Implementation:** §16 (gaps audit) and §17 (resolution plan with step-by-step actions).

---

## 1. Flow A — Structured data (connectors → Spine)

Flow A is **structured** data from tools: CRM, billing, support, productivity, etc. It **links to truth** and lands in the **Spine**.

### 1.1 Path

| Step | Component | What happens |
|------|-----------|--------------|
| 1 | **Connector** | Sync (or webhook) sends data; calls CONNECTOR with `phase` / `since` / `cursor`. |
| 2 | **Loader** | Receives payload; sends to **PIPELINE_QUEUE** (or runs 8-stage pipeline in-process). |
| 3 | **Pipeline / Normalizer** | **8 stages:** Analyze → Classify → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer. Normalizer applies tenant entity-type filter, canonical mapping, sectorize. |
| 4 | **Spine** | Normalizer writes via SPINE binding (e.g. `POST /api/write`) to Supabase. Domain tables + tenant_id. |
| 5 | **Entity 360** | Reads from Spine (and Knowledge + Signals). Flow A data is now in truth. |

**Code:** Loader `services/loader/`; Normalizer `services/normalizer/`; pipeline queue → sectorize → Spine. Connectors in `packages/connectors/`; catalog and registry define what syncs.

### 1.2 Sync phases (no full sync)

| Phase | Goal | When |
|-------|------|------|
| **Creamy** | First value in ~60s | Right after connect or “Sync now”; capped, high-value subset (e.g. top N accounts, open deals, last 7 days). |
| **Needed** | Only needed data | After Phase 1 (~1 day); selective per tenant Spine schema + Depth Matrix; chunked, cursor-based. |
| **Delta** | Incremental | After initial; cron or on-demand; only records created/updated since `since`. |

Parameters: `phase: 'creamy' | 'needed'`, `fullSync: false`, `since: <ISO>`, `cursor` where applicable. Sync status and cursors in KV and/or Supabase.

### 1.3 Flow A summary

| Item | Spec |
|------|------|
| **Connectors** | Catalog connectors (CRM, billing, support, productivity, etc.); 50+; Spine-based only. |
| **Link to truth** | Yes. Flow A is structured truth. |
| **Landing** | Connector → Loader (8 stages) → Normalizer → **Spine** → Entity 360. |

---

## 2. Flow B — Unstructured data (docs, mail, PDFs → Spine + Knowledge)

Flow B is **unstructured** data: Doc, Mail, PDF, Images, Chats. It **links to truth** via entity linking and lands in **Spine** (context_extractions, files, entity_type/entity_id) with **Knowledge** linked.

### 2.1 Path

| Step | Component | What happens |
|------|-----------|--------------|
| 1 | **Ingest** | Connectors (Doc, Mail, PDF, etc.) or ingest API receive content. |
| 2 | **Loader / pipeline** | Same 8-stage pipeline as Flow A (or ingest-specific path); entity extraction and classification. |
| 3 | **Entity linking** | Content is linked to Spine entities (entity_type, entity_id). |
| 4 | **Spine** | Structured extractions, file refs, context_extractions written to Spine. |
| 5 | **Knowledge** | Ingest to Knowledge (chunks, embeddings) with tenant_id, entity_type, entity_id. Feeds Context UI / IQ Hub. |
| 6 | **Entity 360** | Reads Spine + Knowledge + Signals; Flow B content is in truth and linked context. |

**Path dependency:** Flow B lands in **Knowledge** when:
- **normalize() path:** Normalizer Accelerator NA5 writes to Spine and to Knowledge ingest.
- **Queue path:** Normalizer sectorize sends to KNOWLEDGE_QUEUE when bound. The knowledge-ingest consumer processes the payload (tenant_id, entity_type, entity_id, content). Both paths can feed Flow B Knowledge.

**Knowledge vs Knowledge UI:** **Knowledge** (Flow B) = document chunks, embeddings, entity-linked; written by Normalizer/ingest; read by Entity 360. **Knowledge UI** (Flow C) = triage write space + compounding space (separate store/schema); Entity 360 does **not** read Knowledge UI.

### 2.2 Flow B summary

| Item | Spec |
|------|------|
| **Connectors** | Doc, Mail, PDF, Images, Chats. |
| **Link to truth** | Yes. Flow B is evidence linking; docs stay intact and connected to Spine. |
| **Landing** | Ingest → entity linking → **Spine** (context_extractions, files) + **Knowledge** linked. Entity 360 = Spine + Knowledge + Signals. |

---

## 3. Flow C — AI chat and Knowledge UI (never Spine)

Flow C is **AI connectors** and chat: custom connector, MCP, IntegrateWise connector, Slack. It **does not** link to truth. It lands in **D1** (ingest + 7-day memory) and **Knowledge UI** (Supabase: triage write space + compounding space). Only **Triage Center Bot** writes from D1 into Knowledge UI. **Memory Consolidator** promotes only **user-approved** items to the compounding space (No-Hallucination Library). **AI Twin**, **external AI connectors**, and **our MCP** read the Library; no other L2 or backend components do.

For full Flow C detail (entry sources, two spaces, triage, user approval, who has access, implementation gaps), see the dedicated Flow C spec.

---

## 4. Entity 360

**Entity 360** is the **single read-only view** that **Think** reads from. It aggregates:

- **Spine** — All Flow A and Flow B truth (domain tables, context_extractions, files).
- **Knowledge** — Flow B linked content only (chunks, embeddings, entity_type/entity_id). Always included.
- **Knowledge UI (Flow C)** — When `depth_matrix_snapshot.link_knowledge_ui_to_entity360 = true` (from onboarding), Entity 360 may also include **compounding space** (Knowledge UI) for truth + context. When false, Knowledge UI is excluded. Implement via `getTenantLinkKnowledgeToEntity360(tenantId)` in `fuseSources`; see §17.1.
- **Signals** — Inbound from Normalizer (SIGNAL_QUEUE) and outbound from Think (e.g. when proposals are created). Consumed when building the view; may be persisted to D1 or Supabase for replay.

**Who builds it:** Entity 360 is a **real-time aggregation**, not a materialized table. **Think** builds it on demand via `fuseSources` (Spine + Knowledge + Signals APIs/stores). **BFF** can build a view (e.g. `buildAccount360View`) for dashboard/workspace. No separate “Entity 360 service”; the caller (Think or BFF) aggregates at read time.

**Rule:** Entity 360 base = **Flow A + Flow B only**. Flow C (Knowledge UI) is **optional** and gated by `link_knowledge_ui_to_entity360`. For **evidence_refs** and narratives, **Think** may **additionally** read AI sessions (e.g. from Knowledge UI or D1) **by entity link only** — so evidence can cite ai_session when linked to the same entity. That is a read path for Think only; Entity 360 remains A+B by default; A+B+C when linked.

**Use:** Think (and optionally AI Twin for insights) consumes Entity 360 to produce action_proposals, insights, and evidence_refs.

---

## 5. Think

**Think** is the reasoning engine. It consumes **Entity 360** and (for grounding) the **No-Hallucination Library** (static: llm.txt, context.json; dynamic: compounding space when `link_knowledge_ui_to_entity360` is true). It may also read **decision_memory** (from Adjust) and, for evidence only, **AI sessions linked by entity**. It produces:

- **action_proposals** — Spine-shaped; proposed actions for Govern and HITL.
- **AI insights** — Proactive suggestions, daily insights, workflow ideas.
- **evidence_refs** — References to spine_signal, context_artifact, ai_session (when linked), etc.; persisted and shown in Evidence Drawer; used for narratives and traceability.

**Trigger:** Think runs **on demand** when the BFF/workspace requests insights, proactive suggestions, or the approval queue; and/or on a **schedule** (cron); and/or **event-driven** after pipeline/Store (e.g. when new data lands in Spine). The same trigger applies after ACT updates Spine — the next Think run occurs on the next such trigger (no separate “REPEAT” invocation). Implementation chooses one or more of: on-demand, cron, event.

**Proposal → HITL:** **Think** (or the orchestration layer that invokes Think) persists each action_proposal as a row in the **actions** table with status **Pending**. Govern then evaluates policy on that row; HITL queue shows the same row for Approve/Deny.

**Value rule:** Think delivers value only when it acts on **Spine-only** data (Entity 360 from Spine + Spine-linked Knowledge/Signals). Proposals and evidence must be traceable to Spine/context.

**Code:** `services/think/`; fusion (fuseSources), buildEvidenceRefs, proposal generation.

---

## 6. Govern

**Govern** is the **hard gate**: no execution without passing policy and (for ACT) a valid approval token.

| Responsibility | Spec |
|----------------|------|
| **Policy check** | Evaluate policy rules against tenant/role and proposal. Proposals that fail policy are not eligible for execution. |
| **Approval token** | **x-approval-token** is required **when invoking ACT**. The token is issued at **HITL Approve** (or from a prior auth step) and passed by the caller (BFF/frontend) when calling ACT. Govern’s role: ensure ACT is **never** invoked without a valid token and policy pass — e.g. ACT endpoint validates token and policy before executing. |
| **Inputs** | Spine (current state) + proposal (action_proposal from Think). |
| **Output** | Allow or block; audit log entry; correlation_id. |

Govern runs **before** ACT executes (policy can be checked when the proposal is created or when ACT is invoked). HITL shows the queue without requiring a token; the user Approves or Denies; on Approve, the system issues or attaches the token and calls ACT. All material steps are logged with correlation_id, tenant_id, user_id, action_id, decision.

**Code:** `services/govern/`.

---

## 7. HITL (human-in-the-loop)

**HITL** is the human review step. Pending actions live in the **actions** table (Supabase) and/or Durable Object (DO). The UI shows an approval queue (Pending / Approved / Rejected).

| User action | Result |
|-------------|--------|
| **Approve** | Action proceeds to **ACT** (execute). |
| **Deny** | Action goes to **ADJUST** (decision_memory, feedback to Think); no execution. |

**Workflow (BFF)** serves the queue: getApprovalQueue; on **Approve**, the frontend calls hitlAction(action_id, decision=approve) and the BFF (or backend) issues/attaches **x-approval-token** and invokes ACT with that token. On **Deny**, hitlAction(action_id, decision=deny) invokes ADJUST. Tenant and user resolved from auth and headers; RBAC applied.

---

## 8. Act

**Act** is the execution engine. It runs **only** when:

1. **Govern** allows (policy passed; approval token present when required).
2. **HITL** has approved the action.

**What Act does:** Executes the approved action: connector write-back, pipeline re-ingest, or other Spine/Knowledge updates. Writes back to Spine (and optionally Knowledge) so the next cycle sees updated data. **REPEAT:** After Spine is updated, the next Think run occurs on the **next Think trigger** (on-demand, cron, or event — see §5). No separate REPEAT step; the loop continues when Think runs again and reads the updated Entity 360.

**Code:** `services/act/`.

---

## 9. Adjust

**Adjust** runs when the user **denies** an action in HITL. It does **not** execute the action. It:

- Records **decision_memory** (why denied, context) in **Supabase** (e.g. `decision_memory` table or audit_log / actions table with decision metadata).
- Feeds **rejection feedback** back to Think: **Think** reads decision_memory in the **next cycle** (when building proposals or scoring) so future proposals can avoid similar suggestions. Optionally extraction/scoring/triage also consume it.

---

## 10. Evidence and audit

**Evidence** is recorded at multiple steps so every recommendation is traceable:

- **evidence_refs** — Built in Think fusion (spine, context, AI refs); persisted (e.g. D1/Supabase); linked to proposals.
- **Evidence Drawer** — UI/surface that shows evidence snapshot, signals, reasoning chain, and policy state behind a decision; supports Decision Replay.
- **Audit log** — Proposals, approvals, denials, ACT execution with correlation_id, tenant_id, user_id, action_id, decision. Compliance and traceability.

**Governance stages (full list):** Policy check (Govern), Audit log, Correlation ID (x-correlation-id), Approval token (x-approval-token), Tenant/role resolution, HITL, Idempotency (x-idempotency-key on writes), Evidence and citations.

---

## 11. Workflow (BFF)

The **workflow** service is the **BFF** (backend-for-frontend). It serves:

- **Tenant config** — initializeWorkspace, initializeAdaptiveSpine; tenant_spine_config; Schema Router (getAllowedEntityTypesForTenant, getTenantGrownSchema).
- **Readiness / dashboard** — getReadiness, projection, dashboard data.
- **HITL** — Approval queue (getApprovalQueue), hitlAction(action_id, decision).
- **Analytics** — Conversion, funnel, or other analytics endpoints used by the frontend.

All reads/writes are Spine-shaped and tenant-scoped. **Code:** `services/workflow/` (e.g. `index.ts`). **Gateway:** Routes under `/api/v1/workspace/*` (or as in API_ROUTES) → workflow Worker.

---

## 12. AI Twin

The **AI Twin** (cognitive / digital twin) is the agent that operates **within** the cognitive loop when “agents run”:

| Responsibility | Spec |
|----------------|------|
| **ACT** | Executes approved actions: connector write-back, pipeline re-ingest; Spine updated. |
| **REPEAT / ADJUST** | **REPEAT:** loop closure (Spine updated → next cycle). **ADJUST:** on deny, records decision_memory and feeds rejection back to Think. |
| **HITL** | Surfaces approval queue; on user Approve/Deny, calls hitlAction so ACT or ADJUST runs. |
| **AI insights** | Proactive suggestions (twin/proactive), daily insights, workflow ideas, draft summaries and next steps (twin/act with draft_only). Uses Entity 360 + Library + decision_memory + drift_events. |

**Flow C and Twin:** For **Library (compounding space)** read access, the Twin reads the No-Hallucination Library (compounding space) **only when** `link_knowledge_ui_to_entity360` is true (from onboarding). When false, Twin does not read Knowledge UI. Twin reads **compounding space only** (not triage). Implement via `getTenantLinkKnowledgeToEntity360(tenantId)`; see §17.1, §17.6. Twin does **not** write to Spine or Entity 360; it executes only approved actions that write via connectors/pipeline.

**Endpoints (cognitive-brain):**  
- `GET /api/v1/cognitive/twin/proactive`  
- `GET /api/v1/cognitive/twin/memories`  
- `POST /api/v1/cognitive/twin/act` (draft_only: true | false; false runs Govern then ACT)

---

## 13. Full loop (one sequence)

| # | Step | What happens |
|---|------|----------------|
| 0 | **Onboarding** | Industry + department (Schema Picker) → tenant_spine_config. Schema Router uses this for baseline (getSpineConfig). Adaptive Spine seeds via initializeAdaptiveSpine. |
| 1 | **LOAD** | Connectors (Flow A/B) or ingest send data → Loader. |
| 2 | **8 stages** | Pipeline: Analyze → Classify → Filter → Refiner → Extract → Validate → Sanity → Sectorize. |
| 3 | **NORMALIZE** | Normalizer: tenant filter, canonical mapping, sectorize. |
| 4 | **STORE** | Spine (and for Flow B, Knowledge linked). Entity 360 reads from here. |
| 5 | **Entity 360** | Read-only view: Spine + Knowledge + Signals (Flow A + B only). |
| 6 | **Think** | Consumes Entity 360 + Library; produces action_proposals, insights, evidence_refs. |
| 7 | **Govern** | Policy check; approval token; audit. |
| 8 | **HITL** | Pending in actions table + DO; user Approve or Deny. |
| 9 | **ACT or ADJUST** | Approve → ACT (execute; write-back; re-ingest). Deny → ADJUST (decision_memory, feedback). |
| 10 | **REPEAT** | ACT → pipeline re-ingest → Spine updated; next Think run on next trigger (on-demand / cron / event) → loop continues. |

**Evidence and audit** are logged at every step. **Flow C** is separate: it never writes to Spine or Entity 360; it feeds only Knowledge UI and the No-Hallucination Library (see §3 and Flow C doc).

---

## 14. Schema Picker, Adaptive Spine, and SSOT

The **Schema Picker** (schema selector) and **Schema Router** decide which Spine schema applies and how it grows. The **Spine (SSOT)** links everything.

**Flow position:** Schema Picker is **Step 0** in the full loop (§13): Onboarding (industry + department) → tenant_spine_config → Schema Router (baseline) → Loader/Normalizer/Think use it. Adaptive Spine grows from onboarding seed + connector sync → spine_schema_registry → Router merges baseline ∪ tenant-grown.

### 14.1 Schema Picker (industry × department)

**What it is:** The Schema Picker selects the **baseline schema** from onboarding. It uses **Trait** (department) × **Resource Type** (industry) — MuleSoft terminology; in IntegrateWise: **Department** × **Industry** from the 12×11 model.

| Input | Source | Role |
|-------|--------|------|
| **Industry** | Onboarding (Profile screen) | Resource Type; vertical schema extensions (entities, compliance per industry). |
| **Department(s)** | Onboarding (Profile screen) | Trait; functional layer (Sales, CS, RevOps, etc.). |
| **Output** | `tenant_spine_config` | `domains` = departments; `industry`; stored at workspace.initialize. |

**Flow:** Onboarding collects industry + department → `workspace.initialize` → `tenant_spine_config` (domains, industry) → **Schema Router** reads this to resolve baseline via `getSpineConfig(industry, domain)`.

**Code:** `services/workflow/` — `getSpineConfig(industry, department)` returns `entity_types`, `priority_fields` per (industry, department). BFF `initializeWorkspace` upserts `tenant_spine_config` with industry and domains from onboarding.

### 14.2 Adaptive Spine selection (Schema Router)

**Schema Router** resolves “which spine applies for this tenant” by merging **baseline** (industry × department) with **tenant-grown** state:

| Source | What it provides |
|--------|-------------------|
| **Baseline** | `getSpineConfig(industry, domain)` for each tenant domain → `entity_types`, `priority_fields`. From onboarding (Schema Picker). |
| **Tenant-grown** | `spine_schema_registry` (tenant_id, entity_type, field_path) — observed fields and entity types from connector sync and pipeline. |

**Rule:** Resolved spine = **baseline ∪ tenant-grown**. Allowed entity types = baseline entity types ∪ entity types in `spine_schema_registry` for that tenant. So when the schema grows (new connector, new sync), the router picks it up without a code deploy.

**Code:** `getAllowedEntityTypesForTenant`, `getTenantGrownSchema`, `getAllowedEntityTypesForTenantWithGrowth` in `services/workflow/`. Dashboard, readiness, Loader, Normalizer, Think use these to scope to tenant’s allowed entity types.

### 14.3 How the Adaptive Spine grows

| Step | What happens |
|------|--------------|
| 1 | **Onboarding** → `initializeAdaptiveSpine` seeds baseline via `record_spine_field_observation` (entity types, priority fields from getSpineConfig). |
| 2 | **Connector sync** → Pipeline writes entities → `record_spine_field_observation` called → new fields/entity types written to `spine_schema_registry` for that tenant_id. |
| 3 | **Schema Router** reads baseline + `spine_schema_registry` → resolved spine includes new types/fields. |
| 4 | **Workspace, Loader, Normalizer, Think** use resolved spine (allowed entity types) so new data is admitted and shown. |

**Growth loop:** More connectors → more syncs → more rows in `spine_schema_registry` → Schema Router merges → Adaptive Spine grows per tenant. No deploy needed.

### 14.4 SSOT links everything

The **Spine (SSOT)** is the single source of truth. It links:

| Link | How |
|------|-----|
| **Onboarding → Spine** | industry + departments → tenant_spine_config → Schema Picker/Router → baseline schema. |
| **Connectors → Spine** | Sync → pipeline → Normalizer → Spine write; `record_spine_field_observation` → spine_schema_registry → schema growth. |
| **Spine → Entity 360** | Entity 360 reads Spine + Knowledge + Signals; Think consumes Entity 360. |
| **Spine → L2** | Think, Govern, Act, Adjust read/write Spine-shaped data only. |
| **Spine → Workspace** | Nav, modules, dashboard, readiness all driven by tenant_spine_config + Schema Router (allowed domains, entity types). |

**Principle:** If it’s not in the Adaptive Spine (or Spine-linked), it’s not in the system. Connectors, onboarding, cognitive layer, flows, load, sync — everything derives from and runs on the Spine.

---

## 15. Resolved design choices (summary)

| Topic | Decision |
|-------|----------|
| **Think trigger** | On-demand (BFF/workspace request), and/or cron, and/or event after Store. Next Think after ACT = next such trigger. |
| **Proposal → HITL** | Think (or orchestration) persists action_proposal → `actions` table, status Pending; Govern evaluates; HITL shows same row. |
| **Approval token** | Issued at HITL Approve; passed when calling ACT. Govern ensures ACT is never invoked without valid token + policy pass. |
| **Entity 360** | Real-time aggregation by Think (fuseSources) and BFF (buildAccount360View); not a materialized table. |
| **AI sessions in evidence** | Entity 360 stays A+B only; Think may additionally read AI sessions by entity link for evidence_refs only. |
| **Knowledge vs Knowledge UI** | Knowledge = Flow B (chunks, entity-linked). Knowledge UI = Flow C (triage + compounding). Entity 360 reads Knowledge always; when link_knowledge_ui_to_entity360=yes, Entity 360 and Twin may also read Knowledge UI (compounding). |
| **Flow B + Knowledge** | Both paths can feed: normalize()/NA5 → Spine + Knowledge; queue path (KNOWLEDGE_QUEUE when bound) → Knowledge. §2 clarified. |
| **REPEAT** | Next Think run = next trigger (same as above); no separate REPEAT invocation. |
| **decision_memory** | Stored in Supabase (e.g. decision_memory or audit); Think reads in next cycle. |
| **Signals** | Normalizer → SIGNAL_QUEUE; Think may produce signals. Consumed when building Entity 360 (fuseSources); optionally persisted to D1/Supabase. |

---

## 16. Logical and practical gaps (audit)

Gaps identified between spec, code, and docs. Resolve before flagship Work experience.

### 16.1 Implementation gaps

| Gap | Severity | Status | Resolution applied |
|-----|----------|--------|--------------------|
| **HITL → ACT format mismatch** | High | ✓ Resolved | Act service `/execute` now accepts **both** `action_id` (from actions table) and `action_proposal_id` (from action_proposals). Workflow handleApproval → ACT_QUEUE → intelligence-act → Act handles HITL path. |
| **Flow B Knowledge queue path** | Medium | doc | Normalizer sectorize sends to KNOWLEDGE_QUEUE when bound. §2 clarified: both paths can feed Knowledge. Flow B Knowledge = chunks/embeddings; Knowledge UI = triage/compounding. |
| **Think → actions persistence** | Medium | doc | Intelligence signals path writes to `actions` when `requiresApproval`. Think processEvent creates proposals in D1 action_proposals. Bridge: when Think returns proposals with requires_approval, orchestration should persist to Supabase actions. |
| **Approval token validation in ACT** | Medium | ✓ Resolved | Act validates `approval_token` against the actions row before executing when `action_id` path is used. Rejects with 403 if invalid or missing. |

### 16.2 Docs vs code mismatches

| Gap | Status | Resolution applied |
|-----|--------|--------------------|
| **Onboarding steps** | ✓ Resolved | ONBOARDING_FLOW.md updated to 4-screen flow. Step mapping documented. |
| **Progressive hydration** | doc | Only Profile (step 1) triggers `workspace.initialize`. Documented in ONBOARDING_FLOW. |
| **initializeSpine vs initializeAdaptiveSpine** | — | Naming consistent. No change needed. |

### 16.3 Logical gaps

| Gap | Status | Resolution applied |
|-----|--------|--------------------|
| **Skip Profile** | ✓ doc | Documented in ONBOARDING_FLOW: Skip Profile → defaults (SAAS_TECH, SALES, startup). Schema Picker always has baseline. |
| **Personal usage type** | doc | Documented: orgType=PRODUCT; Schema Router uses BIZOPS or first department as fallback when domains minimal. |
| **Flow C Defer** | doc | Spec: Approve / Discard / Defer. Defer optional; Memory Consolidator promotes only approved. UI: add Defer when triage UI is built. |
| **Think trigger** | doc | Loader sends to THINK_QUEUE; intelligence worker consumes intelligence-events. Triggers: on-demand (BFF/workspace), cron, event after Store. |

### 16.4 Schema and data flow

| Gap | Description | Resolution |
|-----|-------------|------------|
| **record_spine_field_observation** | ✅ Implemented: spine-v2 calls it on write; Normalizer → SPINE (spine-v2) → write + observations. | — |
| **Schema Router** | ✅ Implemented: getAllowedEntityTypesForTenantWithGrowth merges baseline ∪ tenant-grown. | — |
| **workspaceType** | Added to onboarding and `workspace.initialize`; BFF stores in depth_matrix_snapshot. | Verify migration/columns if needed. |

### 16.5 Resolution summary

| Priority | Item | Status |
|----------|------|--------|
| 1 | HITL → ACT format | ✓ Resolved (Act handles both action_id and action_proposal_id) |
| 2 | Approval token in ACT | ✓ Resolved |
| 3 | Onboarding docs | ✓ Resolved (4-screen flow) |
| 4 | Flow B Knowledge | doc (§2 clarified) |
| 5 | Think → actions bridge | doc (orchestration to persist when processEvent returns proposals) |

### 16.6 End-to-end completeness (new gaps)

For full audit, see **`docs/END_TO_END_COMPLETENESS_AUDIT.md`**. For implementation resolution plan, see **§17**.

| Gap | Severity | Status | Action |
|-----|----------|--------|--------|
| **Flow C: Memory Consolidator user-approval gate** | P0 | Open | Spec: promote only approved items. Code: Consolidator reads IQ_HUB sessions; no approval_status. Add approval flow; Consolidator filters by approved. |
| **link_knowledge_ui_to_entity360 consumer** | P0 | Open | Stored in depth_matrix_snapshot; no consumer (Entity 360, Think, Twin) reads it. Gate Knowledge UI access when false. |
| **Flow C two spaces** | P1 | Open | Inbox (triage) vs Search (compounding); approve/discard in Inbox gates promotion. |
| **Strategic Hub / goals trackable** | P1 | Open | Rule 14: product owner must measure goals/metrics. UI for spine.goal, spine.metric. |
| **Twin Library-only** | P2 | doc | Enforce Twin reads compounding only; respect link_knowledge_ui_to_entity360. |

---

## 17. Implementation resolution plan

Concrete steps to close the gaps in §16.6. Execute in the order below.

### 17.1 P0 — link_knowledge_ui_to_entity360 consumer

**Chosen approach:** Central config helper + gate at each consumer.

| Step | Action |
|------|--------|
| 1 | Add `getTenantLinkKnowledgeToEntity360(tenantId)` in `services/workflow/tenant-spine-config.ts` (or equivalent). Reads `tenant_spine_config.depth_matrix_snapshot->>'link_knowledge_ui_to_entity360'`; returns boolean (default true for backward compat). |
| 2 | **Entity 360:** In `fuseSources` (or caller), when building context: if `getTenantLinkKnowledgeToEntity360(tenantId)` is false, do not include Knowledge UI (compounding) in aggregation. |
| 3 | **Think:** In `cognitive-brain.ts`, context-to-truth, twin endpoints: before including Knowledge UI in context, call the helper; when false, skip Knowledge UI. |
| 4 | **Twin:** In `twin/proactive`, `twin/memories`, `twin/act`: same gate — include Knowledge UI only when flag is true. |

**Code paths:** `services/workflow/src/tenant-spine-config.ts`; `services/think/src/fusion.ts`; `services/think/src/cognitive-brain.ts`; Twin endpoints (cognitive-brain or agents).

---

### 17.2 P0 — Flow C: Memory Consolidator user-approval gate

**Chosen approach:** Add `approval_status` to triage flow; Consolidator filters by approved only.

| Step | Action |
|------|--------|
| 1 | **Schema:** Add `approval_status` to `triage_results` (or create `session_summaries` table): `'pending' | 'approved' | 'discarded' | 'deferred'`. Add `approved_by`, `approved_at` for audit. Migration: `sql-migrations/` or Supabase. |
| 2 | **API:** Add `PATCH /api/v1/knowledge/triage/{id}` (or `/api/v1/knowledge/inbox/{id}`) with body `{ action: 'approve' | 'discard' | 'defer' }`. Updates `approval_status`; records `approved_by`, `approved_at` when approve. |
| 3 | **Memory Consolidator:** Change input source from IQ_HUB sessions to triage items. Query triage space (e.g. `triage_results` or `session_summaries`) where `approval_status = 'approved'` only. Promote those to `consolidated_memories` (compounding). |
| 4 | **Triage Center Bot:** When writing from D1 to Supabase, set `approval_status = 'pending'` by default. |

**Alternative:** Extend `triage_actions.action_type` with `'approved'` and `'discarded'`; Consolidator joins and filters by `action_type = 'approved'`. Keeps triage schema; adds join.

---

### 17.3 P1 — Flow C two spaces

| Step | Action |
|------|--------|
| 1 | **API split:** `GET /api/v1/knowledge/inbox` → triage write space only (items with approval_status pending/deferred). `GET /api/v1/knowledge/search` → compounding space only (`consolidated_memories` or equivalent). |
| 2 | **Inbox UI:** TriageView (or Inbox component) lists triage items; each row has Approve / Discard / Defer buttons. On click, call `PATCH /api/v1/knowledge/triage/{id}` with action. |
| 3 | **Search:** Ensure search endpoint queries compounding space only; never returns triage working area. |

---

### 17.4 P1 — Think → actions bridge

**Chosen approach:** Bridge in intelligence worker (or BFF) when Think returns proposals with `requires_approval`.

| Step | Action |
|------|--------|
| 1 | When `processEvent` (or equivalent) consumes `intelligence-events` and Think returns proposals with `requires_approval: true`, orchestration inserts each into Supabase `actions` with `status = 'pending'`. |
| 2 | Use the returned `action_id` for Govern/HITL; HITL queue shows the same row. |
| 3 | **Code path:** `services/intelligence/src/index.ts` (queue consumer) or `services/workflow/` (BFF) — wherever Think is invoked and proposals are processed. |

---

### 17.5 P1 — Strategic Hub / goals trackable (Rule 14)

| Step | Action |
|------|--------|
| 1 | **API:** Add `GET /api/v1/workspace/goals` or `GET /api/v1/spine/goals` that returns `spine.goal` and `spine.metric` for the tenant. |
| 2 | **UI:** New Strategic Hub module (Work → Strategic Hub) or section in dashboard. Lists goals, metrics, optional ROI mapping. Reuse `goal-schema`, `goal-context`; wire to API. |
| 3 | **Minimal:** Simple list view of goals and metrics; expand later to full Strategic Hub. |

---

### 17.6 P2 — Twin Library-only

| Step | Action |
|------|--------|
| 1 | Twin endpoints (proactive, memories, act): call `getTenantLinkKnowledgeToEntity360(tenantId)`. If true, read Knowledge UI **compounding space only** (not triage). If false, do not read Knowledge UI. |
| 2 | Ensure Knowledge search/read API used by Twin returns compounding space only. |

---

### 17.7 P2 — Slack Flow C path

| Step | Action |
|------|--------|
| 1 | Add Slack app: listens for session summaries (or messages). Posts summary to D1 (or triage space) via Knowledge API. |
| 2 | Emoji reactions (e.g. ✅ approve, ❌ discard) → webhook → `PATCH /api/v1/knowledge/triage/{id}` to set `approval_status`. |
| 3 | Reuse Slack webhook infra from Flow A/B. |

---

### 17.8 P2 — Analytics wiring

| Step | Action |
|------|--------|
| 1 | Verify `apps/web` calls workflow analytics (e.g. `POST /api/v1/analytics/events`) on signup, conversion, key funnel steps. |
| 2 | Check `packages/analytics/` — ensure it calls real backend or third-party; no mocks in production. |
| 3 | RUM: add `performance_metrics` collection (e.g. reportWebVitals) and send to workflow analytics. |

---

### 17.9 Execution order

| Order | Item | Dependency |
|-------|------|------------|
| 1 | link_knowledge_ui_to_entity360 consumer | None; small, localized |
| 2 | Flow C approval gate | None; unblocks two spaces |
| 3 | Flow C two spaces | Depends on approval gate |
| 4 | Think → actions bridge | None |
| 5 | Strategic Hub | None |
| 6 | Twin Library-only | Can combine with (1) |
| 7 | Slack Flow C | Optional; depends on Slack usage |
| 8 | Analytics wiring | None |
