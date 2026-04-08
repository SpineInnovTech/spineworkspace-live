# Plan: Slack Workflows and Connectivity as a Hub

**Purpose:** Many orgs already use Slack. **One IntegrateWise Slack app** can act as a **connectivity hub** — reducing the number of separate connectors and connections while still feeding the Spine and powering workflows across **12 departments × 11 industries**. This doc plans **Slack workflows** (Slack Workflow Builder + our APIs) and **Slack-first connectivity**.

**References:** [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md) (current wiring), [API_ROUTES.md](API_ROUTES.md), [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [EVENT_DRIVEN_QUEUE_CHECKLIST.md](EVENT_DRIVEN_QUEUE_CHECKLIST.md).

---

## 1. Rationale: Why Slack as a hub

| Point                   | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Adoption**            | Many orgs run daily work in Slack (channels, DMs, apps). One install (IntegrateWise Slack app) reaches all users without separate logins per tool.                                                                                                                                                                                                                                                                                             |
| **One app, many flows** | A single Slack app can: receive **events** (messages, reactions, channel joins), expose **slash commands** and **shortcuts**, run **Slack Workflow Builder** workflows that call our APIs, and send **outbound** messages (alerts, approvals, summaries). That can **replace or supplement** multiple direct connectors (e.g. “log from Slack” instead of a separate “task logger” connector; “approve in Slack” instead of only in-app HITL). |
| **Spine remains SSOT**  | All Slack-sourced data still flows **Gateway → Loader → Normalize → Spine**. Slack is an **ingestion and interaction channel**, not a replacement for the Spine.                                                                                                                                                                                                                                                                               |
| **12×11 unchanged**     | Department and industry (Resource Types + Traits) stay as-is; Slack is an **additional entry point** that can serve any department (Support, Sales, CS, Engineering, etc.) with the right workflows and events.                                                                                                                                                                                                                                |

---

## 2. Current state (already in place)

- **Webhook:** `POST /webhooks/slack` — Gateway verifies `x-slack-signature`, forwards to Loader; Loader verifies again, handles URL verification challenge, maps Slack events to entity types (message, channel, user), pushes to Flow A → Spine.
- **Secrets:** `SLACK_SIGNING_SECRET` in Gateway and Loader (Wrangler/Cloudflare).
- **Tool registry:** `slack` and `loader-slack` in `services/loader/src/lib/tool-registry.ts`; handler in `services/loader/src/handlers/slack.ts`.
- **Pipeline mapping:** Slack events (`message`, `channel`, `user_change`) map to Spine entity types (message, channel, user).
- **Doc:** [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md) describes Slack app as the connection layer for AIs, tools, and connectors.

**Gap to close:** Systematic use of **Slack Workflow Builder** and **Slack-first connectivity** (workflows calling our APIs; which connectors can be partially replaced or supplemented by Slack).

---

## 3. Slack Workflows (Workflow Builder → IntegrateWise)

**Slack Workflow Builder** lets admins create workflows in Slack that run steps (e.g. “When someone posts in #deals” → “Send to webhook”). We can expose **webhooks and APIs** that Slack workflows call so that:

- **Triggers in Slack** (e.g. message in channel, button click, shortcut) → **call IntegrateWise** (e.g. create task, log approval, trigger sync, submit form).
- **IntegrateWise** can still **post into Slack** (e.g. “Approve this?” with buttons) for HITL, triage, or alerts.

### 3.1 Workflow trigger → our API (inbound)

| Slack trigger (example)           | Calls IntegrateWise                                                          | Use case                                         |
| --------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| Message posted in #support        | `POST /webhooks/slack` (already) or `POST /api/v1/workspace/...` (with auth) | Triage, support queue, Spine conversation entity |
| Button “Log as task” in message   | `POST /api/v1/pipeline/...` or BFF endpoint that creates Spine task          | Turn Slack message into task (any department)    |
| Shortcut “Log deal update”        | Same; body = channel + message link + user                                   | Sales: quick pipeline update from Slack          |
| Form “Submit approval”            | `POST /api/v1/cognitive/hitl/queue` (approve/deny)                           | Govern: approve from Slack instead of app only   |
| Scheduled workflow “Daily digest” | `GET /api/v1/workspace/dashboard` or intelligence summary API                | Executive/ops: daily summary in channel          |

**Requirements:**

- Workflow Builder can call **public webhooks** (our Gateway) or **Slack app back-end** that then calls our APIs.
- For authenticated calls (tenant-scoped), we need either: (1) **webhook URL per tenant** (e.g. `.../webhooks/slack-workflow?tenant=...` with a shared or per-tenant secret), or (2) **Slack app** receiving the workflow payload and using stored **tenant ↔ Slack workspace** mapping to call our APIs with the right `x-tenant-id` and auth.

### 3.2 IntegrateWise → Slack (outbound)

| Use case              | How                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| HITL approval request | Post message to user or channel with “Approve” / “Reject” buttons; interaction payload → our webhook → Govern + ACT. |
| Triage / alerts       | Post to #support or DM with priority, category, link to app.                                                         |
| Brainstorm / insights | Post summary or action items to channel (already in product narrative).                                              |
| Connector sync result | Optional: “Sync completed for HubSpot” in #integratewise or DM.                                                      |

**Requirements:**

- Store **Slack bot token** (and optionally **channel IDs**) per tenant or per workspace; use Slack API (`chat.postMessage`, etc.) from a backend (e.g. Govern, Knowledge, or a small Slack-notify service) with that token.

---

## 4. Connectivity via Slack: one app replacing many connections

Conceptually:

- **Without Slack hub:** Org connects IntegrateWise to 10 tools (HubSpot, Zendesk, Notion, Jira, …) via 10 OAuth/API connections.
- **With Slack hub:** Same org also (or instead) connects **one Slack workspace** to IntegrateWise. Many **human-driven** actions (e.g. “log this as a task”, “approve this”, “this deal moved”) can happen **in Slack** and still land in the Spine via our webhooks/APIs. Fewer separate “connectors” needed for **lightweight** use cases; heavy sync still via direct connectors.

### 4.1 What Slack can replace or supplement

| Connector / use case    | Slack as replacement or supplement                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Task logging**        | Users post or use shortcut in Slack → workflow calls our API → task in Spine. Can **replace** a dedicated “task logger” connector for ad-hoc tasks.                                  |
| **Approvals (HITL)**    | Approval requests sent to Slack; user clicks Approve/Reject. **Supplements** in-app HITL; good for mobile-first users.                                                               |
| **Support triage**      | Messages in #support (or DMs to bot) → `POST /webhooks/slack` → triage (Cloudflare AI) → `triage_results`. Can **supplement** Zendesk/Freshdesk for internal or lightweight support. |
| **Deal/pipe updates**   | Shortcut or form in Slack “Deal X → Stage Y” → API → Spine. **Supplements** CRM; not full CRM sync.                                                                                  |
| **Brainstorm / ideas**  | Thread or channel → existing brainstorm flow; insights posted back to Slack. **Already** in narrative.                                                                               |
| **Alerts and digests**  | IntegrateWise posts to Slack (renewal risk, schema drift, daily summary). **Replaces** need for another alerting connector if org lives in Slack.                                    |
| **Full CRM / ERP sync** | Slack **does not replace** HubSpot/Salesforce/NetSuite for full entity sync; keep **direct connectors** for that. Slack is for **quick input and approval**, not bulk data.          |

### 4.2 Per-department (12 departments)

Slack workflows and connectivity can serve **all 12 departments** with department-specific workflows:

| Department       | Example Slack use                                                                    |
| ---------------- | ------------------------------------------------------------------------------------ |
| Sales            | Shortcut “Log deal update”; channel #deals → digest; approval for discount in Slack. |
| Marketing        | Form “Request campaign review”; post when campaign goes live.                        |
| RevOps           | Pipeline summary in channel; approval for rev-rec adjustment.                        |
| Customer Success | #health-alerts; “Log meeting outcome” shortcut; approval for playbook step.          |
| Support          | #support → triage (already); “Escalate” button → HITL.                               |
| Engineering      | #incidents → create Spine incident/task; approval for deploy.                        |
| Product          | “Log feature request” from thread; roadmap digest.                                   |
| Finance          | Approval for invoice exception in Slack; AR/AP summary.                              |
| Legal            | “Request contract review” form; approval for clause.                                 |
| HR               | “Log feedback” shortcut; approval for policy exception.                              |
| Supply Chain     | “Order status” form; alert when PO approved.                                         |
| Service Ops      | “Create work order” from message; approval for part order.                           |

Same **one Slack app**; different **workflows and channels** per department. Tenant onboarding can record which Slack workspace (and optional channels) to use; Spine and 12×11 model unchanged.

---

## 5. Implementation phases

### Phase 1: Document and standardise (current)

- [x] Webhook and Slack app as connection layer ([WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md)).
- [ ] **Add this plan** to docs and link from README; reference in AGENT_WORKFLOWS_INDEX or USER_JOURNEY_COPILOT if applicable.
- [ ] **Tenant ↔ Slack workspace mapping:** Document where we will store `slack_workspace_id` (and optional `slack_channel_id`) per tenant (e.g. `tenant_spine_config` or a new table). No code change required in Phase 1 if we only document.

### Phase 2: Slack Workflow Builder endpoints

- [ ] Expose **workflow-callable** endpoints (e.g. `POST /webhooks/slack-workflow` or `POST /api/v1/slack/action`) that:
  - Verify request (Slack signing secret or token).
  - Resolve tenant from payload (e.g. workspace_id → tenant_id).
  - Create task / update entity / submit approval / trigger sync as needed.
- [ ] Document **public** or **app-level** URLs and payload shapes for Slack Workflow Builder steps (e.g. “Send to webhook”).
- [ ] Optional: **Slack app** receives **interactivity** (button clicks, shortcut submissions) and calls existing APIs (e.g. HITL approve/deny) with correct tenant and user.

### Phase 3: Outbound to Slack

- [ ] Store **Slack bot token** (and optionally default channel) per tenant/workspace.
- [ ] **Govern** (or shared service): when HITL action is created, optionally **post to Slack** with Approve/Reject buttons; handle interaction → existing Govern + ACT.
- [ ] **Triage / Knowledge:** optional post to Slack for high-priority triage or daily digest.
- [ ] **Alerts:** optional “Post to Slack” for connector sync result, renewal risk, or schema drift (if configured).

### Phase 4: Connector-reduction and adoption

- [ ] **Connector-reduction matrix:** For each department, list which use cases are “Slack-first” (workflow + one app) vs “direct connector required” (full sync). Publish in ENTERPRISE_CONNECTOR_SPEC or this doc.
- [ ] **Onboarding:** In L0 onboarding, ask “Do you use Slack?”; if yes, offer “Connect Slack” and optionally “Use Slack for approvals and quick log” to reduce need for extra connectors.
- [ ] **Analytics:** Track usage of Slack-sourced events and workflow-triggered API calls (per tenant) to measure adoption.

---

## 6. Security and compliance

- **Verification:** All Slack requests (events, workflow webhooks, interactivity) must be **verified** (HMAC with `SLACK_SIGNING_SECRET`). Already in place for events; extend to workflow and interactivity endpoints.
- **Tenant isolation:** Resolve tenant from Slack `team_id` (workspace ID) or from stored mapping; never trust tenant from client. All API calls must use `x-tenant-id` and JWT or service auth.
- **Secrets:** Slack bot token and signing secret in **Cloudflare (Wrangler)** or env; never in frontend.
- **Audit:** Log Slack-driven actions (who approved, which workspace, which channel) for GOVERN and audit trail.

---

## 7. References and links

- **Current Slack wiring:** [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md).
- **Loader Slack handler:** `services/loader/src/handlers/slack.ts`; tool registry `services/loader/src/lib/tool-registry.ts`.
- **Gateway:** `services/gateway/src/index.ts` — `CONNECTOR_WEBHOOK_PROVIDERS`, `verifyWebhook()`.
- **Slack API:** [api.slack.com](https://api.slack.com) — Events, Workflow Builder, Interactivity, Scopes.
- **Spine and 12×11:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md).

---

_One Slack app can replace or supplement many connectors for human-driven actions and approvals; the Spine remains the single source of truth. This plan aligns Slack workflows and connectivity with the existing Gateway, Loader, and 12×11 model._
