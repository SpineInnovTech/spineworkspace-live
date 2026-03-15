# Agent Work — Consolidated Todo Table

Single reference consolidating **full agent work** from AGENTS.md, HARDENING_AND_WIRING, CONSOLIDATED_HARDENING_PLAN, DONE_AND_PENDING_SUMMARY, DESIGN_SOURCES_INTEGRATION, ASSET_MIGRATION_PLAN, DEPARTMENTS_INDUSTRIES_SPINE_MODEL, EXPLORATION_EXCAVATION_AUDIT_GAPS, and BEST_PRACTICES_IMPLEMENTATION. Each row: **Todo (suggested)**, **Present status**, **Pending action**.

**Legend:** ✅ Done/Wired/Fixed | Partial = some pieces done | Stub = placeholder | ⏳ Pending = documented, not implemented

---

## Final consolidated table

| # | Todo (suggested) | Present status | Pending action |
|---|------------------|----------------|----------------|
| **Next-phase priorities (AGENTS.md)** |
| 1 | Upgrade fallback domains — first 1–2 real modules per fallback (e.g. Incident Queue, Invoice Approvals) | Partial (Finance has Invoice Approvals; others stub) | Wire via nav checklist for Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops; update DESIGN_SOURCES_INTEGRATION. |
| 2 | Flagship Work experience — REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); AI recommendation → review → action → audit | Partial (flows wired; no single flagship E2E) | Pick one department; run full flow with real connector → Spine → Entity 360 → THINK → GOVERN → HITL → ACT → Evidence; document. |
| 3 | Real flows — one CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type ingest→Knowledge/analytics; AI signals→Work | Partial (connector/pipeline wired; health UI and doc ingest vary) | Implement one CRM path with sync health UI; one doc type (e.g. PDF) ingest→extract→Knowledge; wire AI signals to Work view. |
| 4 | Governance UI — Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view | Partial (BFF HITL, evidence, audit wired; UI may be partial) | Complete approval queue UI (Pending/Approved/Rejected), role/domain routing, and audit log view in frontend. |
| 5 | Onboarding drives Work — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view | Partial (initialize, tenant_spine_config, readiness exist) | Wire onboarding outcome to recommended connectors and first Work modules; Getting Started → hydrated Work view. |
| **Phase 0 — Workspace robust (CONSOLIDATED_HARDENING_PLAN)** |
| 6 | Two-view model (Personal + Work); nav and content router respect both | Partial | Confirm no hardcoded nav; all in-scope routes resolve to real views; mark 0.1 done. |
| 7 | Nav from tenant config (tenant_spine_config, getTenantConfig, readiness) | ✅ | None; keep in sync with BFF. |
| 8 | Content routing — no 404/blank for in-scope routes (workspace-config, modules, DOMAIN_CONTENT_MAP) | Partial | Audit in-scope routes; fix any 404/blank; update 0.3 done. |
| 9 | Shell and layout (Personal/Work shells, sidebar, CTX_*, loading/error states) | Partial | Stabilize shell/layout; document 0.4 done. |
| 10 | Workspace wiring (frontend→Gateway→BFF, x-tenant-id, x-view-context) | ✅ | None. |
| **First hardening (business sequence)** |
| 11 | MuleSoft Account Success — CS domain, Account Success shell, one full flow with audit | Partial (CS Partial per DESIGN_SOURCES_INTEGRATION) | Complete 6 sections, 18 views; one full onboarding→workspace→Account Success→AI→review→action→audit; mark A.1 done. |
| 12 | IntegrateWise Business Ops — dogfood 12 departments on-platform | ⏳ | After 5 deps complete; run IntegrateWise ops on-platform; mark A.2 done. |
| 13 | Automotive industry expansion — schema, canonical fields, connectors, Loader/Normalizer | Stub | Add industry schema (Vehicle, VIN, warranty, parts); extend Spine and Depth Matrix; mark A.3 done. |
| 14 | SGA Automobiles, Coimbatore — Business Owners complete | ⏳ | After Automotive; deliver full experience; mark A.4 done. |
| **5 departments (B)** |
| 15 | Sales (CTX_SALES) — nav checklist, real data E2E, one CRM sync→Spine→dashboard | Partial | Verify one CRM path E2E; update DESIGN_SOURCES_INTEGRATION; mark B.5 done. |
| 16 | Customer Success (CTX_CS) — Account Success shell, dashboard/readiness from Spine | Partial | Same as 11; mark B.6 done. |
| 17 | RevOps (CTX_REVOPS) — pipeline/deals/accounts from Spine, one connector path | Partial | Verify connector path; mark B.7 done. |
| 18 | Marketing (CTX_MARKETING) — campaigns/attribution from Spine | Partial | Verify connector path; mark B.8 done. |
| 19 | Finance (CTX_FINANCE) — approvals/invoices from Spine | Partial (Invoice Approvals view) | Verify connector path; mark B.9 done. |
| 20 | Nav checklist for all 5 — workspace-config, modules, ContentRouter, DESIGN_SOURCES_INTEGRATION | Partial | For each of 5: confirm all four; update DESIGN_SOURCES_INTEGRATION; mark B.10 done. |
| **7 departments (C) — Stub → Partial** |
| 21 | Support (CTX_SUPPORT) — nav, modules, connectors, pipeline entity types, Approvals | Stub | Full nav checklist; connectors (e.g. Zendesk); mark C.11 done. |
| 22 | Engineering (CTX_TECH) — Projects, Tasks, Docs, Knowledge, Analytics, Workflows; GitHub/Jira/Linear | Stub | Same checklist; entity types sprint, deployment, incident, project; mark C.12 done. |
| 23 | Product (CTX_PRODUCT) — Projects, Tasks, Docs, Analytics, Knowledge | Stub | Same checklist; mark C.13 done. |
| 24 | Legal (CTX_LEGAL) — Home, Docs, Tasks, Analytics, Approvals | Stub | Same checklist; mark C.14 done. |
| 25 | HR (CTX_HR) — Home, Team, Tasks, Docs, Meetings, Analytics | Stub | Same checklist; mark C.15 done. |
| 26 | Supply Chain (CTX_SUPPLY_CHAIN) — Home, Accounts, Tasks, Analytics | Stub | Same checklist; mark C.16 done. |
| 27 | Service Ops (CTX_SERVICE_OPS) — Home, Analytics | Stub | Same checklist; mark C.17 done. |
| 28 | DESIGN_SOURCES_INTEGRATION — update status per department as Stub→Partial/Wired | Partial | Update doc as each of 7 completes; mark C.18 done. |
| **End-to-end wiring / hardening (HARDENING_AND_WIRING)** |
| 29 | Onboarding complete — BFF tenant_spine_config, initialize, initializeSpine | ✅ | None. |
| 30 | Tenant config, Connector OAuth, Initial/daily sync, Pipeline 8-stage, Normalizer→Spine, Spine storage | ✅ | None. |
| 31 | Dashboard / Readiness / Projection — BFF scoped by tenant config | ✅ | None. |
| 32 | Entity 360 / Views — tenant allowed entity types, buildAccount360View scoped | ✅ | None. |
| 33 | THINK — tenant config validation on entity_type/domain in proposals | ⏳ | Add explicit tenant config validation in THINK for entity_type/department; harden step 10. |
| 34 | GOVERN → HITL → Act — write-back, re-ingest, HITL unified (DO + actions table) | ✅ FIXED | None. |
| 35 | Context (docs, emails, AI) — ingestion scoped by tenant Spine config | ⏳ | Scope doc/email ingestion by tenant spine config; harden step 12. |
| **Cognitive loop (L2)** |
| 36 | Flow A/B/C, Entity 360 (A+B only), THINK, GOVERN, HITL, ACT, ADJUST, REPEAT, Evidence, AI Agents | ✅ WIRED / FIXED | None. |
| **Other roadmap (D)** |
| 37 | Flow B — Knowledge queue wired; tenant-scoped consumer | Partial/⏳ | Wire context ingestion to Knowledge queue; all Flow B entry points enqueue; tenant-scoped consumer. |
| 38 | Initial Sync post-onboarding — trigger creamy sync per connectedApp after workspace.initialize | Partial/⏳ | After initialize(connectedApps), trigger initial (creamy) sync for each connected tool; document. |
| 39 | Full wiring verification — all HARDENING_AND_WIRING steps WIRED/Hardened | Partial | Run full checklist; fix remaining ⏳; mark D.23 done. |
| **Optional (E)** |
| 40 | Personal view hardening — nav, modules (today, tasks, calendar, notes, goals, knowledge, focus, bookmarks), real or mock data | Stub | When capacity allows; implement so Personal is not stub; mark E.24 done. |
| **Asset migration (ASSET_MIGRATION_PLAN)** |
| 41 | P0 #1 — Webhook verifier (timingSafeEqual, 5min replay) + billing idempotency | Unverified | Verify live has it; if gaps, add and document in BEST_PRACTICES_MASTER_CHECKLIST. |
| 42 | P0 #2 — enforceTenantLimits, triggerSystemAlert, recordMetric, checkRateLimit in live | Unverified | Add to packages/connector-utils or lib; use in connector/loader and intelligence. |
| 43 | P1 #4 — Brainstorm analyze — align request/response, brainstorm_insights storage | Partial | Align cognitive-brain with ai-workspace-temp schema; ensure brainstorm_insights storage. |
| 44 | P1 #5 — config/landing.json — JSON-driven landing in web | Partial | Single source hero, problem, solution, CTAs in public/ or apps/web/src/config/. |
| 45 | P2 #7 — Creamy preview + creamy_extracts, input_sources | ⏳ | Add tables if needed; GET preview route; align with pipeline stages. |
| 46 | P2 #8–10 — Billing examples doc, SyncResult/NormalizedConnectorEventSchema, Outbox options | Partial/⏳ | Copy/adapt billing examples; add connector-contracts types; align outbox in lib. |
| 47 | P3 #11–13 — Cron routes, Neutron, CS routes (tam, risks, war-room) | ⏳ | Use as patterns; port or reimplement in live when needed. |
| **Quality & verification (DONE_AND_PENDING, EXPLORATION_EXCAVATION)** |
| 48 | Lint — eslint.config / eslint-config-prettier missing in some packages | ⏳ | Add config to connectors, types, lib; fix lint. |
| 49 | Typecheck — failures in lib, db, web tsconfig | ⏳ | Fix tsconfig/type errors; avoid --no-verify for normal commits. |
| 50 | Tests — govern, normalizer, think failures (missing DB mocks) | ⏳ | Add mocks or fix tests so pre-push passes. |
| 51 | VERIFICATION_PAYWALL_ADMIN_TENANT_USER — run in ai-workspace-temp and brainstorming | Not run | Run checklist in old repos or document "not run; repos read-only". |
| 52 | P0–P3 migration — single place done/todo (e.g. column in ASSET_MIGRATION_PLAN) | ⏳ | Add Done/Todo column or "Migration status" to ASSET_MIGRATION_PLAN; keep updated. |
| 53 | 4 Hats vs L0–L3 product decision — document | ⏳ | Decide reference-only vs merge vs archive; document in SINGLE_REPO_CONSOLIDATION or EXPLORATION_EXCAVATION_AUDIT_GAPS. |
| **Event/queue/DLQ (BEST_PRACTICES, EVENT_DRIVEN_QUEUE_CHECKLIST)** |
| 54 | DLQ — controlled redrive from DLQ with rate limiting and observability | ⏳ | Implement redrive from D1/Supabase dead_letter_queue to PIPELINE_QUEUE; rate limit; document. |
| 55 | DLQ — monitor depth; alert on spike; runbook (pause, fix, redrive) | ⏳ | Alert on DLQ depth; runbook for pause/fix/redrive. |
| 56 | Structured error envelopes (correlation_id, error_code, message, details) across services | ⏳ | Roll out consistent format. |
| 57 | Signal dedup window — time-based deduplication; configurable | ⏳ | Implement and configure. |
| **Security & docs** |
| 58 | Rotate OpenRouter API key if ever committed/shared | Recommended | Use only in .env / .dev.vars or Wrangler secrets. |
| 59 | Hub-controller Spine API contract / operational bridge — pull into docs | ⏳ | Add to docs/ or docs/reference/; reference from API_ROUTES/ARCHITECTURE. |

---

## Summary by status

| Status | Count | Examples |
|--------|-------|----------|
| ✅ Done / Wired / Fixed | 14 | Onboarding, tenant config, sync, pipeline, Normalizer, Spine, Dashboard, Entity 360, GOVERN→HITL→ACT, Flow A/B/C, cognitive loop components, nav from tenant, workspace wiring |
| Partial | 22 | Next-phase 1–5, Phase 0 (0.1, 0.3, 0.4), First hardening 11, 5 deps 15–20, THINK/Context hardening 33/35, Flow B queue 37, Initial Sync 38, full verification 39, P1/P2 assets 43–46, DESIGN_SOURCES 28 |
| Stub / ⏳ Pending | 23 | 7 departments 21–27, Personal 40, P0/P2/P3 assets 41–42, 45–47, lint/typecheck/tests 48–50, verification 51–53, DLQ/error/signals 54–57, hub-controller 59 |

---

## Source docs (for traceability)

| Doc | What it contributes |
|-----|----------------------|
| AGENTS.md | Next-phase priorities 1–5 |
| docs/architecture/CONSOLIDATED_HARDENING_PLAN.md | Phase 0 (0.1–0.5), A (1–4), B (5–10), C (11–18), D (19–23), E (24) |
| docs/architecture/HARDENING_AND_WIRING.md | End-to-end status (steps 1–12), cognitive loop wiring, Flow A/B/C |
| docs/architecture/DESIGN_SOURCES_INTEGRATION.md | 12 departments + 11 industries status, nav checklist |
| docs/DONE_AND_PENDING_SUMMARY.md | Done list, pending next-phase, CI/quality, security |
| docs/ASSET_MIGRATION_PLAN.md | P0–P3 migration items |
| docs/architecture/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md | Gaps: THINK tenant-config, Context ingestion |
| docs/EXPLORATION_EXCAVATION_AUDIT_GAPS.md | Verification, P0–P3 tracking, 4 Hats, hub-controller |
| docs/BEST_PRACTICES_IMPLEMENTATION.md, EVENT_DRIVEN_QUEUE_CHECKLIST.md | DLQ redrive/monitoring, error envelopes, signal dedup |

---

*Update this table as items are completed; use "Present status" and "Pending action" to drive daily work.*
