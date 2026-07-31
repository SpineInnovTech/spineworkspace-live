# Customer Zero — Founder Operating Surface (v3)

**Date:** 2026-07-31
**Status:** Canonical v3 — enhanced business context fields
**Persona:** Founder / CEO running entire business on Spine Workspace

---

## Architecture Reminder

| Source | What | Who |
|---|---|---|
| **Canonical Spine** | Business truth — what IS | Backend / Spine Schema |
| **AI Projection Table** | AI insights — what MIGHT BE / WHAT TO DO | Schema AI Generator |

UI renders both as **one surface**. User never sees the join.

---

## HOME

### Attention Queue

**Business context:** "What needs me right now — ranked by urgency and impact, with full evidence chain."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Signal headline** | canonical | "Acme renewal at risk — 47 days to close, no activity in 23 days" |
| 2 | **Domain tag** | canonical | Revenue · CS · Finance · etc. |
| 3 | **Urgency** | canonical | Overdue · Due today · Due this week · FYI |
| 4 | **Entity name** | canonical | "Acme Enterprise Renewal" — not the ID |
| 5 | **Entity type** | canonical | Deal · Account · Task · Ticket · OKR · etc. |
| 6 | **Entity owner** | canonical | "Sarah Chen — VP Sales" |
| 7 | **Entity domain** | canonical | Revenue |
| 8 | **Entity status** | canonical | "In Negotiation — 18 days in stage" |
| 9 | **Entity value** | canonical | "$480K ARR" |
| 10 | **Entity deadline** | canonical | "Close by March 15" |
| 11 | **What happened** | canonical | "Last activity: 23 days ago. Champion left 30 days ago. No new contact identified." |
| 12 | **Why it matters** | canonical | "This deal is 12% of Q1 target. Losing it puts quarterly goal at risk." |
| 13 | **AI risk assessment** | ai_projection | "72% churn probability — last engagement was 23 days ago, champion left. 3 similar accounts churned with same pattern." |
| 14 | **AI recommended action** | ai_projection | "Schedule CEO-to-CEO call this week. Reference: similar deals closed after exec engagement." |
| 15 | **AI confidence** | ai_projection | "High confidence — 3 similar accounts churned with same pattern" |
| 16 | **AI financial impact** | ai_projection | "$480K ARR at risk. If lost: Q1 target misses by 12%. Pipeline replacement cost: ~$120K." |
| 17 | **AI historical context** | ai_projection | "Last year: similar deal saved with exec engagement. Time to recovery: 14 days." |
| 18 | **AI related signals** | ai_projection | "3 other accounts showing same pattern — Beta Corp ($320K), Gamma Inc ($210K), Delta Ltd ($180K)" |
| 19 | **Time since signal** | computed | "Fired 2 hours ago" |
| 20 | **SLA countdown** | computed | "Must act within 48 hours" |
| 21 | **Proposed by** | canonical | "Twin — based on deal risk analysis" |
| 22 | **Proposal link** | canonical | "View full proposal" |
| 23 | **Dismissed reason** | canonical | (if dismissed) why it was dismissed |
| 24 | **Related signals** | ai_projection | "4 other signals firing across CS and Finance" |

**Display:** Canvas — ranked cards, grouped by urgency
**Sort:** urgency DESC, impact DESC
**Filter:** status = new/viewed

---

## MY WORK

### Inbox

**Business context:** "Everything that needs my attention — with sender context, relationship history, and AI reasoning."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Subject** | canonical | "Contract renewal question from Acme" |
| 2 | **Source icon** | canonical | Email · Slack · Form · Internal · Twin |
| 3 | **From name** | canonical | "Sarah Chen" |
| 4 | **From role** | canonical | "VP Operations at Acme Corp" |
| 5 | **From relationship** | canonical | "Deal owner for Acme Enterprise ($480K). Last interaction: 5 days ago." |
| 6 | **Classification** | canonical | Action required · FYI · Approval · Question · Decision |
| 7 | **Priority** | ai_projection | Urgent · High · Normal · Low |
| 8 | **Domain** | canonical | Revenue |
| 9 | **Entity context** | canonical | "Related to: Acme Enterprise Renewal (In Negotiation)" |
| 10 | **Entity value** | canonical | "$480K ARR" |
| 11 | **Entity deadline** | canonical | "Close by March 15" |
| 12 | **What she's asking** | canonical | "Asking about contract term flexibility — wants 2-year option" |
| 13 | **AI summary** | ai_projection | "Sarah is asking about contract term flexibility. Historical context: she negotiated hard on last renewal, prefers 2-year terms. This is a buying signal — she's planning to stay." |
| 14 | **AI suggested response** | ai_projection | "Draft: Offer 2-year term with 5% discount. Rationale: locks in $960K over 2 years, reduces churn risk, within policy." |
| 15 | **AI response confidence** | ai_projection | "High — 2 similar requests resolved successfully with this approach" |
| 16 | **AI relationship context** | ai_projection | "Sarah has been deal owner for 2 years. She's a strong advocate — NPS promoter. Key relationship to maintain." |
| 17 | **AI similar past items** | ai_projection | "2 similar requests resolved in past — both offered 2-year terms. Both resulted in renewals." |
| 18 | **AI sentiment** | ai_projection | "Positive — she's planning ahead, not shopping around" |
| 19 | **SLA countdown** | computed | "Must respond in 4 hours" |
| 20 | **SLA status** | computed | On track · At risk · Overdue |
| 21 | **Linked entities** | canonical | "Acme Enterprise Renewal, Acme Corp, Sarah Chen" |
| 22 | **Thread history** | canonical | "3 messages in thread" |
| 23 | **Attachments** | canonical | "1 PDF attached — contract draft" |
| 24 | **Created at** | canonical | "Received 2 hours ago" |

**Display:** Grid — classified, linked, routed
**Sort:** priority DESC, received_at DESC
**Filter:** assigned_to = me, status = new/in_progress

### Tasks

**Business context:** "My work — what's due, what's blocked, what's next, what's the business impact."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Task title** | canonical | "Prepare Q4 forecast deck" |
| 2 | **Status** | canonical | To Do · In Progress · Review · Done · Blocked |
| 3 | **Priority** | canonical | Critical · High · Medium · Low |
| 4 | **Domain** | canonical | Finance |
| 5 | **Entity context** | canonical | "For: Q4 Revenue Forecast (OKR: Close $2M new ARR)" |
| 6 | **Entity owner** | canonical | "Finance Team" |
| 7 | **Due date** | computed | "Due in 3 days" |
| 8 | **Due status** | computed | On track · At risk · Overdue |
| 9 | **Description** | canonical | "Compile regional forecasts, reconcile with pipeline, present to board" |
| 10 | **Acceptance criteria** | canonical | "1. Regional data collected. 2. Pipeline reconciliation complete. 3. Board deck reviewed." |
| 11 | **Dependencies** | canonical | "Waiting on: Regional budget submissions (from: 3 regional managers)" |
| 12 | **Dependencies status** | computed | "1/3 submitted — APAC pending, EMEA pending" |
| 13 | **Progress** | computed | "60% complete — data gathering done, analysis remaining" |
| 14 | **Estimated effort** | canonical | "8 hours" |
| 15 | **Actual effort** | computed | "5 hours spent" |
| 16 | **AI blocker detection** | ai_projection | "Blocked on: Finance team hasn't submitted regional budgets yet. 2 of 3 pending. Historical: EMEA typically submits late — follow up with Maria." |
| 17 | **AI estimated effort** | ai_projection | "Estimated: 8 hours based on 5 similar past tasks. Actual so far: 5 hours — on track." |
| 18 | **AI suggestion** | ai_projection | "Consider delegating data collection to analyst, keep strategic review. 3 similar tasks completed this way saved 2 hours." |
| 19 | **AI risk** | ai_projection | "Medium risk — if EMEA doesn't submit by tomorrow, deck will be late. Consider escalating." |
| 20 | **AI similar past tasks** | ai_projection | "5 similar decks completed — avg time 8 hours. Best practice: start with pipeline data, layer regional forecasts." |
| 21 | **AI time prediction** | ai_projection | "Will likely complete by: March 12 (1 day before deadline)" |
| 22 | **Created at** | canonical | "Created 5 days ago" |
| 23 | **Last updated** | canonical | "Updated 2 hours ago" |
| 24 | **Tags** | canonical | "forecast, quarterly, board-prep" |

**Display:** Kanban (status) + List
**Sort:** priority DESC, due_date ASC
**Filter:** assigned_to = me, status != done

### Approvals

**Business context:** "Decisions waiting for me — with full context, precedent, financial impact, and AI alternatives."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **What's being proposed** | canonical | "Increase Acme discount from 10% to 15%" |
| 2 | **Proposal type** | canonical | Action · Memory · Config · Budget · Hire · Contract |
| 3 | **Proposed by** | canonical | "Twin — based on deal risk analysis" |
| 4 | **Domain** | canonical | Revenue |
| 5 | **Entity name** | canonical | "Acme Enterprise Renewal" |
| 6 | **Entity owner** | canonical | "Sarah Chen — VP Sales" |
| 7 | **Entity value** | canonical | "$480K ARR" |
| 8 | **Current state** | canonical | "Current discount: 10%. Standard terms: Net 30." |
| 9 | **Proposed change** | canonical | "Proposed discount: 15%. Extended terms: 2-year contract." |
| 10 | **What changes** | canonical | "Revenue impact: -$24K if deal closes. Retention impact: +$180K lifetime value." |
| 11 | **Why this proposal** | canonical | "Deal stalling — 23 days no activity. Champion left. 15% discount with 2-year term re-engages buyer." |
| 12 | **AI risk assessment** | ai_projection | "Medium risk — 15% is within policy but above team average (12%). Historical: similar discounts closed 78% of deals vs 65% at 10%." |
| 13 | **AI financial impact** | ai_projection | "Revenue impact: -$24K if deal closes. Lifetime value impact: +$180K if retention improves. Net: +$156K over 3 years." |
| 14 | **AI recommendation** | ai_projection | "Approve — the retention uplift outweighs the discount. 3 similar deals closed successfully with 15%." |
| 15 | **AI precedent** | ai_projection | "5 similar approvals in past 6 months: 4 approved, 1 rejected. Approved deals: 80% closed. Rejected deal: lost to competitor." |
| 16 | **AI alternatives** | ai_projection | "Alternative 1: 12% with 2-year term — lower discount, similar close rate (72%). Alternative 2: 10% with 3-year term — no discount, locks in longer." |
| 17 | **AI competitive context** | ai_projection | "Competitor Salesforce is in the deal. Their standard: 12% for 2-year. Our 15% is more aggressive but buys loyalty." |
| 18 | **AI approval pattern** | ai_projection | "You typically approve deals >$300K with exec sponsor. This deal: $480K, exec sponsor departed. Pattern suggests: approve with condition." |
| 19 | **Evidence** | canonical | "Deal health: 42/100. Last activity: 23 days ago. Similar deals: 3 churned, 2 saved." |
| 20 | **Approval chain** | canonical | "CSM: Approved. VP Sales: Approved. CEO: Pending (you)." |
| 21 | **Approval history** | canonical | "CSM approved 2 days ago. VP Sales approved 1 day ago." |
| 22 | **Expires in** | computed | "Expires in 48 hours" |
| 23 | **Consequence of rejection** | ai_projection | "If rejected: deal likely lost (85% probability). Replacement pipeline: $0 in similar segment." |
| 24 | **Consequence of approval** | ai_projection | "If approved: deal likely closes (78% probability). Sets precedent for future 15% discounts." |

**Display:** Board (approve / reject / delegate)
**Sort:** risk_level DESC, created_at ASC
**Filter:** status = pending, assigned_to = me

---

## REVENUE

### Pipeline

**Business context:** "All deals — where's the money, what's at risk, what's coming, who's involved."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Deal name** | canonical | "Acme Enterprise Expansion" |
| 2 | **Account name** | canonical | "Acme Corp" |
| 3 | **Account tier** | canonical | Enterprise |
| 4 | **Account health** | computed | "67/100 — stable" |
| 5 | **Owner name** | canonical | "Sarah Chen" |
| 6 | **Owner role** | canonical | "VP Sales" |
| 7 | **Stage** | canonical | Proposal · Negotiation · Closed Won · etc. |
| 8 | **Amount** | canonical | "$480,000" |
| 9 | **Currency** | canonical | "USD" |
| 10 | **Probability** | computed | "38%" |
| 11 | **Expected close** | canonical | "March 15, 2026" |
| 12 | **Days in stage** | computed | "18 days (avg: 12)" |
| 13 | **Days since activity** | computed | "23 days" |
| 14 | **Days since contact** | computed | "23 days" |
| 15 | **Source** | canonical | Inbound · Outbound · Partner · Referral |
| 16 | **Type** | canonical | New · Expansion · Renewal · Upsell |
| 17 | **Competitor** | canonical | "Salesforce" |
| 18 | **Competitor status** | canonical | "Evaluating" |
| 19 | **Champion** | canonical | "Departed — no new contact identified" |
| 20 | **Decision maker** | canonical | "CEO — not yet engaged" |
| 21 | **Economic buyer** | canonical | "CFO — not yet engaged" |
| 22 | **Next step** | canonical | "CEO call scheduled for March 10" |
| 23 | **Next step date** | canonical | "March 10, 2026" |
| 24 | **Tags** | canonical | "Enterprise, Expansion, At Risk" |
| 25 | **AI health score** | ai_projection | 42/100 — declining |
| 26 | **AI health trend** | ai_projection | "Was 65 three months ago. Declining due to champion departure and inactivity." |
| 27 | **AI health drivers** | ai_projection | "Negative: champion left, no activity 23 days, competitor in deal. Positive: strong product usage, expanding team." |
| 28 | **AI risk assessment** | ai_projection | "Stall detected — no activity in 23 days, champion may have left. 3 similar deals stalled at this stage." |
| 29 | **AI predicted outcome** | ai_projection | "38% close probability — down from 65% last month" |
| 30 | **AI predicted value** | ai_projection | "$182K expected value (amount × probability)" |
| 31 | **AI predicted date** | ai_projection | "If closes: likely March 20 (5 days late)" |
| 32 | **AI next best action** | ai_projection | "Call CEO directly — champion gap detected. Reference: similar deals closed after exec engagement." |
| 33 | **AI action deadline** | ai_projection | "Must act within 7 days — after that, probability drops to 15%" |
| 34 | **AI action rationale** | ai_projection | "Historical: deals with 20+ day stalls and no exec engagement close at 12%. With exec engagement: 68%." |
| 35 | **AI competitive signal** | ai_projection | "Competitor mentioned in last email — Salesforce evaluating. Their standard: 12% for 2-year." |
| 36 | **AI competitive risk** | ai_projection | "High — if we don't engage exec, competitor wins on relationship alone." |
| 37 | **AI similar deals** | ai_projection | "3 similar deals: 1 closed ($320K), 2 lost ($280K, $190K). Winning pattern: exec engagement + custom demo." |
| 38 | **AI similar deal actions** | ai_projection | "Closed deal: CEO call + custom demo. Lost deals: no exec engagement, generic proposal." |
| 39 | **AI engagement pattern** | ai_projection | "Sarah typically engages 3-5 touches before close. Current: 2 touches in 30 days — below pattern." |
| 40 | **AI value trend** | ai_projection | "Deal value increased from $320K to $480K — expansion opportunity still alive." |
| 41 | **AI timeline risk** | ai_projection | "Q1 closing window: 45 days. If slips to Q2: budget cycle resets, probability drops 30%." |
| 42 | **AI stakeholder map** | ai_projection | "Champion: departed. Decision maker: CEO (not engaged). Economic buyer: CFO (not engaged). Influencer: Sarah Chen (engaged)." |
| 43 | **AI stakeholder gap** | ai_projection | "Critical gap: no executive sponsor. 78% of enterprise deals require exec sponsor to close." |
| 44 | **Created at** | canonical | "Created 45 days ago" |
| 45 | **Last updated** | canonical | "Updated 23 days ago" |

**Display:** Kanban (stage) + Grid
**Sort:** amount DESC
**Filter:** stage NOT IN (closed_won, closed_lost)

### Accounts

**Business context:** "All customer accounts — health, revenue, relationships, trajectory, potential."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Account name** | canonical | "Acme Corp" |
| 2 | **Industry** | canonical | "SaaS" |
| 3 | **Company size** | canonical | "500-1000 employees" |
| 4 | **Tier** | canonical | Enterprise |
| 5 | **Owner name** | canonical | "Sarah Chen" |
| 6 | **Owner role** | canonical | "Account Executive" |
| 7 | **CSM name** | canonical | "John Doe" |
| 8 | **MRR** | canonical | "$40,000/mo" |
| 9 | **ARR** | computed | "$480,000/yr" |
| 10 | **Total revenue** | computed | "$1.2M lifetime" |
| 11 | **Contract start** | canonical | "January 1, 2025" |
| 12 | **Contract end** | canonical | "December 31, 2025" |
| 13 | **Next renewal** | canonical | "June 30, 2026" |
| 14 | **Open deals** | computed | "2 deals, $620K pipeline" |
| 15 | **Closed deals** | computed | "3 deals, $1.2M closed" |
| 16 | **Contact count** | computed | "8 contacts" |
| 17 | **Key contacts** | canonical | "Sarah Chen (VP Ops), Mike Johnson (CTO), Lisa Wang (CFO)" |
| 18 | **Last activity** | computed | "23 days ago" |
| 19 | **Last meeting** | computed | "30 days ago — QBR" |
| 20 | **Last email** | computed | "23 days ago" |
| 21 | **NPS score** | canonical | "7" |
| 22 | **NPS trend** | computed | "Stable — was 7 last quarter" |
| 23 | **Support tickets** | computed | "12 this quarter (up from 5)" |
| 24 | **Usage score** | computed | "78/100 — above average" |
| 25 | **Tags** | canonical | "Enterprise, SaaS, Expansion" |
| 26 | **AI health score** | ai_projection | 67/100 — stable |
| 27 | **AI health trend** | ai_projection | "Declining — was 82 three months ago" |
| 28 | **AI health drivers** | ai_projection | "Positive: consistent usage, expanding team, strong NPS. Negative: support tickets increasing, last QBR missed, champion departed." |
| 29 | **AI health trajectory** | ai_projection | "If current trend continues: 58/100 in 3 months. Intervention needed." |
| 30 | **AI churn risk** | ai_projection | "Medium — 28% probability. Key risk: no executive sponsor since departure." |
| 31 | **AI churn timeline** | ai_projection | "If no intervention: likely churn in 60-90 days (contract end June 30)" |
| 32 | **AI churn cost** | ai_projection | "If churned: $480K ARR lost. Replacement cost: ~$120K (new customer acquisition)." |
| 33 | **AI expansion signal** | ai_projection | "Team grew 40% — potential seats expansion. Product usage up 25%. 2 new departments using product." |
| 34 | **AI expansion value** | ai_projection | "Potential: +$160K ARR (40% expansion). Probability: 65%." |
| 35 | **AI expansion action** | ai_projection | "Proactive outreach: discuss expansion with new department heads. 3 similar accounts expanded after department growth." |
| 36 | **AI recommended action** | ai_projection | "1. Schedule QBR + executive alignment meeting. 2. Map new champion. 3. Discuss expansion with new departments." |
| 37 | **AI action priority** | ai_projection | "Urgent — executive sponsor gap is critical for renewal" |
| 38 | **AI action deadline** | ai_projection | "Must act within 14 days — renewal discussion window" |
| 39 | **AI similar accounts** | ai_projection | "3 similar accounts: 2 retained (exec engagement), 1 lost (no exec engagement). Pattern: exec sponsor = retention." |
| 40 | **AI relationship health** | ai_projection | "Strong with Sarah Chen. Weak with executive team. No relationship with new department heads." |
| 41 | **AI sentiment** | ai_projection | "Positive — no negative signals. But silence = risk at this stage." |
| 42 | **AI engagement pattern** | ai_projection | "Typical: 4-6 touches/quarter. This quarter: 2 touches — below pattern." |
| 43 | **AI competitive risk** | ai_projection | "Low — no competitor signals. But lack of engagement = vulnerability." |
| 44 | **AI benchmark** | ai_projection | "vs similar enterprise accounts: below average on engagement, above average on usage." |
| 45 | **Created at** | canonical | "Customer since: January 2024" |

**Display:** Grid + Account 360
**Sort:** MRR DESC
**Filter:** none (founder sees all)

---

## CUSTOMER SUCCESS

### Account Health Board

**Business context:** "Which customers are at risk — engagement patterns, support history, sentiment, and what to do about each one."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Account name** | canonical | "Acme Corp" |
| 2 | **Health band** | computed | Healthy · Watch · At Risk · Critical |
| 3 | **MRR** | canonical | "$40,000/mo" |
| 4 | **ARR** | computed | "$480,000/yr" |
| 5 | **Owner (CSM)** | canonical | "John Doe" |
| 6 | **Account tier** | canonical | Enterprise |
| 7 | **Last engagement** | computed | "23 days ago" |
| 8 | **Engagement frequency** | computed | "2 touches this quarter (avg: 5)" |
| 9 | **Last meeting** | computed | "30 days ago — QBR" |
| 10 | **Open tickets** | computed | "3 unresolved (2 critical)" |
| 11 | **Ticket trend** | computed | "Up 200% from last quarter" |
| 12 | **NPS score** | canonical | "7" |
| 13 | **NPS comment** | canonical | "Product is great but support is slow" |
| 14 | **Usage score** | computed | "78/100 — above average" |
| 15 | **Usage trend** | computed | "Up 25% — new departments adopting" |
| 16 | **Renewal date** | canonical | "June 30, 2026" |
| 17 | **Days to renewal** | computed | "120 days" |
| 18 | **Renewal status** | computed | "No renewal discussion started" |
| 19 | **Contract terms** | canonical | "Annual, Net 30, 10% discount" |
| 20 | **Key contacts** | canonical | "Sarah Chen (champion — departed). Mike Johnson (CTO). Lisa Wang (CFO)." |
| 21 | **Champion status** | canonical | "Departed — no new champion identified" |
| 22 | **Executive sponsor** | canonical | "None" |
| 23 | **AI health score** | ai_projection | 42/100 |
| 24 | **AI health trend** | ai_projection | "Declining — was 67 three months ago" |
| 25 | **AI health drivers** | ai_projection | "Negative: champion departed 30 days ago, support tickets up 200%, no new contact identified, QBR missed. Positive: usage up 25%, new departments adopting." |
| 26 | **AI health trajectory** | ai_projection | "If no intervention: 28/100 in 30 days. Critical threshold: 30/100." |
| 27 | **AI churn probability** | ai_projection | "72% — critical. Similar accounts with this pattern churned in 45 days." |
| 28 | **AI churn timeline** | ai_projection | "Estimated: 30-45 days without intervention. Contract end: June 30 — but decision window is now." |
| 29 | **AI churn cost** | ai_projection | "$480K ARR lost. Lifetime value: $1.2M. Replacement cost: ~$120K. Net loss: $1.08M." |
| 30 | **AI churn pattern** | ai_projection | "Classic: champion departure → no new contact → declining engagement → churn. 4 similar accounts followed this exact pattern." |
| 31 | **AI churn prevention** | ai_projection | "Historical: 3 of 4 similar accounts saved with exec engagement within 14 days of champion departure. 1 lost — no exec engagement." |
| 32 | **AI recommended action** | ai_projection | "Urgent: 1. CEO-to-CEO call this week. 2. Map new champion (Lisa Wang — CFO has budget authority). 3. Address support tickets immediately." |
| 33 | **AI action priority** | ai_projection | "Critical — every day without intervention reduces save probability by 5%" |
| 34 | **AI action deadline** | ai_projection | "Must act within 7 days — after that, save probability drops below 30%" |
| 35 | **AI action rationale** | ai_projection | "4 similar accounts: 3 saved with exec engagement within 14 days. 1 lost — waited too long. Pattern is clear." |
| 36 | **AI similar saved accounts** | ai_projection | "Beta Corp: saved with CEO call + new champion mapping. Gamma Inc: saved with QBR + exec alignment. Both required action within 14 days." |
| 37 | **AI similar lost accounts** | ai_projection | "Delta Ltd: lost — no exec engagement, waited 45 days. Churned 60 days after champion departure." |
| 38 | **AI engagement gap** | ai_projection | "23 days since last contact. Average for this tier: 7 days. Gap: 16 days." |
| 39 | **AI support sentiment** | ai_projection | "Negative — NPS comment indicates support frustration. 2 critical tickets open 10+ days." |
| 40 | **AI support risk** | ai_projection | "High — unresolved critical tickets are the #1 predictor of churn in enterprise accounts." |
| 41 | **AI expansion signal** | ai_projection | "Despite risk: team grew 40%, usage up 25%. If retained, expansion potential: +$160K ARR." |
| 42 | **AI expansion action** | ai_projection | "If retained: proactively discuss expansion with new department heads. 3 similar accounts expanded after department growth." |
| 43 | **AI executive alignment** | ai_projection | "CEO has not been engaged. 78% of enterprise renewals require exec sponsor. Current exec sponsor: none." |
| 44 | **AI competitive risk** | ai_projection | "Low — no competitor signals. But lack of engagement = vulnerability if competitor approaches." |
| 45 | **AI benchmark** | ai_projection | "vs similar enterprise accounts: below average on engagement, above average on usage. Support experience is the gap." |

**Display:** Board (health bands) + Grid
**Sort:** health_score ASC, MRR DESC
**Filter:** health_band IN (at_risk, critical)

---

## FINANCE

### Cashflow Dashboard

**Business context:** "Money in, money out, runway — forecasting, benchmarks, anomalies, and what to do."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Period** | computed | This month · This quarter · This year |
| 2 | **Revenue recognized** | canonical | "$1.2M this month" |
| 3 | **Revenue trend** | computed | "+8% MoM" |
| 4 | **Revenue vs plan** | computed | "102% of plan" |
| 5 | **Revenue committed** | computed | "$890K weighted pipeline" |
| 6 | **Revenue at risk** | computed | "$320K in stalling deals" |
| 7 | **Cash in** | canonical | "$1.1M received" |
| 8 | **Cash out** | canonical | "$780K spent" |
| 9 | **Net cashflow** | computed | "+$320K" |
| 10 | **Cash balance** | canonical | "$2.8M" |
| 11 | **Runway** | computed | "14 months" |
| 12 | **Burn rate** | computed | "$210K/mo" |
| 13 | **Burn trend** | computed | "Stable — was $205K last month" |
| 14 | **MRR** | computed | "$420K" |
| 15 | **MRR growth** | computed | "+8% MoM" |
| 16 | **ARR** | computed | "$5.04M" |
| 17 | **ARR growth** | computed | "+42% YoY" |
| 18 | **Outstanding invoices** | computed | "$180K unpaid" |
| 19 | **Overdue invoices** | computed | "$45K past due" |
| 20 | **Overdue count** | computed | "7 invoices" |
| 21 | **DSO** | computed | "38 days" |
| 22 | **DSO trend** | computed | "Worsening — was 32 days last quarter" |
| 23 | **Expense categories** | computed | "Payroll: 62%, Infrastructure: 15%, Marketing: 12%, Other: 11%" |
| 24 | **Budget variance** | computed | "3% over plan" |
| 25 | **AI burn projection** | ai_projection | "If current trend continues: 12 months runway. If MRR growth stalls: 9 months. If MRR accelerates: 16 months." |
| 26 | **AI burn scenarios** | ai_projection | "Best case: 16 months (10% MRR growth). Base case: 12 months (8% growth). Worst case: 9 months (0% growth)." |
| 27 | **AI revenue timing** | ai_projection | "$340K expected in next 30 days from pipeline. $89K at risk (2 deals stalling). $120K likely delayed to next month." |
| 28 | **AI revenue forecast** | ai_projection | "March forecast: $1.3M (vs $1.2M plan). April: $1.35M. May: $1.4M. Trajectory: above plan." |
| 29 | **AI collection risk** | ai_projection | "3 invoices likely to go overdue — total $67K. Pattern: enterprise accounts averaging 45 days. Action: follow up on 2 largest ($45K, $22K)." |
| 30 | **AI collection action** | ai_projection | "Priority: call CFO at Beta Corp ($45K, 30 days overdue). Pattern: this account always pays after 1 call." |
| 31 | **AI anomaly detection** | ai_projection | "Unusual: Engineering spend up 35% MoM — 2x normal. Flagging for review. Possible cause: new hires + cloud costs." |
| 32 | **AI anomaly detail** | ai_projection | "Engineering: $165K (was $122K). Breakdown: +$28K new hires, +$15K cloud scaling. Both explainable." |
| 33 | **AI budget variance** | ai_projection | "Marketing 12% over budget ($18K over). Hiring 8% under ($12K under). Net: 3% over plan." |
| 34 | **AI budget detail** | ai_projection | "Marketing overage: conference sponsorships ($12K) + paid ads ($6K). Both intentional — ROI positive." |
| 35 | **AI runway risk** | ai_projection | "Key risk: if 2 stalling deals ($320K) don't close, Q1 revenue misses by $320K, runway drops to 11 months." |
| 36 | **AI runway action** | ai_projection | "Priority: close 2 stalling deals ($320K). Secondary: reduce non-essential spend by $20K/mo if deals slip." |
| 37 | **AI benchmark** | ai_projection | "vs SaaS benchmarks: burn rate healthy (18% of ARR), DSO slightly high (38 vs 32 target), growth strong (42% YoY)." |
| 38 | **AI recommendation** | ai_projection | "1. Collect on 3 overdue invoices ($67K). 2. Close 2 stalling deals ($320K). 3. Delay non-critical hires by 2 weeks if deals slip." |
| 39 | **AI recommendation priority** | ai_projection | "Urgent: collection ($67K). High: deal closure ($320K). Medium: cost optimization ($20K/mo)." |
| 40 | **AI cashflow health** | ai_projection | "Healthy — positive cashflow, strong growth, manageable burn. Watch: DSO trending up, 2 deals at risk." |

**Display:** Dashboard + Canvas
**Sort:** N/A (aggregated)

---

## BIZOPS (Founder Cross-Domain)

### Company Pulse

**Business context:** "What's happening across the entire business — cross-domain signals, market context, and what to do."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Signal headline** | canonical | "Revenue pipeline stalling" |
| 2 | **Domain** | canonical | Revenue |
| 3 | **Severity** | computed | Info · Warning · Critical |
| 4 | **What's happening** | canonical | "Pipeline weighted value dropped 15% this week" |
| 5 | **When detected** | computed | "2 hours ago" |
| 6 | **Entities involved** | canonical | "Acme ($480K), Beta Corp ($320K), Gamma Inc ($210K)" |
| 7 | **Entity count** | computed | "3 deals" |
| 8 | **Total value at risk** | computed | "$1.01M" |
| 9 | **Domain context** | canonical | "Revenue team flagged 3 deals stalled simultaneously" |
| 10 | **AI analysis** | ai_projection | "3 deals stalled simultaneously. Common factor: all lost executive sponsor in past 30 days. Market-wide: Q1 budget freezes affecting enterprise deals." |
| 11 | **AI root cause** | ai_projection | "Primary: executive sponsor departure across 3 accounts. Secondary: Q1 budget cycle creating hesitation. Tertiary: competitor entering 2 of 3 deals." |
| 12 | **AI entities detail** | ai_projection | "Acme: 23 days no activity, champion left. Beta: 18 days no activity, budget review. Gamma: 15 days no activity, competitor evaluation." |
| 13 | **AI financial impact** | ai_projection | "If all 3 slip: Q1 revenue misses by $1M (25% of target). Cashflow impact: $320K delayed to Q2. Runway impact: reduces from 14 to 11 months." |
| 14 | **AI cross-domain impact** | ai_projection | "Finance: Q1 revenue misses by $1M. CS: no new customers means expansion pressure on existing base. Hiring: 2 open roles may need to be frozen." |
| 15 | **AI cascade risk** | ai_projection | "If Q1 misses: board confidence drops, Series B timeline extends, 2 key hires may reconsider. Secondary effects: team morale, customer confidence." |
| 16 | **AI recommended actions** | ai_projection | "1. Emergency exec outreach to all 3 accounts (CEO calls). 2. Activate partner channel for new pipeline ($500K target). 3. Delay non-essential spend by $30K/mo. 4. Communicate with board proactively." |
| 17 | **AI action priority** | ai_projection | "Critical: exec outreach (72-hour window). High: partner channel (2-week window). Medium: cost optimization (30-day window)." |
| 18 | **AI action deadline** | ai_projection | "Exec outreach: must happen this week. Partner channel: must activate within 2 weeks. Cost optimization: can wait 30 days." |
| 19 | **AI action rationale** | ai_projection | "Historical: exec outreach recovers 60% of stalled deals. Partner channel generates $500K pipeline in 30 days. Cost optimization extends runway by 1 month." |
| 20 | **AI similar situations** | ai_projection | "Q3 2025: similar stall pattern. Exec outreach recovered 2 of 3 deals. Partner channel generated $400K pipeline. Saved the quarter." |
| 21 | **AI market context** | ai_projection | "Industry: Q1 budget freezes affecting enterprise SaaS. 3 competitors reporting similar slowdowns. Expected to ease in April." |
| 22 | **AI competitive landscape** | ai_projection | "2 of 3 deals have competitor presence. Competitor standard: 12% discount for 2-year. Our advantage: product + relationship. Risk: if we don't engage, they win on relationship." |
| 23 | **AI confidence** | ai_projection | "High — similar pattern in Q3 2025 resulted in 2 of 3 deals recovered with exec intervention" |
| 24 | **AI confidence basis** | ai_projection | "Based on: 15 similar historical situations, 60% recovery rate with exec outreach, 40% without. Pattern is well-established." |
| 25 | **Related signals** | ai_projection | "4 other signals: CS health declining (2 accounts), Marketing spend over budget, Hiring slowdown, Support ticket backlog" |
| 26 | **Signal chain** | ai_projection | "Revenue stall → Finance impact → Hiring delay → Team morale. This is a cascade — address root cause first." |
| 27 | **Historical precedent** | ai_projection | "Q3 2025: identical pattern. Exec outreach saved the quarter. Q1 2024: similar pattern, no exec outreach, missed by 15%." |
| 28 | **Board impact** | ai_projection | "If Q1 misses: board meeting (April 15) will be difficult. Proactive communication recommended." |
| 29 | **Team impact** | ai_projection | "If deals slip: 2 key hires may reconsider (equity value perception). Communication: keep team informed but focused." |
| 30 | **Customer impact** | ai_projection | "If we miss: 2 new customers may hesitate to sign (confidence signal). Action: close 1 deal quickly for momentum." |

**Display:** Dashboard + Canvas
**Sort:** severity DESC, detected_at DESC

### OKRs

**Business context:** "Objectives and key results — progress, risk, blockers, dependencies, and what to do."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Objective** | canonical | "Close $2M new ARR in Q1" |
| 2 | **Owner** | canonical | "Sarah Chen — VP Sales" |
| 3 | **Quarter** | canonical | "Q1 2026" |
| 4 | **Status** | computed | On Track · At Risk · Behind · Achieved · Missed |
| 5 | **Progress** | computed | "42% — $840K closed" |
| 6 | **Target** | canonical | "$2,000,000" |
| 7 | **Gap** | computed | "$1,160,000 remaining" |
| 8 | **Days remaining** | computed | "45 days" |
| 9 | **Required daily rate** | computed | "$25,800/day needed" |
| 10 | **Actual daily rate** | computed | "$18,700/day (current)" |
| 11 | **Key results** | canonical | "1. Close 5 enterprise deals. 2. Achieve 90% close rate. 3. Average deal size >$300K" |
| 12 | **KR1 progress** | computed | "2/5 deals closed — 40%" |
| 13 | **KR2 progress** | computed | "78% close rate — below 90% target" |
| 14 | **KR3 progress** | computed | "$380K avg — above $300K target" |
| 15 | **Pipeline status** | computed | "$2.1M pipeline, $890K weighted" |
| 16 | **Pipeline coverage** | computed | "1.05x (need 2x for comfort)" |
| 17 | **Deals needed** | computed | "3 more deals at $380K avg" |
| 18 | **Deals in pipeline** | computed | "8 deals, 3 in negotiation" |
| 19 | **AI progress risk** | ai_projection | "At risk — need $1.16M in 45 days. Pipeline has $2.1M but weighted value is $890K. Historical: Q1 closes 35% of pipeline." |
| 20 | **AI progress trajectory** | ai_projection | "Current trajectory: $1.4M (70% of target). Gap: $600K. Must close 2 additional deals." |
| 21 | **AI progress forecast** | ai_projection | "Best case: $1.8M (90%) with exec outreach. Base case: $1.5M (75%). Worst case: $1.2M (60%) if deals slip." |
| 22 | **AI blocker analysis** | ai_projection | "3 deals stalled (same executive sponsor issue). 2 deals need legal review (contract backlog). 1 deal waiting on budget approval." |
| 23 | **AI blocker detail** | ai_projection | "Executive sponsor: 3 accounts lost champions. Legal: 2 contracts in review for 15+ days. Budget: 1 enterprise waiting on Q2 budget." |
| 24 | **AI blocker resolution** | ai_projection | "Exec sponsor: CEO outreach (72-hour fix). Legal: escalate to legal ops (3-day fix). Budget: cannot fix — wait for Q2." |
| 25 | **AI recommendation** | ai_projection | "1. Unblock executive sponsor gap (CEO calls to 3 accounts). 2. Fast-track legal for 2 ready deals. 3. Accelerate 3 new pipeline entries. 4. Accept 1 deal will slip to Q2." |
| 26 | **AI action priority** | ai_projection | "Critical: exec outreach (72 hours). High: legal fast-track (1 week). Medium: pipeline acceleration (2 weeks)." |
| 27 | **AI action deadline** | ai_projection | "Exec outreach: this week. Legal: next week. Pipeline: ongoing." |
| 28 | **AI action rationale** | ai_projection | "Exec outreach: recovers 60% of stalled deals (historical). Legal: 2 deals ready, just need contract review. Pipeline: 3 new entries can close in 30 days." |
| 29 | **AI similar OKRs** | ai_projection | "Q3 2025: similar situation, recovered with exec outreach + legal fast-track. Q4 2025: missed by 10% — no exec outreach." |
| 30 | **AI dependency map** | ai_projection | "OKR depends on: Finance (budget approval), Legal (contract review), CS (customer retention). All 3 have risks." |
| 31 | **AI dependency risk** | ai_projection | "Finance: Q2 budget cycle delays 1 deal. Legal: backlog delays 2 deals. CS: health issues affect 1 deal." |
| 32 | **AI resource allocation** | ai_projection | "Current: 3 AEs, 2 SEs. Needed: 1 additional AE for pipeline coverage. Or: redirect 1 AE from inbound to enterprise." |
| 33 | **AI resource recommendation** | ai_projection | "Redirect 1 AE from inbound to enterprise. Inbound can be handled by SDR team for 30 days." |
| 34 | **AI competitive risk** | ai_projection | "2 of 8 deals have competitor presence. Competitor standard: 12% discount. Our advantage: product + relationship." |
| 35 | **AI competitive action** | ai_projection | "For 2 competitive deals: accelerate exec engagement, emphasize product differentiation, consider 12% match." |
| 36 | **Last check-in** | canonical | "3 days ago" |
| 37 | **Check-in frequency** | computed | "Weekly — next check-in in 4 days" |
| 38 | **Stakeholders** | canonical | "Sarah Chen (owner), CFO (budget), Legal (contracts), CS (retention)" |

**Display:** Canvas
**Sort:** status (at_risk first), progress ASC

### Decision Log

**Business context:** "What I decided, why, and what happened — institutional memory with outcome tracking."

| # | Field | Source | Business context |
|---|---|---|---|
| 1 | **Decision title** | canonical | "Switch from monthly to annual contracts for enterprise" |
| 2 | **Context** | canonical | "Revenue team proposed to reduce churn and improve cashflow" |
| 3 | **Why needed** | canonical | "Monthly contracts: 18% churn rate, cashflow unpredictable" |
| 4 | **Options considered** | canonical | "1. Monthly (status quo). 2. Annual with 10% discount. 3. Annual with 15% discount." |
| 5 | **Option 1 outcome** | canonical | "Monthly: churn 18%, cashflow volatile" |
| 6 | **Option 2 outcome** | canonical | "Annual 10%: churn ~10%, cashflow stable, margin preserved" |
| 7 | **Option 3 outcome** | canonical | "Annual 15%: churn ~8%, cashflow stable, margin hit $45K" |
| 8 | **Decision made** | canonical | "Annual with 10% discount" |
| 9 | **Reasoning** | canonical | "Balances retention improvement with margin preservation" |
| 10 | **Decided by** | canonical | "You" |
| 11 | **When** | canonical | "January 15, 2026" |
| 12 | **Domain** | canonical | Revenue |
| 13 | **Stakeholders consulted** | canonical | "VP Sales, CFO, Legal" |
| 14 | **Status** | canonical | Active · Superseded · Reversed |
| 15 | **Effective date** | canonical | "February 1, 2026" |
| 16 | **Review date** | canonical | "Revisit in Q3" |
| 17 | **Entities affected** | canonical | "All enterprise contracts, 12 accounts" |
| 18 | **Evidence at decision** | canonical | "Churn data: 18% monthly, 10% annual (industry avg). Cashflow: $80K/mo variance." |
| 19 | **AI outcome tracking** | ai_projection | "3 months in: churn down 12% (from 18% to 6%), cashflow up $180K, 4 enterprise customers converted, 2 prospects lost to competitor offering monthly." |
| 20 | **AI outcome analysis** | ai_projection | "Net positive: churn reduction saved $216K ARR. Cashflow improvement: $180K. Lost revenue: $120K. Net impact: +$276K." |
| 21 | **AI vs alternatives** | ai_projection | "Monthly: churn would be ~18% (higher). 15% discount: margin hit $45K more, churn ~8% (slightly better). Current choice appears optimal." |
| 22 | **AI similar decisions** | ai_projection | "2 similar decisions in other SaaS companies: both chose 10% annual discount, both saw 10-15% churn reduction. Consistent outcome." |
| 23 | **AI decision quality** | ai_projection | "High quality — aligns with industry best practice, data-supported, stakeholder-aligned. Monitor: competitor offering monthly may attract price-sensitive prospects." |
| 24 | **AI follow-up needed** | ai_projection | "Review in Q3 as planned. Monitor: competitor monthly offering impact on pipeline. Consider: 12% discount as middle ground if churn drops further." |
| 25 | **AI precedent set** | ai_projection | "This decision sets precedent: annual contracts preferred for enterprise. Future deviations require CEO approval." |
| 26 | **AI risk if reversed** | ai_projection | "If reversed to monthly: churn likely returns to 15-18%, cashflow volatility returns. Not recommended unless market shifts." |
| 27 | **Related decisions** | canonical | "1. Enterprise pricing strategy (Q4 2025). 2. Partner discount policy (Q2 2025)." |
| 28 | **Memory status** | computed | "Promoted to institutional memory — available for future reference" |

**Display:** Timeline
**Sort:** decided_at DESC

---

## PLATFORM

### Integration Manager

| View | Business Fields | AI Fields |
|---|---|---|
| **Connections** | Tool name · Category · Status · Last sync · Error count · Health · Sync frequency · Data volume | AI health trend · AI failure prediction · AI recommended action · AI performance benchmark |
| **Discovery** | Host platform · Discovered tools · Tool category · Relevance · Import status · Match confidence | AI tool relevance scoring · AI recommendation priority · AI integration complexity |
| **Schema Mappings** | Connector · Entity type · Mapped to · Confidence · Field count · Last validated | AI mapping suggestions · AI conflict detection · AI mapping confidence |

### Governance Dashboard

| View | Business Fields | AI Fields |
|---|---|---|
| **Pending Approvals** | What · Type · Proposed by · Risk · Domain · Entity · Value · Created · Expires | AI risk assessment · AI financial impact · AI recommendation · AI precedent |
| **Policy Versions** | Policy · Version · Effective date · Changes · Author · Scope | AI drift detection · AI compliance risk · AI policy gap |
| **Audit Trail** | Actor · Action · Entity · When · Detail · Domain · Impact | AI anomaly detection · AI pattern recognition · AI risk trend |

---

## ADMINISTRATION

### Users

| # | Field | Business context |
|---|---|---|
| 1 | **Name** | "Sarah Chen" |
| 2 | **Email** | "sarah@acme.com" |
| 3 | **Role** | Owner · Admin · Member · Viewer |
| 4 | **Department** | Revenue · CS · Finance · etc. |
| 5 | **Status** | Active · Invited · Suspended |
| 6 | **Last active** | "2 hours ago" |
| 7 | **Activity trend** | "Active 9am-6pm, highest productivity mornings" |
| 8 | **Entities owned** | "12 deals, 3 accounts" |
| 9 | **Entities value** | "$2.1M in deals, $480K in accounts" |
| 10 | **Approvals pending** | "3 approvals awaiting" |
| 11 | **Tasks due** | "5 tasks due this week" |
| 12 | **AI activity pattern** | "Active 9am-6pm, highest productivity mornings, responds to approvals within 2 hours" |
| 13 | **AI workload** | "Above average — 12 deals + 3 accounts. Consider redistributing 2 accounts." |

### Billing

| # | Field | Business context |
|---|---|---|
| 1 | **Plan** | "Enterprise" |
| 2 | **Seats** | "18/25 used" |
| 3 | **MRR** | "$2,400/mo" |
| 4 | **Usage** | "API: 45K calls, Storage: 12GB" |
| 5 | **Usage trend** | "API: +15% MoM, Storage: +8% MoM" |
| 6 | **Next billing** | "February 1, 2026" |
| 7 | **Payment method** | "Visa ending in 4242" |
| 8 | **AI usage projection** | "At current growth: will exceed plan in 3 months. Consider upgrade." |
| 9 | **AI cost optimization** | "3 inactive seats can be reclaimed ($360/mo saved). 2 API endpoints unused." |
| 10 | **AI upgrade recommendation** | "Upgrade to Business tier in 3 months: $4,800/mo, includes unlimited seats + priority support." |

---

## THE RULE (v3)

1. **Canonical Spine holds business truth** — what IS
2. **AI Projection Table holds insights** — what MIGHT BE / WHAT TO DO
3. **UI renders both as one surface** — user never sees the join
4. **ID columns are hidden** — user sees names, not IDs
5. **Every view has 30-45 business context fields** — enough to make real decisions
6. **Every view has AI projection fields** — scores, predictions, recommendations, alternatives
7. **AI fields are cross-linked, not mixed** — separate table, projected at render
8. **If AI projection is empty** — view still works, just no AI enrichment
9. **Schema drives the view** — frontend renders what the schema defines
10. **Founder sees all** — RBAC filtered to all entities, all domains
11. **Business context includes precedent** — what happened before, similar situations, historical outcomes
12. **AI provides alternatives** — not just recommendations, but options with trade-offs
13. **Every decision has outcome tracking** — did it work, should we do it again
