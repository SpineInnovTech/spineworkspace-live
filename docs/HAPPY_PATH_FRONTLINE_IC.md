# Frontline Individual Contributor Happy Path

> **Sixth hero story:** AE / CSM / PM who just wants today to be clearer—not to set up systems. "What does my day look like in IntegrateWise?"

*What a frontline IC sees when they're invited into an existing workspace and just need to do their job.*

---

## 1. They're Invited Into an Existing Workspace

### 1.1 Manager has already set up IntegrateWise

RevOps/CS/Product leader connected tools and configured the workspace.

### 1.2 Invite link → SSO → Work

- They receive an invite link
- Log in via SSO
- Land directly in **Work**, not onboarding

### 1.3 Role-aware workspace (RBAC)

AppShell detects role from tenants and loads:

- **AE:** "Deals & Follow-ups"
- **CSM:** "Accounts & Health"
- **PM:** "Work & Feedback"

They never touch connectors, pipelines, or settings—they just see "their world."

---

## 2. Today View: One Page, Across Tools

### 2.1 Default view: Today in Work

**Top section:**
- "3 important things for today" (L2 insights)
- Calendar events (from calendar connector)
- Short list of key tasks (from pipeline/spine + intelligence)

**Middle:**
- Cards grouped by accounts/projects (AE/CSM) or initiatives (PM)
- Each card pulls from CRM, support, docs, and decisions

### 2.2 Under the hood

- BFF: `GET /api/v1/workspace/dashboard` for role-specific widgets
- L2: `useL2Insights({ viewId: "work-today" })` → `GET /api/v1/l2/insights?domain=WORK&viewId=work-today&userId={user}`

---

## 3. Simple L2 Insights: "Do This First"

### 3.1 At the top of Today

2–3 **"Suggested by IntegrateWise"** items:

- "Follow up with Acme (renewal in 2 weeks, no contact for 10 days)."
- "Check ticket backlog for Beacon (3 high-severity tickets open)."

### 3.2 Each card

- One clear action ("Open account", "View tickets")
- One-line rationale (renewal, risk, customer tier)

### 3.3 Dismiss

- `POST /api/v1/l2/events` with `action: "dismiss"`
- L2 updates `dismissed:{userId}`; future GET won't show it

**IC takeaway:** *"This is a smarter Today view, not a new system to learn."*

---

## 4. Actionable Queue: Approvals Without Jargon

### 4.1 "Review & Approve" section (or tab)

- Hook: `useL2Recommendations({ viewId: "my-queue", status: "pending" })`
- API: `GET /api/v1/l2/recommendations?domain=WORK&viewId=my-queue&userId={user}&status=pending`

### 4.2 Role-specific recommendations

- **AE:** "Log meeting outcomes for 2 opportunities that changed stage."
- **CSM:** "Schedule quarterly review with 3 top-tier accounts."
- **PM:** "Tag 4 new feedback items under 'Onboarding UX'."

### 4.3 Click card → Modal

- Concise context
- Two buttons: **Approve** / **Skip** (or Reject)
- Approve → `POST /api/v1/l2/recommendations/:id/decision` with `{ decision: "approve", actor, reason?, viewId: "my-queue" }`
- Skip/Reject → same endpoint, `decision: "reject"`, optional reason

### 4.4 Even if Act is minimal

- Create simple internal tasks
- Mark items as "done" for their view
- Toast: "We'll keep this in your Decisions history."

---

## 5. Entity 360: Everything for One Account/Project

### 5.1 Click into account/project

Land on **Entity 360** view:

- **Top:** Key fields (owner, stage/health, renewal date)
- **Timeline:** Emails, meetings, tickets, docs, internal notes
- **Side panel:** Decisions & Recommendations
  - "2 approved actions"
  - "1 pending suggestion"

### 5.2 Calls

- BFF + spine: `GET /api/v1/workspace/entities`
- Knowledge: `GET /api/v1/knowledge/*`
- L2: `GET /api/v1/l2/recommendations?status=approved,rejected` scoped to entity

**IC takeaway:** *No need to open CRM + email + docs + Slack to understand "where this account/project stands."*

---

## 6. "What Did I Decide?" When They Feel Lost

### 6.1 My Decisions

- Hook: `useL2Decisions()` scoped by userId
- API: `GET /api/v1/l2/recommendations?domain=WORK&viewId=my-decisions&userId={user}&status=approved,rejected`

### 6.2 History of AI-surfaced moments they acted on

- "Approved follow-up with Acme (Yesterday, 10:15)."
- "Rejected escalation for Beacon (Today, 9:02 – reason: already handled)."

### 6.3 Optional search

"What did I commit to for Acme last week?" → decisions in context.

**IC takeaway:** *Their own work becomes more legible, not just the system's.*

---

## 7. No Extra Setup, Minimal Friction

Throughout this path:

- They **never** touch connectors, pipelines, or settings
- They **don't need** to understand L2, "accelerators", or "spine"
- They just see:
  - Today
  - A prioritized queue
  - Clean entity pages
  - A decisions log

Everything complex—workers, queues, KV, governance, audit—sits behind a small set of calm surfaces tailored to their role.

---

## L2 View IDs (Frontline IC)

| Domain | View | Purpose |
|--------|------|---------|
| WORK | `work-today` | "Do this first" insights |
| WORK | `my-queue` | Pending recommendations (approve/skip) |
| WORK | `my-decisions` | Personal decision history |

Same KV patterns: `insights:{userId}:{viewId}`, `recs:{userId}:{viewId}`, `dismissed:{userId}`.

---

## Eight Hero Stories

| Path | Buyer | Promise |
|------|-------|---------|
| **RevOps** | RevOps leader | Pipeline, approvals, decision log |
| **Customer Success** | CS leader | At-risk, playbooks, renewals |
| **Founder** | Solo operator | Personal desk, business memory |
| **IT / Security** | IT Admin | Governance, audit, compliance |
| **Knowledge / Research** | Knowledge lead | Shared brain, playbooks |
| **Frontline IC** | AE / CSM / PM | Smarter Today, one page, no setup |
| **Developer / DevOps** | Engineer | Integration, observability, incident 360 |
| **Finance / Leadership** | CFO/COO | Executive overview, strategy, board prep |

Same backbone—different framing. Frontline IC answers: *"But what does my day look like in IntegrateWise?"* without needing to care about architecture, categories, or even "L2."

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [Customer Success Happy Path](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | CS world, playbooks |
| [Founder / Operator Happy Path](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Personal desk |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Governance, audit |
| [Knowledge / Research Happy Path](./HAPPY_PATH_KNOWLEDGE_RESEARCH.md) | Shared brain |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Seventh hero story: integration, observability |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Eighth hero story: executive overview |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
