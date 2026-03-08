# Finance / Leadership Happy Path

> **Eighth hero story:** IntegrateWise as the executive nervous system. CFO/COO sees the whole business, proposes strategic moves, keeps a memory of what leadership decided—without ever bypassing human judgment.

*What a CFO/COO sees when they need to trust the numbers and tie strategy to outcomes.*

---

## 1. Setup: "Finance & Leadership" World → Revenue + Cost Tools

### 1.1 Signup and onboarding

CFO/COO (or Head of BizOps) picks **Finance & Leadership** / "Business Operations".

### 1.2 Connectors (priority)

- **Billing/Revenue:** Stripe, Chargebee, QuickBooks, Zoho
- **CRM:** HubSpot, Salesforce
- **Accounting / ERP** (if present)

Connector + loader pull invoice, subscription, deal data; pipeline + normalizer map into unified entities: Customer, Plan, MRR, Churn Event, Invoice. Spine-v2 has a single revenue spine across tools.

---

## 2. First Workspace: Executive Overview

### 2.1 Post-onboarding

Land on **Executive Overview**, not a tactical dashboard.

**Top row:**
- MRR / ARR
- Net revenue retention (NRR)
- Churn (logo + revenue)
- Cash-in vs cash-out trend

**Second row:**
- Top 10 customers by MRR
- Upcoming renewals (this quarter)
- Overdue invoices

BFF → spine and aggregations; human-labelled (no "spine", no "accelerator" jargon).

---

## 3. L2 Insights: Financial "What Matters This Week"

### 3.1 At top of Executive Overview

- Hook: `useL2Insights({ viewId: "finance-today" })`
- API: `GET /api/v1/l2/insights?domain=FINANCE&viewId=finance-today&userId={user}`

### 3.2 Insights

- "NRR is trending down for the last 3 weeks, driven by downgrades in the SMB segment."
- "Top 5 customers now account for 48% of MRR (up from 40% last quarter)."
- "There are 5 enterprise renewals in 30 days with low usage signals."

### 3.3 Each card

- Clear title
- 1–2 bullet "why" lines
- One action: "Open renewal risk view", "View SMB segment"

### 3.4 Dismiss

Same `events` → `dismissed:{userId}` mechanism.

---

## 4. L2 Recommendations: Strategic Moves, Not Micro Tasks

### 4.1 "Board-level Moves" or "Strategic Actions"

- `GET /api/v1/l2/recommendations?domain=FINANCE&viewId=strategy&userId={user}&status=pending`

### 4.2 L2 responds with higher-level recommendations

- "Flag 3 enterprise renewals for VP-level involvement: high MRR + early risk signals."
- "Create a pricing review for Plan X: increasing discount levels with no uplift in retention."
- "Spin up a focused save motion for SMB customers with 2+ downgrades in 90 days."

### 4.3 Each recommendation

- Explains pattern ("X downgrades, Y churned, Z expansion"), graphs if available
- Suggests concrete next step ("Create VP save pod", "Schedule pricing council")

### 4.4 Approve

- `POST /api/v1/l2/recommendations/:id/decision` with `{ decision: "approve", reason, actor, viewId: "strategy" }`
- L2 stores in `recs:{userId}:strategy` (decision map)
- Act/intelligence can:
  - Create task for RevOps/CS leads
  - Generate draft "Board Update" item in Knowledge
  - Tag affected accounts for relevant views

**CFO takeaway:** *System proposes moves, but nothing happens without explicit say-so.*

---

## 5. Drill-Down: Segment / Customer Lens

### 5.1 From insight or recommendation

Click "View SMB segment" → **Segment Overview:**
- MRR, churn, NRR, CAC (if integrated), expansion
- Recent decisions affecting this segment

### 5.2 Click "View accounts" → Account Grid

Filtered by segment or risk criteria:
- Each row: unified view (revenue, usage, tickets, health, renewal date)

Same spine/accelerator stack as RevOps—finance-friendly labels and metrics.

---

## 6. Decision Log: Tying Strategy to Outcomes

### 6.1 "Strategic Decisions" view

- Hook: `useL2Decisions()` with `domain=FINANCE`, `viewId=finance-decisions`
- API: `GET /api/v1/l2/recommendations?domain=FINANCE&viewId=finance-decisions&userId={user}&status=approved,rejected`

### 6.2 Log shows

- "Approved: VP-level involvement for 3 at-risk enterprise renewals (Reason: Critical logos)."
- "Rejected: SMB save motion (Reason: focusing on enterprise this quarter)."

### 6.3 Each decision linked to

- Downstream actions (tasks, tags, projects)
- Metrics for impact (did churn decrease, did NRR improve?)

**Takeaway:** *Executive memory—what did we decide, and when?*

---

## 7. Board Reporting & Knowledge

### 7.1 "Board Prep" under Knowledge / Finance

### 7.2 AI session

Ask: **"Summarize this quarter's revenue trends, churn, and the key strategic decisions we made, with links."**

Knowledge + L2 + audit produce:

**Narrative summary:**
- Revenue, NRR, churn trends
- Major moves (enterprise save program, pricing experiments)

**Appendix:**
- Linked insights and recommendations
- Decisions from the log, with reasons and timestamps

**Takeaway:** *Starting point grounded in actual data and decisions—not built from scratch across spreadsheets, docs, and Slack.*

---

## 8. Governance & Trust

### 8.1 IT/Sec in Audit Logs

- No financial action (plan change, mass email) without corresponding approved decision
- All AI-driven recommendations and actions traceable with evidence

### 8.2 CFO/COO to the board

- "We let AI surface and structure insights, but every move is human-approved and logged, with clear ties to outcomes."

---

## L2 View IDs (Finance / Leadership)

| Domain | View | Purpose |
|--------|------|---------|
| FINANCE | `finance-today` | "What matters this week" insights |
| FINANCE | `strategy` | Board-level strategic recommendations |
| FINANCE | `finance-decisions` | Strategic decision log |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Governance, audit |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Integration, observability |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
