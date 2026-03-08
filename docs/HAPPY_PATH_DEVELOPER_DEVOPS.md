# Developer / DevOps Happy Path

> **Seventh hero story:** IntegrateWise as the integration + observability layer for the stack. "How do we keep prod safe while letting AI help?"

*What an engineer sees when they use IntegrateWise for unified change + incident view, MCP tools, and operational guardrails.*

---

## 1. Setup via Dev Portal and Connectors

### 1.1 Engineer joins workspace

As **Developer / DevOps** (role via RBAC).

### 1.2 Developer Portal (from main workspace)

- "APIs & Webhooks"
- "MCP Tools"
- "Monitoring & Logs"

### 1.3 Connectors → Technical

- GitHub, Jira/Linear, CI (Circle/GitHub Actions), error tracking, logging
- Each connection: scopes, which teams use it

Same connector adapters (`packages/connectors`) and services (loader, connector, pipeline)—rendered for a technical audience.

---

## 2. Wiring MCP Tools and Internal APIs

### 2.1 MCP Tools (Dev Portal)

- Lists existing MCP tools via `integratewise-mcp-tool-connector`
- Examples: "GitHub Repo Insight", "Incident Timeline Builder", "Log Search"

### 2.2 Add new internal MCP tool

- "Feature Flag Manager" or "Internal API Gateway"
- Configure: Base URL, Auth (token/headers), Allowed operations
- Stored in Supabase/DB, wired to `mcp-connector` worker
- AI can call it through intelligence layer—within `govern` policies

---

## 3. Observability: Unified Incident & Change Timeline

### 3.1 Incident 360 (main workspace)

When a production incident happens:

**Timeline shows:**
- Deploys (from CI)
- Incidents (from PagerDuty/Statuspage)
- Error spikes (from logging/APM)
- Related tickets and Slack threads

### 3.2 Calls

- Pipeline / normalizer for unified events
- Knowledge for runbooks and docs
- Think for basic correlation ("this deploy likely caused that spike")

### 3.3 Engineer experience

- Click "View in GitHub/Jira" from any event
- No manual cross-tab between tools to see what changed

---

## 4. L2 Insights: "What Changed Before This Broke?"

### 4.1 On Incident 360

- Hook: `useL2Insights({ viewId: "incident-ops" })`
- API: `GET /api/v1/l2/insights?domain=DEVOPS&viewId=incident-ops&userId={user}`

### 4.2 L2 surfaces insights

- "This error spike began within 10 minutes of deploy X to service Y."
- "Most incidents with this signature were resolved by rolling back feature flag Z."

### 4.3 Each card

- Simple title
- 1–2 bullet reasons
- Clear action ("Open change list", "View flag history")

### 4.4 Dismiss

Same `dismissed:{userId}` KV path hides noise in future.

---

## 5. L2 Recommendations: Guardrails & Runbooks

### 5.1 "Guardrails & Runbooks" view

- `GET /api/v1/l2/recommendations?domain=DEVOPS&viewId=runbooks&userId={user}&status=pending`

### 5.2 L2 recommendations

- "Create a runbook for recurring incident type 'DB connection pool exhausted'."
- "Add a deployment guardrail: require approval if error rate increased in last 30 minutes."

### 5.3 Approve

- `POST /api/v1/l2/recommendations/:id/decision` with `{ decision: "approve", actor, reason?, viewId: "runbooks" }`
- L2 writes to `recs:{userId}:runbooks` as decision map

### 5.4 Intelligence/act (or stub)

- Create draft runbook page in knowledge system with pre-filled context
- Propose new policy in govern (e.g., rule about deploys when error rate is high)

**Engineer takeaway:** *System nudges toward better safety practices without manual curation.*

---

## 6. Approval-First AI for Operational Actions

### 6.1 On incident: "Suggested Actions" panel

- "Temporarily disable feature flag X for 10% of traffic."
- "Roll back last deployment for service Y."

### 6.2 Same Approval pattern

- Clear "what" and "why"
- Buttons: Approve / Reject / "Explain more"

### 6.3 Approve → govern + act

- `POST /api/v1/cognitive/govern/...` → act worker invoked
- MCP tool executes flag change or rollback—within configured tools and scopes

### 6.4 Every action recorded

- L2 decision map (`recs:{userId}:incident-ops`)
- Govern audit logs (who approved what, when, on which evidence)
- Ops Audit views for IT/Sec

**Engineer takeaway:** *Meaningful automation without losing control.*

---

## 7. Retrospective: Automation & Learning

### 7.1 Post-Incident Review view

- Timeline: incident start/end, AI insights, human decisions, actions taken
- Knowledge: links to created or updated runbooks
- Metrics: time to detection, decision, mitigation

### 7.2 They see

- Which L2 insights were helpful or not
- Which recommendations they approved or rejected
- Whether those actions reduced time-to-resolution

Future L2 models can weight "what actually worked" more heavily—closing the learning loop.

---

## L2 View IDs (Developer / DevOps)

| Domain | View | Purpose |
|--------|------|---------|
| DEVOPS | `incident-ops` | "What changed before this broke?" insights + operational action decisions |
| DEVOPS | `runbooks` | Guardrails & runbook recommendations |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Governance, audit |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Executive overview |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
