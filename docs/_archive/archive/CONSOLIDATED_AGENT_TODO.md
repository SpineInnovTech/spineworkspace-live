# Consolidated agent work and todo — single table

Single reference for **all agent-suggested work**, **present status**, and **pending action**. Consolidates CONSOLIDATED_HARDENING_PLAN, AGENTS.md next-phase, DESIGN_SOURCES_INTEGRATION, HARDENING_AND_WIRING, and session deliverables.

**How to read:**

- **Todo / Suggested** = Item from plan, doc, or agent session.
- **Present status** = Done ✅ | Partial | Stub | Not started —.
- **Pending action** = Next concrete step(s).

---

## Master table

| #                                               | Todo / Suggested                                                                                | Present status | Pending action                                                                                                                           |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Delivered (this session / prior)**            |
| D1                                              | Adaptive Spine 12×11 schema (055)                                                               | ✅ Done        | Run migration (Supabase: link + db push or SUPABASE_DB_URL + run-adaptive-spine-migration.sh). Apply RLS policies per role when needed.  |
| D2                                              | Flow A / B / C wiring and truth boundary                                                        | ✅ Done        | None. Documented in HARDENING_AND_WIRING (Flow table); Entity 360 + THINK tenant-scoped.                                                 |
| D3                                              | Onboarding 7-step flow and BFF persistence                                                      | ✅ Done        | Optional: use desired_outcome / workspace_name from depth_matrix_snapshot for Getting Started strip.                                     |
| D4                                              | Entity 360 tenant filtering (BFF + views)                                                       | ✅ Done        | None.                                                                                                                                    |
| D5                                              | THINK tenant config check (allowed entity types)                                                | ✅ Done        | None.                                                                                                                                    |
| D6                                              | Context ingestion tenant scoping (Knowledge, MCP)                                               | ✅ Done        | None.                                                                                                                                    |
| D7                                              | Finance views (invoice-approvals, AR/AP stub) + CTX_FINANCE                                     | ✅ Done        | Replace stubs with real Spine/connector data when ready.                                                                                 |
| D8                                              | 12×11 tracker + PRODUCT_ARCHITECTURE §7.1 / §37.6                                               | ✅ Done        | Update DESIGN_SOURCES_INTEGRATION as departments/industries move to Wired.                                                               |
| **Phase 0 — Workspace robust (prerequisite)**   |
| 0.1                                             | Two-view model (Personal + Work only)                                                           | Partial        | Confirm nav/content router use contentDomain and domain from L0; no third view.                                                          |
| 0.2                                             | Nav from tenant config                                                                          | Partial        | Ensure workspace nav (Personal + Work) is driven by getTenantConfig/readiness; no hardcoded nav ignoring tenant.                         |
| 0.3                                             | Content routing (no 404 for in-scope routes)                                                    | Partial        | Audit every nav item → DOMAIN_CONTENT_MAP/modules; add real view or explicit fallback for each.                                          |
| 0.4                                             | Shell and layout stable                                                                         | Partial        | Lock shell/layout; consistent loading and error states.                                                                                  |
| 0.5                                             | Workspace wiring (Gateway → BFF, x-tenant-id, x-view-context)                                   | ✅ Done        | None.                                                                                                                                    |
| **A. First hardening (business sequence)**      |
| A.1                                             | MuleSoft Account Success (CS full flow)                                                         | Partial        | One full flow: onboarding → workspace → Account Success → AI recommendation → review → action → audit.                                   |
| A.2                                             | IntegrateWise Business Ops (dogfood 12 depts)                                                   | Partial        | Run on-platform tenants; 12 departments × Spine; all ops on-platform.                                                                    |
| A.3                                             | Automotive industry expansion                                                                   | Stub           | Add industry schema (Vehicle, VIN, warranty), canonical fields, connectors, Loader/Normalizer types; 055 has industry_auto.              |
| A.4                                             | SGA Automobiles, Coimbatore — Business Owners                                                   | —              | First external customer; full experience (onboarding, workspace, Automotive + depts, governance, audit).                                 |
| **B. Five departments (Partial → Wired)**       |
| B.5                                             | Sales (CTX_SALES) end-to-end                                                                    | Partial        | One CRM sync → pipeline → Spine → dashboard; nav checklist complete; DESIGN_SOURCES: Sales = Wired when done.                            |
| B.6                                             | Customer Success (CTX_CS)                                                                       | Partial        | Same: one connector path verified; Account Success shell + dashboard from Spine; mark Wired when done.                                   |
| B.7                                             | RevOps (CTX_REVOPS)                                                                             | Partial        | Pipeline/deals/accounts from Spine; one connector; mark Wired when done.                                                                 |
| B.8                                             | Marketing (CTX_MARKETING)                                                                       | Partial        | Campaigns/attribution from Spine; one connector; mark Wired when done.                                                                   |
| B.9                                             | Finance (CTX_FINANCE)                                                                           | Partial        | Approvals/invoices from Spine; one connector; mark Wired when done.                                                                      |
| B.10                                            | Nav checklist for all 5                                                                         | Partial        | Per dept: workspace-config, role-domain modules, DOMAIN_CONTENT_MAP; update DESIGN_SOURCES_INTEGRATION.                                  |
| **C. Seven departments (Stub → Partial/Wired)** |
| C.11                                            | Support (CTX_SUPPORT)                                                                           | Stub           | Nav, modules (Home, Accounts, Contacts, Tasks, Calendar, Knowledge, Analytics), content routing, connector (e.g. Zendesk), entity types. |
| C.12                                            | Engineering (CTX_TECH)                                                                          | Stub           | Same checklist; GitHub, Jira, Linear; sprint, deployment, incident, project.                                                             |
| C.13                                            | Product (CTX_PRODUCT)                                                                           | Stub           | Modules, DOMAIN_CONTENT_MAP, entity types, one connector if applicable.                                                                  |
| C.14                                            | Legal (CTX_LEGAL)                                                                               | Stub           | Same checklist.                                                                                                                          |
| C.15                                            | HR (CTX_HR)                                                                                     | Stub           | Same checklist.                                                                                                                          |
| C.16                                            | Supply Chain (CTX_SUPPLY_CHAIN)                                                                 | Stub           | Same checklist.                                                                                                                          |
| C.17                                            | Service Ops (CTX_SERVICE_OPS)                                                                   | Stub           | Same checklist.                                                                                                                          |
| C.18                                            | DESIGN_SOURCES_INTEGRATION per-dept status                                                      | Partial        | Update each row as department moves Stub → Partial → Wired.                                                                              |
| **D. Other roadmap / wiring**                   |
| D.19                                            | Flow B — Knowledge queue tenant-scoped                                                          | Partial        | Ensure all Flow B entry points enqueue to same ingest queue; consumer tenant-scoped.                                                     |
| D.20                                            | Initial sync post-onboarding                                                                    | Partial        | After workspace.initialize(connectedApps), trigger initial (creamy) sync for each connected tool; wire trigger.                          |
| D.21                                            | Governance UI (Approval queues, Pending/Approved/Rejected, audit view)                          | Partial        | BFF hitl/evidence/audit wired; add/finish frontend Approval queues + audit log view.                                                     |
| D.22                                            | Onboarding drives Work (first domain, recommended connectors, Getting Started)                  | Partial        | Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.                     |
| D.23                                            | Full wiring verification                                                                        | Partial        | Run HARDENING_AND_WIRING checklist; mark all steps WIRED/Hardened where done.                                                            |
| **E. Optional**                                 |
| E.24                                            | Personal view hardening                                                                         | Stub           | Personal nav, modules (today, tasks, calendar, notes, goals, knowledge, focus, bookmarks), real or mock data.                            |
| **AGENTS next-phase (order of impact)**         |
| N1                                              | Upgrade fallback domains (1–2 real modules per fallback)                                        | Partial        | e.g. Incident Queue, Invoice Approvals; wire via nav checklist; update design doc.                                                       |
| N2                                              | Flagship Work experience (REVOPS or CUSTOMER_SUCCESS E2E)                                       | Partial        | One full Flow A/B/C; AI recommendation → review → action flow with audit.                                                                |
| N3                                              | Real flows (one CRM path + one doc ingest path)                                                 | Partial        | CRM: auth→sync→spine→Work + health UI; Doc: PDF ingest→extract→Knowledge; AI→spine→Work.                                                 |
| N4                                              | Governance UI                                                                                   | Partial        | Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view.                                                         |
| N5                                              | Onboarding drives Work                                                                          | Partial        | Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.                     |
| **11 Industries (schema only)**                 |
| I1                                              | SaaS/Tech                                                                                       | Partial        | 055 industry_saas; Loader CANONICAL_FIELDS.                                                                                              |
| I2–I11                                          | Prof Services, Healthcare, Education, Mfg, Auto, Retail, Fin Services, Logistics, Media, Public | Stub           | 055 has industry\_\* schemas; add Loader CANONICAL_FIELDS and connector mapping per vertical when in scope.                              |

---

## Status legend

| Status  | Meaning                                                 |
| ------- | ------------------------------------------------------- |
| ✅ Done | Implemented and documented; no blocking pending action. |
| Partial | Some pieces done; scope or wiring incomplete.           |
| Stub    | Placeholder or doc only; implementation pending.        |
| —       | Not started.                                            |

---

## References

| Doc                                                                           | Purpose                                                                |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [CONSOLIDATED_HARDENING_PLAN.md](architecture/CONSOLIDATED_HARDENING_PLAN.md) | 24-item hardening checklist (Phase 0, A–E).                            |
| [DESIGN_SOURCES_INTEGRATION.md](architecture/DESIGN_SOURCES_INTEGRATION.md)   | 12 departments × 11 industries wiring status; nav checklist.           |
| [HARDENING_AND_WIRING.md](architecture/HARDENING_AND_WIRING.md)               | Request path, Flow A/B/C table, cognitive loop, BFF/Loader/Normalizer. |
| [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md)                                      | 7-step onboarding → API → tenant_spine_config → Work.                  |
| [AGENTS.md](../AGENTS.md)                                                     | Invariants, next-phase priorities, nav checklist.                      |

---

_Update this table and the source docs as items are completed. Last consolidated: session covering Adaptive Spine 055, Flow A/B/C, Onboarding, Balances/Finance, DESIGN_SOURCES._
