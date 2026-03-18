# 12×11 Coverage — Design Sources & Integration Tracker

Single place to track **12 Departments × 11 Industries** wiring status. Update this doc as modules, connectors, and schema are completed. Referenced by [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §7.1 and §37.6.

**First hardening scope:** MuleSoft Account Success (deepest) → IntegrateWise Business Ops → Automotive industry → SGA Automobiles, Coimbatore (Business Owners, complete). Workspace hardening: from **5 departments (Partial)** to **12**; see [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md) and [WIRING_ROADMAP.md](WIRING_ROADMAP.md).

**Schema:** The full Adaptive Spine table set (12 department schemas + 11 industry schemas + universal `spine.*`) is defined in **`sql-migrations/055_adaptive_spine_12x11_full.sql`**. That migration creates schemas `spine`, `sales`, `marketing`, `revops`, `cs`, `support`, `eng`, `product`, `finance`, `legal`, `hr`, `sc`, `svc`, and `industry_*`; it does not recreate `tenant_spine_config` (see 051, 054). Entity-360 read-only view: `spine.v_entity360`.

**Status key:** Wired = implemented and connected | Partial = some pieces done | Stub = placeholder only | — = not started

---

## 1. 12 Departments — wiring status

| #   | Department       | Nav/CTX          | Modules (real/stub)                                                                               | Connectors                      | Pipeline entity types                                                             | Governance UI        | Status                     |
| --- | ---------------- | ---------------- | ------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------- | -------------------- | -------------------------- |
| 1   | Sales            | CTX_SALES        | Pipeline, Deals, Forecasting, Activities, Quotes (real); Dashboard (real)                         | CRM (HubSpot, Salesforce, etc.) | deal, account, contact, opportunity, activity, campaign                           | Approvals (BFF HITL) | Partial                    |
| 2   | Marketing        | CTX_MARKETING    | Campaigns, Email Studio, Social, Attribution, Forms, Blog, SEO, etc. (real)                       | Mailchimp, SendGrid, etc.       | campaign, lead                                                                    | Approvals            | Partial                    |
| 3   | RevOps           | CTX_REVOPS       | Pipeline, Deals, Accounts, Analytics, Workflows (real); RevOpsShell                               | CRM, billing                    | pipeline_stage, forecast, quota, account, opportunity                             | Approvals            | Partial                    |
| 4   | Customer Success | CTX_CS           | Accounts, Contacts, Meetings, Docs, Risks, Expansion, etc.; AccountSuccessShell (real)            | CRM, support                    | account, contact, ticket, engagement, contract, risk_register, success_plan, task | Approvals            | **Content routing:** Wired |
| 5   | Support          | CTX_SUPPORT      | \*\*TicketQueueView (real), Home, Accounts, Contacts, Tasks, Calendar, Knowledge Space, Analytics | Zendesk, Intercom, etc.         | ticket, contact, account                                                          | Approvals            | **Partial**                |
| 6   | Engineering      | CTX_TECH         | **SprintBoardView (real)**, Projects, Tasks, Docs, Knowledge Space, Analytics, Workflows          | GitHub, Jira, Linear, etc.      | sprint, deployment, incident, project                                             | Approvals            | **Partial**                |
| 7   | Product          | CTX_PRODUCT      | **RoadmapView (real)**, Projects, Tasks, Docs, Analytics, Knowledge Space                         | —                               | —                                                                                 | Approvals            | **Partial**                |
| 8   | Finance          | CTX_FINANCE      | Approvals (real); Invoice Approvals view (added); AR/AP stub                                      | Stripe, billing connectors      | invoice, subscription, payment, customer                                          | Approvals            | Partial                    |
| 9   | Legal            | CTX_LEGAL        | **ContractManagementView (real)**, Home, Docs, Tasks, Analytics, Approvals                        | —                               | —                                                                                 | Approvals            | **Partial**                |
| 10  | HR               | CTX_HR           | **EmployeeDirectoryView (real)**, Home, Team, Tasks, Docs, Meetings, Analytics                    | —                               | —                                                                                 | Approvals            | **Partial**                |
| 11  | Supply Chain     | CTX_SUPPLY_CHAIN | **VendorManagementView (real)**, Home, Accounts, Tasks, Analytics                                 | —                               | —                                                                                 | Approvals            | **Partial**                |
| 12  | Service Ops      | CTX_SERVICE_OPS  | Home, Analytics                                                                                   | —                               | —                                                                                 | Approvals            | Stub                       |

---

## 2. 11 Industries — schema status

| #   | Industry              | Spine schema / migrations                               | Loader CANONICAL_FIELDS | Status  |
| --- | --------------------- | ------------------------------------------------------- | ----------------------- | ------- |
| 1   | SaaS / Technology     | Product usage, MRR/ARR, churn (migrations 033, 045–047) | crm, csm, billing       | Partial |
| 2   | Professional Services | Utilisation, billable hours (extensions)                | —                       | Stub    |
| 3   | Healthcare            | Patient, Claim, Provider, HIPAA (industry profile)      | —                       | Stub    |
| 4   | Education             | Student, Enrolment, Course, LMS                         | —                       | Stub    |
| 5   | Manufacturing         | BOM, production orders, quality                         | —                       | Stub    |
| 6   | Automotive            | Vehicle, VIN, service history, warranty                 | —                       | Stub    |
| 7   | Retail / Commerce     | SKU, inventory, POS, CLV                                | —                       | Stub    |
| 8   | Financial Services    | Portfolio, KYC, risk scoring                            | —                       | Stub    |
| 9   | Logistics             | Shipment, route, carrier, customs                       | —                       | Stub    |
| 10  | Media                 | Content, audience, rights                               | —                       | Stub    |
| 11  | Public Sector         | Citizen, case, compliance, grant, audit                 | —                       | Stub    |

---

## 3. 12×11 matrix (department × industry) — optional cell-level status

Use this table to track which department×industry combinations have schema + modules wired. **W** = Wired, **S** = Schema only, **—** = Not started.

| Department \ Industry | SaaS/Tech | Prof Services | Healthcare | Education | Mfg | Auto | Retail | Fin Services | Logistics | Media | Public |
| --------------------- | --------- | ------------- | ---------- | --------- | --- | ---- | ------ | ------------ | --------- | ----- | ------ |
| Sales                 | Partial   | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Marketing             | Partial   | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| RevOps                | Partial   | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Customer Success      | Partial   | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Support               | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Engineering           | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Product               | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Finance               | Partial   | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Legal                 | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| HR                    | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Supply Chain          | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |
| Service Ops           | Stub      | —             | —          | —         | —   | —    | —      | —            | —         | —     | —      |

---

## 4. Nav checklist (per department)

When adding or completing a department, ensure:

1. **workspace-config / nav** — Department exposed via CTX or DomainId (e.g. workspace-shell deep-dive list, sidebar context).
2. **role-domain modules.ts** (or equivalent) — At least one real module with a loader for that department.
3. **Content router / L1ModuleContent** — Route to a real view component (not 404 or empty).
4. **Connectors + pipeline** — Entity types for that department in Normalizer DOMAIN_TO_ENTITY_TYPES and Loader CANONICAL_FIELDS where applicable.
5. **THINK → GOVERN → HITL → ACT + audit** — Approval queue and audit view available (BFF HITL, cognitive/audit).

---

## 5. References

- [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §7.1, §37.6
- [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) §12 Departments × 11 Industries
- [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md)
- [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)
