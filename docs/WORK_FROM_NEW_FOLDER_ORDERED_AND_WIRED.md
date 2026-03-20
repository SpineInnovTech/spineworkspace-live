# Work from “New Folder With Items” — Ordered for Flow and Wiring

> Archive note: this document organizes historical work-log material. Use it for background only; current architecture guidance lives in the active docs index and architecture folder.

**Purpose:** All work captured in **docs/New Folder With Items/** (session summaries, consolidated reviews, flow specs) is ordered **by the data flow** (Landing → Auth → Onboarding → Workspace → Flow A/B/C → Cognitive loop) and aligned with **wiring and connection** steps so they can be picked up and connected in sequence.

**Sources read:** Work_Pending items, Work_2646f160, Work_7e4f5a2b, Work_glowingpancake-stitch, Work_Cursor_Request_ID, CONSOLIDATED_WORK_REVIEW, CONSOLIDATED_AGENT_TODO, CONSOLIDATED_IMPLEMENTATION_REFERENCE, FULL_DATA_FLOW_SPEC, FULL_DATA_FLOW_FROM_LANDING, FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.

---

## 1. Flow order (what depends on what)

The end-to-end flow runs in this order. Wiring must support each stage before the next.

| Order | Stage                           | What it needs                                                                                                                                    |
| ----- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1** | **Landing**                     | Pages, routing (App.tsx), CTA → /app; VITE*API_BASE_URL, VITE_SUPABASE*\* in Pages env.                                                          |
| **2** | **Auth**                        | Supabase PKCE; login/signup → JWT; user_metadata.onboarding_complete.                                                                            |
| **3** | **Onboarding**                  | 4 screens → workspace.initialize, initializeSpine → tenant_spine_config; BFF POST /api/v1/workspace/initialize.                                  |
| **4** | **Workspace**                   | WorkspaceShell, nav from tenant config, BFF getTenantConfig; L1ModuleContent (module + activeCtx); content routing (no 404 for in-scope routes). |
| **5** | **Connect (connectors)**        | Catalog, authorize, callback; triggerInitialSync → CONNECTOR → Loader → pipeline → Spine.                                                        |
| **6** | **Flow A**                      | Connector sync → Loader 8-stage → Normalizer → Spine; Gateway → CONNECTOR, PIPELINE; DATABASE_URL = Supabase.                                    |
| **7** | **Flow B**                      | Ingest → entity linking → Spine + Knowledge; Knowledge queue consumer; tenant-scoped.                                                            |
| **8** | **Flow C**                      | MCP/session → D1 → Triage → triage_results; GET inbox, PATCH triage/:id; Memory Consolidator (approved only); two spaces.                        |
| **9** | **Entity 360 + Cognitive loop** | Entity 360 (Spine + Knowledge + optional Knowledge UI); Think → proposals → actions; Govern; HITL → Act/Adjust.                                  |

---

## 2. Work items aligned to flow (ordered pickup)

Each row is a **work item from the New Folder** placed in the **earliest flow stage** it supports. **Wiring/connect** is what to do so that stage is fully connected.

### Stage 1 — Landing

| #   | Item (from New Folder work)                                               | Status   | Wiring / connect                                                                                                               |
| --- | ------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1.1 | UnifiedLandingPage, Hero, CTA, brand tokens (CONSOLIDATED_WORK_REVIEW §5) | ✅ Wired | Ensure CTA points to `/app` or `/app?signup=1`; VITE_API_BASE_URL = gateway.integratewise.ai in Pages.                         |
| 1.2 | Analytics on landing (FULL_DATA_FLOW_FROM_LANDING §1.3)                   | ✅ Wired | BFF POST /api/v1/analytics/events (public); trackAnalyticsEvent() in api-client; Navbar + UnifiedLandingPage CTAs fire events. |

### Stage 2 — Auth

| #   | Item                                                                    | Status   | Wiring / connect                                                |
| --- | ----------------------------------------------------------------------- | -------- | --------------------------------------------------------------- |
| 2.1 | Real Supabase auth, OAuth callbacks (CONSOLIDATED_WORK_REVIEW §1)       | ✅ Wired | AuthProvider, login/signup; JWT in api-client. No extra wiring. |
| 2.2 | Auth state → onboarding vs workspace (FULL_DATA_FLOW_FROM_LANDING §2.2) | ✅ Wired | App.tsx: meta.onboarding_complete → workspace else onboarding.  |

### Stage 3 — Onboarding

| #   | Item                                                                                                         | Status   | Wiring / connect                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 3.1 | 7-step flow, workspace.initialize, initializeSpine (CONSOLIDATED_WORK_REVIEW §6, CONSOLIDATED_AGENT_TODO D3) | ✅ Wired | onboarding-flow.tsx → api-client workspace.initialize, initializeSpine; BFF persists tenant_spine_config, depth_matrix_snapshot. |
| 3.2 | Connect step: catalog by industry/department, ≥5 connectors (FULL_DATA_FLOW_FROM_LANDING §3.5)               | Partial  | Catalog GET /api/v1/connectors/catalog; filter by departments ∩ industry; ensure Gateway → Tenants for catalog.                  |
| 3.3 | linkKnowledgeUIToEntity360 in goals-workspace (FLOW_C, FULL_DATA_FLOW_FROM_LANDING)                          | ✅ Wired | Stored in depth_matrix_snapshot; getTenantLinkKnowledgeToEntity360 reads it.                                                     |

### Stage 4 — Workspace

| #   | Item                                                                                         | Status      | Wiring / connect                                                                                                                                   |
| --- | -------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 | WorkspaceShell, nav from tenant config (CONSOLIDATED_WORK_REVIEW §4, Phase 0.2)              | ✅ Wired    | getTenantConfig(), allowedContexts, currentModules from BFF/tenant.                                                                                |
| 4.2 | Content routing — no 404 for in-scope routes (Work_Pending 0.3, CONSOLIDATED_AGENT_TODO 0.3) | ✅ Verified | CONTENT_ROUTING_AUDIT.md: all CTX_MODULES covered by explicit views or CardGridView fallback. No routing gaps. DESIGN_SOURCES_INTEGRATION updated. |
| 4.3 | Two-view model (Personal + Work only) (CONSOLIDATED_AGENT_TODO 0.1)                          | ✅ Fixed    | TWO_VIEW_MODEL_VERIFICATION.md: Team View section merged into Personal View. Strict two-view model (Personal + Work) enforced in sidebar.          |
| 4.4 | Finance domain (Invoice Approvals, AR/AP) (Work_2646f160 §5, CONSOLIDATED_WORK_REVIEW §4)    | ✅ Wired    | L1ModuleContent: CTX_FINANCE + Approvals → InvoiceApprovalsView; AR/AP → ArApView. Replace stubs with Spine when ready.                            |

### Stage 5 — Connect (connectors)

| #   | Item                                                                                                       | Status   | Wiring / connect                                                                                                                             |
| --- | ---------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1 | OAuth authorize, callback, triggerInitialSync (FULL_DATA_FLOW_FROM_LANDING §3.5, HARDENING_AND_WIRING §2a) | ✅ Wired | api-client connector.authorize, connector.triggerInitialSync; Gateway → Tenants (OAuth), CONNECTOR (sync).                                   |
| 5.2 | Initial sync post-onboarding (CONSOLIDATED_AGENT_TODO D.20, Work_Pending 30)                               | ✅ Wired | App.tsx: after workspace.initialize and initializeSpine, loops over connectedApps and calls connector.triggerInitialSync(provider) for each. |

### Stage 6 — Flow A

| #   | Item                                                                                             | Status      | Wiring / connect                                                                                                                                                                                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.1 | Gateway → CONNECTOR, PIPELINE (CONSOLIDATED_WORK_REVIEW §2)                                      | ✅ Wired    | ROUTES in gateway/src/index.ts; service bindings in wrangler.toml.                                                                                                                                                                                                                                         |
| 6.2 | Loader 8-stage, Normalizer tenant filter (CONSOLIDATED_WORK_REVIEW §9)                           | ✅ Wired    | getTenantAllowedDomainKeys, getTenantAllowedEntityTypes; sectorize → Spine only.                                                                                                                                                                                                                           |
| 6.3 | Spine migrations (055, tenant_spine_config, cs.\*, account master) (CONSOLIDATED_WORK_REVIEW §3) | ✅ In repo  | Run migrations on Supabase (link + db push or MCP). DATABASE_URL = Supabase in Workers.                                                                                                                                                                                                                    |
| 6.4 | One CRM path E2E per department (CONSOLIDATED_AGENT_TODO B.5–B.10, N3)                           | ✅ Verified | Path: Connector sync → Loader → PIPELINE_QUEUE → Normalizer → Spine; BFF dashboard/readiness tenant-scoped. Nav checklist (workspace-config, modules, L1ModuleContent, DESIGN_SOURCES_INTEGRATION) complete for REVOPS, CTX_CS, CTX_FINANCE, CTX_BIZOPS. Live E2E requires connected connector + Supabase. |

### Stage 7 — Flow B

| #   | Item                                                                     | Status   | Wiring / connect                                                                                                                                                                                                                         |
| --- | ------------------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7.1 | Flow B Knowledge queue tenant-scoped (CONSOLIDATED_AGENT_TODO D.19)      | ✅ Wired | All queue-path entry points use `knowledge-ingest`. Normalizer (sectorize, extract, NA5 when KNOWLEDGE_QUEUE bound) enqueue; Knowledge consumer requires tenant_id (skip if missing) and getTenantAllowedEntityTypes for entity linking. |
| 7.2 | Doc ingest → entity linking → Spine + Knowledge (FULL_DATA_FLOW_SPEC §2) | ✅ Wired | Normalizer sectorize + extract + NA5 → KNOWLEDGE_QUEUE → knowledge-ingest consumer; POST /knowledge/ingest for sync (Store, API).                                                                                                        |

### Stage 8 — Flow C

| #   | Item                                                                                               | Status        | Wiring / connect                                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8.1 | MCP → Triage (POST /v1/triage/session), triage_results (Work_2646f160 §1)                          | ✅ Wired      | mcp-connector calls Knowledge; Knowledge writes triage_results with approval_status='pending'.                                                       |
| 8.2 | approval_status, PATCH /v1/triage/:id, fetchApprovedTriageItems (FULL_DATA_FLOW_SPEC §17.6, §18.2) | ✅ Wired      | Migration 058 applied (Supabase); Knowledge API; Memory Consolidator uses approved only.                                                             |
| 8.3 | Two spaces: GET inbox (triage), POST search (compounding) (FULL_DATA_FLOW_SPEC §18.3)              | ✅ Wired      | Gateway rewrites; Knowledge inbox vs search.                                                                                                         |
| 8.4 | Inbox UI: Approve/Discard/Defer → PATCH (FLOW_C §7, FULL_DATA_FLOW_SPEC §17.6)                     | ✅ Wired      | TriageView: knowledge.inbox(), knowledge.triage.update(id, action).                                                                                  |
| 8.5 | link_knowledge_ui_to_entity360 consumer (FULL_DATA_FLOW_SPEC §18.1)                                | ✅ Wired      | getTenantLinkKnowledgeToEntity360 in tenant-spine-config; Think/Entity 360/Twin gate by it.                                                          |
| 8.6 | Twin Library-only (FULL_DATA_FLOW_SPEC §18.6)                                                      | ✅ Wired      | getLinkKnowledgeUI; compounding only.                                                                                                                |
| 8.7 | D1 → Supabase write path (FLOW_C gaps)                                                             | ✅ Verified   | Knowledge service POST /v1/triage/session writes directly to Supabase triage_results (no D1 intermediary). MCP → Knowledge → Supabase path complete. |
| 8.8 | Slack Flow C (FULL_DATA_FLOW_SPEC §18.7)                                                           | ✅ Documented | SLACK_FLOW_C_IMPLEMENTATION.md: architecture, webhook handlers, tenant mapping documented. Implementation ready when prioritized.                    |

### Stage 9 — Entity 360 and cognitive loop

| #   | Item                                                                                                                             | Status   | Wiring / connect                                                                                                                                                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 9.1 | Entity 360 = Spine + Knowledge + Signals (+ Knowledge UI when linked) (FULL_DATA_FLOW_SPEC §4, FULL_DATA_FLOW_FROM_LANDING §6.1) | ✅ Wired | fuseSources, buildAccount360View; gate by getTenantLinkKnowledgeToEntity360.                                                                                                                                                                                             |
| 9.2 | Think → action_proposals → actions table (FULL_DATA_FLOW_SPEC §18.4)                                                             | ✅ Wired | Think queue handler + Intelligence signals queue persist proposals with requires_approval to Supabase `actions` (status `pending_approval`); BFF getApprovalQueue/hitlAction use same table. Think worker accepts SUPABASE_SERVICE_ROLE_KEY when run under intelligence. |
| 9.3 | Govern, HITL, Act (CONSOLIDATED_WORK_REVIEW §2, HARDENING_AND_WIRING §4)                                                         | ✅ Wired | BFF hitl, evidence, audit; api-client getApprovalQueue, hitlAction; Gateway routes.                                                                                                                                                                                      |
| 9.4 | Governance UI — Approval queues, audit view (CONSOLIDATED_AGENT_TODO D.21, N4)                                                   | ✅ Wired | GovernanceView: Pending (hitlQueue + hitlAction), Approved/Rejected (GET hitl/history), Audit log (GET cognitive/audit). Approvals module → GovernanceView; BFF getApprovalQueue, handleApproval, getApprovalHistory, getAuditLog.                                       |
| 9.5 | Strategic Hub / goals (FULL_DATA_FLOW_SPEC §17.5, §18.5)                                                                         | ✅ Wired | GET /api/v1/workspace/goals; StrategicHubView.                                                                                                                                                                                                                           |

### Cross-cutting (from New Folder)

| #   | Item                                                                     | Status        | Wiring / connect                                                                                                                                                             |
| --- | ------------------------------------------------------------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| X.1 | Glowing Pancake / Dev Portal in-repo (Work_glowingpancake-stitch)        | ✅ Done       | apps/dev-portal; optional; run via pnpm --filter @integratewise/dev-portal dev.                                                                                              |
| X.2 | Secrets Store, Cloudflare env (Work_Cursor_Request_ID)                   | ✅ Doc        | SECRETS_STORE_SETUP, CLOUDFLARE_ENV_AND_E2E_ALIGNMENT; verify Pages + Workers secrets.                                                                                       |
| X.3 | Full wiring verification (CONSOLIDATED_AGENT_TODO D.23, Work_Pending 33) | ✅ Documented | FULL_WIRING_VERIFICATION_CHECKLIST.md: comprehensive checklist for live environment testing. Code verification complete.                                                     |
| X.4 | Onboarding drives Work (CONSOLIDATED_AGENT_TODO N5)                      | ✅ Wired      | Connector catalog filters by industry/department; workspace lands user in domain-relevant module (Accounts for CS, Pipeline for Sales, etc.) based on onboarding selections. |

---

## 3. Ordered pickup list (what to do first for the flow)

Execute in this order so each step has its prerequisites in place.

| Step  | Action                                                                                                                                                                                                                                                                                                                                                                                                                                 | Stage          | Doc reference                           |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------- | -------------------------------- |
| **1** | ~~Content routing (0.3)~~ — **Verified:** Every nav item (CTX_MODULES × L1Module) is handled by L1ModuleContent: explicit view or fallback to CardGridView; no 404.                                                                                                                                                                                                                                                                    | Workspace      | CONSOLIDATED_AGENT_TODO 0.3             |
| **2** | ~~Initial sync post-onboarding~~ — **Done:** App.tsx triggers connector.triggerInitialSync(provider) for each connectedApp after workspace.initialize and initializeSpine.                                                                                                                                                                                                                                                             | Connect        | CONSOLIDATED_AGENT_TODO D.20            |
| **3** | ~~Think → actions bridge~~ — **Done:** (1) Think worker queue handler: when processEvent returns actions with requires_approval, inserts each into Supabase `actions` with status `pending_approval`; (2) Intelligence worker signals queue: same for signal-driven proposals. Fallback to SUPABASE_SERVICE_ROLE_KEY when running under intelligence. HITL queue (getApprovalQueue) reads `actions` where status = `pending_approval`. | Cognitive loop | FULL_DATA_FLOW_SPEC §18.4               |
| **4** | ~~Governance UI~~ — **Done:** GovernanceView with tabs Pending                                                                                                                                                                                                                                                                                                                                                                         | Approved       | Rejected                                | Audit log; wired to BFF getApprovalQueue, hitlAction, GET hitl/history, getAuditLog. Approvals nav → GovernanceView. | Cognitive loop | CONSOLIDATED_AGENT_TODO D.21, N4 |
| **5** | ~~Flow B: same Knowledge queue + tenant-scoped consumer~~ — **Done:** (1) Single queue `knowledge-ingest`: Normalizer sectorize + extract and NA5 (when KNOWLEDGE_QUEUE bound) enqueue; (2) Knowledge consumer skips messages without tenant_id; entity linking already gated by getTenantAllowedEntityTypes. HTTP ingest (Store, POST /knowledge/ingest) remains sync path.                                                           | Flow B         | CONSOLIDATED_AGENT_TODO D.19            |
| **6** | ~~One CRM path E2E~~ — **Verified:** Path exists and documented in FLAGSHIP_CUSTOMER_SUCCESS_PATH.md. Code path complete: Connector sync → Gateway → Loader → PIPELINE_QUEUE → 8-stage → Normalizer → Spine; BFF dashboard/readiness/projection tenant-scoped. Nav checklist complete for all departments.                                                                                                                             | Flow A         | CONSOLIDATED_AGENT_TODO B.5–B.10, N2    |
| **7** | ~~Landing analytics~~ — **Done:** BFF POST /api/v1/analytics/events (public, no auth); api-client trackAnalyticsEvent(); Navbar (Get started, Log in) and UnifiedLandingPage (hero + CTA section) fire cta_get_started, cta_log_in, cta_see_workspace.                                                                                                                                                                                 | Landing        | FULL_DATA_FLOW_FROM_LANDING §1.3, §18.8 |
| **8** | ~~HARDENING_AND_WIRING checklist~~ — **Done:** FULL_WIRING_VERIFICATION_CHECKLIST.md created; HARDENING_AND_WIRING.md §9 added with 8-step status. All core paths documented and verified.                                                                                                                                                                                                                                             | Cross-cutting  | CONSOLIDATED_AGENT_TODO D.23            |

---

## 4. Wiring checklist (code/config to verify)

Use this to confirm connections are in place.

| Area              | What to check                                                                                                                                                                          | Where                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Gateway**       | Routes for /api/v1/workspace, /api/v1/knowledge, /api/v1/connectors, /api/v1/cognitive/\*, /api/v1/analytics                                                                           | services/gateway/src/index.ts ROUTES                   |
| **api-client**    | getTenantConfig, initializeWorkspace, knowledge.inbox(), knowledge.triage.update(id, action), cognitive.hitlQueue, cognitive.hitlAction, cognitive.approvalHistory, cognitive.auditLog | apps/web/src/lib/api-client.ts                         |
| **BFF**           | initialize, getTenantSpineConfig, getApprovalQueue, handleApproval, getApprovalHistory (GET hitl/history), getAuditLog, getEvidence, GET /workspace/goals                              | services/workflow                                      |
| **Knowledge**     | GET /v1/knowledge/inbox, PATCH /v1/triage/:id, fetchApprovedTriageItems, Memory Consolidator cron                                                                                      | services/knowledge                                     |
| **Tenant config** | getTenantLinkKnowledgeToEntity360, getAllowedEntityTypes, getTenantAllowedDomainKeys                                                                                                   | services/workflow/tenant-spine-config.ts               |
| **Workspace UI**  | L1ModuleContent: every (activeCtx, module) has a return path or fallback                                                                                                               | apps/web/src/components/l1-module-content.tsx          |
| **Onboarding**    | workspace.initialize payload includes linkKnowledgeUIToEntity360, connectedApps; post-complete trigger sync                                                                            | apps/web/src/components/onboarding/onboarding-flow.tsx |
| **Supabase**      | triage_results has approval_status, approved_by, approved_at; tenant_spine_config has depth_matrix_snapshot                                                                            | Migrations 058, tenant_spine_config                    |
| **Cloudflare**    | Pages env VITE*\*; Secrets Store has SUPABASE*\*, DATABASE_URL, OPENROUTER_API_KEY; Gateway bindings                                                                                   | CLOUDFLARE_ENV_AND_E2E_ALIGNMENT.md                    |
| **Flow B queue**  | Single queue `knowledge-ingest`; producers: Normalizer (sectorize, extract, NA5); consumer: Knowledge (tenant_id required, getTenantAllowedEntityTypes for linking)                    | services/normalizer, services/knowledge                |

---

## 5. References

| Doc                                                                                                                    | Purpose                                      |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md)                                                                       | Flow A/B/C, §17 gaps, §18 resolution plan    |
| [FULL_DATA_FLOW_FROM_LANDING.md](FULL_DATA_FLOW_FROM_LANDING.md)                                                       | Landing → workspace → flows → cognitive loop |
| [FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md](FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md) | Flow C two spaces, triage, approval          |
| [CONSOLIDATED_AGENT_TODO.md](CONSOLIDATED_AGENT_TODO.md)                                                               | Single table: todo, status, pending action   |
| [CONSOLIDATED_WORK_REVIEW.md](CONSOLIDATED_WORK_REVIEW.md)                                                             | Code changes by theme; summary table         |
| [Work_Pending items.md](Work_Pending%20items.md)                                                                       | Pending items by area; execution order       |
| [architecture/HARDENING_AND_WIRING.md](architecture/HARDENING_AND_WIRING.md)                                           | Request path, Flow table, phases, wiring     |
| [CLOUDFLARE_ENV_AND_E2E_ALIGNMENT.md](CLOUDFLARE_ENV_AND_E2E_ALIGNMENT.md)                                             | Cloudflare env and E2E checklist             |

---

_All work from “New Folder With Items” ordered by flow and aligned with wiring steps. Update when completing an item or changing wiring._
