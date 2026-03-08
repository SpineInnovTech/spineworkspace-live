# Customer Success Happy Path

> **Second hero story:** signup → CS world → connectors → CS Overview → L2 insights → playbook approvals → decision log → renewals → audit. Same architecture as RevOps, different framing.

*What a Customer Success–leaning founder sees in their first 30–60 minutes.*

---

## 1. Signup → "Customer Success" World → Connect Tools

### 1.1 User lands on marketing site

Clicks "Get started free".

### 1.2 Auth via Supabase

AppShell moves to onboarding.

### 1.3 Onboarding: Customer Success world

Instead of Revenue Ops, user picks **Customer Success** as their world.

### 1.4 Connect tools

- **CRM:** HubSpot or Salesforce
- **Support tool:** Zendesk or Help Scout

Connector worker receives OAuth callbacks and starts ingest; `pipeline.process` queue kicks off normalization. Spine-v2 begins building accounts, tickets, health scores.

---

## 2. First Experience: CS Overview, Not Pipeline

After onboarding, the workspace opens to a **Customer Success Overview**:

### 2.1 "Today for CS" view

- Total active accounts
- Accounts at risk
- Open critical tickets
- Upcoming renewals

Powered by the same BFF/spine combo as RevOps, but filtered and labeled for CS.

---

## 3. L2 Insights for CS Today

### 3.1 Hook and API

- Hook: `useL2Insights({ viewId: "cs-today" })`
- API: `GET /api/v1/l2/insights?domain=CS&viewId=cs-today&userId={user}`

### 3.2 L2 returns nudges

- "Three high-value accounts have had no check-in in 30 days."
- "Two accounts renewed last quarter but have rising ticket volume."

Each appears as a **"Suggested by IntegrateWise"** card with a clear, human explanation.

### 3.3 Dismiss

Same `POST /api/v1/l2/events` → `dismissed:{userId}` KV mechanism hides it going forward.

---

## 4. CS Playbook Recommendations: Escalate or Not?

Under **"Playbooks"** or **"At-Risk Accounts"** view:

### 4.1 GET recommendations

- `GET /api/v1/l2/recommendations?domain=CS&viewId=at-risk&userId={user}&status=pending`

### 4.2 L2 responds with recommendations

- "Escalate Acme Corp to CSM-led renewal: low usage + 3 critical tickets in 7 days."
- "Offer training session to Beacon Ltd: high seat count, low feature adoption."

### 4.3 User clicks a recommendation

- **Approve:** Opens modal to choose playbook ("Exec call", "Training webinar", etc.) and add a short note.
- **Reject:** Requires a reason ("Already handled in another channel").

### 4.4 POST decision

- `POST /api/v1/l2/recommendations/:id/decision` with `{ decision: "approve" | "reject", reason, actor, viewId: "at-risk" }`

L2 updates the KV decision map under `recs:{userId}:at-risk`, marking the recommendation as approved or rejected.

---

## 5. Triggered Actions and Team Visibility

### 5.1 On approval

Intelligence/act worker is notified (even if initially mocked):

- May create a task in the CRM, a ticket tag, or a Slack notification to the CS channel.

### 5.2 Team view

- Newly created follow-ups
- Which CSM owns them

**User takeaway:** *"IntegrateWise suggested action X, the manager approved, and now there's a task in our normal tools."*

---

## 6. CS Decision Log and Renewals View

### 6.1 CS Decision Log

- `GET /api/v1/l2/recommendations?domain=CS&viewId=cs-decisions&userId={user}&status=approved,rejected`
- Shows who approved which playbook, for which account, with timestamps and reasons.

### 6.2 Renewals View

- Combines pipeline/spine data (renewal dates, MRR) with decisions:
  - "These 7 at-risk renewals had explicit playbook approvals."
  - "These 3 had suggestions rejected."

Closes the loop between L2 suggestions and renewal outcomes.

---

## 7. Audit and Evidence for CS

### 7.1 Audit Logs

- Events: "User X approved CS recommendation Y for account Z at T time."
- Association between that decision and tool-level actions (task created, tag added).

### 7.2 View evidence

- Ticket history snapshots
- Usage charts
- Relevant notes from Knowledge/search

Uses the same `/api/v1/cognitive/audit` and evidence routes as RevOps, filtered for CS.

---

## L2 View IDs (CS vs RevOps)

| Domain | View | Purpose |
|--------|------|---------|
| CS | `cs-today` | Insights for CS Today page |
| CS | `at-risk` | Playbook recommendations (approve/reject) |
| CS | `cs-decisions` | Decision log for CS |
| REVOPS | `personal-today` | Insights for Personal Today |
| REVOPS | `pending-review` | Pending recommendations |
| REVOPS | `decision-log` | Decision log for RevOps |

Same KV patterns: `insights:{userId}:{viewId}`, `recs:{userId}:{viewId}`, `dismissed:{userId}`.

**Implementation note:** Wire `cs-today`, `at-risk`, `cs-decisions` views in the CUSTOMER_SUCCESS domain (similar to REVOPS `personal-today`, `pending-review`, `decision-log`). L2 backend is view-agnostic—no code changes needed.

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [Founder / Operator Happy Path](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Third hero story: personal desk |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Fourth hero story: governance, audit |
| [Knowledge / Research Happy Path](./HAPPY_PATH_KNOWLEDGE_RESEARCH.md) | Fifth hero story: shared brain |
| [Frontline IC Happy Path](./HAPPY_PATH_FRONTLINE_IC.md) | Sixth hero story: smarter Today, no setup |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Seventh hero story: integration, observability |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Eighth hero story: executive overview |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |
| [L2 Happy Path Transcript](./L2_HAPPY_PATH_TRANSCRIPT.md) | curl + KV (swap viewId for CS) |

---

**Last updated:** March 2026
