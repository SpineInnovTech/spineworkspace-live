# SpineWorkspace UI Doctrine

The UI is the product. The Spine provides trusted business context. KPIs show
what matters. Signals create attention. Work gives it an owner. Twin helps
prepare the next step. The Workbench makes all of this understandable and
actionable.

```
Business Context → KPIs → Signals → Work → permitted actions
→ verified outcomes → continuity → refreshed Workbench projection
```

The frontend must never become a collection of static dashboards, disconnected
feature pages, direct database views, provider-specific screens, or a generic
chat sidebar. It must be:

```
One stable workspace shell
+ Spine-derived projections
+ KPI-driven attention
+ evidence and freshness
+ accountable Work
+ contextual Twin
+ governed action
+ visible verified outcomes
```

The Founder Canon makes the Human Workbench the primary daily product surface.
Users see the work, evidence, decisions, actions, and results — not the
underlying platform machinery.

## Product topology

```
spineworkspace.com
├── www             Public marketing, product explanation, signup
├── auth            One Access: sign-in, SSO, consent, session recovery
├── app             Canonical Human Workbench (shared shell + Spine projections)
├── platform        Platform control plane for authorized operators
├── admin           Organization and workspace administration
├── onboarding      Workspace setup, source discovery, readiness, hydration
├── connector       Connected Ecosystem operations
├── mcp             Developer/operator MCP registry, diagnostics, tool health
├── marketplace     External plugin/package/capability acquisition
├── founder | sales | marketing | finance | product | engineering |
│   account-success | technical-account-success | business-intelligence |
│   campaigns | knowledge-management | revops | support | ops
│                   Friendly projection entry routes
```

### Domain entry and shared views (founder direction, 2026-10-27)

The product site exposes Home, Platform, Product, Solutions and Features. The
Solutions directory opens each domain's subdomain, which shows its features,
Workbench preview and sign-in/signup entry. Domain intent continues through
authentication and onboarding into the work profile and contextual Twin UI.
Do not ask the user to select the same role or domain again. A hostname selects
presentation; verified membership still determines access.

Domain-specific changes belong to that domain. Shared views are intentional
and may flow in any direction: Sales or Campaigns views can appear in Account
Success, and Account Success views can appear elsewhere. Preserve existing
sharing. Expansion of cross-department views is a later stage, not a prerequisite
for the current marketing/onboarding work.

For a domain-specific change, identify its consuming views and test the affected
domain. For a shared view, shell or contract change, explicitly identify the
participating domains and check each affected composition. Keep domain-specific
behavior in that domain's adapter/configuration; sharing must preserve the current
projection, tenant, workspace, principal and policy context. Do not equate code
reuse or view availability with a new permission grant.

### Rule for every work subdomain

A subdomain is a route to a default Workbench projection. It is NOT a separate
application, identity system, database, connector estate, Twin, or
authorization domain.

```
sales.spineworkspace.com           → app.spineworkspace.com/work/sales
account-success.spineworkspace.com → app.spineworkspace.com/work/account-success
founder.spineworkspace.com         → app.spineworkspace.com/work/founder
```

Every domain route shares: One Access + one platform + one governed connected
ecosystem + one Business Context Spine + one KPI contract + one projection API

- one capability-resolution path + one governance/approval path + one
  verification and continuity model. The subdomain determines the initial lens.
  Business Context, policy, entitlement, and current Work determine what the user
  can actually see and do.

## Fixed sidebar — locked statement

> **The SpineWorkspace sidebar is fixed.**
>
> Home, Work, Communications, and Personal are common workspace surfaces
> for every authorized user.
>
> My Work, inside the Work group, is the projection entry. It expands through
> `apps/web/components/l1` as an authorized, Spine-derived domain projection
> resolved by Role × Department × Industry × Workspace Policy and current
> work/entity context. Inbox, Tasks, Queue, Approvals, Notifications,
> Recent Work, and Favorites stay universal siblings. They are not domain views.
>
> Platform is a shared capability layer supplied by `apps/platform`.
> Connected Ecosystem is a Platform subsection.
>
> Administration is permission-aware organization and workspace control.
> Plan & Usage is an Administration subsection.
>
> The sidebar does not change its primary structure by domain. Only the
> views under My Work change. Twin is a contextual action inside a view,
> not a sidebar item. Goals, KPIs, agents, and the Spine fabric are not
> universal sidebar entries.
>
> The Platform Console is the same kind of stable shell. Tenant, workspace,
> account, and work change the context and the permitted controls. They do
> not replace the sidebar or the page frame. Vercel is the interaction
> quality bar for that console, not the architecture. ADR-2026-11-13-02.

Personal belongs to the user's separate personal-context and continuity
boundary. It must not silently become Business Context.

The browser renders only authorized projections. It never owns Business
Context, provider credentials, raw connections, KPI computation, signal
generation, governance decisions, or external execution authority.

"Fixed" means the navigation grammar is fixed — not that every item is visible
to every person. It is:

```
Fixed shell
+ permission-aware visibility
+ entitlement-aware access
+ dynamic content inside the selected surface
```

## Canonical sidebar

```
SPINEWORKSPACE
│
├── Home
│
├── Work
│   ├── My Work
│   │   └── Domain views from the projection
│   │       (Role × Department × Industry × context)
│   ├── Inbox
│   ├── Tasks
│   ├── My Queue
│   ├── Approvals
│   ├── Notifications
│   ├── Recent Work
│   └── Favorites
│
├── Communications
│   ├── Activity Feed          operational and domain activity
│   ├── Email
│   ├── Calendar
│   ├── Meetings
│   ├── Chat
│   ├── Calls
│   └── Documents Shared
│
├── Personal
│   ├── Notes
│   ├── Knowledge Base
│   ├── Brainstorming Sessions
│   └── My Activity            the signed-in person's own history
│
├── Platform
│   ├── Ecosystem
│   │   ├── Integration Manager
│   │   ├── Connected Ecosystem
│   │   ├── Activation Hub
│   │   ├── Capability Manager
│   │   ├── MCP Pool
│   │   └── AI Models
│   ├── Spine
│   │   ├── Knowledge
│   │   └── Memory & Continuity
│   └── Runtime
│       ├── Automation
│       ├── Pipelines
│       ├── Governance
│       └── Observability
│
└── Administration
    ├── Organization
    │   ├── Organizations
    │   ├── Users
    │   ├── Roles
    │   └── Permissions
    └── Controls
        ├── Audit
        ├── Billing
        ├── Deployments
        ├── API Keys
        ├── Security
        ├── Admin
        ├── Paywall
        └── Plan & Usage
```

**Naming note:** use `Connected Ecosystem`, not `Connector Marketplace`, for the
sidebar item. `marketplace.spineworkspace.com` remains the common acquisition
host. "Marketplace" is an external plugin/package acquisition surface. Inside
the Workbench the user needs to understand what information and actions are
already available through approved tools — not shop for connectors. The
workspace receives only permitted projections of connected systems; it does
not own raw credentials or replace those systems.

Admin and Paywall sit in Administration beside Plan & Usage. Paywall opens
the plan-usage ledger.

**Founder hosts:** external Work hosts include `businessops` and `service`
(aliases of operations and support) plus `support` and `ops`. `brandstore`
is founder-internal and still routes as a Work projection. `admin` is the
common control host and the internal administration console.

## Fixed versus projected — ownership

| Sidebar area   | Fixed or dynamic? | Primary owner            | What it means                                          |
| -------------- | ----------------- | ------------------------ | ------------------------------------------------------ |
| Home           | Fixed             | Shared Workspace         | Cross-domain personal operational context              |
| Work           | Fixed group       | Shared Workspace         | My Work plus the universal work primitives             |
| My Work        | **Dynamic**       | `apps/web/components/l1` | Role/domain/industry projection for this subdomain     |
| Communications | Fixed             | Shared Workspace         | Activity Feed is operational activity, not personal history |
| Personal       | Fixed             | Personal area            | My Activity is the signed-in person's own history      |
| Platform       | Fixed, role-gated | `apps/platform`          | Shared runtime/control-plane capabilities              |
| Administration | Fixed, role-gated | Admin platform surface   | Organization, access, billing, security, governance    |

### Visibility by audience

| Audience                    | Primary sidebar                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| Normal workspace user       | Home, My Work, Communications, Personal, Work                                                   |
| Team lead / manager         | + shared Work views, lightweight Connected Ecosystem                                            |
| Workspace owner             | + Connected Ecosystem, Workspace Setup, Plan & Usage                                            |
| Customer administrator      | + Organization, users, roles, access, billing, audit, security                                  |
| Technical/platform operator | + Integrations, capabilities, MCP, AI models, pipelines, governance, observability, deployments |

A normal CSM never navigates through MCP Pool, AI Models, Pipelines, deployment
controls, or API keys to do customer work. Platform machinery stays invisible.

## Work is the adaptive center

Only the views under My Work change by domain. My Work is not a list of
Goals, KPIs, or agents. It is the entry to
`apps/web/components/l1`, the Layer-1 domain-view and projection runtime.

```
Effective Workbench projection
= role × department × industry × workspace policy × current Work
× Business Context × KPI requirements × active signals
× connected-source coverage × freshness and quality
× authorized capabilities × user preferences
× subdomain / entry route × active entity × authority envelope
```

### The true Work runtime

```
User selects My Work
→ L1 projection route resolver
→ resolve role + department + industry + workspace policy
→ resolve current Work / entity / subdomain context
→ compose authorized Business Context
→ load relevant KPIs, signals, Work, evidence, freshness, coverage
→ resolve permitted capabilities and approval posture
→ provide Twin with the same scoped context
→ render registered domain view
```

The result is not a static page — it is a complete domain operating
environment: domain Business Context + domain KPIs + signals and attention +
Entity 360 records + current Work and commitments + tables, boards, timelines,
calendars, and canvases + evidence/provenance/freshness + available/restricted
actions + Twin recommendations + invisible skills, agents, and workflows +
governance/approval states + action outcome and verification status +
continuity.

### What `l1/` owns

`apps/web/components/l1/` owns the frontend domain-projection rendering system:
domain route/view registration, domain-view manifests, domain-view shell
composition, projection-aware rendering, View 1…N layouts, Entity 360 views,
KPI/signal/Work/evidence/action composition, contextual Twin placement, and
domain-specific visual configuration.

It does **not** own: canonical Business Context truth, KPI calculation, signal
generation, Work persistence, raw provider connections, credentials,
authorization decisions, capability resolution, approval decisions, pipeline
execution, or direct database queries.

```
Spine / Business Context / KPI / Signal / Work
→ authorized projection pipeline
→ WorkbenchProjection
→ apps/web/components/l1
→ human intent
→ governed action request
→ platform capability / governance / execution
→ verified outcome
→ refreshed projection
```

### What Platform owns

`apps/platform` provides the shared operational and control-plane capabilities,
common across all Work domains and subdomains. It owns Integration Manager,
Connected Ecosystem, Activation Hub, Capability Manager, MCP Pool, AI Models,
Knowledge, Memory & Continuity, Automation, Pipelines, Governance, and
Observability. Platform does not replace the L1 Work surface — it makes it
possible: **Platform provides capabilities; L1 Work uses the permitted
capabilities in the context of real work.** Platform runtime components create
the workspace but are not the workspace itself.

### What Personal owns

`Personal` is common in the sidebar but is neither shared organizational truth
nor a domain projection — it is the user's own working context (Notes,
Knowledge Base, Brainstorming Sessions, Activity). Each item has a separate
ownership and promotion rule: personal content becomes organizational truth only
through deliberate, governed sharing/promotion. This preserves the canonical
distinction — **user thought ≠ AI inference ≠ organizational truth.** Personal
continuity must not leak into Business Context merely because it is visible in
the same Workbench shell.

Role projection examples (same Spine, role-aware projections — not separate
products):

| Entry lens      | Default Work views                                             | Core question                                          |
| --------------- | -------------------------------------------------------------- | ------------------------------------------------------ |
| Founder         | Priorities, revenue/cash, account risks, decisions, blockers   | "What needs my attention to move the company forward?" |
| Sales           | Pipeline, deals, forecast, outreach, deal rooms, at-risk opps  | "What needs to happen to win and grow revenue?"        |
| Account Success | Health, renewals, commitments, escalations, QBR prep, plans    | "Which customers need attention and what next?"        |
| Technical AS    | Adoption, architecture, incidents, integrations, blockers      | "What technical issues affect customer outcomes?"      |
| Finance         | Invoices, collections, revenue, payment calendar, approvals    | "What financial risk/opportunity needs action?"        |
| Product         | Roadmap, feedback, delivery priorities, signals, decisions     | "What should we build or change next?"                 |
| Engineering     | Projects, sprint, releases, incidents, bugs, decisions         | "What is blocked, at risk, or ready to ship?"          |
| Marketing       | Campaigns, content calendar, attribution, demand, lead quality | "What is creating demand and where to invest?"         |
| RevOps          | Funnel health, process issues, handoffs, routing, hygiene      | "Where is the revenue system leaking or slowing?"      |
| Support         | Ticket queue, SLA risk, escalations, knowledge gaps            | "Which customers or issues need action now?"           |
| Operations      | Initiatives, dependencies, risks, delivery health              | "What is blocking progress across the business?"       |
| Business Intel  | KPI trends, drivers, cross-domain analysis, reports            | "What is changing and why?"                            |

## The projection contract

Every important screen renders from a canonical `WorkbenchProjection`
(`packages/contracts/src/projections/workbench-projection.ts`), not from
multiple component-specific API calls or direct raw-table queries.

```
Spine → Context Compiler / Projection Engine → WorkbenchProjection
→ shared app shell → role/work-aware components → human intent
→ governed action path
```

The frontend receives a compiled representation of what the user is allowed to
understand and do. It does not independently assemble data from CRM, support,
finance, Slack, policy, tasks, actions, and permissions.

## Standard Workbench anatomy

Every Work view uses the same layout grammar:

```
┌─────────────────────────────────────────────────────────────┐
│ Context header  — title · scope · owner · freshness · coverage│
├─────────────────────────────────────────────────────────────┤
│ KPI / pulse strip — 3–5 context-aware KPIs, status + why      │
├──────────────────────────────────┬──────────────────────────┤
│ Main operational surface         │ Twin                     │
│ Table · Board · Timeline · Canvas│ What changed             │
│ Signals · Work · evidence        │ Why it matters           │
│                                  │ Prepared next step       │
│                                  │ Review / approval        │
├──────────────────────────────────┴──────────────────────────┤
│ Contextual action bar                                        │
│ Add update · Understand this · Review decisions · Take action │
└─────────────────────────────────────────────────────────────┘
```

Every KPI supports the full journey: status → why → evidence/freshness →
missing/restricted/stale context → signal → Work → owner → next step →
proposed/approved action → execution → verification. A KPI card is not a metric
tile; it is an entry point into a decision and work loop.

## Keep OODA internal

OODA structures the runtime, not the UI vocabulary.

| Runtime stage | User-facing language            |
| ------------- | ------------------------------- |
| Observe       | Add update / Capture note       |
| Orient        | Understand this / Ask Twin      |
| Decide        | Review decisions / Approvals    |
| Act           | Take action / Prepare next step |

The user experiences: What changed? Why does it matter? What needs my
attention? What should happen next? What is waiting for my review? Did the
action work? They are never asked to understand agent runs, model routes,
pipelines, capability resolution, or OODA invocation mechanics.

## Vision-enabled UI quality system

Vision-capable models are a formal part of product design and release
validation, not an occasional design helper. The full quality loop, reviewer
ensemble, visual contract, screenshot matrix, review prompt, five-minute
usability test, and release gate are implemented under `tests/visual/`.

A Workbench screen is ready only when: the projection schema validates AND all
fixture states render AND live backend data conforms to the same projection
schema AND component and E2E tests pass AND screenshot regression baselines are
approved AND accessibility checks pass AND vision review has no open blocking
issue AND a human completes the five-minute workflow test AND the screen clearly
distinguishes proposed / awaiting approval / executing / provider acknowledged /
verified / unresolved.

See `tests/visual/README.md` for the full workflow and
`packages/contracts/src/projections/visual-contract.ts` for the
`WorkbenchVisualContract`.

## Canonical UI/UX reference guide

SpineWorkspace V1 has a canonical UI/UX reference guide alongside the architecture and feature-to-service mapping: [`UI-UX-REFERENCE-GUIDE.md`](UI-UX-REFERENCE-GUIDE.md).

Borrow proven interaction patterns without turning SpineWorkspace into a clone:

- **UI Bakery** (https://uibakery.io) — Application Mode: enterprise tables, filters, forms, dashboards, detail panels, compact layouts.
- **Coda** (https://coda.io) — Canvas Mode: editable documents, pages/subpages, connected tables, comments, collaborative blocks, autosave.
- **Linear** (https://linear.app) — Workbench shell and navigation: keyboard-driven navigation, work queues, status workflows, responsive panels, dense hierarchy.
- **Superhuman** (https://superhuman.com) — Document experience: polished editing, collaboration, contextual workflows.

| SpineWorkspace capability            | Reference                                     |
| ------------------------------------ | --------------------------------------------- |
| Workbench shell and navigation       | Linear                                        |
| Structured Application Mode          | UI Bakery                                     |
| Editable Canvas Mode                 | Coda                                          |
| Document editing and collaboration   | Superhuman Docs                               |
| Entity relationships and context     | SpineWorkspace's own Spine Fabric contracts   |
| Twin and contextual proposals        | SpineWorkspace's own architecture             |
| Governance and approval execution    | Existing Hermes/governance contracts          |
| Memory classification and continuity | Existing Spine Fabric and memory architecture |

Primary references: **UI Bakery and Coda**. Supporting: **Linear and Superhuman**.

Developer execution rule: **One Workbench → Authorized Domain → Application / Canvas → One Twin → Governed Execution.** Maintain the **ice-blue, blue, navy and white** visual system. Use `apps/web`, design-system packages, projection contracts, Configuration Fabric and governance services. Do not create separate applications for Canvas, Application Mode, Twin or individual domains. Build functional interactions with real backend data — no decorative tables, nonfunctional controls or simulated success states. For each screen, compare navigation, density, readability, responsiveness, editing, loading states and error handling against the relevant reference.

Completion criterion: SpineWorkspace feels as coherent and usable as a mature enterprise product while preserving its unique business-context, memory, Twin and governance capabilities.

## Final operating principle

The Spine provides trusted business context. KPIs identify what matters.
Signals create attention. Work gives attention an owner. The projection
contract turns this into a coherent screen. The design system keeps the
workspace familiar. Vision models inspect whether the screen communicates
clearly. Automated tests prove behavior. Humans validate that the work feels
natural.

The Workbench must not merely render the Spine. It must make the right work,
evidence, decision, and next step obvious.
