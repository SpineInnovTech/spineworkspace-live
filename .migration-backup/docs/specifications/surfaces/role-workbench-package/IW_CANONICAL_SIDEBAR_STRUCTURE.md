# SpineWorkspace — Canonical Sidebar Structure for All Sub Domains

**Date**: 2026-08-23
**Status**: FROZEN — Canonical Definition

---

## Overview

This document defines the **canonical sidebar structure** for every SpineWorkspace sub domain. Every role gets the same common sidebar structure, but the **Work** section is role-specific with unique views, skills, workflows, and agent capabilities.

The sidebar is the single surface through which every user interacts with SpineWorkspace. There are no L1/L2/L4/L7 layers in the UI — only **Operational** sections and **Platform** sections.

---

## IW — Common Sidebar Structure (All Sub Domains)

```
┌─────────────────────────────────────────────────────────────┐
│  HOME                                                       │
│  └─ Role-specific dashboard (KPIs, signals, tasks, context) │
├─────────────────────────────────────────────────────────────┤
│  MY WORK                                                    │
│  ├─ Inbox                                                   │
│  ├─ Tasks                                                   │
│  ├─ My Queue                                                │
│  ├─ Approvals                                               │
│  └─ Notifications                                           │
├─────────────────────────────────────────────────────────────┤
│  RECENT WORK                                                │
├─────────────────────────────────────────────────────────────┤
│  FAVORITES                                                  │
├─────────────────────────────────────────────────────────────┤
│  COMMUNICATIONS                                             │
│  ├─ Activity Feed                                           │
│  ├─ Email                                                   │
│  ├─ Calendar                                                │
│  ├─ Meetings                                                │
│  ├─ Chat                                                    │
│  ├─ Calls                                                   │
│  └─ Documents Shared                                        │
├─────────────────────────────────────────────────────────────┤
│  PERSONAL                                                   │
│  ├─ Notes                                                   │
│  ├─ Knowledge Base                                          │
│  ├─ Brainstorming Sessions                                  │
│  └─ Activity                                                │
├─────────────────────────────────────────────────────────────┤
│  WORK — Route Based on Role × Department × Industry         │
│  └─ [Role-Specific Views, Skills, Workflows, Agents]        │
├─────────────────────────────────────────────────────────────┤
│  PLATFORM                                                   │
│  ├─ Integration Manager                                     │
│  ├─ Connector Marketplace                                   │
│  ├─ Activation Hub                                          │
│  ├─ Capability Manager                                      │
│  ├─ MCP Pool                                                │
│  ├─ AI Models                                               │
│  ├─ Knowledge                                               │
│  ├─ Memory & Continuity                                     │
│  ├─ Automation                                              │
│  ├─ Pipelines                                               │
│  ├─ Governance                                              │
│  └─ Observability                                           │
├─────────────────────────────────────────────────────────────┤
│  ADMINISTRATION                                             │
│  ├─ Organizations                                           │
│  ├─ Users                                                   │
│  ├─ Roles                                                   │
│  ├─ Permissions                                             │
│  ├─ Audit                                                   │
│  ├─ Billing                                                 │
│  ├─ Deployments                                             │
│  ├─ API Keys                                                │
│  └─ Security                                                │
├─────────────────────────────────────────────────────────────┤
│  ADMIN                                                      │
│  └─ Paywall                                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## HOME — Role-Specific Dashboard

The Home section is unique per role. Each role's Home dashboard shows:

- **KPIs** (4-6 metrics) — The metrics that matter most to that role
- **Signals & Alerts** (3-5 alerts) — What's urgent for that role
- **Priority Tasks** (4-6 tasks) — What needs attention
- **Twin Context** — What the Twin should be tracking

### Role-Specific KPIs

| Role                | KPI 1              | KPI 2            | KPI 3           | KPI 4          | KPI 5            | KPI 6             |
| ------------------- | ------------------ | ---------------- | --------------- | -------------- | ---------------- | ----------------- |
| Founder             | MRR                | ARR              | Burn Rate       | Runway         | Team Size        | NPS               |
| Sales               | Pipeline Value     | Win Rate         | Avg Deal Size   | Cycle Length   | Quota Attainment | Deals Closing     |
| Marketing           | MQLs               | CAC              | LTV             | Campaign ROI   | Brand Sentiment  | Website Traffic   |
| Customer Success    | NRR                | Gross Retention  | Health Score    | CSAT           | Time to Value    | Renewal Pipeline  |
| Support             | Ticket Volume      | First Response   | Resolution Time | CSAT           | SLA Compliance   | Escalations       |
| Finance             | Cash Flow          | Burn Rate        | Runway          | Revenue Growth | Gross Margin     | DSO               |
| Human Resources     | Headcount          | Time to Hire     | Attrition       | Engagement     | Training Hours   | Open Positions    |
| Legal               | Contracts Pending  | Compliance Score | Risk Exposure   | Days to Close  | Review Cycle     | Policy Compliance |
| Business Operations | Process Efficiency | Utilization      | Bottlenecks     | Project Health | On-Time Delivery | Cost per Process  |
| Technology          | Deploy Frequency   | MTTR             | Change Failure  | Uptime         | Tech Debt        | Open PRs          |
| Project Management  | Sprint Velocity    | On-Time          | Scope Change    | Utilization    | Blockers         | Milestones        |
| Personal            | Tasks Done         | Goals Progress   | Focus Hours     | Meeting Load   | Learning Hours   | Habit Streak      |

---

## WORK — Role-Specific Domain Views

The Work section is unique per role. Each role gets **role-specific views, skills, workflows, and agents** that make up their domain work surface.

The Work section follows this pattern for every role:

- **Views** — Table, Board, Dashboard, Canvas, Feed views over Spine entities
- **Skills** — Domain-specific capabilities the user can invoke
- **Workflows** — Automated multi-step processes the user can trigger
- **Agents** — AI agents that assist with domain-specific tasks

---

### 1. FOUNDER — Strategic Command Center

**Primary Entity**: Strategic Objective
**Department**: Executive / Company

#### Views

| #   | View Name                     | UI Pattern | Primary Entities                                   | Description                                       |
| --- | ----------------------------- | ---------- | -------------------------------------------------- | ------------------------------------------------- |
| 1   | Strategic Objective Portfolio | Table      | Strategic Objective; Initiative; KPI; Company Risk | Track all strategic objectives and their progress |
| 2   | Initiative Tracker            | Table      | Initiative; Task; Milestone; Resource              | Monitor initiative execution and milestones       |
| 3   | KPI Dashboard                 | Dashboard  | KPI; Metric; Forecast; Summary                     | Company-wide KPI monitoring and trends            |
| 4   | Department Health Matrix      | Dashboard  | Department; Team; Metric; Health Score             | Cross-department health comparison                |
| 5   | Company Risk Register         | Table      | Risk; Mitigation; Owner; Status                    | Track and manage company-wide risks               |
| 6   | Board Update Builder          | Canvas     | Board Update; KPI; Decision; Timeline              | Build and manage board meeting materials          |
| 7   | Partnership Pipeline          | Board      | Partnership; Status; Value; Owner                  | Track partnership opportunities and status        |
| 8   | Hiring Plan Tracker           | Table      | Position; Department; Budget; Timeline             | Monitor hiring plan execution                     |
| 9   | Cash Position Monitor         | Dashboard  | Cash Position; Forecast; Burn Rate; Runway         | Real-time cash position and forecast              |
| 10  | Competitive Intelligence Feed | Feed       | Competitor; Market Signal; News; Threat            | Monitor competitive landscape                     |

#### Skills

| Skill                  | Description                                        | Trigger                       |
| ---------------------- | -------------------------------------------------- | ----------------------------- |
| Strategic Planning     | Generate strategic plans from OKRs and market data | "Plan strategy for Q4"        |
| Board Preparation      | Auto-generate board meeting materials from KPIs    | "Prepare board deck"          |
| Partnership Evaluation | Score and rank partnership opportunities           | "Evaluate partnership with X" |
| Budget Allocation      | Optimize budget across departments                 | "Allocate Q3 budget"          |
| Hiring Decisions       | Analyze hiring needs and make recommendations      | "Should we hire a VP Sales?"  |

#### Workflows

| Workflow           | Steps                                                                            | Trigger            |
| ------------------ | -------------------------------------------------------------------------------- | ------------------ |
| Board Meeting Prep | 1. Gather KPIs 2. Generate slides 3. Draft narrative 4. Route for approval       | Quarterly          |
| Quarterly Planning | 1. Review OKRs 2. Set priorities 3. Allocate resources 4. Communicate plan       | Quarterly          |
| Partnership Review | 1. Score opportunity 2. Assess fit 3. Draft terms 4. Route for approval          | On new partnership |
| Budget Approval    | 1. Gather requests 2. Analyze ROI 3. Recommend allocation 4. Route for approval  | Monthly            |
| Strategic Decision | 1. Gather context 2. Analyze options 3. Model outcomes 4. Present recommendation | On demand          |

#### Agents

| Agent          | Role                | Capabilities                                            |
| -------------- | ------------------- | ------------------------------------------------------- |
| Strategy Agent | Strategic Planning  | OKR tracking, market analysis, competitive intel        |
| Board Agent    | Board Preparation   | Deck generation, narrative drafting, KPI summarization  |
| Finance Agent  | Financial Oversight | Cash monitoring, burn rate analysis, runway forecasting |
| HR Agent       | Talent Strategy     | Hiring planning, org design, culture monitoring         |

---

### 2. SALES — Pipeline Command Center

**Primary Entity**: Opportunity
**Department**: Sales

#### Views

| #   | View Name             | UI Pattern | Primary Entities                      | Description                                 |
| --- | --------------------- | ---------- | ------------------------------------- | ------------------------------------------- |
| 1   | Opportunity Pipeline  | Board      | Opportunity; Stage; Amount; Owner     | Visual pipeline of all deals by stage       |
| 2   | Lead Database         | Table      | Lead; Source; Score; Status           | Manage and score incoming leads             |
| 3   | Account Directory     | Table      | Account; Industry; Revenue; Health    | Browse and manage all accounts              |
| 4   | Contact Manager       | Table      | Contact; Role; Account; Last Activity | Manage all contacts and relationships       |
| 5   | Sales Activity Log    | Feed       | Activity; Type; Date; Outcome         | Track all sales activities and touchpoints  |
| 6   | Quote Builder         | Canvas     | Quote; Product; Price; Terms          | Build and manage sales quotes               |
| 7   | Proposal Tracker      | Board      | Proposal; Status; Value; Owner        | Track proposal status and outcomes          |
| 8   | Forecast Dashboard    | Dashboard  | Forecast; Quota; Attainment; Trend    | Sales forecasting and quota tracking        |
| 9   | Territory Map         | Canvas     | Territory; Rep; Target; Actual        | Visual territory assignment and performance |
| 10  | Competitor Intel Feed | Feed       | Competitor; Deal; Threat; Counter     | Track competitive mentions in deals         |

#### Skills

| Skill                  | Description                                        | Trigger                   |
| ---------------------- | -------------------------------------------------- | ------------------------- |
| Pipeline Management    | Analyze pipeline health and recommend actions      | "Review pipeline health"  |
| Deal Qualification     | Score and qualify deals based on criteria          | "Qualify this deal"       |
| Proposal Writing       | Auto-generate proposals from templates and context | "Write proposal for X"    |
| Forecast Accuracy      | Analyze forecast variance and improve accuracy     | "Check forecast accuracy" |
| Territory Optimization | Optimize territory assignments for coverage        | "Optimize territories"    |

#### Workflows

| Workflow             | Steps                                                                          | Trigger                |
| -------------------- | ------------------------------------------------------------------------------ | ---------------------- |
| Deal Progression     | 1. Qualify 2. Demo 3. Proposal 4. Negotiate 5. Close                           | On new deal            |
| Proposal Approval    | 1. Draft proposal 2. Review 3. Route for approval 4. Send                      | On proposal request    |
| Contract Renewal     | 1. Identify renewal 2. Assess risk 3. Prepare terms 4. Route for approval      | 90 days before renewal |
| Pipeline Review      | 1. Gather pipeline data 2. Analyze trends 3. Identify risks 4. Generate report | Weekly                 |
| Territory Assignment | 1. Analyze coverage 2. Balance workload 3. Assign territories 4. Communicate   | Quarterly              |

#### Agents

| Agent          | Role                | Capabilities                                                   |
| -------------- | ------------------- | -------------------------------------------------------------- |
| Pipeline Agent | Pipeline Management | Stage analysis, risk identification, recommendation            |
| Deal Agent     | Deal Qualification  | Lead scoring, qualification criteria, next-step recommendation |
| Proposal Agent | Proposal Generation | Template selection, content generation, pricing optimization   |
| Forecast Agent | Forecasting         | Trend analysis, variance detection, accuracy improvement       |

---

### 3. MARKETING — Campaign Command Center

**Primary Entity**: Campaign
**Department**: Marketing

#### Views

| #   | View Name              | UI Pattern | Primary Entities                    | Description                            |
| --- | ---------------------- | ---------- | ----------------------------------- | -------------------------------------- |
| 1   | Campaign Dashboard     | Dashboard  | Campaign; Performance; ROI; Status  | Monitor all campaigns and performance  |
| 2   | Audience Segments      | Table      | Segment; Size; Criteria; Growth     | Manage audience segments and targeting |
| 3   | Content Library        | Table      | Content; Type; Status; Performance  | Manage all content assets              |
| 4   | Channel Performance    | Dashboard  | Channel; Traffic; Conversion; Cost  | Track performance by marketing channel |
| 5   | Lead Scoring Matrix    | Table      | Lead; Score; Source; Conversion     | Score and rank incoming leads          |
| 6   | Budget Tracker         | Table      | Budget; Spend; Remaining; Forecast  | Track marketing budget utilization     |
| 7   | Creative Brief Builder | Canvas     | Brief; Creative; Timeline; Approval | Build and manage creative briefs       |
| 8   | Brand Asset Library    | Table      | Asset; Type; Usage; Compliance      | Manage brand assets and guidelines     |
| 9   | Website Analytics      | Dashboard  | Traffic; Bounce; Conversion; Pages  | Monitor website performance            |
| 10  | Social Listening Feed  | Feed       | Mention; Sentiment; Source; Reach   | Monitor social media mentions          |

#### Skills

| Skill                 | Description                                   | Trigger                     |
| --------------------- | --------------------------------------------- | --------------------------- |
| Campaign Optimization | Optimize campaign performance across channels | "Optimize campaign X"       |
| Content Strategy      | Generate content strategy from audience data  | "Create content strategy"   |
| Budget Optimization   | Optimize marketing spend across channels      | "Optimize marketing budget" |
| Lead Scoring          | Score and prioritize leads based on behavior  | "Score new leads"           |
| Brand Monitoring      | Monitor brand sentiment and mentions          | "Check brand sentiment"     |

#### Workflows

| Workflow         | Steps                                                                              | Trigger            |
| ---------------- | ---------------------------------------------------------------------------------- | ------------------ |
| Campaign Launch  | 1. Define audience 2. Create content 3. Set budget 4. Launch 5. Monitor            | On new campaign    |
| Content Approval | 1. Draft content 2. Review 3. Approve 4. Publish 5. Track                          | On content request |
| Budget Review    | 1. Gather spend data 2. Analyze ROI 3. Recommend adjustments 4. Route for approval | Monthly            |
| Brand Guidelines | 1. Define guidelines 2. Create assets 3. Distribute 4. Monitor compliance          | Quarterly          |
| Event Planning   | 1. Define objectives 2. Budget 3. Execute 4. Measure ROI                           | On event request   |

#### Agents

| Agent           | Role                | Capabilities                                       |
| --------------- | ------------------- | -------------------------------------------------- |
| Campaign Agent  | Campaign Management | Performance analysis, optimization recommendations |
| Content Agent   | Content Strategy    | Content generation, strategy recommendations       |
| Brand Agent     | Brand Management    | Sentiment monitoring, guideline enforcement        |
| Analytics Agent | Marketing Analytics | Data analysis, insight generation, reporting       |

---

### 4. CUSTOMER SUCCESS — Account Health Center

**Primary Entity**: Account
**Department**: Customer Success

#### Views

| #   | View Name                   | UI Pattern | Primary Entities                       | Description                        |
| --- | --------------------------- | ---------- | -------------------------------------- | ---------------------------------- |
| 1   | Account Health Dashboard    | Dashboard  | Account; Health Score; Risk; Trend     | Monitor account health and risk    |
| 2   | Renewal Pipeline            | Board      | Renewal; Date; Value; Risk             | Track upcoming renewals            |
| 3   | Success Plan Builder        | Canvas     | Success Plan; Goal; Milestone; Owner   | Build and manage success plans     |
| 4   | QBR Builder                 | Canvas     | QBR; KPI; Recommendation; Timeline     | Build quarterly business reviews   |
| 5   | Adoption Metrics            | Dashboard  | Feature; Usage; Trend; Benchmark       | Track product adoption metrics     |
| 6   | Support Case Tracker        | Table      | Case; Priority; Status; Resolution     | Track support cases for accounts   |
| 7   | Expansion Opportunities     | Board      | Opportunity; Account; Value; Stage     | Identify and track expansion       |
| 8   | Onboarding Tracker          | Table      | Account; Stage; Milestone; Due Date    | Track customer onboarding progress |
| 9   | Product Feedback Aggregator | Feed       | Feedback; Account; Category; Sentiment | Aggregate product feedback         |
| 10  | Invoice Status Monitor      | Table      | Invoice; Status; Amount; Due Date      | Track invoice status for accounts  |

#### Skills

| Skill                 | Description                                      | Trigger                        |
| --------------------- | ------------------------------------------------ | ------------------------------ |
| Health Score Analysis | Analyze account health and predict churn         | "Analyze account health"       |
| Renewal Management    | Prepare and manage renewal conversations         | "Prepare renewal for X"        |
| QBR Generation        | Auto-generate QBR materials from account data    | "Generate QBR for X"           |
| Expansion Detection   | Identify expansion opportunities from usage data | "Find expansion opportunities" |
| Success Plan Creation | Create success plans from account objectives     | "Create success plan for X"    |

#### Workflows

| Workflow              | Steps                                                                              | Trigger                |
| --------------------- | ---------------------------------------------------------------------------------- | ---------------------- |
| Onboarding            | 1. Kickoff 2. Configure 3. Train 4. Go-live 5. Review                              | On new customer        |
| Renewal Process       | 1. Identify renewal 2. Assess health 3. Prepare terms 4. Negotiate 5. Close        | 90 days before renewal |
| QBR Delivery          | 1. Gather data 2. Build deck 3. Draft narrative 4. Present 5. Follow up            | Quarterly              |
| Escalation Handling   | 1. Identify escalation 2. Assess severity 3. Mobilize team 4. Resolve 5. Follow up | On escalation          |
| Expansion Opportunity | 1. Identify signal 2. Qualify 3. Prepare proposal 4. Present 5. Close              | On expansion signal    |

#### Agents

| Agent           | Role                | Capabilities                                                    |
| --------------- | ------------------- | --------------------------------------------------------------- |
| Health Agent    | Account Health      | Health scoring, churn prediction, risk identification           |
| Renewal Agent   | Renewal Management  | Renewal preparation, risk assessment, term optimization         |
| QBR Agent       | QBR Generation      | Data aggregation, deck generation, narrative drafting           |
| Expansion Agent | Expansion Detection | Usage analysis, opportunity identification, proposal generation |

---

### 5. SUPPORT — Ticket Operations Center

**Primary Entity**: Ticket
**Department**: Support

#### Views

| #   | View Name              | UI Pattern | Primary Entities                          | Description                         |
| --- | ---------------------- | ---------- | ----------------------------------------- | ----------------------------------- |
| 1   | Ticket Queue           | Board      | Ticket; Priority; Status; Assignee        | Visual ticket queue by priority     |
| 2   | SLA Monitor            | Dashboard  | SLA; Compliance; Breach; Trend            | Monitor SLA compliance and breaches |
| 3   | Knowledge Base Manager | Table      | Article; Category; Status; Usage          | Manage knowledge base articles      |
| 4   | Runbook Library        | Table      | Runbook; Trigger; Steps; Owner            | Manage operational runbooks         |
| 5   | Escalation Queue       | Board      | Escalation; Severity; Account; Owner      | Track escalations and resolution    |
| 6   | Agent Performance      | Dashboard  | Agent; Tickets; CSAT; Efficiency          | Monitor agent performance metrics   |
| 7   | Root Cause Analyzer    | Canvas     | Issue; Root Cause; Resolution; Prevention | Analyze and document root causes    |
| 8   | Problem Tracker        | Table      | Problem; Impact; Status; Workaround       | Track recurring problems            |
| 9   | Change Request Board   | Board      | Change; Risk; Status; Approver            | Track change requests               |
| 10  | Shift Scheduler        | Table      | Shift; Agent; Date; Coverage              | Manage support shift schedules      |

#### Skills

| Skill                 | Description                                       | Trigger                   |
| --------------------- | ------------------------------------------------- | ------------------------- |
| Ticket Triage         | Auto-triage tickets based on content and priority | "Triage new tickets"      |
| Knowledge Base Search | Search and surface relevant KB articles           | "Find articles about X"   |
| Escalation Detection  | Detect and escalate high-priority issues          | "Check for escalations"   |
| SLA Monitoring        | Monitor SLA compliance and predict breaches       | "Check SLA status"        |
| Root Cause Analysis   | Analyze ticket patterns to identify root causes   | "Analyze root cause of X" |

#### Workflows

| Workflow                   | Steps                                                       | Trigger          |
| -------------------------- | ----------------------------------------------------------- | ---------------- |
| Ticket Resolution          | 1. Triage 2. Assign 3. Investigate 4. Resolve 5. Close      | On new ticket    |
| Escalation Process         | 1. Identify 2. Assess 3. Escalate 4. Mobilize 5. Resolve    | On escalation    |
| Knowledge Article Creation | 1. Identify gap 2. Draft 3. Review 4. Publish 5. Monitor    | On knowledge gap |
| SLA Monitoring             | 1. Track 2. Predict 3. Alert 4. Escalate 5. Report          | Continuous       |
| Shift Handoff              | 1. Review tickets 2. Document status 3. Transfer 4. Confirm | On shift change  |

#### Agents

| Agent            | Role                 | Capabilities                                             |
| ---------------- | -------------------- | -------------------------------------------------------- |
| Triage Agent     | Ticket Triage        | Auto-assignment, priority detection, routing             |
| Knowledge Agent  | Knowledge Management | Article search, gap identification, content suggestions  |
| SLA Agent        | SLA Monitoring       | Compliance tracking, breach prediction, alerting         |
| Resolution Agent | Ticket Resolution    | Solution suggestion, KB linking, resolution verification |

---

### 6. FINANCE — Financial Operations Center

**Primary Entity**: Invoice
**Department**: Finance

#### Views

| #   | View Name                | UI Pattern | Primary Entities                        | Description                    |
| --- | ------------------------ | ---------- | --------------------------------------- | ------------------------------ |
| 1   | Invoice Portfolio        | Table      | Invoice; Customer; Amount; Status       | Manage all invoices            |
| 2   | Cash Flow Dashboard      | Dashboard  | Cash Flow; Inflow; Outflow; Net         | Monitor cash flow and position |
| 3   | Budget Tracker           | Table      | Budget; Category; Spent; Remaining      | Track budget utilization       |
| 4   | Expense Monitor          | Table      | Expense; Category; Vendor; Status       | Monitor expenses and approvals |
| 5   | Vendor Directory         | Table      | Vendor; Contract; Payment Terms; Status | Manage vendor relationships    |
| 6   | Forecast Builder         | Canvas     | Forecast; Scenario; Assumption; Outcome | Build financial forecasts      |
| 7   | Subscription Tracker     | Table      | Subscription; MRR; Churn; Renewal       | Track subscription metrics     |
| 8   | Contract Monitor         | Table      | Contract; Value; Status; Renewal        | Monitor financial contracts    |
| 9   | Compliance Dashboard     | Dashboard  | Compliance; Status; Deadline; Risk      | Monitor financial compliance   |
| 10  | Financial Report Builder | Canvas     | Report; KPI; Period; Narrative          | Build financial reports        |

#### Skills

| Skill                  | Description                                        | Trigger                  |
| ---------------------- | -------------------------------------------------- | ------------------------ |
| Invoice Processing     | Process and categorize invoices automatically      | "Process invoice from X" |
| Budget Analysis        | Analyze budget vs actual and recommend adjustments | "Analyze Q3 budget"      |
| Cash Flow Forecasting  | Generate cash flow forecasts from historical data  | "Forecast cash flow"     |
| Expense Categorization | Auto-categorize expenses and detect anomalies      | "Categorize expenses"    |
| Financial Reporting    | Generate financial reports from transaction data   | "Generate P&L report"    |

#### Workflows

| Workflow          | Steps                                                                              | Trigger           |
| ----------------- | ---------------------------------------------------------------------------------- | ----------------- |
| Invoice Approval  | 1. Receive 2. Validate 3. Route for approval 4. Pay 5. Record                      | On new invoice    |
| Budget Review     | 1. Gather actuals 2. Compare to budget 3. Analyze variance 4. Recommend 5. Approve | Monthly           |
| Month-End Close   | 1. Close books 2. Reconcile 3. Review 4. Report 5. Archive                         | Monthly           |
| Audit Preparation | 1. Gather documents 2. Organize 3. Review 4. Submit 5. Respond                     | Annually          |
| Vendor Payment    | 1. Receive invoice 2. Validate 3. Approve 4. Pay 5. Record                         | On vendor invoice |

#### Agents

| Agent            | Role                  | Capabilities                                            |
| ---------------- | --------------------- | ------------------------------------------------------- |
| Invoice Agent    | Invoice Processing    | Auto-categorization, validation, routing                |
| Forecast Agent   | Financial Forecasting | Scenario modeling, trend analysis, prediction           |
| Compliance Agent | Compliance Monitoring | Deadline tracking, risk identification, alerting        |
| Report Agent     | Financial Reporting   | Report generation, data aggregation, narrative drafting |

---

### 7. HUMAN RESOURCES — People Operations Center

**Primary Entity**: Employee
**Department**: People / HR

#### Views

| #   | View Name                  | UI Pattern | Primary Entities                        | Description                 |
| --- | -------------------------- | ---------- | --------------------------------------- | --------------------------- |
| 1   | Employee Directory         | Table      | Employee; Department; Role; Status      | Browse and manage employees |
| 2   | Candidate Pipeline         | Board      | Candidate; Stage; Position; Score       | Track candidate progression |
| 3   | Position Tracker           | Table      | Position; Department; Status; Open Date | Track open positions        |
| 4   | Department Structure       | Canvas     | Department; Team; Headcount; Manager    | Visualize org structure     |
| 5   | Performance Review Builder | Canvas     | Review; Employee; Rating; Goals         | Build performance reviews   |
| 6   | Onboarding Tracker         | Table      | Employee; Stage; Milestone; Due Date    | Track onboarding progress   |
| 7   | Training Manager           | Table      | Training; Category; Completion; Status  | Manage training programs    |
| 8   | Policy Library             | Table      | Policy; Category; Version; Status       | Manage HR policies          |
| 9   | Engagement Dashboard       | Dashboard  | Engagement; Score; Trend; Department    | Monitor employee engagement |
| 10  | Leave Manager              | Table      | Leave; Type; Status; Balance            | Manage leave requests       |

#### Skills

| Skill                 | Description                                  | Trigger                    |
| --------------------- | -------------------------------------------- | -------------------------- |
| Recruitment Support   | Screen candidates and schedule interviews    | "Screen candidate X"       |
| Performance Analysis  | Analyze performance data and identify trends | "Analyze team performance" |
| Onboarding Automation | Automate onboarding tasks and reminders      | "Onboard new hire X"       |
| Engagement Monitoring | Monitor engagement signals and predict risk  | "Check engagement scores"  |
| Policy Compliance     | Monitor policy compliance and identify gaps  | "Check policy compliance"  |

#### Workflows

| Workflow           | Steps                                                                    | Trigger          |
| ------------------ | ------------------------------------------------------------------------ | ---------------- |
| Hiring Process     | 1. Post job 2. Screen 3. Interview 4. Offer 5. Onboard                   | On new position  |
| Performance Review | 1. Self-assessment 2. Manager review 3. Calibration 4. Feedback 5. Goals | Semi-annually    |
| Onboarding Journey | 1. Pre-board 2. Day 1 3. Week 1 4. Month 1 5. Quarter 1                  | On new hire      |
| Training Program   | 1. Identify need 2. Create content 3. Assign 4. Track 5. Measure         | On training need |
| Policy Update      | 1. Identify need 2. Draft 3. Review 4. Approve 5. Communicate            | On policy change |

#### Agents

| Agent             | Role                   | Capabilities                                                |
| ----------------- | ---------------------- | ----------------------------------------------------------- |
| Recruitment Agent | Recruitment            | Candidate screening, interview scheduling, offer generation |
| Performance Agent | Performance Management | Review generation, trend analysis, recommendation           |
| Onboarding Agent  | Onboarding             | Task automation, milestone tracking, reminder sending       |
| Engagement Agent  | Engagement             | Sentiment analysis, risk prediction, recommendation         |

---

### 8. LEGAL — Legal Operations Center

**Primary Entity**: Contract
**Department**: Legal / Compliance

#### Views

| #   | View Name            | UI Pattern | Primary Entities                       | Description                |
| --- | -------------------- | ---------- | -------------------------------------- | -------------------------- |
| 1   | Contract Portfolio   | Table      | Contract; Party; Value; Status         | Manage all contracts       |
| 2   | Matter Tracker       | Table      | Matter; Type; Status; Owner            | Track legal matters        |
| 3   | Obligation Manager   | Table      | Obligation; Contract; Due Date; Status | Track contract obligations |
| 4   | Compliance Dashboard | Dashboard  | Regulation; Status; Deadline; Risk     | Monitor compliance status  |
| 5   | Risk Register        | Table      | Risk; Impact; Likelihood; Mitigation   | Track legal risks          |
| 6   | Legal Request Board  | Board      | Request; Type; Priority; Status        | Track legal requests       |
| 7   | Evidence Library     | Table      | Evidence; Case; Type; Date             | Manage legal evidence      |
| 8   | Renewal Tracker      | Table      | Contract; Renewal Date; Value; Status  | Track contract renewals    |
| 9   | Legal Case Board     | Board      | Case; Status; Party; Outcome           | Track legal cases          |
| 10  | Policy Library       | Table      | Policy; Category; Version; Status      | Manage legal policies      |

#### Skills

| Skill               | Description                                 | Trigger                      |
| ------------------- | ------------------------------------------- | ---------------------------- |
| Contract Review     | Review contracts and flag key terms         | "Review contract X"          |
| Compliance Check    | Check compliance against regulations        | "Check compliance with Y"    |
| Risk Assessment     | Assess legal risks and recommend mitigation | "Assess legal risk of X"     |
| Legal Research      | Research legal precedents and regulations   | "Research precedent for X"   |
| Obligation Tracking | Track contract obligations and deadlines    | "Check upcoming obligations" |

#### Workflows

| Workflow               | Steps                                                                 | Trigger         |
| ---------------------- | --------------------------------------------------------------------- | --------------- |
| Contract Approval      | 1. Draft 2. Review 3. Negotiate 4. Approve 5. Execute                 | On new contract |
| Compliance Audit       | 1. Identify scope 2. Gather evidence 3. Assess 4. Report 5. Remediate | Annually        |
| Risk Review            | 1. Identify risk 2. Assess 3. Mitigate 4. Monitor 5. Report           | Quarterly       |
| Legal Request Handling | 1. Receive request 2. Triage 3. Assign 4. Execute 5. Close            | On request      |
| Dispute Process        | 1. Identify dispute 2. Assess 3. Prepare 4. Execute 5. Resolve        | On dispute      |

#### Agents

| Agent            | Role                | Capabilities                                           |
| ---------------- | ------------------- | ------------------------------------------------------ |
| Contract Agent   | Contract Management | Review, analysis, obligation tracking                  |
| Compliance Agent | Compliance          | Regulation monitoring, gap identification, alerting    |
| Risk Agent       | Risk Management     | Risk assessment, mitigation recommendation, monitoring |
| Research Agent   | Legal Research      | Precedent search, regulation analysis, recommendation  |

---

### 9. BUSINESS OPERATIONS — Operations Command Center

**Primary Entity**: Process
**Department**: Business Operations

#### Views

| #   | View Name          | UI Pattern | Primary Entities                      | Description                    |
| --- | ------------------ | ---------- | ------------------------------------- | ------------------------------ |
| 1   | Process Portfolio  | Table      | Process; Owner; Status; Efficiency    | Manage all processes           |
| 2   | Workflow Builder   | Canvas     | Workflow; Step; Condition; Action     | Build and manage workflows     |
| 3   | Request Board      | Board      | Request; Type; Priority; Status       | Track operational requests     |
| 4   | Initiative Tracker | Table      | Initiative; Owner; Status; Progress   | Track operational initiatives  |
| 5   | KPI Dashboard      | Dashboard  | KPI; Target; Actual; Trend            | Monitor operational KPIs       |
| 6   | Risk Register      | Table      | Risk; Impact; Likelihood; Mitigation  | Track operational risks        |
| 7   | Vendor Directory   | Table      | Vendor; Contract; Performance; Status | Manage vendor relationships    |
| 8   | Contract Monitor   | Table      | Contract; Value; Status; Renewal      | Monitor operational contracts  |
| 9   | Incident Board     | Board      | Incident; Severity; Status; Owner     | Track operational incidents    |
| 10  | Automation Manager | Table      | Automation; Trigger; Status; Last Run | Manage operational automations |

#### Skills

| Skill                | Description                                     | Trigger                    |
| -------------------- | ----------------------------------------------- | -------------------------- |
| Process Optimization | Analyze processes and recommend improvements    | "Optimize process X"       |
| Resource Allocation  | Allocate resources based on demand and capacity | "Allocate resources for X" |
| Capacity Planning    | Plan capacity based on demand forecasts         | "Plan capacity for Q4"     |
| Vendor Management    | Evaluate vendor performance and negotiate terms | "Evaluate vendor X"        |
| Incident Response    | Coordinate incident response and resolution     | "Respond to incident X"    |

#### Workflows

| Workflow            | Steps                                                                    | Trigger          |
| ------------------- | ------------------------------------------------------------------------ | ---------------- |
| Process Improvement | 1. Identify 2. Analyze 3. Design 4. Implement 5. Measure                 | On process issue |
| Resource Allocation | 1. Assess demand 2. Check capacity 3. Allocate 4. Communicate 5. Monitor | On resource need |
| Capacity Review     | 1. Gather data 2. Analyze trends 3. Forecast 4. Plan 5. Adjust           | Monthly          |
| Vendor Evaluation   | 1. Define criteria 2. Gather data 3. Score 4. Recommend 5. Negotiate     | Annually         |
| Incident Response   | 1. Detect 2. Assess 3. Mobilize 4. Resolve 5. Review                     | On incident      |

#### Agents

| Agent          | Role                | Capabilities                                      |
| -------------- | ------------------- | ------------------------------------------------- |
| Process Agent  | Process Management  | Analysis, optimization recommendation, automation |
| Resource Agent | Resource Management | Demand forecasting, allocation optimization       |
| Vendor Agent   | Vendor Management   | Performance monitoring, evaluation, negotiation   |
| Incident Agent | Incident Response   | Detection, assessment, coordination, resolution   |

---

### 10. TECHNOLOGY — Engineering Command Center

**Primary Entity**: Service
**Department**: Product / Engineering / IT

#### Views

| #   | View Name                 | UI Pattern | Primary Entities                     | Description                  |
| --- | ------------------------- | ---------- | ------------------------------------ | ---------------------------- |
| 1   | Service Registry          | Table      | Service; Owner; Status; Health       | Manage all services          |
| 2   | Application Dashboard     | Dashboard  | App; Performance; Errors; Usage      | Monitor application health   |
| 3   | Repository Explorer       | Table      | Repository; Language; PRs; Issues    | Browse code repositories     |
| 4   | PR Review Board           | Board      | PR; Author; Status; Reviewers        | Track pull request reviews   |
| 5   | Engineering Issue Tracker | Table      | Issue; Priority; Status; Assignee    | Track engineering issues     |
| 6   | Deployment Pipeline       | Board      | Deploy; Service; Environment; Status | Track deployments            |
| 7   | Environment Monitor       | Dashboard  | Environment; Uptime; Latency; Errors | Monitor environment health   |
| 8   | Incident Response Board   | Board      | Incident; Severity; Status; Owner    | Track incidents              |
| 9   | Tech Debt Tracker         | Table      | Debt; Component; Impact; Priority    | Track technical debt         |
| 10  | Architecture Decision Log | Table      | Decision; Context; Status; Owner     | Track architecture decisions |

#### Skills

| Skill                 | Description                                            | Trigger                     |
| --------------------- | ------------------------------------------------------ | --------------------------- |
| Code Review           | Review code and suggest improvements                   | "Review PR X"               |
| Deployment Management | Manage deployments and rollbacks                       | "Deploy service X"          |
| Incident Response     | Coordinate incident response and resolution            | "Respond to incident X"     |
| Tech Debt Analysis    | Analyze tech debt and prioritize reduction             | "Analyze tech debt"         |
| Architecture Review   | Review architecture decisions and propose alternatives | "Review architecture for X" |

#### Workflows

| Workflow            | Steps                                                      | Trigger              |
| ------------------- | ---------------------------------------------------------- | -------------------- |
| PR Review Process   | 1. Submit 2. Automate checks 3. Review 4. Approve 5. Merge | On PR submit         |
| Deployment Pipeline | 1. Build 2. Test 3. Stage 4. Approve 5. Deploy             | On deployment        |
| Incident Response   | 1. Detect 2. Assess 3. Mobilize 4. Resolve 5. Review       | On incident          |
| Architecture Review | 1. Propose 2. Review 3. Discuss 4. Decide 5. Document      | On ADR               |
| Dependency Update   | 1. Detect 2. Assess risk 3. Update 4. Test 5. Deploy       | On dependency update |

#### Agents

| Agent              | Role                  | Capabilities                                            |
| ------------------ | --------------------- | ------------------------------------------------------- |
| Code Agent         | Code Review           | Static analysis, suggestion generation, quality scoring |
| Deploy Agent       | Deployment Management | Pipeline orchestration, rollback management             |
| Incident Agent     | Incident Response     | Detection, triage, coordination, post-mortem            |
| Architecture Agent | Architecture          | Decision tracking, impact analysis, recommendation      |

---

### 11. PROJECT MANAGEMENT — Delivery Command Center

**Primary Entity**: Project
**Department**: Project / Program Management

#### Views

| #   | View Name             | UI Pattern | Primary Entities                            | Description                    |
| --- | --------------------- | ---------- | ------------------------------------------- | ------------------------------ |
| 1   | Project Portfolio     | Table      | Project; Status; Progress; Owner            | Manage all projects            |
| 2   | Sprint Board          | Board      | Task; Status; Assignee; Sprint              | Visual sprint management       |
| 3   | Milestone Tracker     | Table      | Milestone; Date; Status; Project            | Track project milestones       |
| 4   | Dependency Map        | Canvas     | Dependency; Source; Target; Status          | Visualize dependencies         |
| 5   | Resource Utilization  | Dashboard  | Resource; Allocation; Capacity; Utilization | Monitor resource utilization   |
| 6   | Risk Register         | Table      | Risk; Impact; Likelihood; Mitigation        | Track project risks            |
| 7   | Timesheet Manager     | Table      | Timesheet; Project; Hours; Status           | Manage timesheets              |
| 8   | Deliverable Tracker   | Table      | Deliverable; Project; Due Date; Status      | Track deliverables             |
| 9   | Change Request Board  | Board      | Change; Impact; Status; Approver            | Track change requests          |
| 10  | Stakeholder Dashboard | Dashboard  | Stakeholder; Engagement; Impact; Status     | Monitor stakeholder engagement |

#### Skills

| Skill                     | Description                                   | Trigger                |
| ------------------------- | --------------------------------------------- | ---------------------- |
| Sprint Planning           | Plan sprints based on velocity and priorities | "Plan next sprint"     |
| Risk Management           | Identify and mitigate project risks           | "Assess project risks" |
| Resource Optimization     | Optimize resource allocation across projects  | "Optimize resources"   |
| Stakeholder Communication | Generate stakeholder updates and reports      | "Update stakeholders"  |
| Scope Management          | Track and manage scope changes                | "Review scope change"  |

#### Workflows

| Workflow           | Steps                                                                   | Trigger           |
| ------------------ | ----------------------------------------------------------------------- | ----------------- |
| Sprint Cycle       | 1. Plan 2. Execute 3. Monitor 4. Review 5. Retrospect                   | Bi-weekly         |
| Status Reporting   | 1. Gather data 2. Analyze 3. Draft report 4. Review 5. Distribute       | Weekly            |
| Risk Mitigation    | 1. Identify 2. Assess 3. Plan 4. Execute 5. Monitor                     | On risk           |
| Stakeholder Update | 1. Gather updates 2. Draft communication 3. Review 4. Send              | Weekly            |
| Change Request     | 1. Receive 2. Assess impact 3. Route for approval 4. Implement 5. Close | On change request |

#### Agents

| Agent             | Role                      | Capabilities                                               |
| ----------------- | ------------------------- | ---------------------------------------------------------- |
| Sprint Agent      | Sprint Management         | Velocity analysis, planning optimization, retrospective    |
| Risk Agent        | Risk Management           | Risk identification, assessment, mitigation recommendation |
| Resource Agent    | Resource Management       | Utilization analysis, allocation optimization              |
| Stakeholder Agent | Stakeholder Communication | Update generation, engagement analysis                     |

---

### 12. PERSONAL — Personal Productivity Center

**Primary Entity**: Personal Task
**Department**: Personal

#### Views

| #   | View Name           | UI Pattern | Primary Entities                     | Description                  |
| --- | ------------------- | ---------- | ------------------------------------ | ---------------------------- |
| 1   | Personal Task Board | Board      | Task; Priority; Status; Due Date     | Manage personal tasks        |
| 2   | Goal Tracker        | Table      | Goal; Progress; Deadline; Status     | Track personal goals         |
| 3   | Note Manager        | Table      | Note; Category; Created; Updated     | Manage personal notes        |
| 4   | Document Library    | Table      | Document; Type; Size; Modified       | Manage personal documents    |
| 5   | Bookmark Manager    | Table      | Bookmark; Category; URL; Title       | Manage bookmarks             |
| 6   | Contact Directory   | Table      | Contact; Company; Role; Last Contact | Manage personal contacts     |
| 7   | Meeting Scheduler   | Calendar   | Meeting; Attendees; Time; Status     | Schedule and manage meetings |
| 8   | Habit Tracker       | Table      | Habit; Streak; Frequency; Status     | Track personal habits        |
| 9   | Learning Manager    | Table      | Course; Progress; Deadline; Status   | Manage learning activities   |
| 10  | Reflection Journal  | Canvas     | Entry; Date; Mood; Insights          | Journal and reflect          |

#### Skills

| Skill              | Description                              | Trigger                |
| ------------------ | ---------------------------------------- | ---------------------- |
| Task Management    | Organize and prioritize personal tasks   | "Organize my tasks"    |
| Goal Setting       | Set and track personal goals             | "Set new goal"         |
| Learning Planning  | Create learning plans and track progress | "Plan learning path"   |
| Habit Building     | Build and track personal habits          | "Start new habit"      |
| Reflection Support | Guide reflection and journaling          | "Reflect on this week" |

#### Workflows

| Workflow          | Steps                                                                 | Trigger          |
| ----------------- | --------------------------------------------------------------------- | ---------------- |
| Daily Planning    | 1. Review tasks 2. Prioritize 3. Schedule 4. Execute 5. Review        | Daily            |
| Weekly Review     | 1. Review accomplishments 2. Assess goals 3. Plan next week 4. Adjust | Weekly           |
| Goal Tracking     | 1. Set goal 2. Break down 3. Track progress 4. Adjust 5. Achieve      | On goal          |
| Learning Schedule | 1. Identify need 2. Find resources 3. Schedule 4. Learn 5. Apply      | On learning need |
| Habit Tracking    | 1. Define habit 2. Set frequency 3. Track 4. Review 5. Adjust         | Daily            |

#### Agents

| Agent              | Role           | Capabilities                                            |
| ------------------ | -------------- | ------------------------------------------------------- |
| Productivity Agent | Productivity   | Task optimization, time management, focus               |
| Learning Agent     | Learning       | Resource discovery, path creation, progress tracking    |
| Habit Agent        | Habit Building | Habit design, streak tracking, motivation               |
| Reflection Agent   | Reflection     | Journaling prompts, insight extraction, growth tracking |

---

## Platform Section (Shared by All Roles)

The Platform section is provided by `apps/platform` in common and is shared by all roles:

| Module                | Description                                    |
| --------------------- | ---------------------------------------------- |
| Integration Manager   | Connectors, sync, webhooks, schemas            |
| Connector Marketplace | Browse and install connectors                  |
| Activation Hub        | Onboarding completion, intelligence activation |
| Capability Manager    | Manage tool capabilities                       |
| MCP Pool              | MCP server management                          |
| AI Models             | AI model configuration                         |
| Knowledge             | Knowledge base management                      |
| Memory & Continuity   | Memory and context management                  |
| Automation            | Workflow and automation management             |
| Pipelines             | Pipeline configuration and monitoring          |
| Governance            | Policy and approval management                 |
| Observability         | Monitoring and telemetry                       |

---

## Administration Section (Shared by All Roles)

| Module        | Description                         |
| ------------- | ----------------------------------- |
| Organizations | Organization management             |
| Users         | User management                     |
| Roles         | Role and permission management      |
| Permissions   | Permission configuration            |
| Audit         | Audit trail and compliance          |
| Billing       | Billing and subscription management |
| Deployments   | Deployment management               |
| API Keys      | API key management                  |
| Security      | Security settings                   |

---

## Admin Section

| Module  | Description                         |
| ------- | ----------------------------------- |
| Paywall | Subscription and paywall management |

---

## Implementation Notes

1. **Dynamic Role Resolution**: The `CURRENT_VIEWER` in `lib/projections.ts` must be dynamically resolved from the user's session/auth, not hardcoded.

2. **Work Section**: The Work section is role-specific. Each role gets unique views, skills, workflows, and agents that make up their domain work surface.

3. **Twin Detail**: Twin Detail is not a sidebar item — it's a click-triggered context panel that opens when the user clicks on any entity or uses the "Ask Twin" action.

4. **Platform & Administration**: These sections are shared by all roles and provided by `apps/platform` in common.

5. **Route Convention**: All routes follow the pattern `/{section-slug}` with the Projection Engine resolving the correct view based on the user's role and department.

6. **Home Dashboard**: The Home section is role-specific. Each role's Home dashboard shows:
   - Role-specific KPIs (4-6 metrics)
   - Role-specific signals/alerts (3-5 alerts)
   - Role-specific priority tasks (4-6 tasks)
   - Role-specific Twin context

---

## References

- **Master xlsx**: `SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx`
- **v2.0 Schema**: `SpineWorkspace_Tenant_Linked_Views_v2.0/SpineWorkspace_Tenant_Linked_Views_Schema_v2.0.xlsx`
- **apps/web**: `/Users/nirmal/Github/spineworkspace-live/apps/web/`
- **apps/platform**: `/Users/nirmal/Github/spineworkspace-live/apps/platform/`
