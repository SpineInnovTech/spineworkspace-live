# Cloudflare environment and E2E flow alignment

**Purpose:** Single checklist to confirm Cloudflare environment and setup are ready for the **end-to-end flow** described in [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md), [FULL_DATA_FLOW_FROM_LANDING.md](FULL_DATA_FLOW_FROM_LANDING.md), and [FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md](FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md).

**Domains:** App = **app.integratewise.ai** | API = **gateway.integratewise.ai** | Marketing = **integratewise.ai**

---

## 1. How to connect to Cloudflare

### Option A — Environment variables (Wrangler / scripts)

Set these for `wrangler deploy`, `wrangler secrets-store`, and deploy scripts:

| Variable                  | Where to get it                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CLOUDFLARE_ACCOUNT_ID** | Dashboard → Workers & Pages → account ID in sidebar; or URL on any product page.                                                                                         |
| **CLOUDFLARE_API_TOKEN**  | [My Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens) → Create Token (e.g. "Edit Cloudflare Workers", or custom: Workers + Account + Secrets Store). |

- **Local:** Copy root `.env.example` to `.env` and set the two vars. Do not commit `.env`.
- **Workers Builds (CI):** Cloudflare injects these when the repo is connected; no need to set in repo.

### Option B — Wrangler login (browser)

```bash
pnpm exec wrangler login
```

No need to set account ID or API token; use for manual deploys and local checks.

### Option C — Cloudflare MCP (Cursor)

The **Cloudflare MCP** plugins (Builds, Observability, Docs, Bindings) can list accounts, workers, and builds. They do **not** read secret values (correct for security).

- **Builds:** List accounts → set active account → list workers → list builds → get build logs.
- **Observability:** Analyze Workers logs and metrics.
- **Docs / Bindings:** Reference only.

**Connect:** Enable the Cloudflare MCP servers in Cursor (Tools & MCP). For read-only list actions you may be prompted for account ID; API token is not always required.

**Troubleshooting — "API Request Failed" for references / routes (undefined):** Some Cloudflare MCP tools call the **v4 Workers Services API**: `GET /api/v4/accounts/{id}/workers/services/{workerName}/environments/production/references` and `.../routes`. That API is for **Workers for Platforms** (service/reference model). Accounts using **classic Workers** (single script per Worker, no services abstraction) do not expose the same v4 services endpoints; the request can 404 or return a non-JSON response, and the client may show "(undefined)". Workers such as **integratewise-mcp-tool-server** and **integratewise-mcp-connector** are deployed as classic Workers. Routes and deployment info remain available in the Dashboard (Workers & Pages → select Worker → Settings, Metrics, Deployments). To avoid the error in Cursor, do not use MCP actions that target "services" references/routes for these Workers; use Dashboard or wrangler for routes and deploy history.

---

## 2. Current Cloudflare state (verified via MCP)

**Account:** Connect@integratewise.co's Account (1 account listed).

**Workers relevant to E2E flow (production):**

| Worker                            | Role in E2E                                                                  | Last modified (MCP) |
| --------------------------------- | ---------------------------------------------------------------------------- | ------------------- |
| **integratewise-gateway**         | Routes all API traffic; needs SUPABASE\_\*, KV, service bindings             | 2026-03-14          |
| **integratewise-knowledge**       | Flow C: triage, inbox, PATCH triage/:id, Memory Consolidator, queues, R2, DO | 2026-03-11          |
| **integratewise-bff**             | Workspace, dashboard, readiness, HITL, analytics, initialize                 | 2026-03-11          |
| **integratewise-connector**       | Flow A: connector sync, loader, MCP connector                                | 2026-03-14          |
| **integratewise-pipeline**        | Flow A/B: normalizer, spine-v2                                               | 2026-03-14          |
| **integratewise-intelligence**    | Think, Act, Govern, Twin, context-to-truth                                   | 2026-03-14          |
| **integratewise-l2**              | L2 cognitive overlay                                                         | 2026-03-14          |
| **integratewise-webhook-ingress** | Webhooks (Flow A/B; Slack Flow C when added)                                 | 2026-03-10          |
| **integratewise-mcp-connector**   | MCP session capture → Flow C triage/session                                  | 2026-03-11          |

Staging variants (e.g. integratewise-gateway-staging, integratewise-knowledge-staging) also exist. Ensure the **route / custom domain** for production points at the production Workers (e.g. gateway.integratewise.ai → integratewise-gateway).

---

## 3. E2E flow ↔ Cloudflare alignment

### 3.1 From FULL_DATA_FLOW_FROM_LANDING.md

| Stage                                    | Cloudflare dependency         | Check                                                                                                   |
| ---------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| Landing → CTA                            | Pages (marketing/app)         | Pages project built from repo; env: VITE*API_BASE_URL, VITE_SUPABASE*\*, etc.                           |
| Auth                                     | Supabase (not Cloudflare)     | —                                                                                                       |
| Onboarding                               | BFF (workflow)                | Gateway → BFF; BFF needs SUPABASE\_\*, DATABASE_URL for tenant_spine_config                             |
| Workspace                                | BFF, Gateway                  | GET /api/v1/workspace/\* → BFF                                                                          |
| Flow A (connectors → Spine)              | Gateway → CONNECTOR, PIPELINE | Bindings: CONNECTOR, PIPELINE; Connector/Pipeline need SUPABASE\_\*, DATABASE_URL, queues               |
| Flow B (docs → Spine + Knowledge)        | PIPELINE, KNOWLEDGE           | knowledge-ingest queue; Knowledge Worker queues, R2, DO                                                 |
| Flow C (MCP/AI → triage → compounding)   | KNOWLEDGE, MCP-connector      | Knowledge: triage API, inbox, PATCH triage/:id, Memory Consolidator cron, DATABASE_URL (triage_results) |
| Entity 360 / Think / Govern / HITL / Act | INTELLIGENCE, BFF             | Gateway → INTELLIGENCE, BFF; Think/Govern/Act need SUPABASE\_\*, DATABASE_URL, OPENROUTER_API_KEY       |

### 3.2 From FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md

| Item                                       | Cloudflare                                            | Check                                                                                  |
| ------------------------------------------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| MCP session capture → D1/triage            | MCP-connector calls Knowledge POST /v1/triage/session | Gateway routes /api/v1/knowledge → KNOWLEDGE                                           |
| Triage Center Bot writes to triage_results | Knowledge Worker                                      | DATABASE_URL = Supabase; table triage_results with approval_status (migration applied) |
| Inbox (pending/deferred)                   | GET /api/v1/knowledge/inbox                           | Gateway → Knowledge; Knowledge reads triage_results                                    |
| PATCH triage/:id (approve/discard/defer)   | PATCH /api/v1/knowledge/triage/:id                    | Gateway → Knowledge                                                                    |
| Memory Consolidator (cron)                 | Knowledge Worker cron, fetchApprovedTriageItems       | knowledge queue consumer, DO CONSOLIDATOR; DATABASE_URL                                |
| Two spaces                                 | Inbox = triage; Search = compounding                  | Backend: inbox vs search endpoints; no change to Cloudflare                            |
| Twin / Think read compounding only         | INTELLIGENCE (Think)                                  | Think uses getLinkKnowledgeUI; gate getTenantLinkKnowledgeToEntity360                  |

### 3.3 From FULL_DATA_FLOW_SPEC.md (§17 / §18)

| Gap / resolution               | Cloudflare                             | Check                                                          |
| ------------------------------ | -------------------------------------- | -------------------------------------------------------------- |
| link_knowledge_ui_to_entity360 | BFF, Think (tenant_spine_config)       | workflow + think Workers; config in Supabase                   |
| Flow C approval gate           | Knowledge: schema + API + Consolidator | Migration 058 applied on Supabase; Knowledge has DATABASE_URL  |
| Flow C two spaces              | Knowledge API split                    | GET inbox vs POST search; no extra Worker config               |
| Think → actions bridge         | INTELLIGENCE, BFF                      | Queue/event from Think to actions table; BFF HITL              |
| §18.7 Slack Flow C             | WEBHOOK_INGRESS, Knowledge             | When implemented: Slack → webhook → PATCH triage               |
| §18.8 Analytics wiring         | BFF, Pages                             | POST /api/v1/analytics/events → BFF; Pages build-time VITE\_\* |

---

## 4. Checklist — what must be in place

### 4.1 Cloudflare Pages (web app)

**Where:** Dashboard → **Pages** → project → **Settings** → **Environment variables**.

| Variable                   | Required | Notes                                        |
| -------------------------- | -------- | -------------------------------------------- |
| **VITE_API_BASE_URL**      | Yes      | e.g. `https://gateway.integratewise.ai`      |
| **VITE_SUPABASE_URL**      | Yes      | e.g. `https://<project>.supabase.co`         |
| **VITE_SUPABASE_ANON_KEY** | Yes      | Anon key only; never service key in frontend |

Optional: VITE_STREAM_URL, VITE_POSTHOG_KEY, VITE_SENTRY_DSN, VITE_LANDING_URL.

### 4.2 Cloudflare Secrets Store (Workers)

**Where:** Dashboard → **Workers & Pages** → **Secrets Store**. Store ID in repo: `1fd83fc5881e4cd296ae3c2fbe80693c` (see gateway/knowledge wrangler.toml and SECRETS_STORE_SETUP.md).

| Secret                        | Used by (E2E)                                              | Notes                                                                                  |
| ----------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **SUPABASE_URL**              | Gateway, Knowledge, BFF, Connector, Pipeline, Intelligence | All that call Supabase                                                                 |
| **SUPABASE_SERVICE_ROLE_KEY** | Same set                                                   | Server-only                                                                            |
| **SUPABASE_SERVICE_KEY**      | Think, Knowledge (memory), Govern, Store                   | Same value as service role key                                                         |
| **DATABASE_URL**              | Knowledge, BFF, Govern, Tenants, Admin                     | **Supabase** Postgres connection string (triage_results, tenant_spine_config, actions) |
| **OPENROUTER_API_KEY**        | Think, Knowledge                                           | Exact name                                                                             |
| **GITHUB_WEBHOOK_SECRET**     | Gateway, Connector, webhook-ingress                        | If using GitHub webhooks                                                               |

Create once in the store; each Worker’s `wrangler.toml` binds via `[[secrets_store_secrets]]`.

### 4.3 Gateway bindings (v3.6)

Gateway must have:

- **Service bindings:** CONNECTOR, PIPELINE, INTELLIGENCE, KNOWLEDGE, BFF, L2, WEBHOOK_INGRESS (optional but used for webhooks).
- **KV:** RATE_LIMITS, SESSIONS, SIGNAL_CACHE, METRICS (IDs in gateway wrangler.toml).
- **Secrets Store:** SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GITHUB_WEBHOOK_SECRET (and any webhook secrets you use).

### 4.4 Knowledge Worker (Flow C)

- **Secrets Store:** SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_SERVICE_KEY, DATABASE_URL, OPENROUTER_API_KEY.
- **Queues:** consumer `knowledge-ingest`; consumer `memory-consolidation-tasks`; producer `TASKS_QUEUE`.
- **R2:** FILES bucket.
- **KV:** STATE (consolidator state).
- **Durable Objects:** CONSOLIDATOR (MemoryConsolidator).
- **Triggers:** cron `0 * * * *` (hourly).
- **AI binding:** Workers AI for Triage.

### 4.5 BFF (workflow) — workspace and HITL

- **Secrets:** As per BFF wrangler (SUPABASE\_\*, DATABASE_URL if used).
- **Routes:** /api/v1/workspace/\*, /api/v1/analytics, /api/v1/cognitive/hitl, /api/v1/cognitive/evidence, /api/v1/cognitive/audit.

### 4.6 Supabase (data plane)

- **triage_results** table with **approval_status**, **approved_by**, **approved_at** (migration 058 / 20260314000000 applied).
- **tenant_spine_config** with depth_matrix_snapshot (link_knowledge_ui_to_entity360, etc.).
- **actions** table for HITL (Think → actions bridge).

Verified separately (e.g. Supabase MCP or CLI); not part of Cloudflare.

---

## 5. Verification (manual in Dashboard)

Cloudflare MCP can list workers and builds; it **cannot** read secret values or Pages env. Use Dashboard (or wrangler) for:

| What                  | How                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| Pages env             | Pages → project → Settings → Environment variables                                             |
| Secrets Store         | Workers & Pages → Secrets Store → store → list secret names (values hidden)                    |
| Worker bindings       | Workers → select Worker → Settings → Variables and Secrets, or inspect wrangler.toml           |
| Queues / R2 / KV / DO | Workers → Triggers, or wrangler.toml for each service                                          |
| Custom domains        | Workers & Pages → integratewise-gateway → Triggers → Custom domains (gateway.integratewise.ai) |
| Build status          | Cloudflare MCP: workers_builds_list_builds after setting active worker                         |

---

## 6. Summary

- **Connected:** Cloudflare MCP (Builds) can list accounts and workers; production Workers for Gateway, Knowledge, BFF, Connector, Pipeline, Intelligence, L2, Webhook-ingress, MCP-connector are present.
- **E2E alignment:** The three flow docs (FULL_DATA_FLOW_SPEC, FULL_DATA_FLOW_FROM_LANDING, FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY) are aligned with the same Cloudflare stack: Pages (frontend), Gateway (routes), 5 consolidated Workers + L2 + Webhook-ingress, Secrets Store, KV, Queues, R2, DO.
- **To be verified in Dashboard:** Pages env (VITE\_\*), Secrets Store secret names and Store ID, Gateway route (gateway.integratewise.ai), and that DATABASE_URL in Knowledge points at Supabase (triage_results with approval_status).
- **Connect via:** Env (CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN), `wrangler login`, or Cloudflare MCP (Builds / Observability) for listing and logs.

---

## 7. References

| Doc                                                                                                                    | Content                                      |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md)                                                                           | Pages + Workers secrets summary              |
| [SECRETS_STORE_SETUP.md](SECRETS_STORE_SETUP.md)                                                                       | Secrets Store create + bind                  |
| [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md)                                                                         | Supabase = data; Cloudflare = run + ops      |
| [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md)                                                                       | Flow A/B/C, §17 gaps, §18 resolution         |
| [FULL_DATA_FLOW_FROM_LANDING.md](FULL_DATA_FLOW_FROM_LANDING.md)                                                       | Landing → workspace → flows → cognitive loop |
| [FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md](FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md) | Flow C triage, two spaces, approval          |
