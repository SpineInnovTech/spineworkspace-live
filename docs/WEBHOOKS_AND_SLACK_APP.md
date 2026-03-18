# Webhook Endpoints & Slack App as Connection Layer

**Purpose:** Webhook signature verification is in place; real webhook endpoints are connected to IntegrateWise connectors. The **Slack app** acts as the connection layer between all AIs, tools, and connectors.

---

## Scale and live status

| Asset                | Count  | Source / notes                                                                                                                                                                                                                                                                    |
| -------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Connectors**       | **50** | `packages/connectors`: `CONNECTOR_CATALOG`, `getSerializableCatalog()`; Tenants `GET /api/v1/connectors/catalog`. Registry test: `EXPECTED_CATALOG_SIZE = 50`.                                                                                                                    |
| **Webhooks (total)** | **30** | Loader `TOOL_REGISTRY` + Gateway `/webhooks/*` routes; integration + cron + loader endpoints. See §2 below.                                                                                                                                                                       |
| **Webhooks (live)**  | **15** | 15 webhooks are already live in production. For **per-webhook live status** and implementation details, check **integratewise-ai-workspace** (or integratewise-ai-workspace-temp); that repo may have the definitive list of which webhooks are registered and receiving traffic. |

When hardening connector or webhook wiring, assume **50 connectors** and **30 webhooks (15 live)**; align Gateway allowlist and Loader handlers with the live set and use integratewise-ai-workspace as the reference for webhook status where needed.

---

## 1. Webhook signature verification

- **Gateway:** Verifies signatures for HubSpot, GitHub, Stripe, Salesforce, Razorpay, and **Slack** (HMAC-SHA256, 5-minute replay window, timing-safe comparison). Other connector providers are in an allow list and verification is delegated to the Loader (CONNECTOR).
- **Loader (CONNECTOR):** Per-tool verification when the corresponding secret is set: Stripe (`STRIPE_WEBHOOK_SECRET`), HubSpot (`HUBSPOT_WEBHOOK_SECRET`), Slack (`SLACK_SIGNING_SECRET`). For other tools, verification runs when secrets are configured in the Loader env.
- **Billing:** Stripe and Razorpay webhooks are verified (and idempotent) in the billing service; Gateway forwards them without re-verification.

**Secrets (set in Cloudflare / Wrangler):**

| Secret                      | Used by                  | Purpose                                                |
| --------------------------- | ------------------------ | ------------------------------------------------------ |
| `SLACK_SIGNING_SECRET`      | Gateway, Loader          | Slack app webhook signature (Slack = connection layer) |
| `HUBSPOT_WEBHOOK_SECRET`    | Gateway, Loader          | HubSpot webhooks                                       |
| `STRIPE_WEBHOOK_SECRET`     | Gateway, Billing, Loader | Stripe payment/checkout webhooks                       |
| `RAZORPAY_WEBHOOK_SECRET`   | Gateway, Billing         | Razorpay webhooks                                      |
| `GITHUB_WEBHOOK_SECRET`     | Gateway                  | GitHub webhooks                                        |
| `SALESFORCE_WEBHOOK_SECRET` | Gateway                  | Salesforce outbound/message webhooks                   |

---

## 2. Webhook endpoints (30 total; 15 live — see integratewise-ai-workspace for live list)

All connector webhooks go through **Gateway → verify → CONNECTOR (Loader)**. The Loader dispatches by path and enforces per-tool signature verification and idempotency.

**Base URL:** `https://gateway.integratewise.ai` (or your Gateway host).  
**Path pattern:** `POST /webhooks/:provider` (and for cron/loader: `/webhooks/cron/*`, `/webhooks/loader/*`, etc.).

| Endpoint                      | Provider   | Auth                        | Handler                             |
| ----------------------------- | ---------- | --------------------------- | ----------------------------------- |
| `POST /webhooks/stripe`       | Stripe     | HMAC (gateway + Loader)     | Loader → pipeline                   |
| `POST /webhooks/razorpay`     | Razorpay   | HMAC (gateway)              | Billing (if billing path) or Loader |
| `POST /webhooks/billing/*`    | Billing    | Billing service             | billing (Stripe/Razorpay)           |
| `POST /webhooks/hubspot`      | HubSpot    | HMAC (gateway + Loader)     | Loader → pipeline                   |
| `POST /webhooks/slack`        | **Slack**  | **HMAC (gateway + Loader)** | **Loader → Flow A → Spine**         |
| `POST /webhooks/github`       | GitHub     | HMAC (gateway)              | Loader                              |
| `POST /webhooks/salesforce`   | Salesforce | HMAC (gateway)              | Loader                              |
| `POST /webhooks/discord`      | Discord    | Delegated to Loader         | Loader                              |
| `POST /webhooks/notion`       | Notion     | Delegated to Loader         | Loader                              |
| `POST /webhooks/ai-relay`     | AI Relay   | Delegated to Loader         | Loader                              |
| `POST /webhooks/asana`        | Asana      | Delegated to Loader         | Loader                              |
| `POST /webhooks/webflow`      | Webflow    | Delegated to Loader         | Loader                              |
| `POST /webhooks/linkedin`     | LinkedIn   | Delegated to Loader         | Loader                              |
| `POST /webhooks/canva`        | Canva      | Delegated to Loader         | Loader                              |
| `POST /webhooks/pipedrive`    | Pipedrive  | Delegated to Loader         | Loader                              |
| `POST /webhooks/google-ads`   | Google Ads | Delegated to Loader         | Loader                              |
| `GET/POST /webhooks/meta`     | Meta       | Delegated to Loader         | Loader                              |
| `GET/POST /webhooks/whatsapp` | WhatsApp   | Delegated to Loader         | Loader                              |
| `POST /webhooks/vercel`       | Vercel     | Delegated to Loader         | Loader                              |
| `POST /webhooks/todoist`      | Todoist    | Delegated to Loader         | Loader                              |
| `POST /webhooks/cron/*`       | Cron       | Delegated to Loader         | Loader (scheduled jobs)             |
| `POST /webhooks/loader/*`     | Loader     | Delegated to Loader         | Loader (ingestion)                  |
| `POST /webhooks/brainstorm`   | Brainstorm | Delegated to Loader         | Loader                              |
| `POST /webhooks/neutron/*`    | Neutron    | Delegated to Loader         | Loader                              |
| `POST /webhooks/data-sync`    | Data sync  | Delegated to Loader         | Loader                              |
| `POST /webhooks/scheduler/*`  | Scheduler  | Delegated to Loader         | Loader                              |

**Source of truth for tool list:** `services/loader/src/lib/tool-registry.ts` (TOOL_REGISTRY).  
**Gateway allow list:** `services/gateway/src/index.ts` — `CONNECTOR_WEBHOOK_PROVIDERS` and `verifyWebhook()`.

### 2.1 Telegram and WhatsApp bot / webhook code

| Channel      | Where the code lives                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Status                                                                                                                                                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **WhatsApp** | **packages/api/src/index.ts**: `GET/POST /webhooks/whatsapp` (Meta verify-token; POST parses messages/statuses → `db.createEntity` with source `whatsapp`). **packages/webhooks/src/worker.ts**: whatsapp in provider list, verification. **Gateway:** `whatsapp` in `CONNECTOR_WEBHOOK_PROVIDERS` so Gateway can forward to Loader. Loader has no dedicated `handlers/whatsapp.ts`; if webhooks are served by Gateway→Loader, add one; otherwise packages/api can be the webhook receiver. | ✅ Implemented (api + webhooks Workers); Gateway allowlist.                                                                                                                                                                                                            |
| **Telegram** | **Schema:** `sql-migrations/flow-a/035_two_loop_architecture.sql` — `intake_source` includes `'telegram'`. **Docs:** .github/agent.md, my-agent.agent.md list Slack, WhatsApp, Telegram as governed channels. **No** Telegram bot or webhook handler in repo.                                                                                                                                                                                                                               | ⏳ Not implemented. To add: add `telegram` to Gateway `CONNECTOR_WEBHOOK_PROVIDERS`; add `services/loader/src/handlers/telegram.ts` (Telegram Bot API verification + message parsing); register in tool-registry; optional route in packages/api or packages/webhooks. |

Full index (including One Orchestrator Agent): [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md) §4.

---

## 3. Slack app as connection layer

The **Slack app** is the unified connection between:

- **AIs** — Intelligence, brainstorm, agents, context-to-truth
- **Tools** — CRM, billing, support, project management, docs
- **Connectors** — All 20+ IntegrateWise connectors (Stripe, HubSpot, Notion, etc.)

**How it works:**

1. **Inbound:** Slack sends events to `POST /webhooks/slack`. Gateway verifies `x-slack-signature` (HMAC-SHA256 over `v0:timestamp:body`), then forwards to the Loader. The Loader validates again, handles URL verification challenge, and pushes events into Flow A (Store Raw → Normalize → Spine).
2. **Outbound:** IntegrateWise can post to Slack (notifications, alerts, slash-command responses) via the Slack API using stored app tokens.
3. **Unified surface:** Users interact with IntegrateWise from Slack (slash commands, shortcuts, messages); Slack events feed the Spine so AI and Work modules have one connected view.

**Slack app setup:**

- Create an app at [api.slack.com/apps](https://api.slack.com/apps).
- Enable **Event Subscriptions**; set Request URL to `https://<gateway>/webhooks/slack`.
- Copy **Signing Secret** → set as `SLACK_SIGNING_SECRET` in Gateway and Loader (Wrangler/Cloudflare).
- Subscribe to the workspace events you need (e.g. `message.channels`, `app_mention`).
- Optional: Slash commands, interactivity, and bot scopes for posting back to Slack.

---

## 4. Slack workflows and connectivity (plan)

For a **plan** to use **Slack Workflow Builder** and **Slack as a connectivity hub** (one app replacing or supplementing many connectors, workflows per department, implementation phases), see **[SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md](SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md)**.

---

## 5. References

- **Gateway webhook logic:** `services/gateway/src/index.ts` (verifyWebhook, routing to CONNECTOR).
- **Loader webhook handling:** `services/loader/src/index.ts` (handleWebhook, verifyWebhookSignature), `services/loader/src/handlers/slack.ts`, `services/loader/src/lib/signature.ts`.
- **Tool registry:** `services/loader/src/lib/tool-registry.ts`.
- **Billing webhooks:** `services/billing/lib/webhooks.ts`, `services/billing/src/index.ts`.
- **API route map:** `docs/API_ROUTES.md`.
- **Slack as hub (workflows + connectivity):** [SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md](SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md).
