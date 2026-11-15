# SpineWorkspace Canonical Sidebar Structure Per Domain

**Date**: 2026-08-23
**Status**: Canonical Definition

---

## Overview

Every role/department gets the same **16 canonical sections** in their sidebar, with one role-specific "Portfolio" section replacing the generic "Entity Database" section. The sidebar is filtered by role × department × industry via the Projection Engine.

### Shared Sidebar Architecture

```
┌─────────────────────────────────────┐
│  HOME                               │  ← Dashboard (role-specific brief)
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

## Role-Specific Sidebar Definitions

### 1. FOUNDER

| Section                           | ID                 | UI Pattern        | Primary Entities                                    | Route                      |
| --------------------------------- | ------------------ | ----------------- | --------------------------------------------------- | -------------------------- |
| Home / Role Brief                 | founder.section.01 | Page              | KPI; Signal; Task; Decision                         | `/home`                    |
| My Work                           | founder.section.02 | Table + Board     | Task; Commitment; Approval                          | `/my-work`                 |
| **Strategic Objective Portfolio** | founder.section.03 | Table             | Strategic Objective; Initiative; KPI; Company Risk  | `/work/strategy`           |
| Entity 360                        | founder.section.04 | Page              | Primary entity + relationships + timeline           | `/entity/[id]`             |
| Pipeline / Queue                  | founder.section.05 | Board             | Company Risk; Decision; Approval; Department Health | `/queue`                   |
| Timeline                          | founder.section.06 | Timeline          | Event; Conversation; Decision; Outcome              | `/timeline`                |
| Calendar                          | founder.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                   | `/communications/calendar` |
| Communications                    | founder.section.08 | Inbox + Thread    | Conversation; Message; Contact                      | `/communications`          |
| Documents & Knowledge             | founder.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence           | `/documents`               |
| Signals & Risks                   | founder.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                     | `/signals`                 |
| Approvals                         | founder.section.11 | Queue             | Proposal; Approval; Evidence                        | `/approvals`               |
| Planning Canvas                   | founder.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision          | `/canvas`                  |
| Reports & Metrics                 | founder.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                      | `/reports`                 |
| Automation & Playbooks            | founder.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution           | `/automation`              |
| Recent Work                       | founder.section.15 | Linked View       | Recently viewed / changed entities                  | `/recent-work`             |
| Twin Detail                       | founder.section.16 | Context Panel     | Active entity + evidence + memory + capabilities    | (click-triggered)          |

---

### 2. SALES

| Section                   | ID               | UI Pattern        | Primary Entities                                     | Route                      |
| ------------------------- | ---------------- | ----------------- | ---------------------------------------------------- | -------------------------- |
| Home / Role Brief         | sales.section.01 | Page              | KPI; Signal; Task; Decision                          | `/home`                    |
| My Work                   | sales.section.02 | Table + Board     | Task; Commitment; Approval                           | `/my-work`                 |
| **Opportunity Portfolio** | sales.section.03 | Table             | Lead; Account; Contact; Opportunity                  | `/work/sales`              |
| Entity 360                | sales.section.04 | Page              | Primary entity + relationships + timeline            | `/entity/[id]`             |
| Pipeline / Queue          | sales.section.05 | Board             | Opportunity; Pipeline Stage; Sales Activity; Meeting | `/queue`                   |
| Timeline                  | sales.section.06 | Timeline          | Event; Conversation; Decision; Outcome               | `/timeline`                |
| Calendar                  | sales.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                    | `/communications/calendar` |
| Communications            | sales.section.08 | Inbox + Thread    | Conversation; Message; Contact                       | `/communications`          |
| Documents & Knowledge     | sales.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence            | `/documents`               |
| Signals & Risks           | sales.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                      | `/signals`                 |
| Approvals                 | sales.section.11 | Queue             | Proposal; Approval; Evidence                         | `/approvals`               |
| Planning Canvas           | sales.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision           | `/canvas`                  |
| Reports & Metrics         | sales.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                       | `/reports`                 |
| Automation & Playbooks    | sales.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution            | `/automation`              |
| Recent Work               | sales.section.15 | Linked View       | Recently viewed / changed entities                   | `/recent-work`             |
| Twin Detail               | sales.section.16 | Context Panel     | Active entity + evidence + memory + capabilities     | (click-triggered)          |

---

### 3. MARKETING

| Section                | ID                   | UI Pattern        | Primary Entities                                 | Route                      |
| ---------------------- | -------------------- | ----------------- | ------------------------------------------------ | -------------------------- |
| Home / Role Brief      | marketing.section.01 | Page              | KPI; Signal; Task; Decision                      | `/home`                    |
| My Work                | marketing.section.02 | Table + Board     | Task; Commitment; Approval                       | `/my-work`                 |
| **Campaign Portfolio** | marketing.section.03 | Table             | Campaign; Audience; Lead; Contact                | `/work/marketing`          |
| Entity 360             | marketing.section.04 | Page              | Primary entity + relationships + timeline        | `/entity/[id]`             |
| Pipeline / Queue       | marketing.section.05 | Board             | Contact; Content Asset; Channel; Touchpoint      | `/queue`                   |
| Timeline               | marketing.section.06 | Timeline          | Event; Conversation; Decision; Outcome           | `/timeline`                |
| Calendar               | marketing.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                | `/communications/calendar` |
| Communications         | marketing.section.08 | Inbox + Thread    | Conversation; Message; Contact                   | `/communications`          |
| Documents & Knowledge  | marketing.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence        | `/documents`               |
| Signals & Risks        | marketing.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                  | `/signals`                 |
| Approvals              | marketing.section.11 | Queue             | Proposal; Approval; Evidence                     | `/approvals`               |
| Planning Canvas        | marketing.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision       | `/canvas`                  |
| Reports & Metrics      | marketing.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                   | `/reports`                 |
| Automation & Playbooks | marketing.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution        | `/automation`              |
| Recent Work            | marketing.section.15 | Linked View       | Recently viewed / changed entities               | `/recent-work`             |
| Twin Detail            | marketing.section.16 | Context Panel     | Active entity + evidence + memory + capabilities | (click-triggered)          |

---

### 4. CUSTOMER SUCCESS

| Section                | ID                          | UI Pattern        | Primary Entities                                    | Route                      |
| ---------------------- | --------------------------- | ----------------- | --------------------------------------------------- | -------------------------- |
| Home / Role Brief      | customer_success.section.01 | Page              | KPI; Signal; Task; Decision                         | `/home`                    |
| My Work                | customer_success.section.02 | Table + Board     | Task; Commitment; Approval                          | `/my-work`                 |
| **Account Portfolio**  | customer_success.section.03 | Table             | Account; Contact; Health Snapshot; Renewal          | `/work/customer-success`   |
| Entity 360             | customer_success.section.04 | Page              | Primary entity + relationships + timeline           | `/entity/[id]`             |
| Pipeline / Queue       | customer_success.section.05 | Board             | Renewal; Success Plan; Adoption Metric; Risk Signal | `/queue`                   |
| Timeline               | customer_success.section.06 | Timeline          | Event; Conversation; Decision; Outcome              | `/timeline`                |
| Calendar               | customer_success.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                   | `/communications/calendar` |
| Communications         | customer_success.section.08 | Inbox + Thread    | Conversation; Message; Contact                      | `/communications`          |
| Documents & Knowledge  | customer_success.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence           | `/documents`               |
| Signals & Risks        | customer_success.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                     | `/signals`                 |
| Approvals              | customer_success.section.11 | Queue             | Proposal; Approval; Evidence                        | `/approvals`               |
| Planning Canvas        | customer_success.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision          | `/canvas`                  |
| Reports & Metrics      | customer_success.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                      | `/reports`                 |
| Automation & Playbooks | customer_success.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution           | `/automation`              |
| Recent Work            | customer_success.section.15 | Linked View       | Recently viewed / changed entities                  | `/recent-work`             |
| Twin Detail            | customer_success.section.16 | Context Panel     | Active entity + evidence + memory + capabilities    | (click-triggered)          |

---

### 5. SUPPORT

| Section                | ID                 | UI Pattern        | Primary Entities                                 | Route                      |
| ---------------------- | ------------------ | ----------------- | ------------------------------------------------ | -------------------------- |
| Home / Role Brief      | support.section.01 | Page              | KPI; Signal; Task; Decision                      | `/home`                    |
| My Work                | support.section.02 | Table + Board     | Task; Commitment; Approval                       | `/my-work`                 |
| **Ticket Portfolio**   | support.section.03 | Table             | Ticket; Account; Contact; Incident               | `/work/support`            |
| Entity 360             | support.section.04 | Page              | Primary entity + relationships + timeline        | `/entity/[id]`             |
| Pipeline / Queue       | support.section.05 | Board             | Incident; SLA; Escalation; Conversation          | `/queue`                   |
| Timeline               | support.section.06 | Timeline          | Event; Conversation; Decision; Outcome           | `/timeline`                |
| Calendar               | support.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                | `/communications/calendar` |
| Communications         | support.section.08 | Inbox + Thread    | Conversation; Message; Contact                   | `/communications`          |
| Documents & Knowledge  | support.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence        | `/documents`               |
| Signals & Risks        | support.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                  | `/signals`                 |
| Approvals              | support.section.11 | Queue             | Proposal; Approval; Evidence                     | `/approvals`               |
| Planning Canvas        | support.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision       | `/canvas`                  |
| Reports & Metrics      | support.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                   | `/reports`                 |
| Automation & Playbooks | support.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution        | `/automation`              |
| Recent Work            | support.section.15 | Linked View       | Recently viewed / changed entities               | `/recent-work`             |
| Twin Detail            | support.section.16 | Context Panel     | Active entity + evidence + memory + capabilities | (click-triggered)          |

---

### 6. FINANCE

| Section                | ID                 | UI Pattern        | Primary Entities                                 | Route                      |
| ---------------------- | ------------------ | ----------------- | ------------------------------------------------ | -------------------------- |
| Home / Role Brief      | finance.section.01 | Page              | KPI; Signal; Task; Decision                      | `/home`                    |
| My Work                | finance.section.02 | Table + Board     | Task; Commitment; Approval                       | `/my-work`                 |
| **Invoice Portfolio**  | finance.section.03 | Table             | Financial Account; Customer; Vendor; Invoice     | `/work/finance`            |
| Entity 360             | finance.section.04 | Page              | Primary entity + relationships + timeline        | `/entity/[id]`             |
| Pipeline / Queue       | finance.section.05 | Board             | Invoice; Payment; Expense; Purchase Order        | `/queue`                   |
| Timeline               | finance.section.06 | Timeline          | Event; Conversation; Decision; Outcome           | `/timeline`                |
| Calendar               | finance.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                | `/communications/calendar` |
| Communications         | finance.section.08 | Inbox + Thread    | Conversation; Message; Contact                   | `/communications`          |
| Documents & Knowledge  | finance.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence        | `/documents`               |
| Signals & Risks        | finance.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                  | `/signals`                 |
| Approvals              | finance.section.11 | Queue             | Proposal; Approval; Evidence                     | `/approvals`               |
| Planning Canvas        | finance.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision       | `/canvas`                  |
| Reports & Metrics      | finance.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                   | `/reports`                 |
| Automation & Playbooks | finance.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution        | `/automation`              |
| Recent Work            | finance.section.15 | Linked View       | Recently viewed / changed entities               | `/recent-work`             |
| Twin Detail            | finance.section.16 | Context Panel     | Active entity + evidence + memory + capabilities | (click-triggered)          |

---

### 7. HUMAN RESOURCES

| Section                | ID                         | UI Pattern        | Primary Entities                                    | Route                      |
| ---------------------- | -------------------------- | ----------------- | --------------------------------------------------- | -------------------------- |
| Home / Role Brief      | human_resources.section.01 | Page              | KPI; Signal; Task; Decision                         | `/home`                    |
| My Work                | human_resources.section.02 | Table + Board     | Task; Commitment; Approval                          | `/my-work`                 |
| **Employee Portfolio** | human_resources.section.03 | Table             | Employee; Candidate; Position; Department           | `/work/hr`                 |
| Entity 360             | human_resources.section.04 | Page              | Primary entity + relationships + timeline           | `/entity/[id]`             |
| Pipeline / Queue       | human_resources.section.05 | Board             | Department; Team; Employee Goal; Performance Review | `/queue`                   |
| Timeline               | human_resources.section.06 | Timeline          | Event; Conversation; Decision; Outcome              | `/timeline`                |
| Calendar               | human_resources.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                   | `/communications/calendar` |
| Communications         | human_resources.section.08 | Inbox + Thread    | Conversation; Message; Contact                      | `/communications`          |
| Documents & Knowledge  | human_resources.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence           | `/documents`               |
| Signals & Risks        | human_resources.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                     | `/signals`                 |
| Approvals              | human_resources.section.11 | Queue             | Proposal; Approval; Evidence                        | `/approvals`               |
| Planning Canvas        | human_resources.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision          | `/canvas`                  |
| Reports & Metrics      | human_resources.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                      | `/reports`                 |
| Automation & Playbooks | human_resources.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution           | `/automation`              |
| Recent Work            | human_resources.section.15 | Linked View       | Recently viewed / changed entities                  | `/recent-work`             |
| Twin Detail            | human_resources.section.16 | Context Panel     | Active entity + evidence + memory + capabilities    | (click-triggered)          |

---

### 8. LEGAL

| Section                | ID               | UI Pattern        | Primary Entities                                     | Route                      |
| ---------------------- | ---------------- | ----------------- | ---------------------------------------------------- | -------------------------- |
| Home / Role Brief      | legal.section.01 | Page              | KPI; Signal; Task; Decision                          | `/home`                    |
| My Work                | legal.section.02 | Table + Board     | Task; Commitment; Approval                           | `/my-work`                 |
| **Contract Portfolio** | legal.section.03 | Table             | Matter; Contract; Clause; Obligation                 | `/work/legal`              |
| Entity 360             | legal.section.04 | Page              | Primary entity + relationships + timeline            | `/entity/[id]`             |
| Pipeline / Queue       | legal.section.05 | Board             | Obligation; Counterparty; Legal Entity; Legal Policy | `/queue`                   |
| Timeline               | legal.section.06 | Timeline          | Event; Conversation; Decision; Outcome               | `/timeline`                |
| Calendar               | legal.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                    | `/communications/calendar` |
| Communications         | legal.section.08 | Inbox + Thread    | Conversation; Message; Contact                       | `/communications`          |
| Documents & Knowledge  | legal.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence            | `/documents`               |
| Signals & Risks        | legal.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                      | `/signals`                 |
| Approvals              | legal.section.11 | Queue             | Proposal; Approval; Evidence                         | `/approvals`               |
| Planning Canvas        | legal.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision           | `/canvas`                  |
| Reports & Metrics      | legal.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                       | `/reports`                 |
| Automation & Playbooks | legal.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution            | `/automation`              |
| Recent Work            | legal.section.15 | Linked View       | Recently viewed / changed entities                   | `/recent-work`             |
| Twin Detail            | legal.section.16 | Context Panel     | Active entity + evidence + memory + capabilities     | (click-triggered)          |

---

### 9. BUSINESS OPERATIONS

| Section                | ID                             | UI Pattern        | Primary Entities                                 | Route                      |
| ---------------------- | ------------------------------ | ----------------- | ------------------------------------------------ | -------------------------- |
| Home / Role Brief      | business_operations.section.01 | Page              | KPI; Signal; Task; Decision                      | `/home`                    |
| My Work                | business_operations.section.02 | Table + Board     | Task; Commitment; Approval                       | `/my-work`                 |
| **Process Portfolio**  | business_operations.section.03 | Table             | Process; Workflow; Request; Task                 | `/work/operations`         |
| Entity 360             | business_operations.section.04 | Page              | Primary entity + relationships + timeline        | `/entity/[id]`             |
| Pipeline / Queue       | business_operations.section.05 | Board             | Task; Initiative; KPI; Operational Risk          | `/queue`                   |
| Timeline               | business_operations.section.06 | Timeline          | Event; Conversation; Decision; Outcome           | `/timeline`                |
| Calendar               | business_operations.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                | `/communications/calendar` |
| Communications         | business_operations.section.08 | Inbox + Thread    | Conversation; Message; Contact                   | `/communications`          |
| Documents & Knowledge  | business_operations.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence        | `/documents`               |
| Signals & Risks        | business_operations.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                  | `/signals`                 |
| Approvals              | business_operations.section.11 | Queue             | Proposal; Approval; Evidence                     | `/approvals`               |
| Planning Canvas        | business_operations.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision       | `/canvas`                  |
| Reports & Metrics      | business_operations.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                   | `/reports`                 |
| Automation & Playbooks | business_operations.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution        | `/automation`              |
| Recent Work            | business_operations.section.15 | Linked View       | Recently viewed / changed entities               | `/recent-work`             |
| Twin Detail            | business_operations.section.16 | Context Panel     | Active entity + evidence + memory + capabilities | (click-triggered)          |

---

### 10. TECHNOLOGY

| Section                | ID                    | UI Pattern        | Primary Entities                                         | Route                      |
| ---------------------- | --------------------- | ----------------- | -------------------------------------------------------- | -------------------------- |
| Home / Role Brief      | technology.section.01 | Page              | KPI; Signal; Task; Decision                              | `/home`                    |
| My Work                | technology.section.02 | Table + Board     | Task; Commitment; Approval                               | `/my-work`                 |
| **Service Portfolio**  | technology.section.03 | Table             | Service; Application; Repository; Pull Request           | `/work/engineering`        |
| Entity 360             | technology.section.04 | Page              | Primary entity + relationships + timeline                | `/entity/[id]`             |
| Pipeline / Queue       | technology.section.05 | Board             | Pull Request; Engineering Issue; Deployment; Environment | `/queue`                   |
| Timeline               | technology.section.06 | Timeline          | Event; Conversation; Decision; Outcome                   | `/timeline`                |
| Calendar               | technology.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                        | `/communications/calendar` |
| Communications         | technology.section.08 | Inbox + Thread    | Conversation; Message; Contact                           | `/communications`          |
| Documents & Knowledge  | technology.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence                | `/documents`               |
| Signals & Risks        | technology.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                          | `/signals`                 |
| Approvals              | technology.section.11 | Queue             | Proposal; Approval; Evidence                             | `/approvals`               |
| Planning Canvas        | technology.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision               | `/canvas`                  |
| Reports & Metrics      | technology.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                           | `/reports`                 |
| Automation & Playbooks | technology.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution                | `/automation`              |
| Recent Work            | technology.section.15 | Linked View       | Recently viewed / changed entities                       | `/recent-work`             |
| Twin Detail            | technology.section.16 | Context Panel     | Active entity + evidence + memory + capabilities         | (click-triggered)          |

---

### 11. PROJECT MANAGEMENT

| Section                | ID                            | UI Pattern        | Primary Entities                                 | Route                      |
| ---------------------- | ----------------------------- | ----------------- | ------------------------------------------------ | -------------------------- |
| Home / Role Brief      | project_management.section.01 | Page              | KPI; Signal; Task; Decision                      | `/home`                    |
| My Work                | project_management.section.02 | Table + Board     | Task; Commitment; Approval                       | `/my-work`                 |
| **Project Portfolio**  | project_management.section.03 | Table             | Project; Program; Milestone; Work Item           | `/work/projects`           |
| Entity 360             | project_management.section.04 | Page              | Primary entity + relationships + timeline        | `/entity/[id]`             |
| Pipeline / Queue       | project_management.section.05 | Board             | Work Item; Sprint; Epic; Dependency              | `/queue`                   |
| Timeline               | project_management.section.06 | Timeline          | Event; Conversation; Decision; Outcome           | `/timeline`                |
| Calendar               | project_management.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                | `/communications/calendar` |
| Communications         | project_management.section.08 | Inbox + Thread    | Conversation; Message; Contact                   | `/communications`          |
| Documents & Knowledge  | project_management.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence        | `/documents`               |
| Signals & Risks        | project_management.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                  | `/signals`                 |
| Approvals              | project_management.section.11 | Queue             | Proposal; Approval; Evidence                     | `/approvals`               |
| Planning Canvas        | project_management.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision       | `/canvas`                  |
| Reports & Metrics      | project_management.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                   | `/reports`                 |
| Automation & Playbooks | project_management.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution        | `/automation`              |
| Recent Work            | project_management.section.15 | Linked View       | Recently viewed / changed entities               | `/recent-work`             |
| Twin Detail            | project_management.section.16 | Context Panel     | Active entity + evidence + memory + capabilities | (click-triggered)          |

---

### 12. PERSONAL

| Section                     | ID                  | UI Pattern        | Primary Entities                                                | Route                      |
| --------------------------- | ------------------- | ----------------- | --------------------------------------------------------------- | -------------------------- |
| Home / Role Brief           | personal.section.01 | Page              | KPI; Signal; Task; Decision                                     | `/home`                    |
| My Work                     | personal.section.02 | Table + Board     | Task; Commitment; Approval                                      | `/my-work`                 |
| **Personal Task Portfolio** | personal.section.03 | Table             | Personal Task; Personal Goal; Note; Personal Document           | `/personal`                |
| Entity 360                  | personal.section.04 | Page              | Primary entity + relationships + timeline                       | `/entity/[id]`             |
| Pipeline / Queue            | personal.section.05 | Board             | Personal Document; Bookmark; Personal Contact; Personal Meeting | `/queue`                   |
| Timeline                    | personal.section.06 | Timeline          | Event; Conversation; Decision; Outcome                          | `/timeline`                |
| Calendar                    | personal.section.07 | Calendar          | Meeting; Task; Milestone; Renewal                               | `/communications/calendar` |
| Communications              | personal.section.08 | Inbox + Thread    | Conversation; Message; Contact                                  | `/communications`          |
| Documents & Knowledge       | personal.section.09 | Page + Database   | Document; Attachment; Knowledge; Evidence                       | `/documents`               |
| Signals & Risks             | personal.section.10 | Table + Cards     | Signal; Risk; Metric; Exception                                 | `/signals`                 |
| Approvals                   | personal.section.11 | Queue             | Proposal; Approval; Evidence                                    | `/approvals`               |
| Planning Canvas             | personal.section.12 | Editable Canvas   | Goal; Initiative; Task; Document; Decision                      | `/canvas`                  |
| Reports & Metrics           | personal.section.13 | Table + Page      | KPI; Metric; Forecast; Summary                                  | `/reports`                 |
| Automation & Playbooks      | personal.section.14 | Database + Canvas | Workflow; Playbook; Capability; Execution                       | `/automation`              |
| Recent Work                 | personal.section.15 | Linked View       | Recently viewed / changed entities                              | `/recent-work`             |
| Twin Detail                 | personal.section.16 | Context Panel     | Active entity + evidence + memory + capabilities                | (click-triggered)          |

---

## Role-Specific Portfolio Mapping

| Role                | Portfolio Section             | Portfolio View          | Entities                                              |
| ------------------- | ----------------------------- | ----------------------- | ----------------------------------------------------- |
| Founder             | Strategic Objective Portfolio | `work/strategy`         | Strategic Objective; Initiative; KPI; Company Risk    |
| Sales               | Opportunity Portfolio         | `work/sales`            | Lead; Account; Contact; Opportunity                   |
| Marketing           | Campaign Portfolio            | `work/marketing`        | Campaign; Audience; Lead; Contact                     |
| Customer Success    | Account Portfolio             | `work/customer-success` | Account; Contact; Health Snapshot; Renewal            |
| Support             | Ticket Portfolio              | `work/support`          | Ticket; Account; Contact; Incident                    |
| Finance             | Invoice Portfolio             | `work/finance`          | Financial Account; Customer; Vendor; Invoice          |
| Human Resources     | Employee Portfolio            | `work/hr`               | Employee; Candidate; Position; Department             |
| Legal               | Contract Portfolio            | `work/legal`            | Matter; Contract; Clause; Obligation                  |
| Business Operations | Process Portfolio             | `work/operations`       | Process; Workflow; Request; Task                      |
| Technology          | Service Portfolio             | `work/engineering`      | Service; Application; Repository; Pull Request        |
| Project Management  | Project Portfolio             | `work/projects`         | Project; Program; Milestone; Work Item                |
| Personal            | Personal Task Portfolio       | `personal`              | Personal Task; Personal Goal; Note; Personal Document |

---

## Implementation Notes

1. **Dynamic Role Resolution**: The `CURRENT_VIEWER` in `lib/projections.ts` must be dynamically resolved from the user's session/auth, not hardcoded to `founder/operations`.

2. **Portfolio Section**: Each role's section.03 is the unique "Entity Database" view that shows the role's primary entity type. This replaces the generic "Entity Database" in the current sidebar.

3. **Twin Detail**: Section 16 is not a sidebar item — it's a click-triggered context panel that opens when the user clicks on any entity or uses the "Ask Twin" action.

4. **Shared Sections**: Sections 01-02 and 04-16 are shared across all roles but may have different entities/flows. The Projection Engine resolves the correct view based on role × department.

5. **Route Convention**: All routes follow the pattern `/{section-slug}` with the Projection Engine resolving the correct view based on the user's role and department.

---

## Current apps/web vs Spec

| Spec Section           | apps/web Implementation                                                       | Status                                  |
| ---------------------- | ----------------------------------------------------------------------------- | --------------------------------------- |
| Home / Role Brief      | `app/(workspace)/home/page.tsx` + `home-ia-view.tsx`                          | PARTIAL (generic, not role-specific)    |
| My Work                | `app/(workspace)/my-work/page.tsx`                                            | PARTIAL (no unified view)               |
| Portfolio              | `WORK_VIEWS` in `lib/projections.ts`                                          | PARTIAL (5 views, not 12 role-specific) |
| Entity 360             | `components/views/entity360-view.tsx`                                         | PARTIAL (no dedicated route)            |
| Pipeline / Queue       | `app/(workspace)/queue/page.tsx` + `queue-workbench.tsx`                      | ✅ IMPLEMENTED                          |
| Timeline               | No dedicated route                                                            | ❌ MISSING                              |
| Calendar               | `app/(workspace)/communications/calendar/page.tsx` + `calendar-workbench.tsx` | ✅ IMPLEMENTED                          |
| Communications         | `app/(workspace)/communications/` (7 channels)                                | ✅ IMPLEMENTED                          |
| Documents & Knowledge  | `app/(workspace)/personal/notes/page.tsx` + `knowledge-view.tsx`              | PARTIAL (no unified view)               |
| Signals & Risks        | No dedicated route                                                            | ❌ MISSING                              |
| Approvals              | `app/(workspace)/approvals/page.tsx` + `approvals-workbench.tsx`              | ✅ IMPLEMENTED                          |
| Planning Canvas        | `components/canvas/interactive-canvas-surface.tsx`                            | PARTIAL (node-graph only)               |
| Reports & Metrics      | `components/views/metrics-view.tsx`                                           | PARTIAL (dashboards are stubs)          |
| Automation & Playbooks | No dedicated route                                                            | ❌ MISSING                              |
| Recent Work            | `app/(workspace)/recent-work/page.tsx`                                        | PARTIAL (no dedicated view)             |
| Twin Detail            | `components/projections/entity-context-panel.tsx`                             | ✅ IMPLEMENTED                          |

---

## Next Steps

1. **Resolve dynamic role resolution** — Wire `CURRENT_VIEWER` to Gateway auth/session
2. **Add missing routes**:
   - `/timeline` — Standalone TimelineView
   - `/signals` — Standalone SignalsRisksView
   - `/automation` — Standalone AutomationPlaybooksView
3. **Build missing components**:
   - `RoleBriefView` — Role-specific daily briefing
   - `MyWorkView` — Unified cross-cutting work surface
   - `EntityDatabaseView` — Cross-entity-type filterable table (or role-specific portfolio)
   - `TimelineView` — Standalone cross-entity timeline
   - `SignalsRisksView` — Standalone signals section
   - `AutomationPlaybooksView` — Automation + playbook components
4. **Complete dashboard implementations** — Replace stubs with role-specific dashboards
5. **Full registry audit** — Verify all 192 views are wired to renderable components

---

## References

- **Master xlsx**: `SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx`
- **v2.0 Schema**: `SpineWorkspace_Tenant_Linked_Views_v2.0/SpineWorkspace_Tenant_Linked_Views_Schema_v2.0.xlsx`
- **apps/web**: `/Users/nirmal/Github/spineworkspace-live/apps/web/`
