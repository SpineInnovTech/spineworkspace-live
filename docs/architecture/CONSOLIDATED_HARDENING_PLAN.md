# Consolidated hardening plan — all 24 items

Single checklist for first hardening and workspace expansion. Execute in the order below. Status: update each item as done.

**References:** [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md) | [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) | [WIRING_ROADMAP.md](WIRING_ROADMAP.md) | [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

---

## A. First hardening (business sequence) — 4 items

| # | Item | Scope | Done |
|---|------|--------|------|
| 1 | **MuleSoft Account Success** | CS domain (CUSTOMER_SUCCESS), Account Success shell (6 sections, 18 views), MuleSoft spine (`cs.*`). One full flow: onboarding → workspace → Account Success → AI recommendation → review → action → audit. | [ ] |
| 2 | **IntegrateWise Business Ops** | Run IntegrateWise fully on-platform: dogfooding tenants (`integratewise-business`, integratewise-ai-workspace-temp), 12 departments × spine, all ops on-platform. | [ ] |
| 3 | **Automotive industry expansion** | Add Automotive vertical: industry schema (Vehicle, VIN, warranty, parts), canonical fields, connectors, Loader/Normalizer entity types; extend Spine and Depth Matrix for Automotive. | [ ] |
| 4 | **SGA Automobiles, Coimbatore — Business Owners — Complete** | First external customer: SGA Automobiles, Coimbatore; Business Owners persona; full experience (onboarding, workspace, Automotive + departments, governance, audit). | [ ] |

---

## B. Workspace hardening — 5 departments (Partial → complete) — 6 items

| # | Item | Scope | Done |
|---|------|--------|------|
| 5 | **Sales (CTX_SALES)** | Nav checklist; real data end-to-end; at least one CRM connector sync → pipeline → Spine → dashboard (deals/accounts). | [ ] |
| 6 | **Customer Success (CTX_CS)** | CS context, Account Success shell, dashboard/readiness from Spine; one connector path verified. | [ ] |
| 7 | **RevOps (CTX_REVOPS)** | RevOps context, pipeline/deals/accounts from Spine; one connector path verified. | [ ] |
| 8 | **Marketing (CTX_MARKETING)** | Marketing context, campaigns/attribution from Spine; one connector path verified. | [ ] |
| 9 | **Finance (CTX_FINANCE)** | Finance context, approvals/invoices from Spine; one connector path verified. | [ ] |
| 10 | **Nav checklist for all 5** | For each: workspace-config (or equivalent), role-domain modules, ContentRouter/DOMAIN_CONTENT_MAP or L1ModuleContent; update DESIGN_SOURCES_INTEGRATION status. | [ ] |

---

## C. Workspace hardening — 7 departments (Stub → Partial/Wired) — 8 items

| # | Item | Scope | Done |
|---|------|--------|------|
| 11 | **Support (CTX_SUPPORT)** | Nav, modules (Home, Accounts, Contacts, Tasks, Calendar, Knowledge Space, Analytics), content routing, connectors (e.g. Zendesk), pipeline entity types, Approvals. | [ ] |
| 12 | **Engineering (CTX_TECH)** | Same checklist: Projects, Tasks, Docs, Knowledge Space, Analytics, Workflows; connectors (e.g. GitHub, Jira, Linear); entity types (sprint, deployment, incident, project). | [ ] |
| 13 | **Product (CTX_PRODUCT)** | Same checklist: Projects, Tasks, Docs, Analytics, Knowledge Space; entity types and connectors. | [ ] |
| 14 | **Legal (CTX_LEGAL)** | Same checklist: Home, Docs, Tasks, Analytics, Approvals; entity types and connectors. | [ ] |
| 15 | **HR (CTX_HR)** | Same checklist: Home, Team, Tasks, Docs, Meetings, Analytics; entity types and connectors. | [ ] |
| 16 | **Supply Chain (CTX_SUPPLY_CHAIN)** | Same checklist: Home, Accounts, Tasks, Analytics; entity types and connectors. | [ ] |
| 17 | **Service Ops (CTX_SERVICE_OPS)** | Same checklist: Home, Analytics; entity types and connectors. | [ ] |
| 18 | **DESIGN_SOURCES_INTEGRATION** | Update status for each department as it moves from Stub to Partial/Wired. | [ ] |

---

## D. Other roadmap / wiring — 5 items

| # | Item | Scope | Done |
|---|------|--------|------|
| 19 | **Flow B — Knowledge queue** | Wire context ingestion to Knowledge queue; queue binding and consumer tenant-scoped; all Flow B entry points enqueue to same ingest queue. | [ ] |
| 20 | **Initial Sync post-onboarding** | After `workspace.initialize(connectedApps)`, trigger initial (creamy) sync for each connected tool. | [ ] |
| 21 | **Governance UI** | Approval queues (Pending/Approved/Rejected), role/domain routing, audit log view; BFF hitl/evidence/audit; frontend api-client hitlQueue, hitlAction, evidence. | [ ] |
| 22 | **Onboarding drives Work** | Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view. | [ ] |
| 23 | **Full wiring verification** | Run HARDENING_AND_WIRING checklist; all steps marked WIRED/Hardened. | [ ] |

---

## E. Optional — 1 item

| # | Item | Scope | Done |
|---|------|--------|------|
| 24 | **Personal view hardening** | Personal nav, modules (today, tasks, calendar, notes, goals, knowledge, focus, bookmarks), content routing, real or mock data so Personal is not a stub. | [ ] |

---

## Execution order (recommended)

1. **A.1** (MuleSoft Account Success) first — deepest slice.
2. **B.5–B.10** (5 departments + nav checklist) in parallel or right after A.1 where they support Account Success.
3. **A.2** (IntegrateWise Business Ops) once 5 deps are solid.
4. **C.11–C.18** (7 departments) to reach 12 departments.
5. **D.19–D.23** (Flow B, Initial Sync, Governance UI, Onboarding → Work, full verification) as wiring allows.
6. **A.3, A.4** (Automotive, SGA Automobiles) when industry expansion and first customer are in scope.
7. **E.24** (Personal view) when capacity allows.

---

*Update this doc and [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) as items are completed.*
