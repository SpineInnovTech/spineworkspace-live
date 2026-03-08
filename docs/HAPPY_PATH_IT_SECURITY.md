# IT / Security Happy Path

> **Fourth hero story:** validating IntegrateWise for governance, audit, and safety. "Can we safely let this into our stack?"

*What an IT Admin sees when they need to prove tools are connected but governed, AI is powerful but controlled.*

---

## 1. Invitation & First Login

### 1.1 Invite flow

A RevOps/CS leader has already set up IntegrateWise and invites an IT Admin.

### 1.2 IT receives invite link

Logs in via SSO (Supabase auth, org-scoped).

### 1.3 AppShell detects IT_ADMIN/ADMIN role

Lands them on **Admin & Governance** home, not the regular workspace.

### 1.4 First view

- Tenant overview (connected tools, active users, data regions)
- Security shortcuts: "Audit Logs", "Connected Tools", "Policies"

---

## 2. Connected Tools Review

### 2.1 From Connected Tools

- UI calls gateway → connector → pipeline to list all active integrations:
  - Gmail/Outlook, CRM, support, drives, calendars, etc.

### 2.2 Connection Card per tool

- Tool name
- Status dot (Connected / Syncing / Disconnected)
- Last sync time
- Scopes (read-only vs read/write)

### 2.3 Drill-down (e.g., Gmail)

- Which users are connected
- What is being pulled (headers vs bodies, metadata vs content)
- Where it flows next (pipeline → knowledge → intelligence)

**IT takeaway:** *"What's connected, what's flowing where" — no code required.*

---

## 3. Policy & Governance Overview

### 3.1 In Policies

UI backed by `govern` worker; lists current AI and data policies:

- "No auto-actions on external tools without approval."
- "PII from support tools never leaves region X."
- "All AI actions must be tied to a human approver."

### 3.2 Per policy

- Rule description
- Enforcement point (Intelligence / Act / Loader)
- Status (Active, Draft)

**IT takeaway:** *AI can't act without explicit approval — reinforces "Approval-First".*

---

## 4. Live Example: Approvals in Action

### 4.1 "Live Queue" view

- BFF + intelligence/govern list recently proposed AI actions:
  - "Propose escalation for Acme Corp"
  - "Draft follow-up email to Beacon Ltd"

### 4.2 Per item

- Status: Pending, Approved, Rejected
- Who approved/rejected
- Which tool(s) it would touch

### 4.3 IT confirms

- No action shows as "Executed" unless it has a corresponding **Approved** decision from a human user.

Driven by the same L2 decision map + Act worker, rendered as an oversight console.

---

## 5. Deep Dive: Audit Logs

### 5.1 UI calls BFF

- `GET /api/v1/cognitive/audit`

### 5.2 Timeline of events

- User logins and role changes
- Tool connection/disconnection events
- L2 decisions (approve/reject)
- Act executions (when AI actually "does" something)

### 5.3 Per row

- Actor (user, service)
- Action ("Approved L2 recommendation", "Executed act on HubSpot")
- Target (account, tool, entity)
- Timestamp
- Correlation IDs (linking decision → action → evidence)

### 5.4 Filters

- Date range
- Actor
- Tool
- Severity (e.g., "AI Actions", "Data access")

**IT takeaway:** *"Black box flight recorder" for the system.*

---

## 6. Evidence & Forensics

### 6.1 From audit row

e.g. "Approved L2 recommendation for Acme Corp" → IT clicks **View evidence**.

### 6.2 UI calls evidence route

- `/api/v1/cognitive/evidence/:id` or equivalent → intelligence/knowledge

### 6.3 They see

- Underlying signals (ticket counts, health score, last contact date)
- Supporting documents or notes the AI used

**Key question answered:** *"What did the AI see that led to this suggestion, and what did the human see before approving it?"*

### 6.4 Export

- Sanitized PDF/CSV for internal reviews

---

## 7. Compliance Snapshot

### 7.1 In Compliance section

Badges (SOC 2 ready, GDPR, DPDP) backed by real configuration:

- Data residency settings
- Encryption at rest/in transit status
- Log retention periods (e.g., 90/180/365 days)

### 7.2 IT verifies

- Data flows respect configured regions
- Sensitive fields (e.g., PII) masked in non-production environments
- Clear, documented retention policy tied to queues/storage

---

## Differentiator: Eight Hero Stories

| Path | Buyer | Promise |
|------|-------|---------|
| **RevOps** | RevOps leader | Pipeline, forecasts, approvals, decision log |
| **Customer Success** | CS leader | At-risk accounts, playbooks, renewals |
| **Founder** | Solo operator | Personal desk, business memory, next best move |
| **IT / Security** | IT Admin | Tools governed, AI controlled, everything auditable |
| **Knowledge / Research** | Knowledge lead | Shared brain, playbooks, institutional memory |
| **Frontline IC** | AE / CSM / PM | Smarter Today, one page, no setup |
| **Developer / DevOps** | Engineer | Integration, observability, incident 360, MCP tools |
| **Finance / Leadership** | CFO/COO | Executive overview, strategy, board prep |

Same backbone: connectors, pipeline, L2 decisions, govern, audit — framed for "Can we safely let this into our stack?"

---

## Key Routes (IT / Security)

| Route | Purpose |
|-------|---------|
| `/api/v1/cognitive/audit` | Audit log timeline |
| `/api/v1/cognitive/evidence/:id` | Evidence drill-down |
| Govern worker | Policies, live queue |
| Connector / pipeline | Connected tools, data flow |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [Customer Success Happy Path](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | CS world, playbooks |
| [Founder / Operator Happy Path](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Personal desk |
| [Knowledge / Research Happy Path](./HAPPY_PATH_KNOWLEDGE_RESEARCH.md) | Fifth hero story: shared brain |
| [Frontline IC Happy Path](./HAPPY_PATH_FRONTLINE_IC.md) | Sixth hero story: smarter Today, no setup |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Seventh hero story: integration, observability |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Eighth hero story: executive overview |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
