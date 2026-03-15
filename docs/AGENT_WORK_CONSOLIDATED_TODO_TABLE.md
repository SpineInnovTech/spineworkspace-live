# Agent Work — Consolidated Todo Table

**Purpose:** Single table consolidating **all agent-suggested todos** from CONSOLIDATED_WORK_REVIEW, CONSOLIDATED_HARDENING_PLAN, AGENTS.md, EXPLORATION_AND_CONSOLIDATION_STATE, CONSOLIDATED_IMPLEMENTATION_REFERENCE, DESIGN_SOURCES_INTEGRATION, and recent agent work (MuleSoft CS focus, Business User nav/schema, Legacy Neon). Each row: **Todo suggested**, **Present status**, **Pending action**.

**Sources:** [CONSOLIDATED_WORK_REVIEW.md](CONSOLIDATED_WORK_REVIEW.md) | [architecture/CONSOLIDATED_HARDENING_PLAN.md](architecture/CONSOLIDATED_HARDENING_PLAN.md) | [AGENTS.md](../AGENTS.md) | [EXPLORATION_AND_CONSOLIDATION_STATE.md](EXPLORATION_AND_CONSOLIDATION_STATE.md) | [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md) | [architecture/DESIGN_SOURCES_INTEGRATION.md](architecture/DESIGN_SOURCES_INTEGRATION.md) | [MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md](MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md) | [BUSINESS_USER_NAV_AND_SCHEMA.md](BUSINESS_USER_NAV_AND_SCHEMA.md) | [LEGACY_NEON_AND_DB_EXPLORATION.md](LEGACY_NEON_AND_DB_EXPLORATION.md).

---

## Final table: Todo suggested | Present status | Pending action

| # | Todo suggested | Present status | Pending action |
|---|----------------|----------------|----------------|
| **Phase 0 — Workspace robust (prerequisite)** |
| 1 | Two-view model (Personal + Work only; nav and content router respect both) | Not verified end-to-end | Run invariant check: `contentDomain = "PERSONAL"` vs domain from L0; ensure nav and ContentRouter respect both; mark done in CONSOLIDATED_HARDENING_PLAN 0.1. |
| 2 | Nav from tenant config (workspace nav driven by `tenant_spine_config`; BFF getTenantConfig/readiness) | Wired in code | Verify no hardcoded nav that ignores tenant; document in hardening plan 0.2. |
| 3 | Content routing (every nav item resolves to a real view; no 404/blank for in-scope routes) | Partial (some fallback domains stub) | Audit DOMAIN_CONTENT_MAP vs role-domain modules; fix 404/stub routes; complete hardening 0.3. |
| 4 | Shell and layout (workspace shell stable; loading/error states) | Wired | Keep stable; no pending code change unless regressions found. |
| 5 | Workspace wiring (frontend → Gateway → BFF; x-tenant-id, x-view-context; L1 reads only from Spine/tenant config) | Wired | Verify propagation on all L1 paths; document 0.5 done. |
| **Next-phase priorities (AGENTS.md / flagship Work)** |
| 6 | Upgrade fallback domains — first 1–2 real modules per fallback domain (e.g. Incident Queue, Invoice Approvals) | Pending | Pick 1–2 fallback domains; add real modules; wire via nav checklist; update DESIGN_SOURCES_INTEGRATION. |
| 7 | Flagship Work experience — one department end-to-end (REVOPS or CUSTOMER_SUCCESS) with real data; full AI recommendation → review → action → audit | Partial (Account Success shell + 18 views exist; real data flow not complete) | Complete one full path: connector sync → spine → Work view → AI recommendation → Govern → Act → audit; document. |
| 8 | Real flows — one CRM/ERP path (auth→sync→spine→Work) + health UI; one doc ingest (e.g. PDF)→Knowledge; AI signals → spine → Work | Partial (pipeline/connectors wired; health UI and doc ingest not full) | Implement one CRM/ERP path with health UI; one doc type ingest→Knowledge; wire AI signals to Work. |
| 9 | Governance UI — Approval queues (Pending/Approved/Rejected), role/domain routing, audit log view | BFF hitl/evidence/audit exist; frontend queues view incomplete | Add approval queues UI (Pending/Approved/Rejected), role/domain routing, audit log view; wire to api-client hitlQueue, hitlAction, evidence. |
| 10 | Onboarding drives Work — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view | Onboarding 7-step wired; “drives Work” not full | After onboarding, set initial domain and recommended connectors; Getting Started → hydrated Work view. |
| **Hardening plan A — First hardening (business sequence)** |
| 11 | MuleSoft Account Success — CS domain, Account Success shell (6 sections, 18 views), cs.* spine; one full flow onboarding → workspace → Account Success → AI → review → action → audit | Shell + schema + migrations done; full flow with real data pending | Complete one end-to-end flow with real or seeded data; verify AI → Govern → Act → audit; update MULESOFT_CS_AND_BUSINESS_USERS_FOCUS. |
| 12 | IntegrateWise Business Ops — dogfood on-platform (integratewise-business, integratewise-ai-workspace-temp), 12 depts × spine | Seed tenants exist; full ops on-platform not verified | Run IntegrateWise fully on-platform; verify 12 depts and spine usage; document. |
| 13 | Automotive industry expansion — industry schema (Vehicle, VIN, warranty, parts), connectors, Loader/Normalizer entity types | Stub | Add Automotive vertical: schema, canonical fields, connectors; extend Spine and Depth Matrix. |
| 14 | SGA Automobiles, Coimbatore — first external customer; Business Owners; full experience | Not started | After Automotive + workspace robust: onboard SGA, full experience (onboarding, workspace, Automotive + depts, governance, audit). |
| **Hardening plan B — 5 departments (Partial → complete)** |
| 15 | Sales (CTX_SALES) — nav checklist; real data end-to-end; at least one CRM connector sync → pipeline → Spine → dashboard | Partial | Complete nav checklist; verify one CRM path sync→Spine→dashboard. |
| 16 | Customer Success (CTX_CS) — Account Success shell, dashboard/readiness from Spine; one connector path verified | Partial | Verify one connector path to Spine; dashboard/readiness from Spine. |
| 17 | RevOps (CTX_REVOPS) — pipeline/deals/accounts from Spine; one connector path verified | Partial | Same as 15–16 for RevOps. |
| 18 | Marketing (CTX_MARKETING) — campaigns/attribution from Spine; one connector path verified | Partial | Same for Marketing. |
| 19 | Finance (CTX_FINANCE) — approvals/invoices from Spine; one connector path verified | Partial (Invoice Approvals view added) | Verify approvals/invoices from Spine; one connector path. |
| 20 | Nav checklist for all 5 departments — workspace-config, role-domain modules, ContentRouter/DOMAIN_CONTENT_MAP; update DESIGN_SOURCES_INTEGRATION | Partial | Run checklist for Sales, CS, RevOps, Marketing, Finance; update DESIGN_SOURCES_INTEGRATION status. |
| **Hardening plan C — 7 departments (Stub → Partial/Wired)** |
| 21 | Support (CTX_SUPPORT) — nav, modules (Home, Accounts, Contacts, Tasks, Calendar, Knowledge, Analytics), content routing, connectors (e.g. Zendesk), pipeline entity types | Stub | Add nav, modules, ContentRouter entries, connector entity types; update DESIGN_SOURCES_INTEGRATION. |
| 22 | Engineering (CTX_TECH) — Projects, Tasks, Docs, Knowledge, Analytics, Workflows; connectors (GitHub, Jira, Linear); entity types (sprint, deployment, incident, project) | Stub | Same checklist as 21 for Engineering. |
| 23 | Product (CTX_PRODUCT) — Projects, Tasks, Docs, Analytics, Knowledge; entity types and connectors | Stub | Same for Product. |
| 24 | Legal (CTX_LEGAL) — Home, Docs, Tasks, Analytics, Approvals; entity types and connectors | Stub | Same for Legal. |
| 25 | HR (CTX_HR) — Home, Team, Tasks, Docs, Meetings, Analytics; entity types and connectors | Stub | Same for HR. |
| 26 | Supply Chain (CTX_SUPPLY_CHAIN) — Home, Accounts, Tasks, Analytics; entity types and connectors | Stub | Same for Supply Chain. |
| 27 | Service Ops (CTX_SERVICE_OPS) — Home, Analytics; entity types and connectors | Stub | Same for Service Ops. |
| 28 | DESIGN_SOURCES_INTEGRATION — update status for each department as it moves Stub → Partial/Wired | Table exists; 5 Partial, 7 Stub | Keep doc updated as 21–27 progress. |
| **Hardening plan D — Other roadmap / wiring** |
| 29 | Flow B — Knowledge queue: wire context ingestion to Knowledge queue; queue binding and consumer tenant-scoped | Partial (APIs exist; queue wiring may be incomplete) | Wire all Flow B entry points to same ingest queue; tenant-scoped consumer; document. |
| 30 | Initial Sync post-onboarding — after workspace.initialize(connectedApps), trigger initial sync for each connected tool | Not verified | Implement or verify initial sync trigger post-onboarding; document. |
| 31 | Full wiring verification — run HARDENING_AND_WIRING checklist; all steps WIRED/Hardened | Partial | Execute full HARDENING_AND_WIRING checklist; mark all steps; close gaps. |
| **Optional / Personal view** |
| 32 | Personal view hardening — Personal nav, modules (today, tasks, calendar, notes, goals, knowledge, focus, bookmarks), content routing, real or mock data | Stub | When capacity allows: add or refine Personal modules; ensure content routing and data. |
| **Consolidated work review — follow-ups** |
| 33 | Fallback domains upgrade (align with todo 6) | Pending | First 1–2 real modules per fallback domain; nav checklist. |
| 34 | Re-run orphan audit when adding new apps | Done previously | Re-run when adding apps; update WORKSPACE_AUDIT_ORPHANS if needed. |
| 35 | Keep REPO_STRUCTURE and COMPLETE_PRODUCT_ARCHITECTURE in sync | Ongoing | Update both when structure or key files change. |
| **Implementation reference — BYOM / templates / verification** |
| 36 | BYOM — wire tenant_ai_config to Think/Knowledge; API for config; Configure → settings | tenant_ai_config exists; not wired to Think/Knowledge | Add API for BYOM config; wire to Think/Knowledge; Configure UI → settings. |
| 37 | Templates (BYOT) — CRUD API for templates; flow uses DB templates | templates table exists; no CRUD API; Think uses in-code ACTION_TEMPLATES | Add templates CRUD API; optionally use DB templates in one flow. |
| 38 | Paywall gates on all high-value routes | EntitlementEnforcement exists; not on all high-value routes | Audit high-value routes; add entitlement gate where missing. |
| 39 | User creation / auto-assignment — invite flow, email send, Auth link | Invitations + accept exist; email and Auth link gaps | Implement or integrate email send and Auth link for invites. |
| **Exploration & consolidation state** |
| 40 | Harden UI in place (Spine-based; no wiring collapse) | Policy documented | All new UI = extend existing AppShell, ContentRouter, loaders; no big-bang migration. |
| 41 | Migrate from Neon to Supabase (single DB = Supabase) | packages/db is Supabase; many workers still use DATABASE_URL (Neon driver); Neon runbook exists | Complete migration: ensure DATABASE_URL points to Supabase or complete cutover; document in LEGACY_NEON_AND_DB_EXPLORATION. |
| 42 | Do not run two primary Supabase projects; document/second Supabase account | Documented in EXPLORATION_AND_CONSOLIDATION_STATE | If second Supabase exists: document purpose and migrate/retire. |
| **MuleSoft CS + Business User (recent agent work)** |
| 43 | MuleSoft CS + Business Users as primary focus; extend same excellence to full CSM and TAM | Doc created (MULESOFT_CS_AND_BUSINESS_USERS_FOCUS); execution pending | Execute flagship Work (todo 7/11) with CS/Business User as primary; extend pattern to CSM/TAM per doc. |
| 44 | Business User nav — reconcile product sidebar (screenshots) with code sidebar (CTX_CS) | Doc updated (BUSINESS_USER_NAV_AND_SCHEMA §2a, §2b); reconciliation pending | Align app so one context shows screenshot sidebar or document which context shows which; optional: OCR screenshots for exact labels. |
| 45 | Legacy Neon exploration — recover schema/data from previous canonical Neon; reconcile with Supabase | Exploration guide added (LEGACY_NEON_AND_DB_EXPLORATION) | Connect to Neon if available; list schemas/tables; compare with runbook and Supabase; add recovered schema to sql-migrations or doc inventory. |
| **Industries (11) — schema status** |
| 46 | SaaS / Technology — product usage, MRR/ARR, churn (migrations 033, 045–047) | Partial | Harden usage; ensure MRR/ARR/churn in Spine/analytics. |
| 47 | Other 10 industries (Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail, Financial Services, Logistics, Media, Public Sector) | Stub | Per hardening plan: Automotive first (todo 13); then expand others as needed. |

---

## Summary counts

| Status | Count (approximate) |
|--------|----------------------|
| **Wired / Done** | 4 (Phase 0 items 2, 4, 5; workspace wiring; doc updates) |
| **Partial** | 22 (flagship Work, real flows, Governance UI, onboarding, MuleSoft CS, 5 depts, Flow B, BYOM/templates, paywall, migration intent, Business User nav doc, SaaS industry) |
| **Stub / Not started** | 18 (Phase 0.1/0.3 verification; fallback domains; 7 depts 21–27; Automotive/SGA; Personal view; 10 industries; second Supabase) |
| **Pending action (explicit)** | 45 rows above; many “verify”, “complete”, “add”, “wire”, “document” |

---

## How to use this table

1. **Prioritize:** Follow CONSOLIDATED_HARDENING_PLAN order: Phase 0 first, then A.1 (MuleSoft Account Success), then B.5–B.10, then C, D, E.
2. **Update:** When a todo is completed, update the **Present status** column and clear or shorten **Pending action**; optionally mark the source doc (e.g. hardening plan checkbox).
3. **Single source of truth:** This table is the **consolidated** view. Source docs (CONSOLIDATED_WORK_REVIEW, CONSOLIDATED_HARDENING_PLAN, AGENTS.md, DESIGN_SOURCES_INTEGRATION, etc.) remain the authority for scope and execution order; this doc reduces duplication and gives one place for status + next action.

---

*Last updated: March 2026. Consolidates all agent-suggested todos and their present status and pending actions.*
