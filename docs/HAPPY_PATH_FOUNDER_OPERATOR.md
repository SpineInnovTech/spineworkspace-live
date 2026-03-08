# Founder / Solo Operator Happy Path

> **Third hero story:** personal "business memory" that quietly connects everything they already use. Lightweight setup, no heavy dashboards, clear suggestions, small helpful actions.

*What a founder sees when they want one calm place for their messy digital life.*

---

## 1. Signup → "Founder / Operator" World → Lightweight Setup

### 1.1 User hits the site

From a tweet or a friend's DM; clicks "Get started free".

### 1.2 Auth via Supabase

AppShell moves into onboarding.

### 1.3 Onboarding: Founder / Operator world

In "What's your world?" they pick **Founder / Operator** (or "General Business").

### 1.4 Lightweight setup (no heavy CRM)

Instead of CRM-first, onboarding asks for:

- **Email provider:** Gmail or Outlook
- **Calendar**
- **One drive:** Google Drive, Notion, or Dropbox

Connector + loader workers set up OAuth; `pipeline.process` starts bringing in:

- Recent emails
- Calendar events
- A sample of documents (proposals, specs, notes)

---

## 2. First Workspace: Personal Desk, Not Dashboards

After onboarding, they land in a **Personal Desk** view:

- **Left:** "Today", "Inbox", "Ideas", "Files"
- **Main:** "What are you working on?" input at the top, plus a few helpful cards

Uses existing personal/workspace shells, framed as an individual's cockpit.

---

## 3. L2 Insights for Today (Personal, Business-Aware)

### 3.1 Hook and API

- Hook: `useL2Insights({ viewId: "founder-today" })`
- API: `GET /api/v1/l2/insights?domain=PERSONAL&viewId=founder-today&userId={user}`

### 3.2 L2 returns high-leverage nudges

- "You have 3 unanswered emails from investors in the last 5 days."
- "Two customer demo calls last week don't have follow-up notes."

Shown as **"Suggested by IntegrateWise"** cards with one clear action ("Review investor emails").

### 3.3 Dismiss

Same `POST /api/v1/l2/events` → `dismissed:{userId}` path hides them going forward.

---

## 4. Unified Inbox: Email + Docs + Notes

When they click **Inbox**:

### 4.1 BFF + knowledge + spine combine

- Email threads from connector
- Calendar events
- Key documents (pitch, pricing, roadmap)

### 4.2 UI groups by project or account

- "New ACME Pilot"
- "Fundraising Q2"
- "Hiring PM"

Same normalized entity model as RevOps/CS, named as projects instead of accounts.

---

## 5. L2 Recommendations: "Next Best Move"

On Inbox or **Projects** view:

### 5.1 GET recommendations

- `GET /api/v1/l2/recommendations?domain=PERSONAL&viewId=projects&userId={user}&status=pending`

### 5.2 L2 responds with founder-friendly recommendations

- "Schedule a follow-up with ACME: last reply was 7 days ago, they asked for pricing clarifications."
- "Create a simple 'What's New' update: 3 customers haven't seen any communication in 30 days."

Each has: title, short rationale, suggested action ("Schedule follow-up", "Draft update").

### 5.3 Approve / Reject

- Opens Approval modal when they click Approve/Reject
- `POST /api/v1/l2/recommendations/:id/decision` with `{ decision: "approve" | "reject", reason?, actor, viewId: "projects" }`
- L2 writes to `recs:{userId}:projects` as a decision map
- Toast: "We'll help you act on this; you can always see it in your Decisions."

---

## 6. Acting on Decisions: Calendar, Email, or Tasks

Once a recommendation is approved:

### 6.1 intelligence/act creates one concrete thing

- A calendar event placeholder
- A draft email saved as a note
- A task in a lightweight internal task list

### 6.2 Founder sees

- Banner: "We created a follow-up task for ACME in your workspace."
- Item visible under "Decisions & Tasks" panel

No heavy workflow builder, no complex playbooks—just small, tangible steps.

---

## 7. Decision Log and "What did I decide?" Search

### 7.1 Decisions in sidebar

- Hook: `useL2Decisions()`
- `GET /api/v1/l2/recommendations?domain=PERSONAL&viewId=founder-decisions&userId={user}&status=approved,rejected`

### 7.2 Chronological feed

- "Approved: Follow up with ACME"
- "Rejected: Pause campaign X (Reason: already paused manually)"

Each entry: decision, timestamp, optional reason.

### 7.3 Knowledge search

User types: **"What did I decide about ACME last week?"**

Knowledge + L2 + audit return:

- The decision from the log
- Related emails, events, docs

---

## 8. Audit & Governance (Simplified but Real)

Even for a solo founder, the governance model holds:

- Every L2 recommendation has an explicit decision record
- Automated actions (task, email, calendar) are linked to that decision ID
- Simple **History** view shows:
  - "What did the system suggest?"
  - "What did I approve?"
  - "What automatically got created?"

Scales when they add a co-founder or first hires: per-user decision log with actor IDs and timestamps already in place.

---

## L2 View IDs (Founder vs RevOps vs CS)

| Domain | View | Purpose |
|--------|------|---------|
| PERSONAL | `founder-today` | Insights for founder's Today |
| PERSONAL | `projects` | "Next best move" recommendations |
| PERSONAL | `founder-decisions` | Decision log for founder |
| PERSONAL | `personal-today` | (Shared) Personal Today insights |
| REVOPS | `pending-review`, `decision-log` | RevOps flow |
| CS | `cs-today`, `at-risk`, `cs-decisions` | CS flow |

Same KV patterns: `insights:{userId}:{viewId}`, `recs:{userId}:{viewId}`, `dismissed:{userId}`.

**Implementation note:** Wire `founder-today`, `projects`, `founder-decisions` in PERSONAL domain. L2 backend is view-agnostic.

---

## Differentiator: Eight Hero Stories, One Architecture

| Path | World | Setup | First view | L2 views |
|------|-------|-------|------------|----------|
| **RevOps** | Revenue Ops | CRM + pipeline | Dashboard | pending-review, decision-log |
| **Customer Success** | CS | CRM + support | CS Overview | cs-today, at-risk, cs-decisions |
| **Founder** | Founder / Operator | Email + calendar + drive | Personal Desk | founder-today, projects, founder-decisions |
| **IT / Security** | Admin | Invite | Admin & Governance | (audit, policies) |
| **Knowledge / Research** | Knowledge | Docs + drives | Knowledge Home | knowledge-home, playbooks |
| **Frontline IC** | WORK (AE/CSM/PM) | Invite only | Today | work-today, my-queue, my-decisions |
| **Developer / DevOps** | DEVOPS | Dev Portal | Incident 360 | incident-ops, runbooks |
| **Finance / Leadership** | FINANCE | Billing + CRM | Executive Overview | finance-today, strategy, finance-decisions |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [Customer Success Happy Path](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | CS world, playbooks, renewals |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Fourth hero story: governance, audit |
| [Knowledge / Research Happy Path](./HAPPY_PATH_KNOWLEDGE_RESEARCH.md) | Fifth hero story: shared brain |
| [Frontline IC Happy Path](./HAPPY_PATH_FRONTLINE_IC.md) | Sixth hero story: smarter Today |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Seventh hero story: integration, observability |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Eighth hero story: executive overview |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
