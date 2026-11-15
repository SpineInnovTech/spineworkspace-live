# Spine Workspace — Domain Work Inventory and Governed Twin Loop

Date: 4 October 2026

> **Implementation note (live branch):** `DOMAIN_VIEWS_SSOT`, `domain-view-spine-bridge.ts`, `buildIwNavSections`, lean-role Work modules, and `FOUNDER_SSOT_ONLY_WORK_DOMAINS` (`account-success`) are implemented under `apps/web/components/domain-views/` and `apps/web/components/iw/`. Reconcile this extraction document with `node scripts/sync-domain-views-ssot.mjs` output and `iw-nav-structure.test.ts` — do not replace the founder Account Success 32-module list with the older 35-ID route manifest alone.
>
> **Runtime closure (Oct 2026):** BizOps/Personal route supplements load real L1 surfaces; unresolved Work rows use `WorkRowUnavailablePanel` (no generic dashboard substitute). HR bridge: `humanresources` → `bizops`; Legal: `legal` → `procurement` → `bizops`. Governed loop reference: `lib/iw/work-twin-execution-loop.ts`; in-view proof on Account Success **CS Today** via `WorkTwinLoopPanel`.

## Scope and evidence

This specification preserves the founder-supplied Account Success sidebar baseline and extracts the remaining domain navigation from the inspected repository. It defines how each domain should consume current business context, prepare evidence-backed proposals, seek approval, execute authorized capabilities, verify outcomes, preserve continuity and promote organizational learning.

**Extraction revision:** `61172739a1181219cd33697b312ed857dc5f6618`. Navigation comes from the route manifest; runtime declarations come from the domain-view registry; department composition comes from the IW workbench catalog. A manifest entry is navigation evidence, not proof of operational completeness, a native donor adapter, Canvas blocks, Twin actions or a deployed provider capability.

The conversation reports newer `DOMAIN_VIEWS_SSOT` work, a Spine-ID bridge, lean-role counts and 44 passing tests. Those updates were not located in the inspected revision and have not been independently verified in this task. This extraction must be reconciled with that working branch before becoming its generated SSOT. Do not replace the founder's Account Success list with this older route inventory.

**Count reconciliation:** the IW catalog contains 12 departments; the frontend route manifest contains 26 route domains/aliases; the previously declared business subdomain inventory contains 15 entries including Account Success. Consequently there are 14 other entries in that inventory. All fourteen appear below; the remaining registered routes and twelve-department bridge map are included separately. The schema coverage registry's 13-domain taxonomy is another ownership classification, not the sidebar count.

**Truth and context:** external systems remain authoritative for their underlying records. Spine assembles normalized, linked, current, governed Business Context across those systems. “Truth” here means source-grounded facts, explicit provenance and verified outcomes; it must not turn an AI inference into authoritative source state. Historical/episodic recall complements current context and does not supersede governed organizational memory.

**Status of this deliverable:** read-only extraction plus a target operating specification. No application code, repository branch, source system, database, deployment or memory record was changed. The domain proposal/action examples below are specified behavior, not claims that those capabilities are currently implemented.

## Fixed shared sidebar

All domain entries reuse one identity, tenant/workspace resolution, shell, platform, Spine context, approval system and continuity runtime. Domain visibility and actions resolve through Role × Department × Industry × Workspace Policy × current Work/entity context.

| Area | Entries |
|---|---|
| Common workspace | Home; My Work; Inbox; Tasks; My Queue; Approvals; Notifications; Recent Work; Favorites |
| Communications | Activity Feed; Email; Calendar; Meetings; Chat; Calls; Documents Shared |
| Personal | Notes; Knowledge Base; Brainstorming Sessions; Activity |
| Work | The authorized domain inventory extracted below, with search, collapse, favorites, recent work and contextual ordering |
| Platform — shared `apps/platform` | Integration Manager; Connector Marketplace; Activation Hub; Capability Manager; MCP Pool; AI Models; Knowledge; Memory & Continuity; Automation; Pipelines; Governance; Observability |
| Platform / Administration | Organizations; Users; Roles; Permissions; Audit; Billing; Deployments; API Keys; Security |
| Additional founder-supplied Platform entries | Admin; Paywall — preserve the requested entry names pending explicit reconciliation with permission-aware Administration / Plan & Usage terminology |

The user's latest sidebar structure governs this specification. The inspected UI Doctrine nests domain views under My Work, while the current user direction shows a separate Work inventory. Record that navigation difference when implementing; preserve the inventory and authority boundaries rather than silently changing the founder's structure.

Twin is contextual inside every authorized Work view. Truth/context, evidence, proposals, approval status, outcomes and continuity are shared view contracts; this specification does not add seven universal sidebar groups. Communications and universal Tasks/Approvals remain cross-domain surfaces, filtered to the actor.

A friendly business subdomain selects an initial projection. It must not create a separate application/database/Twin. Preserve trusted tenant/workspace/Work/entity context when opening shared Platform routes; revalidate permissions server-side.

## Shared view contract

| View dimension | Required behavior |
|---|---|
| Source-grounded facts | Source identity, record/version reference, effective/observed time, owner, provenance, sensitivity and honest freshness; disclose missing/conflicting evidence |
| Business Context | Entity relationships, adopted objective/goal/KPI versions, owners, commitments, constraints, dependencies and current Work; do not substitute template goals for adopted organizational goals |
| Twin understanding | Summarize what changed, why it matters and what is uncertain; separate observed fact, interpretation and proposed action |
| Suggestion | Advisory next step grounded in evidence; no external side effect |
| Proposal | Versioned Work-linked plan with exact targets/payload, rationale, alternatives, risk, capability, authority, expected effects and verification obligations |
| Evidence | Source references plus lineage for reasoning, decisions, approvals, execution and readback; scope references as strictly as source data |
| Approval | Authorized approver reviews the exact plan/content version under policy; rejection, expiry and material context changes block dispatch |
| Action | Governed execution only after required approval; policy-allowed actions still need an explicit authority decision |
| Outcome | Distinguish requested, dispatched, acknowledged, failed/partial, observed, verified and reconciled; acknowledgment is not completion |
| Continuity | Retain what happened, why, who decided, remaining commitments, latest context and next action so a new session/model/owner resumes the same Work |
| Memory promotion | Candidate → evidence/triage → exact-version governance review → approved → publication/promotion by governed writer; only published, permitted org memory grounds future organizational understanding |

These are target acceptance obligations. Exact field/type names should extend the existing Work, ActiveContextBundle, proposal, approval, execution and memory contracts, not introduce parallel schemas.

## Two connected loops

```mermaid
flowchart TD
    S["Authoritative sources + events"] --> C["Governed Business Context"]
    C --> W["Goals, signals + durable Work"]
    W --> T["Twin suggestion + evidence-backed proposal"]
    T --> G{"Governance"}
    G -->|"Deny / reject / expire"| H["Blocked Work + decision history"]
    H --> W
    G -->|"Seek approval"| A["Authorized human review"]
    A -->|"Reject / request changes"| H
    A -->|"Approve exact plan"| X["Authorized capability execution"]
    G -->|"Policy allows bounded action"| X
    X --> V["Observe + verify + reconcile"]
    V -->|"Verified state through governed writer"| C
    V --> K["Scoped continuity + evidence"]
    K --> M["Organizational learning candidate"]
    M --> R{"Promotion / publication review"}
    R -->|"Retain private / reject"| K
    R -->|"Approve and publish"| O["Governed organizational memory"]
    O -->|"Permitted recall; check current sources"| C
```

The execution loop closes through independently observed effects and governed context refresh. The learning loop can run after partial or failed work as well as success, provided the recorded outcome is accurate. A failure may support a useful lesson; it cannot support a claim of successful business progress.

Repeated suggestions, repeated memory retrieval or repeated model agreement do not raise authority. New evidence, an adopted goal change or a context/permission change re-grounds the next proposal. Material changes to an approved action invalidate its approval according to policy and require re-approval.

## Extracted remaining business domains

For each domain: Shared sidebar + the following Work rows + shared Platform links. Human-facing labels are taken from that domain's runtime declaration when found; otherwise they are derived from route IDs and explicitly marked. Route IDs are exact. The `/domains/<domain>/<view>` pattern is observed in current frontend routing; the marketing/friendly entry name is an identity mapping, not a claim that DNS or redirects are deployed.

### 1. Technical Account Success

Friendly entry: `technical-account-success.spineworkspace.com`. Inspected route domain: `technical-account-success`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Technical Accounts | `dashboard` | Route + runtime entry |
| Accounts | `accounts` | Route + runtime entry |
| Integration Health | `integration-health` | Route + runtime entry |
| Escalations | `escalations` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Account, technical environment, integration/API inventory, incidents, adoption blockers, technical commitments. |
| Context | Customer objectives, integration dependencies, technical ownership, reliability targets, source freshness and open escalation history. |
| Twin suggestion / proposal | Correlate an integration failure with customer impact; prepare a remediation plan, technical escalation or change request. |
| Seeking approval | Technical lead/change owner approves the exact production-affecting plan; customer communication follows its own authority policy. |
| Actions after approval | Create/update the incident or escalation, assign technical remediation, schedule a review, or apply an explicitly authorized change through the bound capability. |
| Outcome evidence | Read back the incident/change; compare integration telemetry and customer-impact evidence against expected effects. |
| Continuity and org-memory candidate | Retain the diagnostic episode and unresolved blockers; stage a corroborated troubleshooting pattern or implementation lesson for organizational publication. |

### 2. Business Operations

Friendly entry: `businessops.spineworkspace.com`. Inspected route domain: `bizops`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| BizOps Today | `bizops-today` | Route + runtime entry |
| Command Center | `command-center` | Route + runtime entry |
| Operations Center | `operations-center` | Route + runtime entry |
| Strategic Hub | `strategic-hub` | Route + runtime entry |
| Strategy & Leadership | `strategy-leadership` | Route + runtime entry |
| Sales Hub | `sales-hub` | Route + runtime entry |
| Founder Ops | `founder-ops` | Route + runtime entry |
| CEO | `ceo` | Route + runtime entry |
| COO | `coo` | Route + runtime entry |
| CIO / CTO | `cio-cto` | Route + runtime entry |
| Business Intelligence | `business-intelligence` | Route + runtime entry |
| Human Resources | `human-resources` | Route + runtime entry |
| Legal Compliance | `legal-compliance` | Route + runtime entry |
| Knowledge Management | `knowledge-management` | Route + runtime entry |
| Partnerships | `partnerships` | Route + runtime entry |
| CRM | `crm` | Route + runtime entry |
| Accounts | `accounts` | Route + runtime entry |
| Clients | `clients` | Route + runtime entry |
| Tasks | `tasks` | Route + runtime entry |
| Calendar | `calendar` | Route + runtime entry |
| Documents | `documents` | Route + runtime entry |
| Workflows | `workflows` | Route + runtime entry |
| Integrations | `integrations` | Route + runtime entry |
| Metrics | `metrics` | Route + runtime entry |
| Analytics | `analytics` | Route + runtime entry |
| Governance | `governance` | Route only; label derived |
| Cockpit | `cockpit` | Route only; label derived |
| Data Sources | `data-sources` | Route only; label derived |
| IQ Hub | `iq-hub` | Route only; label derived |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Processes, accounts/clients, initiatives, operational tasks, partnerships, owners, documents, workflow events and metrics. |
| Context | Operating objectives, dependencies, resource constraints, cross-team commitments and policy ownership. |
| Twin suggestion / proposal | Identify a bottleneck; prepare a workflow adjustment, owner reassignment or coordinated initiative. |
| Seeking approval | Process owner approves a shared workflow/policy change; affected departments approve their delegated portions. |
| Actions after approval | Update the process/task system, assign work or run the authorized workflow. |
| Outcome evidence | Read back tasks/process versions and measure actual throughput, delay or handoff effects. |
| Continuity and org-memory candidate | Preserve the operating episode; stage an evidenced process improvement or revised SOP. |

### 3. Finance

Friendly entry: `finance.spineworkspace.com`. Inspected route domain: `finance`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| Revenue | `revenue` | Route + runtime entry |
| Expenses | `expenses` | Route + runtime entry |
| Invoices | `invoices` | Route + runtime entry |
| Invoice Approvals | `invoice-approvals` | Route + runtime entry |
| Reports | `reports` | Route + runtime entry |
| Forecasting | `forecasting` | Route + runtime entry |
| Budget | `budget` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Invoices, payments, expenses, revenue, budgets, forecasts, contracts and subscription records where an authorized source supplies them. |
| Context | Cash commitments, collection targets, customer/account relationships, period/currency, financial controls and approval limits. |
| Twin suggestion / proposal | Explain an overdue invoice or budget variance; prepare a collection follow-up, adjustment or subscription-change plan. |
| Seeking approval | Finance approver authorizes exact amounts, beneficiaries, currency, period and action; subscription changes need explicit provider authority. |
| Actions after approval | Send an approved reminder, create an authorized finance task or perform the specifically permitted billing/ledger operation. |
| Outcome evidence | Read back the invoice, ledger or subscription; confirm resulting state and separately establish payment settlement. |
| Continuity and org-memory candidate | Retain the decision and observed result; stage a collections pattern or control lesson. An attempted payment or successful API call is not settled cash. |

**Reported depth gap:** finance subscriptions and fourteen lean modules are described in the conversation; the inspected Finance route manifest has eight rows and no `subscriptions` entry. Preserve the newer inventory pending exact branch extraction.

### 4. Sales

Friendly entry: `sales.spineworkspace.com`. Inspected route domain: `salesops`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| Pipeline | `pipeline` | Route + runtime entry |
| Deals | `deals` | Route + runtime entry |
| Contacts | `contacts` | Route + runtime entry |
| Activities | `activities` | Route + runtime entry |
| Sequences | `sequences` | Route + runtime entry |
| Analytics | `analytics` | Route + runtime entry |
| Sales Hub | `sales-hub` | Route only; label derived |
| Clients | `clients` | Route only; label derived |
| Client Detail | `client-detail` | Route only; label derived |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Leads, opportunities/deals, accounts, contacts, activities, sequences, client records and pipeline state. |
| Context | Buyer relationships, product fit, customer commitments, sales targets, pricing authority, account history and delivery constraints. |
| Twin suggestion / proposal | Explain a stalled deal; prepare the next engagement, proposal, follow-up sequence or handover. |
| Seeking approval | Commercial owner approves external messaging, pricing/discounts and commitments according to policy. |
| Actions after approval | Update CRM, create a follow-up task, send approved collateral or enroll permitted contacts in the authorized sequence. |
| Outcome evidence | Read back CRM/communication state and recipient delivery evidence where available; measure subsequent deal movement separately. |
| Continuity and org-memory candidate | Preserve deal decisions and commitments; stage an evidenced objection/engagement lesson. Sending a proposal does not establish a won deal. |

### 5. Marketing

Friendly entry: `marketing.spineworkspace.com`. Inspected route domain: `marketing`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| Campaigns | `campaigns` | Route + runtime entry |
| Leads | `leads` | Route + runtime entry |
| Email Studio | `email` | Route + runtime entry |
| Social | `social` | Route + runtime entry |
| Blog | `blog` | Route + runtime entry |
| Website | `website` | Route + runtime entry |
| Forms | `forms` | Route + runtime entry |
| Attribution | `attribution` | Route + runtime entry |
| Analytics | `analytics` | Route + runtime entry |
| Content | `content` | Route only; label derived |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Campaigns, leads, email/social assets, blog/website records, forms, attribution and analytics; audience/calendar/launch additions are user-reported work. |
| Context | Campaign goals, permitted audience, consent, brand rules, spend limits, channel performance and sales handoff. |
| Twin suggestion / proposal | Explain campaign performance; prepare a content revision, audience refinement, schedule adjustment or launch plan. |
| Seeking approval | Marketing owner approves exact audience, content, channel, schedule and spend; consent and permissions remain mandatory. |
| Actions after approval | Publish/schedule approved assets, change permitted campaign settings or run an approved audience operation. |
| Outcome evidence | Read back provider campaign/content state, recipient/audience changes and measured performance with provenance. |
| Continuity and org-memory candidate | Preserve campaign episode and decisions; stage qualified experiment learning. Attribution correlation alone does not prove causal uplift. |

**Reported depth gaps:** audiences, calendar and launches, and fifteen lean modules, are described in the conversation; they are not present as those route IDs in this pinned Marketing manifest. They must be reconciled with donor/runtime/manifest mappings from the newer branch.

### 6. Content

Friendly entry: `content.spineworkspace.com`. Inspected route domain: `content`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Content Workbench | `dashboard` | Route + runtime entry |
| Articles | `articles` | Route + runtime entry |
| Content Calendar | `calendar` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Articles, content assets, editorial calendar, revisions, ownership and publication records. |
| Context | Business objective, audience, research sources, claims, brand guidance, review status and campaign dependency. |
| Twin suggestion / proposal | Prepare an evidence-backed brief, article revision or publication schedule. |
| Seeking approval | Content owner approves the exact asset revision and destination; specialist reviewers approve sensitive claims where policy requires. |
| Actions after approval | Store the approved revision and schedule/publish it through the authorized content capability. |
| Outcome evidence | Read back the published URL/version and verify the approved content is the observed content. |
| Continuity and org-memory candidate | Retain editorial decisions and source citations; stage an approved reusable brief or editorial lesson. |

### 7. Service

Friendly entry: `service.spineworkspace.com`. Inspected route domain: `service`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| Tickets | `tickets` | Route + runtime entry |
| Customers | `customers` | Route + runtime entry |
| Knowledge | `knowledge` | Route + runtime entry |
| Satisfaction | `csat` | Route + runtime entry |
| SLA Dashboard | `sla` | Route + runtime entry |
| Analytics | `analytics` | Route + runtime entry |
| Sessions | `sessions` | Route only; label derived |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Tickets, customers, knowledge, satisfaction, SLA records and service sessions. |
| Context | Customer commitments, entitlement, service objectives, severity, account relationship, prior resolution and elapsed SLA time. |
| Twin suggestion / proposal | Prepare a resolution plan, service reassignment, customer update or escalation before a breach. |
| Seeking approval | Service owner approves consequential changes, service exceptions and outbound commitments. |
| Actions after approval | Update the service/ticket system, assign the authorized owner or send an approved service communication. |
| Outcome evidence | Read back the case and communication; verify service restoration/SLA effects using source evidence. |
| Continuity and org-memory candidate | Preserve resolution episode and remaining commitments; stage a supported service playbook improvement. |

### 8. Product Engineering

Friendly entry: `productengineering.spineworkspace.com`. Inspected route domain: `product-engineering`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| Roadmap | `roadmap` | Route + runtime entry |
| Features | `features` | Route + runtime entry |
| Bugs | `bugs` | Route + runtime entry |
| Sprints | `sprints` | Route + runtime entry |
| Tasks | `tasks` | Route + runtime entry |
| Releases | `releases` | Route + runtime entry |
| Incident Queue | `incidents` | Route + runtime entry |
| Feedback | `feedback` | Route + runtime entry |
| Analytics | `analytics` | Route + runtime entry |
| Architecture | `architecture` | Route only; label derived |
| Data Flow | `data-flow` | Route only; label derived |
| Projects | `projects` | Route only; label derived |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Projects, roadmap, features, bugs, sprints, tasks, releases, incidents, feedback, architecture and data-flow records. |
| Context | Product objectives, customer impact, technical dependencies, release risk, delivery commitments and operational constraints. |
| Twin suggestion / proposal | Explain a blocker or incident; prepare a feature reprioritization, issue assignment, implementation plan or release proposal. |
| Seeking approval | Product owner approves scope; engineering/change owner approves the exact consequential change or release under policy. |
| Actions after approval | Create/update issues, assign work, submit changes or invoke an explicitly authorized release capability. |
| Outcome evidence | Read back issue/change/release identity; verify CI/deployment evidence and runtime effects appropriate to the action. |
| Continuity and org-memory candidate | Retain design decisions, release episode and open risks; stage verified engineering lessons. A merged change alone does not establish a business KPI improvement. |

### 9. Personal

Friendly entry: `personal.spineworkspace.com`. Inspected route domain: `personal`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Dashboard | `dashboard` | Route + runtime entry |
| Hub Home | `home` | Route + runtime entry |
| Today | `today` | Route + runtime entry |
| Founder Today | `founder-today` | Route + runtime entry |
| Founder Projects | `founder-projects` | Route + runtime entry |
| Decisions | `founder-decisions` | Route + runtime entry |
| Knowledge Hub | `knowledge` | Route + runtime entry |
| Bookmarks | `bookmarks` | Route + runtime entry |
| Focus | `focus` | Route + runtime entry |
| Wealth Pilot | `wealth` | Route + runtime entry |
| Wellness Core | `wellness` | Route + runtime entry |
| Learning Desk | `learning` | Route + runtime entry |
| Relationship Map | `relationships` | Route + runtime entry |
| What's New | `whats-new` | Route + runtime entry |
| Brainstorming | `brainstorming` | Route only; label derived |
| Profile | `profile` | Route only; label derived |
| Insights | `insights` | Route only; label derived |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Owner-scoped tasks, commitments, notes, bookmarks, focus/learning records and permitted personal continuity. |
| Context | Personal priorities and current work, with independently authorized business-context references where needed. |
| Twin suggestion / proposal | Prepare a private plan, reminder, learning outline or draft; clearly identify any proposed external sharing. |
| Seeking approval | The owner approves external actions or sharing; organizational publication is a separate explicit permission/governance transition. |
| Actions after approval | Save permitted private work, schedule an authorized reminder or perform an approved external capability. |
| Outcome evidence | Read back the task/reminder or external effect while retaining the owner's scope. |
| Continuity and org-memory candidate | Personal memory stays private. Only a specifically consented, redacted, evidence-backed candidate may enter organizational review. |

### 10. Human Resources

Friendly entry: `humanresources.spineworkspace.com`. Inspected route domain: `humanresources`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| People Workbench | `dashboard` | Route + runtime entry |
| People Ops | `human-resources` | Route + runtime entry |
| Directory | `people` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Employee/person records, headcount, team membership and people-operations records permitted to the actor. |
| Context | Organizational role, lifecycle event, staffing objectives, manager ownership, sensitivity and employment policy. |
| Twin suggestion / proposal | Prepare an onboarding/offboarding checklist, staffing review or people-operation task. |
| Seeking approval | Authorized HR/manager owners approve consequential employment, compensation and access actions; sensitive evidence has restricted audiences. |
| Actions after approval | Update the permitted HR record, assign onboarding work or invoke separately authorized access provisioning/revocation. |
| Outcome evidence | Read back HR/access state and confirm each requested effect independently. |
| Continuity and org-memory candidate | Preserve restricted decision history; stage only appropriately scoped and redacted process learning. Private employee detail must not enter general org recall. |

**Composition gap (reconciled on live branch):** HR Work bridge is `humanresources` → `bizops` (personal removed from HR Work). Full employee lifecycle coverage still depends on connected sources; private continuity must not become a broad HR context source without permission.

### 11. Legal

Friendly entry: `legal.spineworkspace.com`. Inspected route domain: `legal`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Legal Workbench | `dashboard` | Route + runtime entry |
| Compliance | `legal-compliance` | Route + runtime entry |
| Contracts | `contracts` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Contracts, clauses, obligations, renewal dates, compliance records and review decisions. |
| Context | Counterparty/account, jurisdiction, authorized legal positions, deadlines, risk posture and signatory authority. |
| Twin suggestion / proposal | Explain an obligation gap; prepare a clause review, renewal task or draft response backed by contract evidence. |
| Seeking approval | Legal owner approves the exact contract/draft version; authorized signatory separately approves execution where required. |
| Actions after approval | Store an approved redline, route a review or invoke the approved contract workflow. |
| Outcome evidence | Read back document version, signature/workflow state and obligation changes; do not infer execution from a sent draft. |
| Continuity and org-memory candidate | Retain restricted contract interpretation and decisions; stage approved clause or compliance learning with source/version references. |

**Composition gap (reconciled on live branch):** Legal Work bridge is `legal` → `procurement` → `bizops`. Dedicated legal routes are the primary lens; procurement/bizops modules retain contract and compliance coverage.

### 12. Support

Friendly entry: `support.spineworkspace.com`. Inspected route domain: `support`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Support Workbench | `dashboard` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Tickets, queue, customer/account context, SLA and escalation records from permitted sources. |
| Context | Severity, business/customer impact, reproducible symptoms, entitlement, prior incidents and response obligations. |
| Twin suggestion / proposal | Prepare a response, escalation, owner reassignment or resolution plan with diagnostic evidence. |
| Seeking approval | Support lead approves consequential escalation/communication and privileged remediation under applicable policy. |
| Actions after approval | Update the ticket, assign/escalate it or send the approved response through the bound capability. |
| Outcome evidence | Read back ticket/assignment/message state; verify actual resolution using evidence beyond status changes. |
| Continuity and org-memory candidate | Retain case history and unresolved commitments; stage a corroborated troubleshooting or knowledge-base candidate. The standalone route currently exposes only Dashboard at the inspected SHA. |

**Composition gap:** the inspected department bridge maps Support to `service`; the standalone `support` route has one Dashboard. User-reported support escalations and ten lean modules belong to the newer working inventory and require branch reconciliation.

### 13. Founder Operations

Friendly entry: `founderops.spineworkspace.com`. Inspected route domain: `founderops`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Founder Overview | `dashboard` | Route + runtime entry |
| Founder Ops | `founder-ops` | Route + runtime entry |
| CEO | `ceo` | Route + runtime entry |
| COO | `coo` | Route + runtime entry |
| Strategy & Leadership | `strategy-leadership` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Strategic objectives, initiatives, decisions, leadership work and cross-functional revenue/finance/operations evidence. |
| Context | Company priorities, goal versions, resource constraints, risks, authority and interdepartmental dependencies. |
| Twin suggestion / proposal | Prepare a priority decision, resource allocation or coordinated cross-team plan and describe the evidence/uncertainty. |
| Seeking approval | Relevant decision owner approves the exact plan; finance/legal/HR/domain approvals remain independently applicable. |
| Actions after approval | Create/assign approved initiatives, record the adopted decision and execute permitted capability-specific actions. |
| Outcome evidence | Read back decisions, assignments and downstream effects; evaluate actual objective/KPI movement separately. |
| Continuity and org-memory candidate | Preserve decision rationale and commitments; stage strategic lessons with outcome evidence and validity limits. |

### 14. Operations

Friendly entry: `ops.spineworkspace.com`. Inspected route domain: `ops`.

| Work row | Exact view ID | Declaration evidence |
|---|---|---|
| Ops Workbench | `dashboard` | Route + runtime entry |
| Systems | `systems` | Route + runtime entry |
| Incidents | `incidents` | Route + runtime entry |
| Vulnerabilities | `vulnerabilities` | Route + runtime entry |
| Certificates | `certificates` | Route + runtime entry |
| Licenses | `licenses` | Route + runtime entry |
| Admin | `admin` | Route + runtime entry |
| Settings | `settings` | Route + runtime entry |
| Data Flow | `data-flow` | Route + runtime entry |

| Operating dimension | Domain requirement / example |
|---|---|
| Truth / source facts | Systems, incidents, vulnerabilities, certificates, licenses, administrative/configuration and data-flow records. |
| Context | Service ownership, customer impact, reliability objectives, change window, risk, dependencies and delegated authority. |
| Twin suggestion / proposal | Prepare incident response, certificate/license renewal or a controlled configuration change. |
| Seeking approval | Operations/change owner approves exact targets, scope, window and rollback/verification criteria for consequential actions. |
| Actions after approval | Assign incident work, run approved remediation or perform the authorized systems/configuration operation. |
| Outcome evidence | Read back the change/incident and observe system health/security evidence against expected effects. |
| Continuity and org-memory candidate | Retain incident/change episode and unresolved risks; stage a supported post-incident learning or runbook revision. |

## Twelve-department mapping extracted from IW

“Native” and “composed” are catalog classifications, not runtime certification.

| Department | L1 domains in the inspected bridge | Catalog coverage |
|---|---|---|
| Founder / Executive | `revops`, `bizops`, `finance` | composed |
| Customer Success | `account-success` | native |
| Sales | `salesops`, `revops` | composed |
| Support | `service` | native |
| Project Management | `bizops`, `product-engineering` | composed |
| Marketing | `marketing` | native |
| Business Operations | `bizops` | native |
| Technology | `product-engineering`, `it-admin` | composed |
| Human Resources | `bizops`, `personal` | composed |
| Finance | `finance` | native |
| Legal | `procurement`, `bizops` | composed |
| Personal | `personal` | native |

## Additional registered domains and aliases

These are part of the extraction, even though they were not in the fifteen-entry business subdomain list. Avoid losing RevOps, Procurement or industry-specific views merely to force a count.

| Domain / alias | Exact registered Work view IDs |
|---|---|
| `it-admin` | `dashboard`, `systems`, `incidents`, `vulnerabilities`, `certificates`, `licenses`, `admin`, `settings`, `data-flow` |
| `leads` | `dashboard` |
| `procurement` | `dashboard`, `vendors`, `orders`, `contracts`, `renewals`, `spend`, `savings`, `spend-insights` |
| `revops` | `dashboard`, `pipeline`, `forecast`, `quota`, `cohorts`, `team`, `metrics`, `analytics`, `pending-review`, `decision-log` |
| `student-teacher` | `dashboard`, `students`, `courses`, `assignments`, `gradebook`, `at-risk` |
| `founder` | `dashboard`, `founder-ops`, `ceo`, `coo`, `strategy-leadership` |
| `product` | `dashboard`, `roadmap`, `features`, `bugs`, `sprints`, `tasks`, `releases`, `feedback`, `analytics`, `architecture`, `data-flow`, `projects` |
| `business-intelligence` | `dashboard`, `business-intelligence`, `metrics`, `data-sources`, `analytics` |
| `campaigns` | `dashboard`, `campaigns`, `email`, `social`, `forms`, `attribution`, `content` |
| `knowledge-management` | `dashboard`, `knowledge-management`, `knowledge` |
| `book-of-records` | `dashboard`, `projects`, `entities`, `decisions`, `audit-trail`, `episodes`, `learnings`, `reconciliation`, `lineage`, `snapshots`, `compliance` |

For these additional lenses, the same view contract and two loops apply. RevOps uses pipeline/forecast/quota evidence and approved forecast decisions; Procurement uses vendor/order/contract evidence and approved purchase/renewal decisions; IT administration uses scoped system/change evidence; industry education views retain role-specific student/course authority. Analytics/knowledge/records views do not gain write authority merely because they aggregate evidence. Where founder/product/campaigns aliases reuse a donor view, preserve distinct route/context identity and actual authorized capability scope.

## Account Success provenance and discrepancies

The founder-supplied Work list contains 32 entries, including Account 360, API Portfolio, CS Decision Log, Product Client, Product Views and Tasks Cards. It remains the requested baseline. Those particular labels are not all directly represented in the inspected Account Success route manifest.

The inspected Account Success manifest has 35 IDs:

`dashboard`, `cs-today`, `cs-accounts-hub`, `cs-account-detail`, `cs-contacts`, `cs-meetings`, `intelligence-center`, `accounts`, `account-master`, `account-health`, `at-risk`, `contacts`, `account-team`, `people-team`, `renewals`, `success-plans`, `risk-matrix`, `risk-register`, `engagement-log`, `meetings`, `initiatives`, `strategic-objectives`, `stakeholder-outcomes`, `business-context`, `projects`, `tasks`, `task-manager`, `documents`, `capabilities`, `platform-health`, `value-streams`, `insights`, `company-growth`, `strategic-account-success`, `calendar`.

The manifest has `cs-accounts-hub`, while the runtime registry declares `csm-accounts-hub`; this is a concrete mismatch at the inspected revision. Other route-only entries need runtime declaration/binding confirmation. Matching a human-facing label to a similar ID is not enough; the exact SSOT → Spine bridge → manifest → registry → donor → adapter → route → Canvas → Twin chain must be checked on the working revision.

Preserve distinct IDs until a keep/redirect/retire decision exists. Do not quietly merge common Tasks with a domain Task Manager, service escalation with technical-account escalation, or a Marketing calendar with the common personal Calendar.

## Where each result belongs

| Result | Durable destination / authority | Future use |
|---|---|---|
| Source record / provider state | Its owning source system; linked source identity and observed projection in Spine | Current context with freshness and provenance |
| Current governed Business Context | Existing canonical context/entity/relationship/Work writers | Authorized human and AI projections |
| Raw interaction and historical episode | Permitted interaction/episodic plane, scoped to audience and retention | Historical recall; cannot override a newer source record |
| Human working continuity | Owner's Personal Contextual Memory | Owner-scoped resumption; explicit consent needed for broader promotion |
| Twin/agent working continuity | AI Continuity Memory scoped to actor/task/session/Work authority | Handoff and model/session resumption; not org truth |
| Proposal, decision, approval, action and verification | Work-linked durable records and evidence/audit lineage | Reconstruct why and how an action happened; retain honest partial/failure states |
| Organizational learning candidate | Governed staging/review plane | Await evidence, audience, exact-version approval and publication |
| Published organizational memory | Governed `org_memory` authority through existing pipeline writers | Permitted future grounding, with provenance, validity and supersession |
| Retrieval/vector/cache copies | Rebuildable indexes/projections of permitted published/current data | Efficient recall; do not become independent authority |

Action approval does not implicitly publish a personal thought, private chat, AI hypothesis or sensitive employee/contract detail. An organization-level memory candidate needs an explicit scope/publication decision. Approved but unpublished candidates must not enter general organizational grounding.

The latest assessment identified exact-version review/publication gaps in the then-inspected memory path. Therefore the publication distinction above is an acceptance requirement, not a claim that the present implementation already enforces it.

## Minimum persistent lineage for the shared loop

Use the existing canonical contract names and extend them only when necessary:

- Identity and scope: tenant, workspace, actor, owner, role/policy envelope, audience/sensitivity and purpose.
- Work and goal lineage: Work ID; entity/source references; objective/goal/KPI references and versions; context bundle/version; commitments and dependencies.
- Proposal: proposal/version/hash; evidence references; capability intent; exact execution payload/targets; expected effects and verification method.
- Approval: approval ID; authorized reviewer; exact plan/hash/version; policy decision; expiry; constraints and applicable context/precondition version.
- Execution: execution/capability-run ID; connection/binding reference; idempotency key; trace/correlation/causation identifiers; attempt and partial effects.
- Observation and reconciliation: independent source readback reference; verification/reconciliation IDs; actual effects; outcome status and remaining work.
- Memory: candidate/version/hash; author; source/evidence/Work references; scope; reviewer; publication record; validity; correction/supersession links.

Do not persist credentials or raw provider secrets in any view, proposal or memory package. Cross-domain handoffs carry bounded Work/context references; each receiving actor must be authorized separately.

## Acceptance obligations per exposed Work row

1. Resolve an authorized actor and Role × Department × Industry × Policy projection.
2. Navigate from the actual sidebar row to its exact view ID; verify SSOT/manifest/registry/bridge agreement.
3. Load the native/domain adapter or explicitly explain a platform-owned destination. Do not hide missing operational depth behind a silent generic fallback.
4. Render linked current source facts, evidence, freshness, goal/KPI versions and missing/conflicting context.
5. Resolve Canvas blocks/signals using the correct Spine manifest ID and the same authorized Work/entity context.
6. Ask Twin or assign bounded Work; obtain an evidence-backed proposal without dispatching its action.
7. Request approval from an authorized reviewer; demonstrate denial, rejection, expiry, edited plan, materially changed context and replay refusal.
8. Execute only the exact approved or explicitly policy-allowed command via the existing capability/governance/Hermes route.
9. Independently observe the source result; distinguish acknowledgment, partial execution, verification and reconciliation.
10. Refresh governed context and both projections. Record actual KPI movement separately from task status.
11. Resume in a new session/model/surface from the same permitted Work, latest context and remaining commitments.
12. Stage an evidenced learning candidate; ensure personal/AI/unpublished material cannot enter organizational grounding.
13. Approve and publish the exact candidate version under audience policy; verify authorized retrieval and correction/supersession behavior.
14. Show missing sources, failed actions, delayed readback, interrupted promotion and unavailable memory honestly and recoverably.

Navigation extraction was performed in this task. Application tests and end-to-end acceptance flows were not executed.

## Sources

- [Pinned route manifest](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/apps/web/components/l1/domain-route-manifest.ts)
- [Pinned runtime registry](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/apps/web/components/l1/domain-view-registry.tsx)
- [Pinned IW department bridge catalog](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/apps/web/components/iw/config/workbench-catalog.ts)
- [UI Doctrine and projection ownership](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/docs/canonical/UI-DOCTRINE.md)
- [Operating model: Work, Twin, governance, reconciliation and memory](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/docs/canonical/01-SPINEWORKSPACE-OPERATING-MODEL.md)
- [Accepted context-plane boundary](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/docs/canonical/adr/ADR-2026-09-30-01-context-planes.md)
- [Context / memory / governance contract](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/docs/canon/01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md)
- [Runtime flows](https://github.com/SpineInnovLabs/spineworkspace-live/blob/61172739a1181219cd33697b312ed857dc5f6618/docs/canon/RUNTIME_FLOWS.md)
- Current-state assessment, 2 October 2026, read from its existing saved artifact. Its findings are tied to `f23c7fd1fd038bb0ee09966d704bf816140b7d38`, not to runtime behavior newly tested here.
- Founder-supplied Account Success sidebar and reported domain-view updates in this conversation.

