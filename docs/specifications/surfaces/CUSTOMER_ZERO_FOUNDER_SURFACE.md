# Customer Zero — Founder Operating Surface

**Date:** 2026-07-31
**Status:** Canonical v0 field contract
**Persona:** Founder / CEO running entire business on Spine Workspace

---

## 1. The Founder's Problem

You're not a department. You cross every domain. Your views are:

1. **What needs me right now** (attention)
2. **What's the state of everything** (pulse)
3. **What should I decide** (proposals)
4. **What did I decide and why** (decisions)
5. **What's at risk** (risks)
6. **What's coming** (forecast / roadmap)

Every view is a **projection over the Spine** — no surface owns its own database.

---

## 2. HOME — Attention Summary

### 2.1 Attention Queue

**Business context:** "What needs me right now — ranked by urgency and impact, with evidence."

| Field | Type | Source | Description |
|---|---|---|---|
| `signal_id` | text (PK) | signals table | Unique signal identifier |
| `signal_type` | enum | signals table | `approval_needed` · `risk_detected` · `deadline_approaching` · `anomaly` · `opportunity` · `decision_required` |
| `priority` | enum | computed | `critical` · `high` · `medium` · `low` |
| `title` | text | entity composite | Human-readable summary |
| `entity_type` | text | signals table | What entity this signal is about |
| `entity_id` | text | signals table | Which entity |
| `entity_name` | text | entity lookup | Display name of the entity |
| `domain` | enum | entity classification | `revenue` · `cs` · `finance` · `product` · `marketing` · `ops` · `service` · `procurement` · `bizops` |
| `evidence` | json | signals table | Why this signal fired — linked events, data points |
| `suggested_action` | text | Twin proposal | What Twin recommends |
| `proposed_by` | text | Twin | Which Twin agent generated this |
| `proposal_id` | text | proposals table | Link to full proposal if actionable |
| `created_at` | timestamp | signals table | When signal fired |
| `expires_at` | timestamp | signals table | When signal goes stale |
| `status` | enum | signals table | `new` · `viewed` · `acted` · `dismissed` · `expired` |

**Display mode:** Canvas — ranked cards, grouped by urgency
**Default sort:** priority DESC, created_at DESC
**Default filter:** status IN (new, viewed)
**RBAC:** Founder sees all. Others see only signals for entities they own or are assigned to.

**Twin context inputs:**
- Recent approvals pending (>24h)
- Tasks overdue or due today
- Risks detected in last 7 days
- Anomalies across all domains
- Opportunities flagged by domain agents
- Decisions awaiting founder input

### 2.2 Today Summary

**Business context:** "What's on my plate today — meetings, tasks, approvals, Twin brief."

| Field | Type | Source | Description |
|---|---|---|---|
| `item_type` | enum | composite | `meeting` · `task` · `approval` · `twin_brief` · `deadline` |
| `title` | text | entity | What is this item |
| `time` | timestamp | entity | When it's happening / due |
| `entity_type` | text | entity | Which entity type |
| `entity_id` | text | entity | Which entity |
| `entity_name` | text | entity lookup | Display name |
| `status` | enum | entity | Current status |
| `action_url` | text | computed | Deep link to the entity |
| `twin_summary` | text | Twin | Brief context from Twin about this item |

**Display mode:** Canvas — timeline cards
**Default sort:** time ASC
**Default filter:** time BETWEEN now AND end_of_today

---

## 3. MY WORK — Personal Queue

### 3.1 Inbox

**Business context:** "Everything that needs my attention, classified and routed."

| Field | Type | Source | Description |
|---|---|---|---|
| `triage_id` | text (PK) | triage_items | Unique triage identifier |
| `source` | enum | triage_items | `email` · `slack` · `form` · `webhook` · `internal` · `twin` |
| `subject` | text | triage_items | Subject / title |
| `from_entity` | text | triage_items | Who / what sent this |
| `classification` | enum | triage_items | `action_required` · `fyi` · `approval` · `question` · `decision` |
| `domain` | enum | computed | Which business domain |
| `entity_type` | text | triage_items | What entity this relates to |
| `entity_id` | text | triage_items | Which entity |
| `priority` | enum | computed | `urgent` · `high` · `normal` · `low` |
| `assigned_to` | text | triage_items | Who should handle this |
| `status` | enum | triage_items | `new` · `in_progress` · `resolved` · `escalated` · `archived` |
| `linked_entities` | json | triage_items | Related entities for context |
| `received_at` | timestamp | triage_items | When it arrived |
| `sla_due_at` | timestamp | computed | When it must be handled by |

**Display mode:** Grid — classified, linked, routed
**Default sort:** priority DESC, received_at DESC
**Default filter:** status IN (new, in_progress), assigned_to = current_user

### 3.2 Tasks

**Business context:** "My work items — status, priority, progress."

| Field | Type | Source | Description |
|---|---|---|---|
| `task_id` | text (PK) | tasks | Unique task identifier |
| `title` | text | tasks | What needs to be done |
| `description` | text | tasks | Details |
| `domain` | enum | entity classification | Which business domain |
| `entity_type` | text | tasks | What entity type this task is about |
| `entity_id` | text | tasks | Which entity |
| `status` | enum | tasks | `backlog` · `todo` · `in_progress` · `review` · `done` · `blocked` |
| `priority` | enum | tasks | `critical` · `high` · `medium` · `low` |
| `assigned_to` | text | tasks | Who is working on this |
| `due_date` | timestamp | tasks | When it's due |
| `estimated_hours` | number | tasks | Effort estimate |
| `actual_hours` | number | tasks | Time spent |
| `blocked_by` | text[] | tasks | Dependencies |
| `tags` | text[] | tasks | Categorization |
| `created_at` | timestamp | tasks | When created |
| `updated_at` | timestamp | tasks | Last update |

**Display mode:** Kanban (status) + List
**Default sort:** priority DESC, due_date ASC
**Default filter:** assigned_to = current_user, status != done
**Grouping:** By status (kanban columns)

### 3.3 Approvals

**Business context:** "Decisions waiting for me — with context and risk assessment."

| Field | Type | Source | Description |
|---|---|---|---|
| `proposal_id` | text (PK) | proposals | Unique proposal identifier |
| `title` | text | proposals | What's being proposed |
| `proposal_type` | enum | proposals | `action` · `memory_promotion` · `configuration_change` · `budget` · `hire` · `contract` |
| `domain` | enum | entity classification | Which business domain |
| `proposed_by` | text | proposals | Who / what agent proposed this |
| `entity_type` | text | proposals | What entity this affects |
| `entity_id` | text | proposals | Which entity |
| `current_value` | json | proposals | What the value is now |
| `proposed_value` | json | proposals | What it would become |
| `risk_level` | enum | computed | `low` · `medium` · `high` · `critical` |
| `evidence` | json | proposals | Supporting data and reasoning |
| `twin_analysis` | text | Twin | Twin's assessment of this proposal |
| `expires_at` | timestamp | proposals | When the proposal expires |
| `status` | enum | proposals | `pending` · `approved` · `rejected` · `expired` · `delegated` |
| `created_at` | timestamp | proposals | When proposed |

**Display mode:** Board (approve / reject / delegate)
**Default sort:** risk_level DESC, created_at ASC
**Default filter:** status = pending, assigned_to = current_user

**Action contracts:**
- **Approve:** Mutates `proposals.status` → `approved`, triggers Hermes execution
- **Reject:** Mutates `proposals.status` → `rejected`, notifies proposer
- **Delegate:** Mutates `proposals.assigned_to` → new assignee, keeps status `pending`

---

## 4. WORK — Revenue Domain (Founder View)

### 4.1 Pipeline

**Business context:** "All deals across the org — where's the money, what's at risk."

| Field | Type | Source | Description |
|---|---|---|---|
| `deal_id` | text (PK) | deals | Unique deal identifier |
| `name` | text | deals | Deal name |
| `account_id` | text | deals | Linked account |
| `account_name` | text | account lookup | Account display name |
| `owner_id` | text | deals | Deal owner |
| `owner_name` | text | user lookup | Owner display name |
| `stage` | enum | deals | `prospect` · `qualified` · `proposal` · `negotiation` · `closed_won` · `closed_lost` |
| `amount` | number | deals | Deal value |
| `currency` | text | deals | Currency code |
| `probability` | number | deals | Win probability (0-100) |
| `expected_close` | timestamp | deals | Expected close date |
| `actual_close` | timestamp | deals | Actual close date (if closed) |
| `pipeline_stage_changed_at` | timestamp | deals | When stage last changed |
| `days_in_stage` | number | computed | Days since stage change |
| `last_activity_at` | timestamp | activities | Last logged activity |
| `days_since_activity` | number | computed | Days since last activity |
| `health_score` | number | computed | Composite health score |
| `risk_flags` | json | Twin | Detected risks |
| `next_action` | text | Twin | Suggested next step |
| `source` | enum | deals | `inbound` · `outbound` · `partner` · `referral` |
| `created_at` | timestamp | deals | When created |
| `updated_at` | timestamp | deals | Last update |

**Display mode:** Kanban (stage) + Grid
**Default sort:** amount DESC
**Default filter:** stage NOT IN (closed_won, closed_lost)
**Grouping:** By stage (kanban columns)

**Twin context inputs:**
- Deal stage duration vs average
- Activity recency vs benchmark
- Amount vs historical close rates
- Account health score
- Competitive signals

**Twin outputs:**
- `deal_risk` — stall detection, missing activity
- `next_step` — recommended action
- `forecast_adjustment` — probability suggestion

### 4.2 Accounts

**Business context:** "All customer accounts — health, revenue, relationships."

| Field | Type | Source | Description |
|---|---|---|---|
| `account_id` | text (PK) | accounts | Unique account identifier |
| `name` | text | accounts | Company name |
| `industry` | text | accounts | Industry vertical |
| `tier` | enum | accounts | `enterprise` · `mid_market` · `smb` |
| `owner_id` | text | accounts | Account owner |
| `owner_name` | text | user lookup | Owner display name |
| `health_score` | number | computed | Composite health (0-100) |
| `health_trend` | enum | computed | `improving` · `stable` · `declining` |
| `mrr` | number | accounts | Monthly recurring revenue |
| `arr` | number | computed | Annual recurring revenue |
| `total_revenue` | number | computed | Lifetime revenue |
| `open_deals` | number | computed | Active deal count |
| `open_deals_value` | number | computed | Total pipeline value |
| `contact_count` | number | computed | Number of contacts |
| `last_activity_at` | timestamp | activities | Last interaction |
| `next_renewal` | timestamp | accounts | Next renewal date |
| `contract_end` | timestamp | accounts | Contract end date |
| `tags` | text[] | accounts | Categorization |
| `created_at` | timestamp | accounts | When created |

**Display mode:** Grid + Account 360
**Default sort:** mrr DESC
**Default filter:** none (founder sees all)

**Twin outputs:**
- `health_summary` — why the score is what it is
- `whitespace` — expansion opportunities
- `churn_risk` — early warning signals

---

## 5. WORK — Customer Success Domain (Founder View)

### 5.1 Account Health Board

**Business context:** "Which customers are at risk — and why."

| Field | Type | Source | Description |
|---|---|---|---|
| `account_id` | text (PK) | accounts | Account identifier |
| `account_name` | text | accounts | Company name |
| `health_score` | number | computed | 0-100 |
| `health_band` | enum | computed | `healthy` · `watch` · `at_risk` · `critical` |
| `health_trend` | enum | computed | `improving` · `stable` · `declining` |
| `mrr` | number | accounts | Monthly revenue at stake |
| `owner_id` | text | accounts | CSM assigned |
| `owner_name` | text | user lookup | CSM name |
| `last_engagement` | timestamp | activities | Last meaningful interaction |
| `days_since_engagement` | number | computed | Gap in days |
| `open_tickets` | number | computed | Unresolved support tickets |
| `nps_score` | number | feedback | Latest NPS |
| `health_drivers` | json | Twin | What's driving the score |
| `risk_signals` | json | Twin | Detected risk patterns |
| `recommended_action` | text | Twin | What to do about it |
| `next_renewal` | timestamp | accounts | When renewal is due |
| `renewal_risk` | enum | computed | `low` · `medium` · `high` |

**Display mode:** Board (health bands) + Grid
**Default sort:** health_score ASC, mrr DESC
**Default filter:** health_band IN (at_risk, critical)

---

## 6. WORK — Finance Domain (Founder View)

### 6.1 Cashflow Dashboard

**Business context:** "Money in, money out, runway — the numbers that matter."

| Field | Type | Source | Description |
|---|---|---|---|
| `period` | text | computed | `this_month` · `this_quarter` · `this_year` |
| `revenue_recognized` | number | financial | Revenue booked |
| `revenue_committed` | number | pipeline | Weighted pipeline |
| `cash_in` | number | payments | Cash received |
| `cash_out` | number | expenses | Cash spent |
| `net_cashflow` | number | computed | In - Out |
| `runway_months` | number | computed | Months of runway |
| `burn_rate` | number | computed | Monthly burn |
| `mrr` | number | subscriptions | Monthly recurring |
| `mrr_growth` | number | computed | MoM growth % |
| `arr` | number | computed | Annual recurring |
| `outstanding_invoices` | number | invoices | Unpaid amount |
| `overdue_invoices` | number | invoices | Past-due amount |
| `dso` | number | computed | Days sales outstanding |
| `budget_variance` | number | computed | vs plan |

**Display mode:** Dashboard + Canvas
**Default sort:** N/A (aggregated)

**Twin outputs:**
- `burn_projection` — forward-looking burn rate
- `revenue_timing` — when cash will arrive
- `risk_flags` — unusual patterns

---

## 7. WORK — BizOps Domain (Founder Default)

### 7.1 Company Pulse

**Business context:** "Cross-domain signal synthesis — what's happening across the entire business."

| Field | Type | Source | Description |
|---|---|---|---|
| `signal_domain` | enum | computed | Which domain |
| `signal_type` | enum | signals | What kind of signal |
| `severity` | enum | computed | `info` · `warning` · `critical` |
| `title` | text | composite | What's happening |
| `summary` | text | Twin | Why it matters |
| `entities_involved` | json | signals | Which entities |
| `evidence` | json | signals | Supporting data |
| `suggested_action` | text | Twin | What to do |
| `cross_domain_impact` | json | Twin | How this affects other domains |
| `detected_at` | timestamp | signals | When detected |

**Display mode:** Dashboard + Canvas
**Default sort:** severity DESC, detected_at DESC

### 7.2 OKRs

**Business context:** "Objectives and key results — progress, risk, who's behind."

| Field | Type | Source | Description |
|---|---|---|---|
| `objective_id` | text (PK) | objectives | Unique identifier |
| `objective_title` | text | objectives | What we're trying to achieve |
| `owner_id` | text | objectives | Who owns this |
| `owner_name` | text | user lookup | Owner name |
| `quarter` | text | objectives | Which quarter |
| `status` | enum | objectives | `on_track` · `at_risk` · `behind` · `achieved` · `missed` |
| `progress` | number | computed | 0-100% |
| `key_results` | json | objectives | Array of KR objects |
| `health_signals` | json | Twin | What's driving progress/regress |
| `blocked_by` | json | Twin | Dependencies or blockers |
| `last_checkin` | timestamp | objectives | When last updated |

**Display mode:** Canvas
**Default sort:** status (at_risk first), progress ASC

### 7.3 Decision Log

**Business context:** "What I decided, why, and what happened — the institutional memory of choices."

| Field | Type | Source | Description |
|---|---|---|---|
| `decision_id` | text (PK) | decisions | Unique identifier |
| `title` | text | decisions | What was decided |
| `context` | text | decisions | Why this decision was needed |
| `options_considered` | json | decisions | What alternatives existed |
| `decision` | text | decisions | What was chosen |
| `reasoning` | text | decisions | Why this option |
| `decided_by` | text | decisions | Who decided |
| `decided_at` | timestamp | decisions | When |
| `domain` | enum | decisions | Which business domain |
| `entities_affected` | json | decisions | What this impacts |
| `outcome` | text | decisions | What happened after |
| `review_date` | timestamp | decisions | When to revisit |
| `status` | enum | decisions | `active` · `superseded` · `reversed` |
| `evidence` | json | decisions | Supporting data at time of decision |
| `memory_promotion_status` | enum | computed | Whether promoted to institutional memory |

**Display mode:** Timeline
**Default sort:** decided_at DESC

**Twin outputs:**
- `decision_context` — retrieval of similar past decisions
- `outcome_tracking` — did this decision achieve its goal

---

## 8. WORK — Cross-Cutting Views

### 8.1 Entity 360

**Business context:** "Single-record deep view — everything about one entity."

| Field | Type | Source | Description |
|---|---|---|---|
| `entity_type` | text | URL param | Which entity type |
| `entity_id` | text | URL param | Which entity |
| `fields` | json | entity | All entity fields |
| `timeline` | json | events | Activity timeline |
| `linked_entities` | json | relationships | Related entities |
| `evidence` | json | evidence | Supporting data |
| `twin_panel` | json | Twin | AI insights for this entity |
| `proposals` | json | proposals | Pending proposals |
| `audit_trail` | json | audit | Change history |

**Display mode:** 360 — fields + timeline + linked + evidence + Twin panel

### 8.2 Custom Views

**Business context:** "Saved filters, sorts, groupings — my personalized lens on the data."

| Field | Type | Source | Description |
|---|---|---|---|
| `view_id` | text (PK) | saved_views | Unique identifier |
| `name` | text | saved_views | User-given name |
| `entity_type` | text | saved_views | What entity type this views |
| `filters` | json | saved_views | Active filters |
| `sort` | json | saved_views | Sort configuration |
| `group_by` | text | saved_views | Grouping field |
| `columns` | text[] | saved_views | Visible columns |
| `display_mode` | enum | saved_views | grid · kanban · timeline · calendar · board · canvas |
| `shared_with` | text[] | saved_views | Who else can see this |
| `created_by` | text | saved_views | Who created it |
| `created_at` | timestamp | saved_views | When created |

### 8.3 Canvases

**Business context:** "Composed multi-entity views — drag-and-drop dashboard builder."

| Field | Type | Source | Description |
|---|---|---|---|
| `canvas_id` | text (PK) | canvases | Unique identifier |
| `name` | text | canvases | Canvas name |
| `layout` | json | canvases | Widget positions and sizes |
| `widgets` | json | canvases | Array of widget configurations |
| `refresh_interval` | number | canvases | Auto-refresh in seconds |
| `shared_with` | text[] | canvases | Sharing scope |
| `created_by` | text | canvases | Who created it |

---

## 9. PLATFORM — Founder's Operator Views

### 9.1 Integration Manager

| View | Fields | Purpose |
|---|---|---|
| Connections | `connection_id`, `tool_name`, `status`, `last_sync`, `health`, `error_count` | What's connected, is it healthy |
| Discovery | `host_platform`, `discovered_tools[]`, `import_status` | What was found from cascade discovery |
| Schema Mappings | `connector_id`, `entity_type`, `mapped_to`, `confidence` | How raw data maps to canonical |

### 9.2 Governance Dashboard

| View | Fields | Purpose |
|---|---|---|
| Pending Approvals | `proposal_id`, `type`, `proposed_by`, `risk`, `domain`, `created_at` | What needs my approval |
| Policy Versions | `policy_id`, `version`, `effective_date`, `changes` | What rules are in effect |
| Audit Trail | `actor`, `action`, `entity`, `timestamp`, `detail` | Who did what when |

---

## 10. ADMINISTRATION — Founder's Control Views

### 10.1 Users

| Field | Type | Description |
|---|---|---|
| `user_id` | text | Unique identifier |
| `email` | text | Email |
| `name` | text | Display name |
| `role` | enum | `owner` · `admin` · `member` · `viewer` |
| `department` | enum | Which department |
| `status` | enum | `active` · `invited` · `suspended` |
| `last_active` | timestamp | Last activity |
| `entities_owned` | number | How many entities they own |
| `created_at` | timestamp | When invited |

### 10.2 Billing

| Field | Type | Description |
|---|---|---|
| `plan` | text | Current plan |
| `seats_used` | number | Active users |
| `seats_limit` | number | Maximum users |
| `mrr` | number | Current monthly cost |
| `usage` | json | API calls, storage, etc. |
| `next_billing` | timestamp | When next billed |
| `invoices` | json[] | Recent invoices |

---

## 11. The Rule

Every view above is:

1. **A projection over the Spine** — no surface owns its own database
2. **RBAC-filtered** — founder sees all, others see only what their role allows
3. **Row-scoped** — a Sales Rep sees only their deals, a CSM sees only their accounts
4. **Carrying the three-primitive model** — Tables / Views / Canvases
5. **With tool capability** — governed CRUD + actions
6. **With cognitive capability** — Twin proposals on every surface
7. **Schema-driven** — fields come from the Spine Schema, not hardcoded in the frontend

The frontend **renders** what the Spine Schema defines. It does not invent fields, reconstruct state, or make architectural decisions.
