# IntegrateWise: The One True Slice

> **Full product happy path:** signup → onboarding → connectors → hydration → workspace → L2 suggestions → approvals → audit. Implement and demo end-to-end.

*What a RevOps-leaning founder sees in their first 30–60 minutes.*

---

## 1. Signup → Onboarding → First Workspace

### 1.1 User hits the marketing site

They click "Get started free" and land on `apps/web` auth.

### 1.2 Auth (Supabase + AppShell)

- User signs up with email or Google.
- Supabase Auth returns a session; AppShell's state machine moves from `unauthenticated` → `onboarding`.

### 1.3 L0.5 Onboarding (6-step flow)

- **Step 1:** "What's your world?" → user picks Revenue Operations.
- **Step 2:** "Connect a tool" → selects HubSpot or Salesforce.
- **Step 3:** OAuth redirect via `services/connector` (`/api/v1/connector/oauth/*`).
- **Step 4–6:** Basic profile + team size + goals.

### 1.4 Backend during onboarding

- Connector worker (`loader`) receives OAuth callback, writes credentials, enqueues `pipeline.process`.
- Normalizer + spine-v2 begin creating unified entities (accounts, deals, touchpoints).
- HydrationFabric marks B0/B1/B2 milestones for this workspace.

### 1.5 Transition to workspace

On success, AppShell moves to `workspace`, loading `WorkspaceShellNew` with tenant + world context.

---

## 2. First Experience: Workspace & Personal Today

### 2.1 Workspace shell

- Sidebar: "Personal", "Work", "Team", "Revenue Ops", "Knowledge", etc.
- Top bar: domain context ("Revenue Operations"), search, avatar.

### 2.2 Personal Today view (`hub-today-view.tsx`)

- Hook: `useL2Insights({ viewId: "personal-today" })`.
- If L2 has insights for `userId` + `viewId=personal-today`, a **"Suggested by IntegrateWise"** card appears:
  - Example: "Morning focus block: Review 3 at-risk deals" with a short explanation.

### 2.3 L2 backend for Personal Today

- `GET /api/v1/l2/insights?domain=PERSONAL&viewId=personal-today&userId={user}` → L2 worker.
- L2 reads `insights:{userId}:personal-today` from KV, normalizes partial objects, filters by `dismissed:{userId}`.

### 2.4 User action: Dismiss

- User clicks "Dismiss" on the card.
- Frontend calls `POST /api/v1/l2/events` with `action: "dismiss"`, `insightId`, `userId`.
- L2 appends the ID to `dismissed:{userId}`; next GET returns `[]`, so the card disappears.

**User takeaway:** *"The system surfaces something for me and politely gets out of the way when I say no."*

---

## 3. Connectors → Data Hydration → RevOps View

### 3.1 Connectors at work

- Connector worker pulls recent accounts, deals, activities from the connected CRM and (optionally) support tool.
- Pipeline worker (`normalizer`) runs identity mapping, schema normalization, and writes to spine-v2.

### 3.2 Dashboard / Revenue Ops view

- User navigates to "Revenue Ops" from the sidebar.
- `getDashboard` via BFF (`/api/v1/workspace/dashboard`) reads from spine-v2 and returns:
  - Pipeline totals, forecast metrics, key accounts, risk signals.
- UI renders cards: "Open pipeline", "Forecast", "At-risk accounts".

### 3.3 Signals & accelerators

- Intelligence/accelerator routes (health score, churn) run simplified logic over normalized events.
- These scores feed into the "At-risk" widgets and future L2 recommendations.

**User takeaway:** *"My CRM and support data now show up in one coherent view."*

---

## 4. L2 Recommendations: Pending Review → Decision Log

*The core cognitive slice.*

### 4.1 Pending Review view (RevOps)

- Under Revenue Ops, user opens "Pending Review" (ViewComponents registry).
- Hook: `useL2Recommendations({ viewId: "pending-review", status: "pending" })`.
- Frontend: `GET /api/v1/l2/recommendations?domain=REVOPS&viewId=pending-review&userId={user}&status=pending`.

### 4.2 L2 backend behavior

- Reads `recs:{userId}:pending-review` from KV.
- If empty/missing, returns `DEMO_RECOMMENDATIONS` (demo-rec-1, demo-rec-2).
- Each recommendation: `id`, `title`, `description`, `evidenceSummary`, `suggestedAction`, `entity`.

### 4.3 User approves a recommendation

- UI shows: "Escalate Acme Corp: 3 risk signals detected." with "Approve" and "Reject".
- User clicks Approve → ApprovalModal → adds reason ("Scheduling exec sync").
- Frontend: `POST /api/v1/l2/recommendations/demo-rec-1/decision` with `{ decision: "approve", reason, actor: userId, viewId: "pending-review" }`.

### 4.4 L2 decision persistence

- L2 creates/updates `recs:{userId}:pending-review` as a decision map:
  - `{"demo-rec-1": { "decision": "approve", "actor": "test-user", "ts": ..., "reason": "Scheduling exec sync" }}`

### 4.5 Decision Log view

- User clicks "Decision Log" in RevOps.
- Hook: `useL2Decisions()` → `GET /api/v1/l2/recommendations?domain=REVOPS&viewId=decision-log&userId={user}&status=approved,rejected`.
- Response includes `demo-rec-1` with `status: "approved"`, `decidedAt`, `decidedBy`, `reason`.
- UI shows list of decisions with filters and timestamps.

**User takeaway:** *"AI suggests, I approve, and there's a clear trail of what I decided and why."*

---

## 5. Governance & Audit: "Show Me the Evidence"

### 5.1 Action execution (Act)

- For the demo path, simulate downstream action (e.g., follow-up task in CRM) via `intelligence.act` or `act` worker.
- UI conveys "this recommendation was acted on" after approval.

### 5.2 Audit Log view (IT_ADMIN / BizOps)

- Admin navigates to "Audit Logs" (`bizopsModules.auditLogs`, `/api/v1/cognitive/audit`).
- BFF returns events including L2 decision:
  - Actor, action (`approve`), target (`demo-rec-1`), timestamp, evidence refs.

### 5.3 Evidence drill-down

- "View evidence" links to evidence view that:
  - Hits BFF/intelligence for underlying data: signals, account metrics, email excerpts.
  - Renders in a read-only side panel.

**User takeaway:** *"I can see every AI-suggested action, who approved it, and on what basis."*

---

## 6. Knowledge & Memory: Search and Conversations

### 6.1 User opens Knowledge

- Knowledge bank UI backed by `services/knowledge`.
- API: `/api/v1/knowledge/search`, `/api/v1/knowledge/sessions`.

### 6.2 Search

- User searches "Acme risk signals".
- Knowledge worker uses embeddings to return:
  - Past L2 recommendations, emails, notes, audit entries related to Acme.

### 6.3 Conversation

- User opens AI session (Claude/ChatGPT via knowledge + intelligence) and asks:
  - "Why did we escalate Acme last week?"
- Answer grounded in: L2 decision data, pipeline signals, audit entries.

**User takeaway:** *"The system remembers decisions and context, not just raw data."*

---

## 7. Infra & Verification

The happy path assumes:

| Component | Requirement |
|-----------|-------------|
| Workers | gateway, loader, pipeline, knowledge, intelligence, govern, L2, workflow deployed and healthy |
| Queues | `pipeline.process`, `intelligence.events`, etc. created and bound |
| L2 | KV namespace bound, `/api/v1/l2/health` green |
| Supabase | Anon key wired to Vite; service role strictly server-side |
| Scripts | `./scripts/verify-deployment.sh` passes |

### Verification commands

```bash
# L2 health
curl -s https://gateway.integratewise.ai/api/v1/l2/health

# Smoke test (health + L2 read)
./scripts/verify-deployment.sh

# L2 happy path (insight → dismiss, rec → approve → decision log)
./scripts/verify-l2-happy-path.sh
```

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Customer Success Happy Path](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | Second hero story: CS world, cs-today, at-risk, renewals |
| [Founder / Operator Happy Path](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Third hero story: personal desk, founder-today, projects |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Fourth hero story: governance, audit, compliance |
| [Knowledge / Research Happy Path](./HAPPY_PATH_KNOWLEDGE_RESEARCH.md) | Fifth hero story: shared brain, playbooks |
| [Frontline IC Happy Path](./HAPPY_PATH_FRONTLINE_IC.md) | Sixth hero story: AE/CSM/PM, smarter Today, no setup |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Seventh hero story: integration, observability, incident 360 |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Eighth hero story: executive overview, strategy, board prep |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model — AI suggests, human decides |
| [L2 Happy Path Transcript](./L2_HAPPY_PATH_TRANSCRIPT.md) | Step-by-step curl + KV (L2 slice) |
| [Implementation Roadmap](./IMPLEMENTATION_ROADMAP.md) | Status by domain |

---

**Last updated:** March 2026
