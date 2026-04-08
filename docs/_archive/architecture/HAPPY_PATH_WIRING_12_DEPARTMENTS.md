# Happy Path Wiring for 12 Departments

Single reference for **end-to-end happy path wiring** of all 12 departments: definition, CTX/nav, domain shell, content routing, onboarding, and implementation status. Aligns with [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §7.1 and [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

**Happy path completed** = user can complete the department’s core loop: **data in (connectors/ingest) → Spine → Work view → THINK → GOVERN (approve/reject) → ACT → audit visible**.

---

## 1. Wiring checklist (per department)

For each of the 12 departments, wiring is complete when:

| #   | Check                     | Where                                                                                                                                                          |
| --- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Nav/CTX**               | Department exposed via `CTXEnum`; `CTX_MODULES[CTX]` in `workspace-shell.tsx`; optional `CTX_CONFIG` in `sidebar.tsx`.                                         |
| 2   | **CTX → DomainId**        | `initialDeepDiveMode` / ctx-to-domain in `workspace-shell.tsx`; `DomainId` in `domain-types.ts` if domain shell exists.                                        |
| 3   | **Onboarding**            | Department in `DEPARTMENTS` in `onboarding-flow.tsx` (id, ctx, label, icon, group); selected departments → `tenant_spine_config.domains`; first → `activeCtx`. |
| 4   | **L1 modules → view**     | Each module in `CTX_MODULES[CTX]` routes to a real component in `l1-module-content.tsx` (or domain content router); no 404/blank.                              |
| 5   | **Connectors + pipeline** | Entity types for department in Normalizer/Loader; `getTenantAllowedDomainKeys` / `getTenantAllowedEntityTypes` respect tenant domains.                         |
| 6   | **Governance**            | Approvals (BFF HITL) and audit view available for that context; `use-auth-guard` allows Approvals where needed.                                                |

---

## 2. 12 Departments — Happy path definition and wiring

### 1. Sales

| Item                     | Value                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Pipeline + AI-highlighted deals; AE Today; deal drill-down + AI next steps; approve/reject in tools.                   |
| **CTX**                  | `CTX_SALES`                                                                                                            |
| **DomainId**             | `salesops`                                                                                                             |
| **Nav modules**          | Home, Pipeline, Deals, Accounts, Contacts, Forecasting, Activities, Quotes, Meetings, Tasks, Calendar, Docs, Analytics |
| **Key views**            | SalesDashboard (Home), SalesPipeline, DealsView, ForecastingView, ActivitiesView, QuotesView                           |
| **Onboarding**           | ✅ SALES → CTX_SALES (Revenue)                                                                                         |
| **Connectors**           | CRM (HubSpot, Salesforce, etc.)                                                                                        |
| **Entity types**         | deal, account, contact, opportunity, activity, campaign                                                                |
| **Status**               | Partial — real pipeline/deals/forecasting; Approvals wired                                                             |

---

### 2. Marketing

| Item                     | Value                                                                                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Campaigns/attribution; Personal campaign tasks + AI; approval queue for budget/channel.                                                         |
| **CTX**                  | `CTX_MARKETING`                                                                                                                                 |
| **DomainId**             | `marketing`                                                                                                                                     |
| **Nav modules**          | Home, Campaigns, Email Studio, Social, Attribution, Forms, Blog, SEO, Pages, Media Library, Theme, Website, Analytics, Contacts, Docs, Calendar |
| **Key views**            | MarketingDashboard (Home), CampaignsView, EmailStudioView, SocialView, AttributionView, FormsView, Website/Blog/SEO/Media/Pages/Theme           |
| **Onboarding**           | ✅ MARKETING → CTX_MARKETING (Revenue)                                                                                                          |
| **Connectors**           | Mailchimp, SendGrid, etc.                                                                                                                       |
| **Entity types**         | campaign, lead                                                                                                                                  |
| **Status**               | Partial — real campaigns/attribution; Approvals stub                                                                                            |

---

### 3. RevOps

| Item                     | Value                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Unified pipeline/forecast/risk; first AI recommendation in approval queue; weekly forecast review with approve/reject. |
| **CTX**                  | `CTX_REVOPS`                                                                                                           |
| **DomainId**             | `revops`                                                                                                               |
| **Nav modules**          | Home, Pipeline, Deals, Accounts, Analytics, Workflows                                                                  |
| **Key views**            | DashboardView / RevOpsShell; Pipeline, Deals, Accounts, Analytics, Workflows (shared with Sales/BizOps)                |
| **Onboarding**           | ✅ REVOPS → CTX_REVOPS (Revenue)                                                                                       |
| **Connectors**           | CRM, billing                                                                                                           |
| **Entity types**         | pipeline_stage, forecast, quota, account, opportunity                                                                  |
| **Status**               | Partial — real pipeline/analytics; Approvals wired                                                                     |

---

### 4. Customer Success

| Item                     | Value                                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Health/churn/renewal in Work; Personal Today from Work signals; CS approval queue for outreach.                            |
| **CTX**                  | `CTX_CS`                                                                                                                   |
| **DomainId**             | `account-success`                                                                                                          |
| **Nav modules**          | Home, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Risks, Expansion, Analytics, Workflows, Projects                |
| **Key views**            | AccountSuccessDashboard (Home), AccountSuccessShell; Accounts, Contacts, Meetings, Docs, Tasks, Risks, Expansion, Projects |
| **Onboarding**           | ✅ CUSTOMER_SUCCESS → CTX_CS (Customer)                                                                                    |
| **Connectors**           | CRM, support                                                                                                               |
| **Entity types**         | account, contact, ticket, engagement, contract, risk_register, success_plan, task                                          |
| **Status**               | Partial — real accounts/risks/expansion; Approvals wired                                                                   |

---

### 5. Support

| Item                     | Value                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Queues/SLAs; AI backlog and recurring issues; approve routing/escalation; tickets, CSAT, knowledge base. |
| **CTX**                  | `CTX_SUPPORT`                                                                                            |
| **DomainId**             | `support`                                                                                                |
| **Nav modules**          | Home, Accounts, Contacts, Tasks, Calendar, Knowledge Space, Analytics                                    |
| **Key views**            | DashboardView (Home); Accounts, Contacts, Tasks, Calendar, DocumentStorage (Knowledge), Analytics        |
| **Onboarding**           | ✅ SUPPORT → CTX_SUPPORT (Customer)                                                                      |
| **Connectors**           | Zendesk, Intercom, etc.                                                                                  |
| **Entity types**         | ticket, contact, account                                                                                 |
| **Status**               | Stub — modules listed; dedicated Support views/connectors TBD                                            |

---

### 6. Engineering

| Item                     | Value                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| **Happy path completed** | Sprints, incidents, deploys; priorities from Work; governance for reprioritization/beta. |
| **CTX**                  | `CTX_TECH`                                                                               |
| **DomainId**             | `tech`                                                                                   |
| **Nav modules**          | Home, Projects, Tasks, Docs, Knowledge Space, Analytics, Workflows                       |
| **Key views**            | DashboardView; Projects, Tasks, DocumentStorage, Analytics, Workflows (shared)           |
| **Onboarding**           | ✅ ENGINEERING → CTX_TECH (Build)                                                        |
| **Connectors**           | GitHub, Jira, Linear, etc.                                                               |
| **Entity types**         | sprint, deployment, incident, project                                                    |
| **Status**               | Stub — modules listed; eng-specific views/connectors TBD                                 |

---

### 7. Product

| Item                     | Value                                                                             |
| ------------------------ | --------------------------------------------------------------------------------- |
| **Happy path completed** | Features, roadmap, usage analytics; Work priorities; governance for roadmap/beta. |
| **CTX**                  | `CTX_PRODUCT`                                                                     |
| **DomainId**             | `custom-dynamic` (until Product domain shell exists)                              |
| **Nav modules**          | Home, Projects, Tasks, Docs, Analytics, Knowledge Space                           |
| **Key views**            | DashboardView; Projects, Tasks, DocumentStorage, Analytics (shared)               |
| **Onboarding**           | ✅ PRODUCT → CTX_PRODUCT (Build)                                                  |
| **Connectors**           | —                                                                                 |
| **Entity types**         | —                                                                                 |
| **Status**               | Stub — nav only; product-specific views/connectors TBD                            |

---

### 8. Finance

| Item                     | Value                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------- |
| **Happy path completed** | Invoices, AR/AP, rev rec, cash flow; AI forecasts; governance for budget/terms; audit. |
| **CTX**                  | `CTX_FINANCE`                                                                          |
| **DomainId**             | `finance`                                                                              |
| **Nav modules**          | Home, AR/AP, Accounts, Docs, Analytics, Approvals                                      |
| **Key views**            | DashboardView (Home), InvoiceApprovalsView, ArApView, Approvals                        |
| **Onboarding**           | ✅ FINANCE → CTX_FINANCE (Operations)                                                  |
| **Connectors**           | Stripe, billing connectors                                                             |
| **Entity types**         | invoice, subscription, payment, customer                                               |
| **Status**               | Partial — Approvals + Invoice Approvals + AR/AP view; pipeline partial                 |

---

### 9. Legal

| Item                     | Value                                                                          |
| ------------------------ | ------------------------------------------------------------------------------ |
| **Happy path completed** | Contracts, clauses, obligations, compliance; approval queue for terms/clauses. |
| **CTX**                  | `CTX_LEGAL`                                                                    |
| **DomainId**             | `legal`                                                                        |
| **Nav modules**          | Home, Docs, Tasks, Analytics, Approvals                                        |
| **Key views**            | DashboardView; DocumentStorage, TasksView, OpsAnalyticsView, ApprovalWorkflows |
| **Onboarding**           | ✅ LEGAL → CTX_LEGAL (Operations)                                              |
| **Connectors**           | —                                                                              |
| **Entity types**         | —                                                                              |
| **Status**               | Stub — nav + shared views; legal-specific connectors/views TBD                 |

---

### 10. HR

| Item                     | Value                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| **Happy path completed** | HRIS, comp bands, engagement, attrition risk; approval queue for comp/headcount.                 |
| **CTX**                  | `CTX_HR`                                                                                         |
| **DomainId**             | `hr`                                                                                             |
| **Nav modules**          | Home, Team, Tasks, Docs, Meetings, Analytics                                                     |
| **Key views**            | DashboardView; UserManagement (Team), TasksView, DocumentStorage, MeetingsView, OpsAnalyticsView |
| **Onboarding**           | ✅ HR → CTX_HR (Operations)                                                                      |
| **Connectors**           | —                                                                                                |
| **Entity types**         | —                                                                                                |
| **Status**               | Stub — nav + shared views; HR-specific connectors/views TBD                                      |

---

### 11. Supply Chain

| Item                     | Value                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Orders, inventory, suppliers, fulfilment; AI renewals/anomalies; approval queue for spend/renewals. |
| **CTX**                  | `CTX_SUPPLY_CHAIN`                                                                                  |
| **DomainId**             | `custom-dynamic` (until Supply Chain domain shell exists)                                           |
| **Nav modules**          | Home, Accounts, Tasks, Analytics                                                                    |
| **Key views**            | DashboardView; AccountsView, TasksView, OpsAnalyticsView                                            |
| **Onboarding**           | ✅ SUPPLY_CHAIN → CTX_SUPPLY_CHAIN (Operations)                                                     |
| **Connectors**           | —                                                                                                   |
| **Entity types**         | —                                                                                                   |
| **Status**               | Stub — nav only; supply-chain views/connectors TBD                                                  |

---

### 12. Service Ops

| Item                     | Value                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| **Happy path completed** | Field service, work orders, asset management; AI-backed routing; approval queue where applicable. |
| **CTX**                  | `CTX_SERVICE_OPS`                                                                                 |
| **DomainId**             | `custom-dynamic` (until Service Ops domain shell exists)                                          |
| **Nav modules**          | Home, Accounts, Tasks, Analytics, Workflows                                                       |
| **Key views**            | DashboardView; AccountsView, TasksView, OpsAnalyticsView, WorkflowsView                           |
| **Onboarding**           | ✅ SERVICE_OPS → CTX_SERVICE_OPS (Operations)                                                     |
| **Connectors**           | —                                                                                                 |
| **Entity types**         | —                                                                                                 |
| **Status**               | Stub — nav only; service-ops views/connectors TBD                                                 |

---

## 3. Code locations (single reference)

| Layer                    | File(s)                                                        | What to touch for 12-dept wiring                           |
| ------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------- |
| **CTX enum**             | `apps/web/src/components/spine/types.ts`                       | `CTXEnum` — all 12 + BIZOPS, PM, EXECUTIVE                 |
| **CTX → modules**        | `apps/web/src/components/workspace-shell.tsx`                  | `CTX_MODULES` — list of L1 modules per CTX                 |
| **CTX → DomainId**       | `apps/web/src/components/workspace-shell.tsx`                  | `initialDeepDiveMode` switch; `allowedDeepDives` per role  |
| **Sidebar CTX labels**   | `apps/web/src/components/sidebar.tsx`                          | `CTX_CONFIG` — label, icon, color per CTX                  |
| **Onboarding**           | `apps/web/src/components/onboarding/onboarding-flow.tsx`       | `DEPARTMENTS` — id, ctx, label, icon, group                |
| **Module → view**        | `apps/web/src/components/l1-module-content.tsx`                | Route each `L1Module` to a component; Home by CTX          |
| **Auth / module access** | `apps/web/src/components/auth/use-auth-guard.ts`               | `MODULE_CTX_MAP` — which CTX can see which module          |
| **Domain configs**       | `apps/web/src/components/domains/domain-types.ts`              | `DomainId`, `domainConfigs` — add domain when adding shell |
| **Design status**        | [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) | 12 departments table; 12×11 matrix; nav checklist          |

---

## 4. Executive and IT admin (all industries)

**Executive:** `CTX_EXECUTIVE` is defined in types and has nav (Home, Analytics, Accounts, Docs). It is not one of the 12 departments; it is a cross-cutting view for **Executives** in **any industry**. No dedicated onboarding department; typically reached via BIZOPS or role. No separate happy path definition; reuses BizOps/analytics and governance. Coverage extends to Executives across all 11 industries.

**IT admin:** Admin, RBAC, tenant config, and connector management apply to **IT admins** in **all industries**. Same spine and strict schema; industry-aware tenant config so admins manage workspaces for any department × industry combination.

---

## 5. References

- [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §7.1 (12 × 11, happy path definitions)
- [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) (wiring status, nav checklist)
- [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md) (12 departments × 11 industries)
- [USER_JOURNEY_COPILOT.md](USER_JOURNEY_COPILOT.md) / `.cursor/rules/user-journey-copilot.mdc` (journey pattern)
- [ENGINEERING_COPILOT.md](ENGINEERING_COPILOT.md) (nav checklist, next-phase priorities)
