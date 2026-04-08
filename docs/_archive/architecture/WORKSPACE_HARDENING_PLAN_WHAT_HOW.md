# Workspace Hardening Plan — What & How

Complete plan for **Workspace (L1) hardening** with **What** (scope/outcome) and **How** (concrete steps) per item. Execute in order. **Phase 0 is prerequisite**; only after it is done proceed to department hardening (B, C).

**References:** [CONSOLIDATED_HARDENING_PLAN.md](CONSOLIDATED_HARDENING_PLAN.md) | [WIRING_ROADMAP.md](WIRING_ROADMAP.md) | [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) | [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md).

**Scale:** **50 connectors** (catalog: `packages/connectors`, Tenants catalog API). **30 webhooks** total; **15 webhooks** are live. For live webhook inventory and implementation details, use the live code/docs only: `services/loader/src/lib/tool-registry.ts`, `services/gateway/src/index.ts`, and [WEBHOOKS_AND_SLACK_APP.md](../WEBHOOKS_AND_SLACK_APP.md).

---

## Phase 0: Workspace layer robust (prerequisite)

The Workspace (L1) must be robust before any domain-specific hardening. All items below are **What** + **How**.

---

### 0.1 Two-view model

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Only two views: **Personal** and **Work**. Personal = `contentDomain = "PERSONAL"`; Work = domain from L0 (e.g. CUSTOMER_SUCCESS, REVOPS). Nav and content router respect both; no third view or mixed state.                                                                                                                                                                                                                                                                                                          |
| **How**  | (1) Ensure `getPersonalNavigation()` returns Personal nav items (path `/personal/{id}`). (2) Ensure `getWorkNavigation(domain)` returns Work nav for the selected domain (path `/work/{id}` or equivalent with `?domain=`). (3) Set `contentDomain` from route/tenant: "PERSONAL" for Personal, domain key for Work. (4) ContentRouter (or L1ModuleContent) branches on view + domain + moduleId; no hardcoded third view. (5) Verify sidebar/header switch or URL reflects Personal vs Work and that deep links work. |

---

### 0.2 Nav from tenant config

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Workspace nav (Personal + Work) is **driven by** `tenant_spine_config` (domains, active_ctx, allowed modules). BFF `getTenantConfig` / readiness is used; no hardcoded nav that ignores tenant.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **How**  | (1) Frontend calls BFF `getTenantConfig` (or equivalent) with `x-tenant-id`; response includes domains, active context, allowed modules. (2) Build Personal nav from a single source (e.g. workspace-config personal section). (3) Build Work nav from tenant config domains + role-domain `modules.ts` (only modules allowed for that tenant/domain). (4) If BFF exposes readiness/onboarding state, use it to show/hide or enable nav items. (5) Remove or refactor any nav that is built from static lists unrelated to tenant config. (6) Gateway route: `/api/v1/workspace/*` → BFF; BFF reads Supabase `tenant_spine_config` and returns tenant-scoped config. |

---

### 0.3 Content routing

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Every nav item resolves to a **real view**. No 404 and no blank module for in-scope routes. workspace-config (or equivalent), role-domain modules, and ContentRouter/DOMAIN_CONTENT_MAP (or L1ModuleContent) are aligned.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **How**  | (1) For each Personal nav item: ensure an entry in the content map and a component that renders (e.g. Personal shell + module content). (2) For each Work domain: ensure `DOMAIN_CONTENT_MAP[domain][moduleId]` exists for every moduleId in that domain’s nav; each entry points to a real component (domain shell + view). (3) Add fallback for unknown moduleId (e.g. placeholder or redirect) so no 404. (4) Run through nav checklist per [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) §4: workspace-config → role-domain modules → ContentRouter DOMAIN_CONTENT_MAP. (5) Test every link in Personal and Work (at least one domain) and fix any broken route. |

---

### 0.4 Shell and layout

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Workspace **shell** (Personal shell, Work domain shells) is stable. Layout, sidebar, and context (e.g. CTX\_\*) are consistent. Loading and error states are handled (no blank screens).                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **How**  | (1) Identify Personal shell and each Work domain shell (e.g. AccountSuccessShell, RevOpsShell); ensure they wrap the correct content area and receive domain/context. (2) Sidebar shows correct nav for current view (Personal vs Work) and highlights active item. (3) Set or propagate `x-view-context` (e.g. CTX_CS, CTX_SALES) when in Work so BFF/analytics use correct context. (4) Add loading state (skeleton or spinner) while tenant config or projection is loading. (5) Add error state (message + retry or recovery) when config or data fetch fails. (6) Ensure layout is responsive and that shell does not break on narrow viewports. |

---

### 0.5 Workspace wiring

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Frontend → Gateway → BFF for **tenant-config**, **dashboard**, **readiness**, **projection**. Headers `x-tenant-id` and `x-view-context` are sent and propagated. L1 reads only from Spine or tenant config (no direct DB or tool-specific APIs for workspace data).                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **How**  | (1) api-client: every workspace call includes `x-tenant-id` (from auth/session); Work views include `x-view-context` (domain/CTX\_\*). (2) Gateway: forwards these headers to BFF; CORS allows them. (3) BFF: `getTenantConfig`, `getDashboard`, `getReadiness`, `getProjection` (or equivalent) read from Supabase Spine / `tenant_spine_config` and return tenant-scoped data. (4) Frontend uses BFF responses to drive nav, dashboard, and module data; no bypass to other backends for L1 workspace data. (5) Verify: change tenant (or use different test tenant) and confirm data and nav are tenant-scoped. (6) Document in [WIRING_CHECK_SUMMARY.md](WIRING_CHECK_SUMMARY.md) or HARDENING_AND_WIRING that workspace path is WIRED. |

---

**Phase 0 done when:** Nav is tenant-driven, Personal and Work both work, every in-scope route has a real view, shell/layout and loading/error states are in place, and workspace wiring (tenant-config, dashboard, readiness, projection) is verified. **Only after Phase 0** proceed to sections B and C.

---

## B. Workspace hardening — 5 departments (Partial → complete)

Each item: **What** = scope/outcome; **How** = concrete steps. Apply the **nav checklist** ([DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) §4) for every department.

---

### B.5 Sales (CTX_SALES)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **What** | Sales context fully wired: nav checklist satisfied; real data end-to-end; at least one CRM connector sync → pipeline → Spine → dashboard (deals/accounts).                                                                                                                                                                                                                                                                                                                                                                                                               |
| **How**  | (1) workspace-config (or equivalent): Sales domain and CTX_SALES exposed. (2) role-domain `modules.ts`: Sales modules (e.g. Pipeline, Deals, Forecasting, Activities, Quotes, Dashboard) with loaders. (3) ContentRouter DOMAIN_CONTENT_MAP: every Sales moduleId → real view component. (4) One CRM (e.g. HubSpot, Salesforce): OAuth → sync → PIPELINE_QUEUE → Loader → Normalizer → Spine. (5) Dashboard/projection read from Spine (BFF); deals/accounts displayed from real Spine data. (6) Update DESIGN_SOURCES_INTEGRATION: Sales row status to Wired when done. |

---

### B.6 Customer Success (CTX_CS)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | CS context, Account Success shell, dashboard/readiness from Spine; one connector path verified.                                                                                                                                                                                                                                                                                                                                                         |
| **How**  | (1) workspace-config: CS domain (CUSTOMER_SUCCESS), CTX_CS. (2) AccountSuccessShell (or equivalent) with 6 sections / 18 views; role-domain modules for CS. (3) DOMAIN_CONTENT_MAP: all CS moduleIds → real views. (4) BFF dashboard/readiness/projection use Spine (e.g. `cs.*`); frontend consumes. (5) One connector (CRM or support) sync → pipeline → Spine; verify one flow. (6) Update DESIGN_SOURCES_INTEGRATION: Customer Success row = Wired. |

---

### B.7 RevOps (CTX_REVOPS)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | RevOps context, pipeline/deals/accounts from Spine; one connector path verified.                                                                                                                                                                                                                                                                                                                                    |
| **How**  | (1) workspace-config: RevOps domain, CTX_REVOPS. (2) role-domain modules: Pipeline, Deals, Accounts, Analytics, Workflows; RevOpsShell. (3) DOMAIN_CONTENT_MAP: all RevOps moduleIds → real views. (4) BFF projection/dashboard from Spine (revops/pipeline, deals, accounts). (5) One connector (CRM or billing) sync → Spine; verify data in RevOps views. (6) Update DESIGN_SOURCES_INTEGRATION: RevOps = Wired. |

---

### B.8 Marketing (CTX_MARKETING)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Marketing context, campaigns/attribution from Spine; one connector path verified.                                                                                                                                                                                                                                                                                                                                                            |
| **How**  | (1) workspace-config: Marketing domain, CTX_MARKETING. (2) role-domain modules: Campaigns, Email Studio, Social, Attribution, Forms, Blog, etc. (3) DOMAIN_CONTENT_MAP: all Marketing moduleIds → real views. (4) BFF dashboard/projection from Spine (campaigns, leads, attribution). (5) One connector (e.g. Mailchimp, SendGrid) or campaign source sync → Spine; verify in UI. (6) Update DESIGN_SOURCES_INTEGRATION: Marketing = Wired. |

---

### B.9 Finance (CTX_FINANCE)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Finance context, approvals/invoices from Spine; one connector path verified.                                                                                                                                                                                                                                                                                                                            |
| **How**  | (1) workspace-config: Finance domain, CTX_FINANCE. (2) role-domain modules: Approvals, Invoice Approvals, AR/AP (or stubs replaced with real). (3) DOMAIN_CONTENT_MAP: all Finance moduleIds → real views. (4) BFF approvals/invoices from Spine; Governance/HITL if applicable. (5) One connector (e.g. Stripe, billing) sync → Spine; verify. (6) Update DESIGN_SOURCES_INTEGRATION: Finance = Wired. |

---

### B.10 Nav checklist for all 5

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **What** | For each of the 5 departments (Sales, CS, RevOps, Marketing, Finance): workspace-config, role-domain modules, ContentRouter/DOMAIN_CONTENT_MAP (or L1ModuleContent) complete; DESIGN_SOURCES_INTEGRATION status updated.                                                                                                                                                                                                                                                             |
| **How**  | (1) For each department, run the 4-step nav checklist: (a) workspace-config / nav exposes department and CTX; (b) role-domain modules.ts has real modules + loaders; (c) ContentRouter DOMAIN_CONTENT_MAP has entry for each moduleId; (d) Connectors + pipeline entity types exist. (2) Update DESIGN_SOURCES_INTEGRATION table: set status to Wired for each of the 5 when done. (3) Optionally add THINK → GOVERN → HITL → ACT + audit for approvals (BFF HITL, evidence, audit). |

---

## C. Workspace hardening — 7 departments (Stub → Partial/Wired)

Same pattern: **What** = scope; **How** = nav checklist + connectors + pipeline + DESIGN_SOURCES_INTEGRATION update. Apply to each department below.

---

### C.11 Support (CTX_SUPPORT)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Support context: nav, modules (Home, Accounts, Contacts, Tasks, Calendar, Knowledge Space, Analytics), content routing, connectors (e.g. Zendesk), pipeline entity types, Approvals.                                                                                                                                                                                                                                                            |
| **How**  | (1) workspace-config: Support domain, CTX_SUPPORT. (2) role-domain modules: Home, Accounts, Contacts, Tasks, Calendar, Knowledge Space, Analytics. (3) DOMAIN_CONTENT_MAP: all Support moduleIds → real or placeholder views (replace stub with real where possible). (4) Connector(s): Zendesk, Intercom, etc.; entity types ticket, contact, account in Normalizer/Loader. (5) Update DESIGN_SOURCES_INTEGRATION: Support = Partial or Wired. |

---

### C.12 Engineering (CTX_TECH)

| Field    | Content                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Engineering context: Projects, Tasks, Docs, Knowledge Space, Analytics, Workflows; connectors (e.g. GitHub, Jira, Linear); entity types sprint, deployment, incident, project.                                                                                                                                                                                                           |
| **How**  | (1) workspace-config: Engineering domain, CTX_TECH. (2) role-domain modules: Projects, Tasks, Docs, Knowledge Space, Analytics, Workflows. (3) DOMAIN_CONTENT_MAP: all Engineering moduleIds → real views. (4) Connectors: GitHub, Jira, Linear; pipeline entity types for sprint, deployment, incident, project. (5) Update DESIGN_SOURCES_INTEGRATION: Engineering = Partial or Wired. |

---

### C.13 Product (CTX_PRODUCT)

| Field    | Content                                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **What** | Product context: Projects, Tasks, Docs, Analytics, Knowledge Space; entity types and connectors.                                                                                                                                                 |
| **How**  | (1) workspace-config: Product domain, CTX_PRODUCT. (2) role-domain modules and DOMAIN_CONTENT_MAP for Product. (3) Add entity types and at least one connector if applicable. (4) Update DESIGN_SOURCES_INTEGRATION: Product = Partial or Wired. |

---

### C.14 Legal (CTX_LEGAL)

| Field    | Content                                                                                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Legal context: Home, Docs, Tasks, Analytics, Approvals; entity types and connectors.                                                                                                                       |
| **How**  | (1) workspace-config: Legal domain, CTX_LEGAL. (2) role-domain modules and DOMAIN_CONTENT_MAP. (3) Entity types and connectors as needed. (4) Update DESIGN_SOURCES_INTEGRATION: Legal = Partial or Wired. |

---

### C.15 HR (CTX_HR)

| Field    | Content                                                                                                                                                                                 |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | HR context: Home, Team, Tasks, Docs, Meetings, Analytics; entity types and connectors.                                                                                                  |
| **How**  | (1) workspace-config: HR domain, CTX_HR. (2) role-domain modules and DOMAIN_CONTENT_MAP. (3) Entity types and connectors. (4) Update DESIGN_SOURCES_INTEGRATION: HR = Partial or Wired. |

---

### C.16 Supply Chain (CTX_SUPPLY_CHAIN)

| Field    | Content                                                                                                                                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | Supply Chain context: Home, Accounts, Tasks, Analytics; entity types and connectors.                                                                                                                                  |
| **How**  | (1) workspace-config: Supply Chain domain, CTX_SUPPLY_CHAIN. (2) role-domain modules and DOMAIN_CONTENT_MAP. (3) Entity types and connectors. (4) Update DESIGN_SOURCES_INTEGRATION: Supply Chain = Partial or Wired. |

---

### C.17 Service Ops (CTX_SERVICE_OPS)

| Field    | Content                                                                                                                                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **What** | Service Ops context: Home, Analytics; entity types and connectors.                                                                                                                                                 |
| **How**  | (1) workspace-config: Service Ops domain, CTX_SERVICE_OPS. (2) role-domain modules and DOMAIN_CONTENT_MAP. (3) Entity types and connectors. (4) Update DESIGN_SOURCES_INTEGRATION: Service Ops = Partial or Wired. |

---

### C.18 DESIGN_SOURCES_INTEGRATION update

| Field    | Content                                                                                                                                                                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What** | DESIGN_SOURCES_INTEGRATION.md status updated for each department as it moves from Stub to Partial/Wired.                                                                                                                                        |
| **How**  | After completing each of C.11–C.17, edit [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md): set the corresponding department row status (Stub → Partial or Wired) and, if needed, update the 12×11 matrix and nav checklist notes. |

---

## Execution order (summary)

1. **Phase 0 (0.1–0.5)** — Workspace layer robust. Do first; do not start B/C until done.
2. **B.5–B.10** — Harden 5 departments (Sales, CS, RevOps, Marketing, Finance) + nav checklist.
3. **C.11–C.18** — Harden 7 departments (Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops) + DESIGN_SOURCES_INTEGRATION.

---

## Nav checklist (per department) — quick reference

For every department, ensure:

1. **workspace-config / nav** — Department exposed via CTX or DomainId.
2. **role-domain modules.ts** — At least one real module with a loader for that department.
3. **ContentRouter / DOMAIN_CONTENT_MAP** — Every moduleId routes to a real view (no 404/blank).
4. **Connectors + pipeline** — Entity types for that department in Normalizer/Loader; at least one connector path verified for B.5–B.9.
5. **THINK → GOVERN → HITL → ACT + audit** — Approval queue and audit view available where required (BFF HITL, cognitive/audit).

---

_Update [CONSOLIDATED_HARDENING_PLAN.md](CONSOLIDATED_HARDENING_PLAN.md) and [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) as items are completed._
