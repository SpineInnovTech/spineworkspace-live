# Agent Workflows Index

**Purpose:** Single place to ensure no agent workflow is missed. Covers **product** agent workflows (runtime) and **CI/ops** workflows (GitHub Actions, Copilot agent).

**References:** [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md), [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md), [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md), [API_ROUTES.md](API_ROUTES.md).

---

## 1. Product agent workflows (runtime)

These run in production as part of the cognitive OS. All go through Gateway and are tenant-scoped.

| Workflow                                            | Service                                      | Routes / trigger                                                                                                                                     | Status in live | Notes                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agent Colony**                                    | `services/agents` (merged into INTELLIGENCE) | POST `/api/v1/agents/colony/run`, GET `/api/v1/agents/colony/history/:tenantId`, GET `/api/v1/agents/{research\|analyst\|writer\|planner\|executor}` | ✅ Wired       | Orchestrator → RESEARCH, ANALYST, WRITER, PLANNER, EXECUTOR. D1 `agent_colony_runs`. Workflows SDK.                                                                                                                                                                                                                     |
| **Twin Agent** (digital twin)                       | cognitive-brain (inside INTELLIGENCE)        | GET `/api/v1/cognitive/twin/proactive`, GET `/api/v1/cognitive/twin/memories`, POST `/api/v1/cognitive/twin/act`                                     | ✅ Wired       | Proactive suggestions, memory browser, draft-only or GOVERN→ACT.                                                                                                                                                                                                                                                        |
| **Brainstorm** (Brain Agent)                        | cognitive-brain (INTELLIGENCE)               | POST `/api/v1/brainstorm`                                                                                                                            | ✅ Wired       | Analyzes sessions → key_insights, action_items (task, blog_post, pipeline_update, etc.), summary. Writes `brainstorm_insights`.                                                                                                                                                                                         |
| **Brainstorm action execution**                     | BFF (HITL) + ACT                             | HITL queue → Approve → POST act/execute                                                                                                              | ✅ Wired       | Old repo had separate `app/api/brainstorm/execute`. In live, brainstorm output feeds HITL; user approves; ACT executes. No separate “brainstorm/execute” route.                                                                                                                                                         |
| **HITL / approval workflow**                        | BFF (`services/workflow`) + Govern + ACT     | GET/POST `/api/v1/cognitive/hitl/queue`, hitlAction(decision) → Govern → ACT /execute                                                                | ✅ Wired       | Pending actions → user Approve/Reject → Govern → ACT. Durable Object for HITL state.                                                                                                                                                                                                                                    |
| **AI relay** (AIs → tools)                          | Loader (CONNECTOR)                           | POST `/webhooks/ai-relay` (Loader); tool-registry `ai-relay`                                                                                         | ✅ Wired       | `services/loader/src/handlers/ai-relay.ts`; signature headers; idempotency by source `ai-relay`.                                                                                                                                                                                                                        |
| **Triage** (Cloudflare AI)                          | Knowledge                                    | GET/POST `/api/v1/knowledge/triage/status`, `/triage/run`, `/triage/session`, `/triage/results`                                                      | ✅ Wired       | Replaces Slack bot. Workers AI classifies session/message → `triage_results`. UI: **Triage** module (Support, BizOps). See [TRIAGE_SERVICE.md](TRIAGE_SERVICE.md).                                                                                                                                                      |
| **Python agents** (ChurnShield, SuccessPilot, etc.) | dev-portal (optional)                        | dev-portal Python Intelligence API                                                                                                                   | ✅ Present     | `apps/dev-portal/python-intelligence/`; used by Normalizer/engine or MCP; not main product surface.                                                                                                                                                                                                                     |
| **n8n workflows** (MCP)                             | dev-portal / external                        | n8n webhook workflows, MCP tools                                                                                                                     | ✅ Documented  | `apps/dev-portal/MCP_WIRING.md`; webhook-workflow-trigger, approval workflow. Optional.                                                                                                                                                                                                                                 |
| **10-Agent Control Center (n8n)**                   | dev-portal static                            | `apps/dev-portal/public/agent-orchestrator-control-center.html`                                                                                      | ✅ Present     | UI for 10 domain agents (Lead Qual, Support Triage, Email, Social, Content, Health, Competitive, Billing, Content Strategist, DevOps). Workflow: GenSpark.ai → n8n JSON → n8n.integratewise.online. **Distinct from** product’s single Orchestrator + colony; this is the n8n-based “digital workforce” control center. |

### 1.1 One Orchestrator Agent

There is **exactly one Orchestrator Agent** for the colony. It is the single entry point that analyzes an incoming task and produces a plan (assignments to RESEARCH, ANALYST, WRITER, PLANNER, EXECUTOR). No other orchestrator runs in the product agent layer.

| Where    | What                                                                                                                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------ | ------- | ----------------------------------------------------- |
| **Code** | `services/agents/src/index.ts` — `OrchestratorAgent` (class); instantiated in `AgentColonyWorkflow.run()` as `new OrchestratorAgent(this.env)`.                                                       |
| **Flow** | Colony run → Step 1: `orchestrator.execute(task, step)` → plan with `assignments[]` → Step 2: execute each assignment in priority/dependency order → Step 3: store results in D1 `agent_colony_runs`. |
| **API**  | POST `/api/v1/agents/colony/run` triggers the full colony (orchestrator + specialists). Single-agent routes (`/api/v1/agents/{research                                                                | analyst | writer | planner | executor}`) bypass the orchestrator for direct calls. |

---

## 2. CI / ops workflows (not product runtime)

| Workflow                        | Location                                               | Purpose                                                                                                          |
| ------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **GitHub Actions**              | `.github/workflows/`                                   | ci.yml, deploy-frontend.yml, deploy-workers.yml, deploy-cloudflare.yml, deploy-landing.yml. Build, test, deploy. |
| **GitHub Copilot custom agent** | `.github/agent.md`, `.github/agents/my-agent.agent.md` | Repo context for Copilot; product summary and spec. Not a runtime agent.                                         |

---

## 3. From old repos — captured in audit/treasure

| Item                                   | Repo                    | In treasure / plan?  | Action                                                                                    |
| -------------------------------------- | ----------------------- | -------------------- | ----------------------------------------------------------------------------------------- |
| Brain Agent (brainstorm/analyze)       | ai-workspace-temp       | ✅ P1 — align schema | Live has POST /brainstorm; align action_types and brainstorm_insights.                    |
| brainstorm/execute                     | ai-workspace-temp       | ✅ Covered           | Live uses HITL + act/execute for executing brainstorm-derived actions; no separate route. |
| brainstorm/daily-insights              | ai-workspace-temp       | Optional             | Live has insights/daily, insights/workflow-ideas; align if needed.                        |
| Triage service                         | ai-workspace-temp       | ✅ Done              | Live: Knowledge `/v1/triage/*`, Cloudflare AI, api-client `knowledge.triage`, TriageView. |
| AI relay webhook                       | ai-workspace-temp       | ✅ In live           | Loader ai-relay handler + tool-registry.                                                  |
| Agent colony (orchestrator + 5 agents) | brainstorming (similar) | ✅ In live           | services/agents, merged into intelligence.                                                |

---

## 4. Telegram and WhatsApp bot / webhook code

Governed channels (Slack, WhatsApp, Telegram) are referenced in product context as intake sources. Bot/webhook code locations:

| Channel      | Webhook / bot code location                                                                                                                                                                                                                                                                                                                                                    | Status                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **WhatsApp** | **packages/api/src/index.ts** — `GET/POST /webhooks/whatsapp` (Meta verify-token; POST: messages/statuses → `db.createEntity`, source `whatsapp`). **packages/webhooks/src/worker.ts** — whatsapp provider, verification. **Gateway:** `whatsapp` in `CONNECTOR_WEBHOOK_PROVIDERS`. Loader: no dedicated handler; add `handlers/whatsapp.ts` if Gateway→Loader should process. | ✅ Code in packages/api + packages/webhooks; Gateway allowlist.                                                                                                       |
| **Telegram** | **Schema:** `sql-migrations/flow-a/035_two_loop_architecture.sql` — `intake_source` includes `'telegram'`. **Docs:** .github/agent.md, my-agent.agent.md list Telegram. **No** bot or webhook handler in repo.                                                                                                                                                                 | ⏳ Not implemented. To add: Gateway allowlist `telegram`; Loader `handlers/telegram.ts` (Bot API verification + parsing); tool-registry; optional packages/api route. |

**Summary:** **One Orchestrator Agent** in `services/agents`. **WhatsApp** webhook code present; **Telegram** schema/docs only — add handler when needed.

---

## 5. Checklist: nothing missed

- [x] **Agent Colony** — live, INTELLIGENCE, colony/run, colony/history, single-agent routes.
- [x] **Twin Agent** — live, cognitive-brain, twin/proactive, memories, act.
- [x] **Brainstorm** — live, cognitive-brain, POST /brainstorm; action execution via HITL + ACT.
- [x] **HITL / approval** — live, BFF + Govern + ACT.
- [x] **AI relay** — live, Loader ai-relay handler.
- [x] **Triage** — live, Knowledge /v1/triage/\* (Cloudflare AI), apps/web TriageView.
- [x] **Python agents** — live, dev-portal (optional).
- [x] **n8n workflows** — documented, optional.
- [x] **GitHub Actions** — .github/workflows.
- [x] **GitHub Copilot agent** — .github/agent.md, .github/agents/.

All product agent workflows are wired in live. CI/ops workflows are listed so “agent workflows” are not confused with runtime agents.
