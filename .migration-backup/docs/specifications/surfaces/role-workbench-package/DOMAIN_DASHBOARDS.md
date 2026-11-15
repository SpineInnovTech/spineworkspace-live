# SpineWorkspace Domain-Specific Dashboard Definitions

**Date**: 2026-08-23
**Status**: Canonical Definition

---

## Overview

Each role gets the same **16 canonical sections** in their sidebar, but the **Home / Role Brief** (section 01) is unique per domain. The Home dashboard shows role-specific KPIs, signals, tasks, and context that matter to that role.

The key principle: **Every role sees what matters to THEM first.**

---

## 1. FOUNDER — Strategic Command Center

**Primary Entity**: Strategic Objective
**Department**: Executive / Company

### Home / Role Brief KPIs

| KPI             | Source               | Refresh   |
| --------------- | -------------------- | --------- |
| MRR             | Finance → Stripe     | Real-time |
| ARR             | Finance → Stripe     | Real-time |
| Burn Rate       | Finance → QuickBooks | Daily     |
| Runway (months) | Finance → QuickBooks | Daily     |
| Team Size       | HR → BambooHR        | Weekly    |
| NPS             | CS → Delighted       | Weekly    |

### Signals & Alerts

- Revenue trend vs forecast (deviation > 10% = urgent)
- Churn rate spike (> 2% monthly = urgent)
- Funding milestone approaching (runway < 6 months)
- Competitive threat detected (news/media monitoring)
- Department health score drop (any dept < 7/10)

### Priority Tasks

- Board preparation (quarterly)
- Strategic hiring approvals
- Partnership decisions
- Budget reallocation requests
- Product milestone reviews

### Twin Context

- Company health score (composite of all dept scores)
- Department performance comparison
- Market position and competitive landscape
- Cash position and forecast

---

## 2. SALES — Pipeline Command Center

**Primary Entity**: Opportunity
**Department**: Sales

### Home / Role Brief KPIs

| KPI                     | Source                   | Refresh   |
| ----------------------- | ------------------------ | --------- |
| Pipeline Value          | CRM → Salesforce/HubSpot | Real-time |
| Win Rate                | CRM                      | Weekly    |
| Avg Deal Size           | CRM                      | Monthly   |
| Sales Cycle Length      | CRM                      | Monthly   |
| Quota Attainment        | CRM                      | Monthly   |
| Deals Closing This Week | CRM                      | Real-time |

### Signals & Alerts

- Deals at risk (no activity > 7 days)
- Stalled opportunities (stage > 14 days)
- Competitor mentions in deals
- Pricing objections detected
- Forecast variance > 15%

### Priority Tasks

- Follow-ups due today
- Demos scheduled
- Proposals pending approval
- Contract renewals approaching
- Pipeline reviews

### Twin Context

- Pipeline health by stage
- Rep performance comparison
- Territory coverage analysis
- Forecast accuracy trend

---

## 3. MARKETING — Campaign Command Center

**Primary Entity**: Campaign
**Department**: Marketing

### Home / Role Brief KPIs

| KPI             | Source                         | Refresh   |
| --------------- | ------------------------------ | --------- |
| MQLs            | Marketing Automation → HubSpot | Real-time |
| CAC             | Finance + Marketing            | Monthly   |
| LTV             | Finance                        | Monthly   |
| Campaign ROI    | Marketing Automation           | Daily     |
| Brand Sentiment | Social Monitoring              | Daily     |
| Website Traffic | Analytics → GA4                | Real-time |

### Signals & Alerts

- Campaign performance anomaly (spend > 2x return)
- Content engagement spike (viral potential)
- Competitor campaign detected
- Brand mention surge (positive or negative)
- Budget utilization > 80%

### Priority Tasks

- Campaign launches this week
- Content approvals pending
- Budget reviews
- Event planning
- Creative brief reviews

### Twin Context

- Campaign performance by channel
- Lead quality score trends
- Content effectiveness metrics
- Brand health dashboard

---

## 4. CUSTOMER SUCCESS — Account Health Center

**Primary Entity**: Account
**Department**: Customer Success

### Home / Role Brief KPIs

| KPI              | Source            | Refresh   |
| ---------------- | ----------------- | --------- |
| NRR              | Finance → Stripe  | Monthly   |
| Gross Retention  | Finance → Stripe  | Monthly   |
| Health Score Avg | Product Analytics | Real-time |
| CSAT             | Support → Zendesk | Real-time |
| Time to Value    | Product Analytics | Monthly   |
| Renewal Pipeline | CRM               | Real-time |

### Signals & Alerts

- At-risk accounts (health score < 60)
- Renewal deadlines (next 90 days)
- Usage drops (> 30% decline)
- Support escalations from key accounts
- Expansion signal detected

### Priority Tasks

- QBRs scheduled this week
- Renewal conversations
- Onboarding check-ins
- Success plan updates
- Executive business reviews

### Twin Context

- Account health heatmap
- Renewal pipeline by quarter
- Expansion opportunity tracking
- Churn risk prediction

---

## 5. SUPPORT — Ticket Operations Center

**Primary Entity**: Ticket
**Department**: Support

### Home / Role Brief KPIs

| KPI                 | Source              | Refresh   |
| ------------------- | ------------------- | --------- |
| Ticket Volume       | Ticketing → Zendesk | Real-time |
| First Response Time | Ticketing           | Real-time |
| Resolution Time     | Ticketing           | Real-time |
| CSAT                | Ticketing           | Real-time |
| SLA Compliance      | Ticketing           | Real-time |
| Escalation Count    | Ticketing           | Real-time |

### Signals & Alerts

- SLA breach imminent (response > threshold)
- Ticket volume spike (> 2x normal)
- Recurring issue detected (same root cause)
- Customer frustration signal (negative CSAT)
- Agent overload (utilization > 90%)

### Priority Tasks

- Escalations requiring attention
- Knowledge base updates needed
- Process improvement opportunities
- Agent training requests
- Shift coverage gaps

### Twin Context

- Queue health by priority
- Agent performance comparison
- Issue trend analysis
- Customer satisfaction trend

---

## 6. FINANCE — Financial Operations Center

**Primary Entity**: Invoice
**Department**: Finance

### Home / Role Brief KPIs

| KPI                          | Source                  | Refresh |
| ---------------------------- | ----------------------- | ------- |
| Cash Flow                    | Accounting → QuickBooks | Daily   |
| Burn Rate                    | Accounting              | Daily   |
| Runway (months)              | Accounting              | Daily   |
| Revenue Growth               | Accounting              | Monthly |
| Gross Margin                 | Accounting              | Monthly |
| DSO (Days Sales Outstanding) | Accounting              | Monthly |

### Signals & Alerts

- Cash position below threshold
- Expense anomaly detected
- Invoice overdue (> 30 days)
- Budget variance > 10%
- Compliance deadline approaching

### Priority Tasks

- Invoice approvals pending
- Budget reviews
- Audit preparation
- Vendor payments
- Financial report generation

### Twin Context

- Cash position and forecast
- Budget vs actual comparison
- Revenue and expense trends
- Compliance status dashboard

---

## 7. HUMAN RESOURCES — People Operations Center

**Primary Entity**: Employee
**Department**: People / HR

### Home / Role Brief KPIs

| KPI              | Source               | Refresh   |
| ---------------- | -------------------- | --------- |
| Headcount        | HRIS → BambooHR      | Real-time |
| Time to Hire     | ATS → Greenhouse     | Weekly    |
| Attrition Rate   | HRIS                 | Monthly   |
| Engagement Score | Survey → Culture Amp | Quarterly |
| Training Hours   | LMS                  | Monthly   |
| Open Positions   | ATS                  | Real-time |

### Signals & Alerts

- High performer at risk (engagement drop)
- Open position aging (> 45 days)
- Policy violation detected
- Compliance gap identified
- Team conflict escalation

### Priority Tasks

- Interviews scheduled
- Performance reviews due
- Onboarding check-ins
- Policy updates
- Training completions

### Twin Context

- Team health heatmap
- Hiring pipeline status
- Retention risk prediction
- Culture metrics dashboard

---

## 8. LEGAL — Legal Operations Center

**Primary Entity**: Contract
**Department**: Legal / Compliance

### Home / Role Brief KPIs

| KPI                      | Source          | Refresh   |
| ------------------------ | --------------- | --------- |
| Contracts Pending Review | CLM → Ironclad  | Real-time |
| Compliance Score         | Compliance Tool | Weekly    |
| Risk Exposure            | Risk Register   | Monthly   |
| Days to Close            | CLM             | Monthly   |
| Review Cycle Time        | CLM             | Monthly   |
| Policy Compliance        | Compliance Tool | Weekly    |

### Signals & Alerts

- Contract expiration (next 30 days)
- Compliance deadline approaching
- Regulatory change detected
- Dispute/escalation alert
- Risk score increase

### Priority Tasks

- Contract reviews pending
- Policy updates required
- Compliance audits
- Dispute resolution
- Legal research requests

### Twin Context

- Contract pipeline status
- Compliance status dashboard
- Risk register overview
- Legal calendar

---

## 9. BUSINESS OPERATIONS — Operations Command Center

**Primary Entity**: Process
**Department**: Business Operations

### Home / Role Brief KPIs

| KPI                  | Source               | Refresh   |
| -------------------- | -------------------- | --------- |
| Process Efficiency   | Operations Tool      | Weekly    |
| Utilization Rate     | Time Tracking        | Real-time |
| Bottleneck Count     | Operations Tool      | Real-time |
| Project Health Score | Project Management   | Weekly    |
| On-Time Delivery     | Project Management   | Weekly    |
| Cost per Process     | Finance + Operations | Monthly   |

### Signals & Alerts

- Process delay detected (SLA breach)
- Resource conflict (over-allocation)
- Capacity issue (> 85% utilization)
- Quality deviation detected
- Vendor performance issue

### Priority Tasks

- Process improvement initiatives
- Resource allocation decisions
- Capacity planning reviews
- Quality assurance checks
- Vendor management

### Twin Context

- Operational health dashboard
- Resource utilization heatmap
- Process bottleneck analysis
- Project portfolio status

---

## 10. TECHNOLOGY — Engineering Command Center

**Primary Entity**: Service
**Department**: Product / Engineering / IT

### Home / Role Brief KPIs

| KPI                   | Source                 | Refresh   |
| --------------------- | ---------------------- | --------- |
| Deployment Frequency  | CI/CD → GitHub Actions | Real-time |
| Mean Time to Recovery | Monitoring → Datadog   | Real-time |
| Change Failure Rate   | CI/CD                  | Weekly    |
| System Uptime         | Monitoring → Datadog   | Real-time |
| Tech Debt Score       | Code Analysis          | Monthly   |
| Open PRs              | Git → GitHub           | Real-time |

### Signals & Alerts

- System outage detected (uptime < 99.9%)
- Performance degradation (latency > threshold)
- Security vulnerability discovered
- Dependency update required
- Build failure spike

### Priority Tasks

- Code reviews pending
- Deployments scheduled
- Incident response
- Architecture reviews
- Technical debt reduction

### Twin Context

- System health dashboard
- Deployment pipeline status
- Security posture overview
- Technical debt tracker

---

## 11. PROJECT MANAGEMENT — Delivery Command Center

**Primary Entity**: Project
**Department**: Project / Program Management

### Home / Role Brief KPIs

| KPI                  | Source              | Refresh   |
| -------------------- | ------------------- | --------- |
| Sprint Velocity      | Project Mgmt → Jira | Real-time |
| On-Time Completion   | Project Mgmt        | Weekly    |
| Scope Change %       | Project Mgmt        | Monthly   |
| Resource Utilization | Time Tracking       | Real-time |
| Blocker Count        | Project Mgmt        | Real-time |
| Milestone Progress   | Project Mgmt        | Real-time |

### Signals & Alerts

- Sprint at risk (velocity < 80% of average)
- Milestone delay (> 3 days)
- Dependency conflict detected
- Scope creep signal
- Resource bottleneck

### Priority Tasks

- Sprint planning
- Status updates
- Blocker resolution
- Stakeholder communication
- Risk mitigation

### Twin Context

- Project health heatmap
- Team velocity trend
- Risk register
- Stakeholder alignment status

---

## 12. PERSONAL — Personal Productivity Center

**Primary Entity**: Personal Task
**Department**: Personal

### Home / Role Brief KPIs

| KPI             | Source         | Refresh   |
| --------------- | -------------- | --------- |
| Tasks Completed | Task Manager   | Real-time |
| Goals Progress  | Personal Goals | Weekly    |
| Focus Hours     | Calendar       | Daily     |
| Meeting Load    | Calendar       | Real-time |
| Learning Hours  | LMS            | Weekly    |
| Habit Streak    | Habit Tracker  | Daily     |

### Signals & Alerts

- Overdue tasks (> 3 days)
- Goal gap detected (progress < 50%)
- Calendar density (> 6 hours meetings)
- Learning goal at risk
- Habit streak broken

### Priority Tasks

- Personal goals review
- Habit tracking
- Learning plan updates
- Reflection journal
- Skill development

### Twin Context

- Personal productivity dashboard
- Goal alignment status
- Energy management insights
- Growth area recommendations

---

## Sidebar Structure Per Domain

Every role gets the same **16 canonical sections** in their sidebar, but the **Home** section shows role-specific content:

```
┌─────────────────────────────────────┐
│  HOME                               │  ← Role-specific KPIs, signals, tasks
├─────────────────────────────────────┤
│  MY WORK                            │  ← Unified work surface
│    ├─ Inbox                         │
│    ├─ Tasks                         │
│    ├─ Queue                         │
│    ├─ Approvals                     │
│    └─ Notifications                 │
├─────────────────────────────────────┤
│  PORTFOLIO                          │  ← Role-specific primary entity table
│    └─ [Role Portfolio View]         │
├─────────────────────────────────────┤
│  ENTITY 360                         │  ← Full detail page (click-triggered)
├─────────────────────────────────────┤
│  PIPELINE / QUEUE                   │  ← Board view
├─────────────────────────────────────┤
│  TIMELINE                           │  ← Chronological event stream
├─────────────────────────────────────┤
│  CALENDAR                           │  ← Meetings, tasks, milestones
├─────────────────────────────────────┤
│  COMMUNICATIONS                     │  ← All channels
│    ├─ Activity Feed                 │
│    ├─ Email                         │
│    ├─ Calendar                      │
│    ├─ Meetings                      │
│    ├─ Chat                          │
│    ├─ Calls                         │
│    └─ Documents Shared              │
├─────────────────────────────────────┤
│  DOCUMENTS & KNOWLEDGE              │  ← Knowledge management
│    ├─ Notes                         │
│    ├─ Knowledge Base                │
│    └─ Brainstorming                 │
├─────────────────────────────────────┤
│  SIGNALS & RISKS                    │  ← Monitoring & alerts
├─────────────────────────────────────┤
│  APPROVALS                          │  ← Governance queue
├─────────────────────────────────────┤
│  PLANNING CANVAS                    │  ← Editable canvas
├─────────────────────────────────────┤
│  REPORTS & METRICS                  │  ← Dashboards & reporting
├─────────────────────────────────────┤
│  AUTOMATION & PLAYBOOKS             │  ← Workflows & automation
├─────────────────────────────────────┤
│  RECENT WORK                        │  ← Recently viewed/changed
├─────────────────────────────────────┤
│  TWIN DETAIL                        │  ← Click-triggered context panel
└─────────────────────────────────────┘
```

---

## Role-Specific Portfolio Mapping

| Role                | Portfolio Section             | Portfolio View          | Primary Entity      | Key Entities                           |
| ------------------- | ----------------------------- | ----------------------- | ------------------- | -------------------------------------- |
| Founder             | Strategic Objective Portfolio | `work/strategy`         | Strategic Objective | Initiative; KPI; Company Risk          |
| Sales               | Opportunity Portfolio         | `work/sales`            | Opportunity         | Lead; Account; Contact; Pipeline Stage |
| Marketing           | Campaign Portfolio            | `work/marketing`        | Campaign            | Audience; Lead; Content Asset; Channel |
| Customer Success    | Account Portfolio             | `work/customer-success` | Account             | Contact; Health Snapshot; Renewal      |
| Support             | Ticket Portfolio              | `work/support`          | Ticket              | Account; Contact; Incident; SLA        |
| Finance             | Invoice Portfolio             | `work/finance`          | Invoice             | Financial Account; Customer; Vendor    |
| Human Resources     | Employee Portfolio            | `work/hr`               | Employee            | Candidate; Position; Department        |
| Legal               | Contract Portfolio            | `work/legal`            | Contract            | Matter; Clause; Obligation             |
| Business Operations | Process Portfolio             | `work/operations`       | Process             | Workflow; Request; Task                |
| Technology          | Service Portfolio             | `work/engineering`      | Service             | Application; Repository; Pull Request  |
| Project Management  | Project Portfolio             | `work/projects`         | Project             | Program; Milestone; Work Item          |
| Personal            | Personal Task Portfolio       | `personal`              | Personal Task       | Personal Goal; Note; Personal Document |

---

## Implementation Notes

1. **Dynamic Role Resolution**: The `CURRENT_VIEWER` in `lib/projections.ts` must be dynamically resolved from the user's session/auth, not hardcoded to `founder/operations`.

2. **Portfolio Section**: Each role's section.03 is the unique "Entity Database" view that shows the role's primary entity type. This replaces the generic "Entity Database" in the current sidebar.

3. **Twin Detail**: Section 16 is not a sidebar item — it's a click-triggered context panel that opens when the user clicks on any entity or uses the "Ask Twin" action.

4. **Shared Sections**: Sections 01-02 and 04-16 are shared across all roles but may have different entities/flows. The Projection Engine resolves the correct view based on role × department.

5. **Route Convention**: All routes follow the pattern `/{section-slug}` with the Projection Engine resolving the correct view based on the user's role and department.

6. **Home Dashboard**: The Home section (01) is role-specific. Each role's Home dashboard shows:
   - Role-specific KPIs (4-6 metrics)
   - Role-specific signals/alerts (3-5 alerts)
   - Role-specific priority tasks (4-6 tasks)
   - Role-specific Twin context

---

## Next Steps

1. **Resolve dynamic role resolution** — Wire `CURRENT_VIEWER` to Gateway auth/session
2. **Build role-specific Home dashboards** — Replace generic `home-ia-view.tsx` with role-specific components
3. **Add missing routes**:
   - `/timeline` — Standalone TimelineView
   - `/signals` — Standalone SignalsRisksView
   - `/automation` — Standalone AutomationPlaybooksView
4. **Build missing components**:
   - `RoleBriefView` — Role-specific daily briefing
   - `MyWorkView` — Unified cross-cutting work surface
   - `EntityDatabaseView` — Cross-entity-type filterable table (or role-specific portfolio)
   - `TimelineView` — Standalone cross-entity timeline
   - `SignalsRisksView` — Standalone signals section
   - `AutomationPlaybooksView` — Automation + playbook components
5. **Complete dashboard implementations** — Replace stubs with role-specific dashboards
6. **Full registry audit** — Verify all 192 views are wired to renderable components

---

## References

- **Master xlsx**: `SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx`
- **v2.0 Schema**: `SpineWorkspace_Tenant_Linked_Views_v2.0/SpineWorkspace_Tenant_Linked_Views_Schema_v2.0.xlsx`
- **apps/web**: `/Users/nirmal/Github/spineworkspace-live/apps/web/`
