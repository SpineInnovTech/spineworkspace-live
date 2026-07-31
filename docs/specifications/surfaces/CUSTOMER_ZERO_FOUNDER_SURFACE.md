# Customer Zero — Founder Operating Surface (v2)

**Date:** 2026-07-31
**Status:** Canonical v2 field contract — business context + AI projections
**Persona:** Founder / CEO running entire business on Spine Workspace

---

## Architecture: Two Tables, One View

Every view is a **unified projection** of two sources:

| Source | What it holds | Who owns it |
|---|---|---|
| **Canonical Spine** | Business truth — what IS | Backend / Spine Schema |
| **AI Projection Table** | AI-generated insights — what MIGHT BE / WHAT TO DO | Schema AI Generator |

The UI renders them as **one surface**. The user never sees the join — they see business context + AI suggestions together.

### AI Projection Table Schema

```sql
CREATE TABLE ai_entity_projection (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,

  -- Health & Risk
  health_score REAL,          -- 0-100, composite health
  health_trend TEXT,          -- improving / stable / declining
  health_drivers JSON,        -- [{factor, impact, direction}]
  risk_score REAL,            -- 0-100, composite risk
  risk_factors JSON,          -- [{factor, severity, evidence}]
  risk_escalation TEXT,       -- none / watch / alert / critical

  -- Prediction
  predicted_outcome TEXT,     -- will_close / will_renew / will_churn / will_escalate
  predicted_probability REAL, -- 0-1
  predicted_value REAL,       -- dollar amount
  predicted_date TEXT,        -- ISO date
  prediction_model TEXT,      -- which model generated this
  prediction_confidence REAL, -- 0-1

  -- Recommendation
  next_best_action TEXT,      -- human-readable recommendation
  action_priority TEXT,       -- urgent / high / medium / low
  action_deadline TEXT,       -- ISO date
  action_rationale TEXT,      -- why this action

  -- Context Assembly
  ai_summary TEXT,            -- 2-3 sentence context summary
  ai_briefing TEXT,           -- executive briefing for this entity
  relevant_history JSON,      -- [{event, date, relevance}]
  similar_entities JSON,      -- [{entity_type, entity_id, similarity, reason}]
  cross_domain_impact JSON,   -- [{domain, impact, severity}]

  -- Scoring
  engagement_score REAL,      -- 0-100, interaction quality
  momentum_score REAL,        -- 0-100, trajectory
  value_score REAL,           -- 0-100, business value
  composite_score REAL,       -- weighted combination

  -- Audit
  projected_at TEXT NOT NULL,
  expires_at TEXT,
  model_version TEXT,

  UNIQUE(tenant_id, entity_type, entity_id)
);
```

**The rule:** AI fields are **never** in the canonical spine. They are **always** in the projection table. The UI joins them at render time. If the projection table is empty for an entity, the view still works — it just shows canonical fields without AI enrichment.

---

## HOME

### Attention Queue

**Business context:** "What needs me right now — ranked by urgency and impact, with evidence and AI reasoning."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Signal headline** | canonical | "Acme renewal at risk — 47 days to close, no activity in 23 days" |
| 2 | **Domain tag** | canonical | Revenue · CS · Finance · etc. |
| 3 | **Urgency** | canonical | Overdue · Due today · Due this week · FYI |
| 4 | **Entity name** | canonical | "Acme Enterprise Renewal" — not the ID |
| 5 | **Entity summary** | canonical | One-line business context |
| 6 | **AI risk assessment** | ai_projection | "72% churn probability — last engagement was 23 days ago, champion left" |
| 7 | **AI recommended action** | ai_projection | "Schedule CEO-to-CEO call this week" |
| 8 | **AI confidence** | ai_projection | "High confidence — 3 similar accounts churned with same pattern" |
| 9 | **Impact** | ai_projection | "$480K ARR at risk" |
| 10 | **Time since signal** | computed | "Fired 2 hours ago" |
| 11 | **Related signals** | ai_projection | "3 other accounts showing same pattern" |

**Display:** Canvas — ranked cards, grouped by urgency
**Sort:** urgency DESC, impact DESC
**Filter:** status = new/viewed

---

## MY WORK

### Inbox

**Business context:** "Everything that needs my attention — classified, prioritized, with AI context."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Subject** | canonical | "Contract renewal question from Acme" |
| 2 | **Source icon** | canonical | Email · Slack · Form · Internal · Twin |
| 3 | **From** | canonical | "Sarah Chen, VP Ops at Acme" — not email address |
| 4 | **Classification** | canonical | Action required · FYI · Approval · Question · Decision |
| 5 | **Priority** | ai_projection | Urgent · High · Normal · Low |
| 6 | **Domain** | canonical | Revenue · CS · Finance · etc. |
| 7 | **Entity context** | canonical | "Related to: Acme Enterprise Renewal" |
| 8 | **AI summary** | ai_projection | "Sarah is asking about contract term flexibility. Historical context: she negotiated hard on last renewal, prefers 2-year terms." |
| 9 | **AI suggested response** | ai_projection | "Draft response: offer 2-year term with 5% discount..." |
| 10 | **SLA countdown** | computed | "Must respond in 4 hours" |
| 11 | **Linked entities** | canonical | Related deals, contacts, tickets |
| 12 | **AI similar past items** | ai_projection | "2 similar requests resolved in past — both offered 2-year terms" |

**Display:** Grid — classified, linked, routed
**Sort:** priority DESC, received_at DESC
**Filter:** assigned_to = me, status = new/in_progress

### Tasks

**Business context:** "My work — what's due, what's blocked, what's next."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Task title** | canonical | "Prepare Q4 forecast deck" |
| 2 | **Status** | canonical | To Do · In Progress · Review · Done · Blocked |
| 3 | **Priority** | canonical | Critical · High · Medium · Low |
| 4 | **Due date** | computed | "Due in 3 days" |
| 5 | **Domain** | canonical | Revenue · Finance · etc. |
| 6 | **Entity context** | canonical | "For: Q4 Revenue Forecast" |
| 7 | **AI blocker detection** | ai_projection | "Blocked on: Finance team hasn't submitted regional budgets yet" |
| 8 | **AI estimated effort** | ai_projection | "Estimated: 4 hours based on similar past tasks" |
| 9 | **AI suggestion** | ai_projection | "Consider delegating data collection to analyst, keep strategic review" |
| 10 | **Dependencies** | canonical | "Waiting on: Regional budget submissions" |
| 11 | **Progress** | computed | "60% complete — data gathering done, analysis remaining" |
| 12 | **AI similar past tasks** | ai_projection | "3 similar decks completed — avg time 6 hours" |

**Display:** Kanban (status) + List
**Sort:** priority DESC, due_date ASC
**Filter:** assigned_to = me, status != done

### Approvals

**Business context:** "Decisions waiting for me — with full context, risk, and AI assessment."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **What's being proposed** | canonical | "Increase Acme discount from 10% to 15%" |
| 2 | **Proposal type** | canonical | Action · Memory · Config · Budget · Hire · Contract |
| 3 | **Proposed by** | canonical | "Twin — based on deal risk analysis" |
| 4 | **Domain** | canonical | Revenue |
| 5 | **Current state** | canonical | "Current discount: 10%" |
| 6 | **Proposed change** | canonical | "Proposed discount: 15%" |
| 7 | **AI risk assessment** | ai_projection | "Medium risk — 15% is within policy but above team average. Historical: similar discounts closed 78% of deals vs 65% at 10%." |
| 8 | **AI financial impact** | ai_projection | "Revenue impact: -$24K if deal closes. Lifetime value impact: +$180K if retention improves." |
| 9 | **AI recommendation** | ai_projection | "Approve — the retention uplift outweighs the discount. 3 similar deals closed successfully with 15%." |
| 10 | **Evidence** | canonical | Supporting data points |
| 11 | **Approval history** | canonical | "CSM approved, VP Sales approved, awaiting CEO" |
| 12 | **Expires in** | computed | "Expires in 48 hours" |
| 13 | **Alternative options** | ai_projection | "Alternative: offer 12% with extended term — lower discount, similar close rate" |

**Display:** Board (approve / reject / delegate)
**Sort:** risk_level DESC, created_at ASC
**Filter:** status = pending, assigned_to = me

---

## REVENUE

### Pipeline

**Business context:** "All deals — where's the money, what's at risk, what's coming."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Deal name** | canonical | "Acme Enterprise Expansion" |
| 2 | **Account** | canonical | "Acme Corp" — linked, not just ID |
| 3 | **Owner** | canonical | "Sarah Chen" |
| 4 | **Stage** | canonical | Proposal · Negotiation · Closed Won · etc. |
| 5 | **Amount** | canonical | "$480,000" |
| 6 | **Expected close** | canonical | "March 15, 2026" |
| 7 | **Days in stage** | computed | "18 days" (avg: 12) |
| 8 | **Days since last activity** | computed | "23 days" |
| 9 | **AI health score** | ai_projection | 42/100 — declining |
| 10 | **AI risk assessment** | ai_projection | "Stall detected — no activity in 23 days, champion may have left. 3 similar deals stalled at this stage." |
| 11 | **AI predicted outcome** | ai_projection | "38% close probability — down from 65% last month" |
| 12 | **AI predicted value** | ai_projection | "$182K expected value" |
| 13 | **AI next best action** | ai_projection | "Call CEO directly — champion gap detected. Reference: similar deals closed after exec engagement." |
| 14 | **AI competitive signal** | ai_projection | "Competitor mentioned in last email — Salesforce evaluating" |
| 15 | **AI similar deals** | ai_projection | "3 similar deals: 1 closed, 2 lost. Winning pattern: exec engagement + custom demo." |
| 16 | **Source** | canonical | Inbound · Outbound · Partner · Referral |
| 17 | **Tags** | canonical | Enterprise · Expansion · At Risk |

**Display:** Kanban (stage) + Grid
**Sort:** amount DESC
**Filter:** stage NOT IN (closed_won, closed_lost)

### Accounts

**Business context:** "All customer accounts — health, revenue, relationships, trajectory."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Account name** | canonical | "Acme Corp" |
| 2 | **Industry** | canonical | "SaaS" |
| 3 | **Tier** | canonical | Enterprise |
| 4 | **Owner** | canonical | "Sarah Chen" |
| 5 | **MRR** | canonical | "$40,000/mo" |
| 6 | **ARR** | computed | "$480,000/yr" |
| 7 | **Total revenue** | computed | "$1.2M lifetime" |
| 8 | **Open deals** | computed | "2 deals, $620K pipeline" |
| 9 | **Contact count** | computed | "8 contacts" |
| 10 | **Last activity** | computed | "23 days ago" |
| 11 | **Next renewal** | canonical | "June 30, 2026" |
| 12 | **AI health score** | ai_projection | 67/100 — stable |
| 13 | **AI health trend** | ai_projection | "Declining — was 82 three months ago" |
| 14 | **AI health drivers** | ai_projection | "Positive: consistent usage, expanding team. Negative: support tickets increasing, last QBR missed." |
| 15 | **AI churn risk** | ai_projection | "Medium — 28% probability. Key risk: no executive sponsor since departure." |
| 16 | **AI expansion signal** | ai_projection | "Team grew 40% — potential seats expansion. Product usage up 25%." |
| 17 | **AI recommended action** | ai_projection | "Schedule QBR + executive alignment meeting. 2 similar accounts retained with this pattern." |
| 18 | **AI NPS prediction** | ai_projection | "Predicted NPS: 7 (based on support sentiment + usage patterns)" |

**Display:** Grid + Account 360
**Sort:** MRR DESC
**Filter:** none (founder sees all)

---

## CUSTOMER SUCCESS

### Account Health Board

**Business context:** "Which customers are at risk — and what to do about each one."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Account name** | canonical | "Acme Corp" |
| 2 | **Health band** | computed | Healthy · Watch · At Risk · Critical |
| 3 | **MRR** | canonical | "$40,000/mo" |
| 4 | **Owner (CSM)** | canonical | "John Doe" |
| 5 | **Last engagement** | computed | "23 days ago" |
| 6 | **Open tickets** | computed | "3 unresolved" |
| 7 | **NPS score** | canonical | "7" |
| 8 | **AI health score** | ai_projection | 42/100 |
| 9 | **AI health drivers** | ai_projection | "Champion left 30 days ago. New contact not yet identified. Support tickets up 200%." |
| 10 | **AI churn probability** | ai_projection | "72% — critical. Similar accounts with this pattern churned in 45 days." |
| 11 | **AI time to churn** | ai_projection | "Estimated: 30-45 days without intervention" |
| 12 | **AI recommended action** | ai_projection | "Urgent: CEO-to-CEO call + executive sponsor mapping. 4 similar accounts saved with this approach." |
| 13 | **AI revenue at risk** | ai_projection | "$480K ARR" |
| 14 | **AI similar saved accounts** | ai_projection | "2 accounts with similar risk pattern saved: both required exec engagement within 14 days" |
| 15 | **Renewal date** | canonical | "June 30, 2026" |
| 16 | **Renewal risk** | ai_projection | "High — no renewal discussion started, champion departed" |

**Display:** Board (health bands) + Grid
**Sort:** health_score ASC, MRR DESC
**Filter:** health_band IN (at_risk, critical)

---

## FINANCE

### Cashflow Dashboard

**Business context:** "Money in, money out, runway — the numbers that keep the lights on."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Revenue recognized** | canonical | "$1.2M this month" |
| 2 | **Revenue committed** | computed | "$890K weighted pipeline" |
| 3 | **Cash in** | canonical | "$1.1M received" |
| 4 | **Cash out** | canonical | "$780K spent" |
| 5 | **Net cashflow** | computed | "+$320K" |
| 6 | **Runway** | computed | "14 months" |
| 7 | **Burn rate** | computed | "$210K/mo" |
| 8 | **MRR** | computed | "$420K" |
| 9 | **MRR growth** | computed | "+8% MoM" |
| 10 | **Outstanding invoices** | computed | "$180K unpaid" |
| 11 | **Overdue invoices** | computed | "$45K past due" |
| 12 | **DSO** | computed | "38 days" |
| 13 | **AI burn projection** | ai_projection | "If current trend continues: 12 months runway. If MRR growth stalls: 9 months." |
| 14 | **AI revenue timing** | ai_projection | "$340K expected in next 30 days from pipeline. $89K at risk (2 deals stalling)." |
| 15 | **AI collection risk** | ai_projection | "3 invoices likely to go overdue — total $67K. Pattern: enterprise accounts averaging 45 days." |
| 16 | **AI anomaly detection** | ai_projection | "Unusual: Engineering spend up 35% MoM — 2x normal. Flagging for review." |
| 17 | **AI budget variance** | ai_projection | "Marketing 12% over budget, Hiring 8% under. Net: 3% over plan." |
| 18 | **AI recommendation** | ai_projection | "Priority: collect on 3 overdue invoices ($67K). Delay: non-critical hires by 2 weeks to extend runway." |

**Display:** Dashboard + Canvas
**Sort:** N/A (aggregated)

---

## BIZOPS (Founder Cross-Domain)

### Company Pulse

**Business context:** "What's happening across the entire business — cross-domain signal synthesis."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Signal headline** | canonical | "Revenue pipeline stalling" |
| 2 | **Domain** | canonical | Revenue |
| 3 | **Severity** | computed | Info · Warning · Critical |
| 4 | **What's happening** | canonical | "Pipeline weighted value dropped 15% this week" |
| 5 | **AI analysis** | ai_projection | "3 deals stalled simultaneously. Common factor: all lost executive sponsor in past 30 days. Market-wide: Q1 budget freezes affecting enterprise deals." |
| 6 | **AI entities involved** | ai_projection | "Acme ($480K), Beta Corp ($320K), Gamma Inc ($210K)" |
| 7 | **AI cross-domain impact** | ai_projection | "Finance: if these 3 deals slip, Q1 revenue misses by $1M. CS: no new customers means expansion pressure on existing base." |
| 8 | **AI recommended action** | ai_projection | "1. Emergency exec outreach to all 3 accounts. 2. Activate partner channel for new pipeline. 3. Delay non-essential spend." |
| 9 | **AI confidence** | ai_projection | "High — similar pattern in Q3 2025 resulted in 2 of 3 deals recovered with exec intervention" |
| 10 | **Detected at** | computed | "2 hours ago" |
| 11 | **Related signals** | ai_projection | "4 other signals firing across CS and Finance domains" |

**Display:** Dashboard + Canvas
**Sort:** severity DESC, detected_at DESC

### OKRs

**Business context:** "Objectives and key results — progress, risk, what's blocking us."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Objective** | canonical | "Close $2M new ARR in Q1" |
| 2 | **Owner** | canonical | "Sarah Chen" |
| 3 | **Quarter** | canonical | "Q1 2026" |
| 4 | **Status** | computed | On Track · At Risk · Behind · Achieved · Missed |
| 5 | **Progress** | computed | "42% — $840K closed" |
| 6 | **Key results** | canonical | "1. Close 5 enterprise deals. 2. Achieve 90% close rate. 3. Average deal size >$300K" |
| 7 | **KR progress** | computed | "2/5 deals closed, 78% close rate, $380K avg" |
| 8 | **AI progress risk** | ai_projection | "At risk — need $1.16M in 45 days. Pipeline has $2.1M but weighted value is $890K. Historical: Q1 closes 35% of pipeline." |
| 9 | **AI blocker analysis** | ai_projection | "3 deals stalled (same executive sponsor issue). 2 deals need legal review (contract backlog)." |
| 10 | **AI recommendation** | ai_projection | "1. Unblock executive sponsor gap. 2. Fast-track legal for 2 ready deals. 3. Accelerate 3 new pipeline entries." |
| 11 | **AI forecast** | ai_projection | "Current trajectory: $1.4M (70% of target). With recommended actions: $1.8M (90%)." |
| 12 | **Last check-in** | canonical | "3 days ago" |

**Display:** Canvas
**Sort:** status (at_risk first), progress ASC

### Decision Log

**Business context:** "What I decided, why, and what happened — institutional memory of choices."

| # | Visible Field | Source | What the user sees |
|---|---|---|---|
| 1 | **Decision title** | canonical | "Switch from monthly to annual contracts for enterprise" |
| 2 | **Context** | canonical | "Revenue team proposed to reduce churn and improve cashflow" |
| 3 | **Options considered** | canonical | "1. Monthly (status quo). 2. Annual with 10% discount. 3. Annual with 15% discount." |
| 4 | **Decision made** | canonical | "Annual with 10% discount" |
| 5 | **Reasoning** | canonical | "Balances retention improvement with margin preservation" |
| 6 | **Decided by** | canonical | "You" |
| 7 | **When** | canonical | "January 15, 2026" |
| 8 | **Domain** | canonical | Revenue |
| 9 | **AI outcome tracking** | ai_projection | "3 months in: churn down 12%, cashflow up $180K. 4 enterprise customers converted. 2 prospects lost to competitor offering monthly." |
| 10 | **AI vs alternatives** | ai_projection | "Monthly: churn would be ~18% higher. 15% discount: margin hit $45K more. Current choice appears optimal." |
| 11 | **AI similar decisions** | ai_projection | "2 similar decisions in other SaaS companies: both chose 10% annual discount, both saw 10-15% churn reduction" |
| 12 | **Status** | canonical | Active · Superseded · Reversed |
| 13 | **Review date** | canonical | "Revisit in Q3" |

**Display:** Timeline
**Sort:** decided_at DESC

---

## PLATFORM

### Integration Manager

| View | Visible Fields | AI Fields |
|---|---|---|
| **Connections** | Tool name · Status · Last sync · Health · Error count | AI health trend · AI failure prediction · AI recommended action |
| **Discovery** | Host platform · Discovered tools · Import status | AI tool relevance scoring · AI recommendation priority |
| **Schema Mappings** | Connector · Entity type · Mapped to · Confidence | AI mapping suggestions · AI conflict detection |

### Governance Dashboard

| View | Visible Fields | AI Fields |
|---|---|---|
| **Pending Approvals** | What · Type · Proposed by · Risk · Domain · Created | AI risk assessment · AI financial impact · AI recommendation |
| **Policy Versions** | Policy · Version · Effective date · Changes | AI drift detection · AI compliance risk |
| **Audit Trail** | Actor · Action · Entity · When · Detail | AI anomaly detection · AI pattern recognition |

---

## ADMINISTRATION

### Users

| # | Visible Field | What the user sees |
|---|---|---|
| 1 | **Name** | "Sarah Chen" |
| 2 | **Email** | "sarah@acme.com" |
| 3 | **Role** | Owner · Admin · Member · Viewer |
| 4 | **Department** | Revenue · CS · Finance · etc. |
| 5 | **Status** | Active · Invited · Suspended |
| 6 | **Last active** | "2 hours ago" |
| 7 | **Entities owned** | "12 deals, 3 accounts" |
| 8 | **AI activity pattern** | "Active 9am-6pm, highest productivity mornings" |

### Billing

| # | Visible Field | What the user sees |
|---|---|---|
| 1 | **Plan** | "Enterprise" |
| 2 | **Seats** | "18/25 used" |
| 3 | **MRR** | "$2,400/mo" |
| 4 | **Usage** | "API: 45K calls, Storage: 12GB" |
| 5 | **Next billing** | "February 1, 2026" |
| 6 | **AI usage projection** | "At current growth: will exceed plan in 3 months. Consider upgrade." |
| 7 | **AI cost optimization** | "3 inactive seats can be reclaimed. 2 API endpoints unused." |

---

## THE RULE (Updated)

1. **Canonical Spine holds business truth** — what IS
2. **AI Projection Table holds insights** — what MIGHT BE / WHAT TO DO
3. **UI renders both as one surface** — user never sees the join
4. **ID columns are hidden** — user sees names, not IDs
5. **Every view has business context fields** — enough to make decisions
6. **Every view has AI projection fields** — scores, predictions, recommendations
7. **AI fields are cross-linked, not mixed** — separate table, projected at render
8. **If AI projection is empty** — view still works, just no AI enrichment
9. **Schema drives the view** — frontend renders what the schema defines
10. **Founder sees all** — RBAC filtered to all entities, all domains
