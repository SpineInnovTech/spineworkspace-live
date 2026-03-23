# 12 Department UI Views → Schema Mapping

## Executive Summary

Each department has a **custom dashboard** with **domain-specific KPIs** that map to **entity types** and **priority fields** in the Spine schema. The BFF transforms technical schema fields into organic UI labels.

---

## 1. CUSTOMER SUCCESS (CS)

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ CS Home Dashboard                                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ • Total Accounts: 24                                                     │
│ • Healthy (≥80): 16 accounts                                             │
│ • At Risk (60-79): 5 accounts                                            │
│ • Critical (<60): 3 accounts                                             │
│ • Renewing Soon (≤60d): 8 accounts                                       │
│ • Total ARR: $2.4M                                                       │
│ • Avg Health Score: 78                                                   │
│ • NRR: 108%                                                              │
│ • Today's Tasks: 4                                                       │
│ • Overdue Tasks: 2                                                       │
│ • Today's Engagements: 3                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Total Accounts | `account` | `count(*)` | Length |
| Healthy (≥80) | `account` | `health_score >= 80` | Filter + count |
| At Risk (60-79) | `account` | `health_score BETWEEN 60 AND 79` | Filter + count |
| Critical (<60) | `account` | `health_score < 60` | Filter + count |
| Renewing Soon | `account` | `days_to_renewal <= 60` | Date math |
| Total ARR | `account` | `sum(arr)` | Aggregation |
| Avg Health Score | `account` | `avg(health_score)` | Average |
| NRR | `account` | Calculated metric | Business logic |
| Today's Tasks | `task` | `due_date = TODAY` | Date filter |
| Today's Engagements | `engagement` | `engagement_date = TODAY` | Date filter |

### Entity Types (CS Domain)
```typescript
entity_types: [
  "account",              // Account Master
  "contact",              // Contacts
  "success_plan",         // Success Plans
  "ticket",               // Support Tickets
  "engagement",           // Meetings/Calls
  "contract",             // Contracts
  "people_team",          // CSM Team
  "business_context",     // Business Context
  "strategic_objective",  // Strategic Objectives
  "capability",           // Capabilities
  "value_stream",         // Value Streams
  "api_portfolio",        // API Portfolio
  "platform_health_metric", // Platform Health
  "initiative",           // Initiatives
  "risk_register",        // Risk Register
  "stakeholder_outcome",  // Stakeholder Outcomes
  "generated_insight",    // AI Insights
  "task",                 // Tasks
]
```

### Priority Fields (Account Master)
```typescript
account: [
  "health_score",
  "health_score_trend",
  "health_score_change",
  "renewal_risk_level",
  "arr",
  "acv",
  "csm_narrative",
  "contract_type",
  "contract_start_date",
  "contract_end_date",
  "renewal_date",
  "days_to_renewal",
  "executive_sponsor_customer",
  "executive_sponsor_mulesoft",
  "customer_annual_revenue",
  "employee_count",
  "geography",
  "industry_vertical",
  "industry_sub_sector",
  "engagement_cadence",
  "last_engagement_date",
  "next_engagement_due",
]
```

---

## 2. SALES

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Sales Dashboard                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│ • Pipeline Value: $2.45M                                                 │
│ • Deals Closed (Month): 8                                                │
│ • Win Rate: 34%                                                          │
│ • Avg Deal Size: $125K                                                   │
│ • Pipeline by Stage: Prospect, Qualified, Proposal, Negotiation          │
│ • Monthly Trend: Oct → Nov → Dec → Jan → Feb                             │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Pipeline Value | `opportunity` | `sum(amount)` | Aggregate WHERE open |
| Deals Closed | `opportunity` | `count(*) WHERE stage = 'Closed Won'` | Filter + count |
| Win Rate | `opportunity` | `closed_won / total * 100` | Calculated |
| Avg Deal Size | `opportunity` | `avg(amount)` | Average |
| Pipeline Stage | `opportunity` | `stage` | Group by + sum |
| Monthly Trend | `opportunity` | `amount GROUP BY month` | Time series |

### Entity Types (Sales Domain)
```typescript
entity_types: [
  "account",
  "contact",
  "opportunity",          // Deals
  "activity",
  "lead",                 // Leads
  "pipeline_stage",       // Pipeline
  "quote",                // Quotes
  "territory",            // Territories
  "sales_sequence",       // Sequences
  "call_log",             // Calls
  "email_sequence",       // Emails
  "competitor_intel",     // Competitors
  "generated_insight",
]
```

### Priority Fields (Opportunity)
```typescript
opportunity: [
  "amount",
  "stage",
  "probability",
  "close_date",
  "forecast_category",
  "owner_id",
  "source",
  "type",
  "next_step",
  "competitor",
  "champion_contact",
  "decision_date",
  "days_in_stage",
]
```

---

## 3. MARKETING

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Marketing Dashboard                                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ • MQLs (Month): 342                                                      │
│ • MQL → SQL Rate: 28%                                                    │
│ • Campaign ROI: 345%                                                     │
│ • Pipeline Generated: $1.85M                                             │
│ • Campaign Performance: Q1 Webinar, LinkedIn Ads, Content, Email         │
│ • Lead Funnel: MQL → SQL visual                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| MQLs | `lead` | `count(*) WHERE lifecycle_stage = 'MQL'` | Filter |
| MQL → SQL Rate | `lead` | `sql_count / mql_count * 100` | Conversion |
| Campaign ROI | `campaign` | `roi` | Direct |
| Pipeline Generated | `campaign` | `pipeline_generated` | Direct |
| Campaign Performance | `campaign` | `name, leads, roi` | Group by |

### Entity Types (Marketing Domain)
```typescript
entity_types: [
  "campaign",             // Campaigns
  "contact",
  "account",
  "engagement",
  "lead",                 // Leads
  "landing_page",         // Landing Pages
  "email_campaign",       // Email
  "social_post",          // Social
  "content_asset",        // Content
  "attribution_touchpoint", // Attribution
  "ab_test",              // A/B Tests
  "audience_segment",     // Segments
  "marketing_metric",     // Metrics
  "generated_insight",
]
```

### Priority Fields (Campaign)
```typescript
campaign: [
  "budget",
  "actual_cost",
  "channel",
  "target_audience",
  "roi",
  "leads_generated",
  "pipeline_generated",
  "conversion_rate",
  "start_date",
  "end_date",
  "status",
  "campaign_type",
]
```

---

## 4. BIZOPS

### UI Dashboard Fields (From Screenshot)
```
┌─────────────────────────────────────────────────────────────────────────┐
│ BIZOPS Dashboard                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│ ⚠️ Renewal Risk — FinanceFlow Solutions                                  │
│    3 P1 tickets, champion silent for 12 days, payment failed twice       │
│                                                                          │
│ • Active Projects: 12 (11 on track, 1 at risk)                           │
│ • Task Completion: 76%                                                   │
│ • Workflows Automated: 24                                                │
│ • Cost Savings: $285K                                                    │
│ • Today's Focus: 4 tasks                                                 │
│ • Intelligence Feed: 5 new insights                                      │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Active Projects | `project` | `count(*) WHERE status = 'Active'` | Filter |
| Task Completion | `task` | `completed / total * 100` | Calculated |
| Workflows Automated | `workflow` | `count(*)` | Count |
| Cost Savings | `ops_metric` | `sum(savings)` | Aggregate |
| Renewal Risk Alert | `account` + `ticket` + `engagement` | Multi-entity logic | Composite |
| Today's Focus | `task` | `due_date = TODAY` | Date filter |
| Intelligence Feed | `generated_insight` | `count(*) WHERE status = 'new'` | Filter |

### Entity Types (BizOps Domain)
```typescript
entity_types: [
  "account",
  "contact",
  "opportunity",
  "task",
  "campaign",
  "activity",
  "project",              // Projects
  "workflow",             // Workflows
  "kpi",                  // KPIs
  "okr",                  // OKRs
  "cross_dept_initiative", // Cross-dept
  "resource_allocation",  // Resources
  "ops_metric",           // Ops Metrics
  "generated_insight",
]
```

### Priority Fields (Project)
```typescript
project: [
  "project_name",
  "status",
  "owner",
  "start_date",
  "end_date",
  "budget",
  "progress_percent",
  "department",
]
```

---

## 5. FINANCE

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Finance Dashboard                                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ • Total Revenue: $4.25M                                                  │
│ • Total Expenses: $2.84M                                                 │
│ • Profit Margin: 33%                                                     │
│ • Cash Flow: $1.41M                                                      │
│ • Monthly P&L: Revenue vs Expenses trend                                 │
│ • Cash Flow Trend: 5-month view                                          │
│ • Expense Breakdown: COGS, Salaries, Operations, Other                   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Total Revenue | `revenue_entry` | `sum(amount)` | Aggregate |
| Total Expenses | `expense` | `sum(amount)` | Aggregate |
| Profit Margin | `revenue_entry` + `expense` | `(revenue - expense) / revenue` | Calculated |
| Cash Flow | `revenue_entry` + `expense` | `revenue - expense` | Calculated |
| Expense Breakdown | `expense` | `sum(amount) GROUP BY category` | Group by |

### Entity Types (Finance Domain)
```typescript
entity_types: [
  "invoice",              // Invoices
  "contract",
  "account",
  "opportunity",
  "expense",              // Expenses
  "budget",               // Budgets
  "revenue_entry",        // Revenue
  "payment",              // Payments
  "tax_filing",           // Tax
  "financial_report",     // Reports
  "vendor",               // Vendors
  "cost_center",          // Cost Centers
  "forecast_entry",       // Forecasts
  "compliance_item",      // Compliance
  "generated_insight",
]
```

### Priority Fields (Expense)
```typescript
expense: [
  "category",
  "amount",
  "currency",
  "vendor",
  "approved_by",
  "receipt_url",
  "cost_center",
  "budget_id",
]
```

---

## 6. PRODUCT ENGINEERING

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Product/Engineering Dashboard                                            │
├─────────────────────────────────────────────────────────────────────────┤
│ • Sprint Velocity: 48 pts/sprint                                         │
│ • Open Bugs: 12 (2 critical)                                             │
│ • Cycle Time: 6 days                                                     │
│ • Deployment Frequency: 3/week                                           │
│ • Sprint Trend: Planned vs Completed                                     │
│ • Bug Severity: Critical, High, Medium, Low distribution                 │
│ • Deployment Trend: Weekly view                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Sprint Velocity | `sprint` | `avg(completed_points)` | Average |
| Open Bugs | `bug` | `count(*) WHERE status != 'closed'` | Filter |
| Cycle Time | `task` | `avg(resolved_at - created_at)` | Date math |
| Deployment Frequency | `deployment` | `count(*) GROUP BY week` | Time series |

### Entity Types (Product/Engineering Domain)
```typescript
entity_types: [
  "task",                 // Tasks
  "note",
  "activity",
  "user",
  "feature",              // Features
  "bug",                  // Bugs
  "sprint",               // Sprints
  "release",              // Releases
  "incident",             // Incidents
  "repository",           // Repos
  "pull_request",         // PRs
  "deployment",           // Deployments
  "feedback",             // Feedback
  "roadmap_item",         // Roadmap
  "engineering_metric",   // Metrics
  "generated_insight",
]
```

### Priority Fields (Sprint)
```typescript
sprint: [
  "sprint_name",
  "start_date",
  "end_date",
  "velocity",
  "committed_points",
  "completed_points",
  "burndown",
]
```

---

## 7. REVOPS

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ RevOps Dashboard                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│ • Total Pipeline: $5.2M                                                  │
│ • Quota Attainment: 78%                                                  │
│ • Forecast Accuracy: 85%                                                 │
│ • Attribution: First-touch, Multi-touch                                  │
│ • Pipeline by Stage: Conversion rates                                    │
│ • Territory Performance: Revenue by region                               │
│ • Campaign ROI: Channel effectiveness                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Total Pipeline | `opportunity` | `sum(amount)` | Aggregate |
| Quota Attainment | `quota` | `attained_amount / target_amount` | Calculated |
| Forecast Accuracy | `forecast` | `actual / forecasted` | Calculated |
| Attribution | `attribution_touchpoint` | `revenue_attributed` | Direct |
| Territory Performance | `territory` | `total_arr` | Direct |

### Entity Types (RevOps Domain)
```typescript
entity_types: [
  "account",
  "opportunity",
  "contact",
  "activity",
  "campaign",
  "pipeline_stage",
  "forecast",             // Forecasts
  "quota",                // Quotas
  "territory",            // Territories
  "comp_plan",            // Comp Plans
  "revenue_metric",       // Revenue Metrics
  "attribution",          // Attribution
  "segment_rule",         // Segments
  "generated_insight",
]
```

### Priority Fields (Quota)
```typescript
quota: [
  "period",
  "target_amount",
  "attained_amount",
  "attainment_percent",
  "owner_id",
  "territory_id",
]
```

---

## 8. SERVICE / SUPPORT

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Service/Support Dashboard                                                │
├─────────────────────────────────────────────────────────────────────────┤
│ • Open Tickets: 47                                                       │
│ • Avg Resolution Time: 4.2 hrs                                           │
│ • CSAT Score: 4.6/5                                                      │
│ • SLA Compliance: 94%                                                    │
│ • Ticket Volume: By priority and channel                                 │
│ • Agent Performance: Resolution rate per agent                           │
│ • Knowledge Base: Articles, helpfulness                                  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Open Tickets | `ticket` | `count(*) WHERE status != 'closed'` | Filter |
| Avg Resolution Time | `ticket` | `avg(resolved_at - created_at)` | Date math |
| CSAT Score | `csat_survey` | `avg(score)` | Average |
| SLA Compliance | `ticket` | `met_sla / total * 100` | Calculated |

### Entity Types (Service Domain)
```typescript
entity_types: [
  "ticket",               // Tickets
  "contact",
  "account",
  "engagement",
  "sla_policy",           // SLAs
  "knowledge_article",    // KB Articles
  "csat_survey",          // CSAT
  "escalation",           // Escalations
  "queue",                // Queues
  "agent_performance",    // Agent Metrics
  "service_metric",       // Service Metrics
  "generated_insight",
]
```

### Priority Fields (Ticket)
```typescript
ticket: [
  "severity",
  "priority",
  "category",
  "subcategory",
  "status",
  "channel",
  "assigned_to",
  "first_response_time",
  "resolution_time",
  "resolved_at",
  "customer_sentiment",
  "escalated",
  "reopen_count",
  "tags",
]
```

---

## 9. PROCUREMENT

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Procurement Dashboard                                                    │
├─────────────────────────────────────────────────────────────────────────┤
│ • Total Vendors: 128                                                     │
│ • Active Contracts: 86                                                   │
│ • Spend This Quarter: $1.2M                                              │
│ • Cost Savings: $180K                                                    │
│ • Renewal Alerts: 12 contracts expiring                                  │
│ • Vendor Performance: Scorecards                                         │
│ • Purchase Orders: Pending approvals                                     │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Total Vendors | `vendor` | `count(*)` | Count |
| Active Contracts | `contract` | `count(*) WHERE status = 'active'` | Filter |
| Spend This Quarter | `spend_category` | `sum(actual_spend)` | Aggregate |
| Cost Savings | `savings_initiative` | `sum(realized_savings)` | Aggregate |
| Renewal Alerts | `renewal_tracker` | `count(*) WHERE days_to_renewal <= 30` | Filter |

### Entity Types (Procurement Domain)
```typescript
entity_types: [
  "vendor",               // Vendors
  "contract",
  "purchase_order",       // POs
  "invoice",
  "spend_category",       // Spend Categories
  "renewal_tracker",      // Renewals
  "savings_initiative",   // Savings
  "approval_request",     // Approvals
  "compliance_check",     // Compliance
  "procurement_metric",   // Metrics
  "generated_insight",
]
```

### Priority Fields (Vendor)
```typescript
vendor: [
  "vendor_name",
  "category",
  "tier",
  "contract_value",
  "payment_terms",
  "performance_score",
  "risk_level",
  "diversity_status",
  "sla_compliance",
]
```

---

## 10. IT ADMIN

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ IT Admin Dashboard                                                       │
├─────────────────────────────────────────────────────────────────────────┤
│ • System Uptime: 99.9%                                                   │
│ • Open Incidents: 3                                                      │
│ • Security Alerts: 7                                                     │
│ • Pending Changes: 5                                                     │
│ • System Health: CPU, Memory, Disk                                       │
│ • Vulnerability Scan: Critical CVEs                                      │
│ • Certificate Expiry: Days remaining                                     │
│ • License Utilization: Seats used/total                                  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| System Uptime | `system` | `uptime_percent` | Direct |
| Open Incidents | `incident` | `count(*) WHERE status != 'resolved'` | Filter |
| Security Alerts | `vulnerability` | `count(*) WHERE severity = 'critical'` | Filter |
| Pending Changes | `change_request` | `count(*) WHERE status = 'pending'` | Filter |
| Certificate Expiry | `certificate` | `days_to_expiry` | Date math |
| License Utilization | `license` | `used_seats / total_seats * 100` | Calculated |

### Entity Types (IT Admin Domain)
```typescript
entity_types: [
  "system",               // Systems
  "device",               // Devices
  "user",
  "incident",             // Incidents
  "change_request",       // Change Requests
  "vulnerability",        // Vulnerabilities
  "backup",               // Backups
  "certificate",          // Certificates
  "network_device",       // Network
  "license",              // Licenses
  "it_metric",            // IT Metrics
  "generated_insight",
]
```

### Priority Fields (System)
```typescript
system: [
  "system_name",
  "type",
  "environment",
  "status",
  "uptime_percent",
  "owner",
  "criticality",
  "last_patched",
  "version",
  "dependencies",
]
```

---

## 11. SALESOPS

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ SalesOps Dashboard                                                       │
├─────────────────────────────────────────────────────────────────────────┤
│ • Pipeline Coverage: 3.2x                                                │
│ • Sales Cycle: 42 days                                                   │
│ • Rep Productivity: $450K/quarter                                        │
│ • Lead Response Time: 2.4 hrs                                            │
│ • CRM Hygiene: Data completeness score                                   │
│ • Territory Balancing: Accounts per rep                                  │
│ • Sequence Performance: Open rates, reply rates                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Pipeline Coverage | `opportunity` + `quota` | `pipeline / quota` | Calculated |
| Sales Cycle | `opportunity` | `avg(close_date - created_date)` | Date math |
| Rep Productivity | `people_team` | `total_arr_managed` | Direct |
| Lead Response Time | `lead` | `avg(first_response - created)` | Date math |
| CRM Hygiene | `account` + `contact` | `completeness_score` | Calculated |

### Entity Types (SalesOps Domain)
```typescript
entity_types: [
  "account",
  "contact",
  "opportunity",
  "activity",
  "engagement",
  "lead",
  "pipeline_stage",
  "quote",
  "territory",
  "sales_sequence",
  "call_log",
  "email_sequence",
  "competitor_intel",
  "generated_insight",
]
```

---

## 12. STUDENT/TEACHER (Education)

### UI Dashboard Fields
```
┌─────────────────────────────────────────────────────────────────────────┐
│ Education Dashboard                                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ • Total Students: 1,247                                                  │
│ • Course Completion: 78%                                                 │
│ • Avg Grade: B+                                                          │
│ • At-Risk Students: 34                                                   │
│ • Attendance Rate: 91%                                                   │
│ • Assignment Status: Submitted, Graded, Late                             │
│ • Learning Objectives: Mastery levels                                    │
│ • Intervention Needed: Students requiring support                        │
└─────────────────────────────────────────────────────────────────────────┘
```

### Schema Mapping

| UI Label | Entity Type | Priority Field | Transform |
|----------|-------------|----------------|-----------|
| Total Students | `student` | `count(*)` | Count |
| Course Completion | `course` | `avg(completion_rate)` | Average |
| Avg Grade | `grade` | `avg(score)` | Average |
| At-Risk Students | `student` | `count(*) WHERE at_risk = true` | Filter |
| Attendance Rate | `attendance` | `present / total * 100` | Calculated |

### Entity Types (Education Domain)
```typescript
entity_types: [
  "student",              // Students
  "course",               // Courses
  "assignment",           // Assignments
  "grade",                // Grades
  "attendance",           // Attendance
  "discussion",           // Discussions
  "project",              // Projects
  "learning_objective",   // Objectives
  "intervention",         // Interventions
  "student_metric",       // Metrics
  "generated_insight",
]
```

### Priority Fields (Student)
```typescript
student: [
  "student_name",
  "enrollment_status",
  "grade_level",
  "gpa",
  "attendance_rate",
  "at_risk",
  "advisor",
  "program",
  "cohort",
  "engagement_score",
]
```

---

## Summary: Schema Alignment Strategy

### 1. Common Entities (All Departments)
- `account` - Company/Organization
- `contact` - People
- `generated_insight` - AI insights
- `activity` - Actions/Events

### 2. Department-Specific Entities
- **CS**: `success_plan`, `ticket`, `engagement`, `risk_register`
- **Sales**: `opportunity`, `lead`, `pipeline_stage`
- **Marketing**: `campaign`, `lead`, `content_asset`
- **BizOps**: `project`, `workflow`, `kpi`, `okr`
- **Finance**: `invoice`, `expense`, `budget`, `revenue_entry`
- **Product**: `feature`, `bug`, `sprint`, `release`
- **Service**: `ticket`, `knowledge_article`, `csat_survey`
- **Procurement**: `vendor`, `contract`, `purchase_order`
- **IT Admin**: `system`, `incident`, `vulnerability`, `license`
- **Education**: `student`, `course`, `assignment`, `grade`

### 3. BFF Transform Layer
All UI fields are **transformed** from technical schema fields:
```
health_score → "Health Score" → Visual indicator
arr → "$2.4M ARR" → Formatted currency
days_to_renewal → "29 days" → Human readable
count(*) WHERE status='open' → "47 Open Tickets" → Aggregated label
```

### 4. Priority Fields Drive UI
Each department has **20+ priority fields** per entity that map directly to UI components:
- KPI cards (top metrics)
- Charts (trends over time)
- Lists (records with key fields)
- Alerts (conditional formatting)

---

## File Locations

| Component | Path |
|-----------|------|
| **Schema Definition** | `services/workflow/src/index.ts` (DOMAIN_SPINE_CONFIG) |
| **CS Data Model** | `apps/web/src/components/domains/account-success/csm-intelligence-data.ts` |
| **UI Dashboards** | `apps/web/src/components/domains/*/dashboard.tsx` |
| **BFF Projection** | `services/workflow/src/index.ts` (getProjection) |
| **BFF Views** | `services/workflow/src/views.ts` (buildAccount360View) |
