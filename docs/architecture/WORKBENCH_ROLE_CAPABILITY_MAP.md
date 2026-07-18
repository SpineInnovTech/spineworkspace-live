# IntegrateWise — Workbench Role→Capability Map

**Status**: CANONICAL
**Date**: July 17, 2026
**Source**: IW-CUS-ZERO source + MCP Pool capabilities

---

# I. THE WORKBENCH MATHEMATICS

```
12 roles × departmental modules = 132 role-specific views
Each view = State Composition + Capability Composition + Twin Cognition
```

---

# II. ROLE → TOOL → CAPABILITY MAP

## 1. Customer Success (CTX_CS)

**Departmental Modules**: Home, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Risks, Expansion, Analytics

### Connected Apps & Tools

| Module        | Primary App               | Secondary Apps      | MCP Capabilities                           |
| ------------- | ------------------------- | ------------------- | ------------------------------------------ |
| **Home**      | Dashboard                 | —                   | `spine.entity.*`, `analytics.*`            |
| **Accounts**  | Salesforce / HubSpot      | Zendesk, Intercom   | `connections.get`, `sync.*`, `entity360.*` |
| **Contacts**  | Salesforce / HubSpot      | LinkedIn            | `connections.list`, `sync.*`               |
| **Meetings**  | Google Calendar / Outlook | Calendly, Zoom      | `connections.get`, `calendar.*`            |
| **Docs**      | Google Drive / Notion     | Confluence          | `connections.get`, `knowledge.*`           |
| **Tasks**     | Asana / Linear            | Jira                | `tasks.*`, `connections.get`               |
| **Calendar**  | Google Calendar           | Outlook             | `calendar.*`, `connections.get`            |
| **Risks**     | Depth Matrix              | Zendesk, Stripe     | `signals.*`, `entity360.*`                 |
| **Expansion** | Salesforce / HubSpot      | Stripe, Chargebee   | `connections.get`, `analytics.*`           |
| **Analytics** | Built-in                  | Mixpanel, Amplitude | `analytics.*`, `spine.entity.*`            |

### Role-Specific Capabilities

```yaml
role: customer-success
departmental_capabilities:
  - entity360.account
  - entity360.contact
  - signals.risk
  - signals.churn
  - signals.expansion
  - tasks.create
  - tasks.assign
  - meetings.schedule
  - docs.read
  - docs.create
  - analytics.health_score
  - analytics.nrr
  - analytics.renewal_risk
twin_capabilities:
  - twin.proactive_risk_alerts
  - twin.qbr_preparation
  - twin.account_health_analysis
  - twin.expansion_recommendations
```

---

## 2. Sales (CTX_SALES)

**Departmental Modules**: Home, Pipeline, Accounts, Contacts, Meetings, Tasks, Calendar, Docs, Analytics

### Connected Apps & Tools

| Module        | Primary App           | Secondary Apps     | MCP Capabilities                          |
| ------------- | --------------------- | ------------------ | ----------------------------------------- |
| **Home**      | Dashboard             | —                  | `spine.entity.*`, `analytics.*`           |
| **Pipeline**  | Salesforce / HubSpot  | Pipedrive, Close   | `connections.get`, `sync.*`, `pipeline.*` |
| **Accounts**  | Salesforce / HubSpot  | LinkedIn Sales Nav | `connections.get`, `sync.*`               |
| **Contacts**  | Salesforce / HubSpot  | LinkedIn           | `connections.list`, `sync.*`              |
| **Meetings**  | Google Calendar       | Calendly, Gong     | `calendar.*`, `connections.get`           |
| **Tasks**     | Salesforce / HubSpot  | Asana, Linear      | `tasks.*`, `connections.get`              |
| **Calendar**  | Google Calendar       | Outlook            | `calendar.*`, `connections.get`           |
| **Docs**      | Google Drive / Notion | DocuSign           | `connections.get`, `knowledge.*`          |
| **Analytics** | Built-in              | Salesforce Reports | `analytics.*`, `spine.entity.*`           |

### Role-Specific Capabilities

```yaml
role: sales
departmental_capabilities:
  - entity360.account
  - entity360.contact
  - entity360.deal
  - pipeline.view
  - pipeline.update
  - deals.create
  - deals.stage_change
  - contacts.create
  - contacts enrich
  - meetings.schedule
  - tasks.create
  - docs.read
  - docs.create
  - analytics.pipeline_velocity
  - analytics.win_rate
  - analytics.quota_attainment
twin_capabilities:
  - twin.deal_risk_analysis
  - twin.meeting_preparation
  - twin.follow_up_drafts
  - twin.forecast_update
```

---

## 3. Support (CTX_SUPPORT)

**Departmental Modules**: Home, Accounts, Contacts, Tasks, Calendar, Knowledge Space, Analytics

### Connected Apps & Tools

| Module              | Primary App         | Secondary Apps  | MCP Capabilities                 |
| ------------------- | ------------------- | --------------- | -------------------------------- |
| **Home**            | Dashboard           | —               | `spine.entity.*`, `analytics.*`  |
| **Accounts**        | Zendesk / Intercom  | Salesforce      | `connections.get`, `sync.*`      |
| **Contacts**        | Zendesk / Intercom  | Salesforce      | `connections.list`, `sync.*`     |
| **Tasks**           | Zendesk / Jira      | Asana           | `tasks.*`, `connections.get`     |
| **Calendar**        | Google Calendar     | —               | `calendar.*`, `connections.get`  |
| **Knowledge Space** | Confluence / Notion | Guru, Slab      | `connections.get`, `knowledge.*` |
| **Analytics**       | Built-in            | Zendesk Explore | `analytics.*`, `spine.entity.*`  |

### Role-Specific Capabilities

```yaml
role: support
departmental_capabilities:
  - entity360.account
  - entity360.contact
  - entity360.ticket
  - tickets.create
  - tickets.escalate
  - tickets.resolve
  - knowledge.search
  - knowledge.create
  - tasks.create
  - analytics.csat
  - analytics.first_response_time
  - analytics.resolution_time
twin_capabilities:
  - twin.ticket_summary
  - twin.knowledge_suggestion
  - twin.escalation_prediction
  - twin.response_draft
```

---

## 4. Project Management (CTX_PM)

**Departmental Modules**: Home, Projects, Tasks, Docs, Meetings, Calendar, Knowledge Space, Analytics

### Connected Apps & Tools

| Module              | Primary App         | Secondary Apps | MCP Capabilities                          |
| ------------------- | ------------------- | -------------- | ----------------------------------------- |
| **Home**            | Dashboard           | —              | `spine.entity.*`, `analytics.*`           |
| **Projects**        | Jira / Linear       | Asana, Monday  | `connections.get`, `sync.*`, `projects.*` |
| **Tasks**           | Jira / Linear       | Asana          | `tasks.*`, `connections.get`              |
| **Docs**            | Notion / Confluence | Google Drive   | `connections.get`, `knowledge.*`          |
| **Meetings**        | Google Calendar     | Zoom, Teams    | `calendar.*`, `connections.get`           |
| **Calendar**        | Google Calendar     | Outlook        | `calendar.*`, `connections.get`           |
| **Knowledge Space** | Confluence / Notion | Guru           | `connections.get`, `knowledge.*`          |
| **Analytics**       | Built-in            | Jira Reports   | `analytics.*`, `spine.entity.*`           |

### Role-Specific Capabilities

```yaml
role: project-management
departmental_capabilities:
  - entity360.project
  - entity360.task
  - projects.create
  - projects.update
  - tasks.create
  - tasks.assign
  - tasks.status_change
  - docs.read
  - docs.create
  - meetings.schedule
  - knowledge.search
  - analytics.project_velocity
  - analytics.burndown
twin_capabilities:
  - twin.project_status_summary
  - twin.blocker_identification
  - twin.resource_allocation
  - twin.sprint_planning
```

---

## 5. Marketing (CTX_MARKETING)

**Departmental Modules**: Home, Analytics, Contacts, Docs, Calendar

### Connected Apps & Tools

| Module        | Primary App                | Secondary Apps      | MCP Capabilities                 |
| ------------- | -------------------------- | ------------------- | -------------------------------- |
| **Home**      | Dashboard                  | —                   | `spine.entity.*`, `analytics.*`  |
| **Analytics** | HubSpot / Google Analytics | Mixpanel, Amplitude | `analytics.*`, `connections.get` |
| **Contacts**  | HubSpot                    | LinkedIn, Mailchimp | `connections.list`, `sync.*`     |
| **Docs**      | Google Drive / Notion      | Canva               | `connections.get`, `knowledge.*` |
| **Calendar**  | Google Calendar            | —                   | `calendar.*`, `connections.get`  |

### Role-Specific Capabilities

```yaml
role: marketing
departmental_capabilities:
  - entity360.campaign
  - entity360.contact
  - campaigns.create
  - campaigns.track
  - contacts.segment
  - contacts.enrich
  - docs.read
  - docs.create
  - analytics.campaign_performance
  - analytics.lead_attribution
  - analytics.content_engagement
twin_capabilities:
  - twin.campaign_analysis
  - twin.content_recommendation
  - twin.audience_segmentation
  - twin.attribution_report
```

---

## 6. Business Operations (CTX_BIZOPS)

**Departmental Modules**: Home, Projects, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Notes, Knowledge Space, Team, Pipeline, Risks, Expansion, Analytics

### Connected Apps & Tools

| Module  | Primary App      | Secondary Apps | MCP Capabilities |
| ------- | ---------------- | -------------- | ---------------- |
| **All** | All integrations | —              | All capabilities |

### Role-Specific Capabilities

```yaml
role: business-operations
departmental_capabilities:
  - entity360.* # All entity types
  - pipeline.* # Full pipeline access
  - tasks.* # Full task access
  - analytics.* # Full analytics access
  - knowledge.* # Full knowledge access
  - connections.* # Full connection management
  - sync.* # Full sync management
twin_capabilities:
  - twin.cross_department_analysis
  - twin.operational_insights
  - twin.process_optimization
  - twin.resource_allocation
```

---

## 7. Technology (CTX_TECH)

**Departmental Modules**: Home, Projects, Tasks, Docs, Knowledge Space, Analytics

### Connected Apps & Tools

| Module              | Primary App         | Secondary Apps   | MCP Capabilities                          |
| ------------------- | ------------------- | ---------------- | ----------------------------------------- |
| **Home**            | Dashboard           | —                | `spine.entity.*`, `analytics.*`           |
| **Projects**        | GitHub / GitLab     | Jira, Linear     | `connections.get`, `sync.*`, `projects.*` |
| **Tasks**           | GitHub Issues       | Jira, Linear     | `tasks.*`, `connections.get`              |
| **Docs**            | Notion / Confluence | GitHub Wiki      | `connections.get`, `knowledge.*`          |
| **Knowledge Space** | Confluence / Notion | Stack Overflow   | `connections.get`, `knowledge.*`          |
| **Analytics**       | Built-in            | GitHub Analytics | `analytics.*`, `spine.entity.*`           |

### Role-Specific Capabilities

```yaml
role: technology
departmental_capabilities:
  - entity360.project
  - entity360.task
  - projects.create
  - projects.update
  - tasks.create
  - tasks.assign
  - tasks.status_change
  - docs.read
  - docs.create
  - knowledge.search
  - analytics.sprint_velocity
  - analytics.deployment_frequency
  - analytics.incident_rate
twin_capabilities:
  - twin.code_review_summary
  - twin.deployment_risk
  - twin.incident_analysis
  - twin.technical_debt_assessment
```

---

## 8. Human Resources (CTX_HR)

**Departmental Modules**: Home, Team, Tasks, Docs, Meetings, Analytics

### Connected Apps & Tools

| Module        | Primary App           | Secondary Apps   | MCP Capabilities                 |
| ------------- | --------------------- | ---------------- | -------------------------------- |
| **Home**      | Dashboard             | —                | `spine.entity.*`, `analytics.*`  |
| **Team**      | BambooHR / Deel       | LinkedIn, Gusto  | `connections.get`, `sync.*`      |
| **Tasks**     | Asana / BambooHR      | Jira             | `tasks.*`, `connections.get`     |
| **Docs**      | Google Drive / Notion | BambooHR Docs    | `connections.get`, `knowledge.*` |
| **Meetings**  | Google Calendar       | Calendly         | `calendar.*`, `connections.get`  |
| **Analytics** | Built-in              | BambooHR Reports | `analytics.*`, `spine.entity.*`  |

### Role-Specific Capabilities

```yaml
role: human-resources
departmental_capabilities:
  - entity360.employee
  - entity360.project
  - team.view
  - team.onboard
  - team.offboard
  - tasks.create
  - docs.read
  - docs.create
  - meetings.schedule
  - analytics.headcount
  - analytics.retention
  - analytics.performance
twin_capabilities:
  - twin.onboarding_assistance
  - twin.retention_risk
  - twin.performance_insights
  - twin.policy_compliance
```

---

## 9. Finance (CTX_FINANCE)

**Departmental Modules**: Home, Accounts, Docs, Analytics

### Connected Apps & Tools

| Module        | Primary App           | Secondary Apps     | MCP Capabilities                 |
| ------------- | --------------------- | ------------------ | -------------------------------- |
| **Home**      | Dashboard             | —                  | `spine.entity.*`, `analytics.*`  |
| **Accounts**  | QuickBooks / Xero     | Stripe, Chargebee  | `connections.get`, `sync.*`      |
| **Docs**      | Google Drive / Notion | QuickBooks Docs    | `connections.get`, `knowledge.*` |
| **Analytics** | Built-in              | QuickBooks Reports | `analytics.*`, `spine.entity.*`  |

### Role-Specific Capabilities

```yaml
role: finance
departmental_capabilities:
  - entity360.account
  - entity360.invoice
  - entity360.subscription
  - accounts.view
  - accounts.reconcile
  - docs.read
  - docs.create
  - analytics.revenue
  - analytics.mrr
  - analytics.churn_cost
  - analytics.ltv
twin_capabilities:
  - twin.revenue_forecast
  - twin.invoice_reconciliation
  - twin.churn_cost_analysis
  - twin.ltv_projection
```

---

## 10. Legal (CTX_LEGAL)

**Departmental Modules**: Home, Docs, Tasks, Analytics

### Connected Apps & Tools

| Module        | Primary App           | Secondary Apps     | MCP Capabilities                 |
| ------------- | --------------------- | ------------------ | -------------------------------- |
| **Home**      | Dashboard             | —                  | `spine.entity.*`, `analytics.*`  |
| **Docs**      | Google Drive / Notion | DocuSign, Ironclad | `connections.get`, `knowledge.*` |
| **Tasks**     | Asana / Jira          | —                  | `tasks.*`, `connections.get`     |
| **Analytics** | Built-in              | —                  | `analytics.*`, `spine.entity.*`  |

### Role-Specific Capabilities

```yaml
role: legal
departmental_capabilities:
  - entity360.contract
  - entity360.compliance
  - docs.read
  - docs.create
  - docs.sign
  - tasks.create
  - tasks.track
  - analytics.contract_expiry
  - analytics.compliance_status
twin_capabilities:
  - twin.contract_review
  - twin.compliance_check
  - twin.risk_assessment
  - twin.renewal_reminder
```

---

## 11. Founder / Customer Zero (integratewise-apac)

**Departmental Modules**: All modules — Full console access

### Connected Apps & Tools

| Module              | Primary App            | Secondary Apps | MCP Capabilities                       |
| ------------------- | ---------------------- | -------------- | -------------------------------------- |
| **All**             | All integrations       | —              | All capabilities                       |
| **Operations**      | Admin panel            | —              | `admin.*`, `billing.*`, `tenants.*`    |
| **Integrations**    | Integration Management | —              | `connectors.*`, `sync.*`, `webhooks.*` |
| **Schema Registry** | Schema Management      | —              | `schemas.*`                            |

### Role-Specific Capabilities

```yaml
role: founder
departmental_capabilities:
  - entity360.* # All entity types
  - admin.* # Full admin access
  - billing.* # Billing management
  - tenants.* # Tenant management
  - connectors.* # Integration management
  - sync.* # Sync management
  - webhooks.* # Webhook management
  - schemas.* # Schema management
  - pipeline.* # Full pipeline access
  - analytics.* # Full analytics access
twin_capabilities:
  - twin.platform_health
  - twin.revenue_overview
  - twin.customer_success_overview
  - twin.operational_insights
  - twin.strategic_recommendations
```

---

## 12. Personal

**Departmental Modules**: Tasks, Calendar, Notes, Goals, Personal Knowledge Base

### Connected Apps & Tools

| Module          | Primary App        | Secondary Apps  | MCP Capabilities                 |
| --------------- | ------------------ | --------------- | -------------------------------- |
| **Tasks**       | Todoist / TickTick | Apple Reminders | `tasks.*`, `connections.get`     |
| **Calendar**    | Google Calendar    | Apple Calendar  | `calendar.*`, `connections.get`  |
| **Notes**       | Notion / Obsidian  | Apple Notes     | `connections.get`, `knowledge.*` |
| **Goals**       | Notion / Obsidian  | —               | `connections.get`, `knowledge.*` |
| **Personal KB** | Notion / Obsidian  | Readwise        | `connections.get`, `knowledge.*` |

### Role-Specific Capabilities

```yaml
role: personal
departmental_capabilities:
  - tasks.create
  - tasks.complete
  - calendar.view
  - calendar.schedule
  - notes.create
  - notes.search
  - knowledge.search
  - knowledge.create
twin_capabilities:
  - twin.daily_briefing
  - twin.task_prioritization
  - twin.meeting_preparation
  - twin.personal_insights
```

---

# III. CAPABILITY FABRIC MAP

## MCP Pool Capabilities by Category

| Category        | Capabilities                    | Used By Roles                              |
| --------------- | ------------------------------- | ------------------------------------------ |
| **Entity**      | `entity360.*`, `spine.entity.*` | All                                        |
| **Connections** | `connections.*`, `oauth.*`      | All                                        |
| **Sync**        | `sync.*`                        | All (via connectors)                       |
| **Tasks**       | `tasks.*`                       | All (departmental)                         |
| **Analytics**   | `analytics.*`                   | All                                        |
| **Knowledge**   | `knowledge.*`                   | CS, Support, PM, Tech, HR, Legal, Personal |
| **Pipeline**    | `pipeline.*`                    | Sales, BizOps, Founder                     |
| **Signals**     | `signals.*`                     | CS, BizOps, Founder                        |
| **Projects**    | `projects.*`                    | PM, Tech, BizOps, HR                       |
| **Calendar**    | `calendar.*`                    | CS, Sales, Support, PM, HR, Personal       |
| **Documents**   | `docs.*`                        | All (departmental)                         |
| **Meetings**    | `meetings.*`                    | CS, Sales, PM, HR, BizOps                  |
| **Admin**       | `admin.*`                       | Founder only                               |
| **Billing**     | `billing.*`                     | Founder only                               |
| **Connectors**  | `connectors.*`                  | Founder, BizOps                            |
| **Webhooks**    | `webhooks.*`                    | Founder, BizOps                            |
| **Schemas**     | `schemas.*`                     | Founder, BizOps                            |

---

# IV. TWIN COGNITION MAP

## Twin Capabilities by Role

| Role                    | Twin Capabilities                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| **Customer Success**    | Proactive risk alerts, QBR preparation, account health analysis, expansion recommendations |
| **Sales**               | Deal risk analysis, meeting preparation, follow-up drafts, forecast update                 |
| **Support**             | Ticket summary, knowledge suggestion, escalation prediction, response draft                |
| **Project Management**  | Project status summary, blocker identification, resource allocation, sprint planning       |
| **Marketing**           | Campaign analysis, content recommendation, audience segmentation, attribution report       |
| **Business Operations** | Cross-department analysis, operational insights, process optimization, resource allocation |
| **Technology**          | Code review summary, deployment risk, incident analysis, technical debt assessment         |
| **Human Resources**     | Onboarding assistance, retention risk, performance insights, policy compliance             |
| **Finance**             | Revenue forecast, invoice reconciliation, churn cost analysis, LTV projection              |
| **Legal**               | Contract review, compliance check, risk assessment, renewal reminder                       |
| **Founder**             | Platform health, revenue overview, customer success overview, strategic recommendations    |
| **Personal**            | Daily briefing, task prioritization, meeting preparation, personal insights                |

---

# V. IMPLEMENTATION ORDER

## Phase 1: Foundation (Complete)

1. ✅ MCP Pool registry (55 capabilities)
2. ✅ Provider Management MCP (15 capabilities)
3. ✅ Integration Management MCP (28 capabilities)
4. ✅ Task Management MCP (12 capabilities)
5. ✅ Spine entities (7 types)

## Phase 2: Role → Capability Wiring (Next)

1. Create `packages/workbench-config/` with role→capability mappings
2. Wire each role's modules to specific MCP capabilities
3. Implement capability resolution per role
4. Add Twin cognition triggers per role

## Phase 3: View Enhancement

1. Enhance each module view with tool-specific UI
2. Add capability-aware components
3. Implement role-based capability rendering
4. Add Twin intervention points per view

## Phase 4: Cross-Role Intelligence

1. Implement cross-department insights
2. Add role-specific analytics dashboards
3. Implement Twin cross-role recommendations
4. Add operational intelligence layer
