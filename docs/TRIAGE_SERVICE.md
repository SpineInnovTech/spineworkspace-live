# Triage Service — Cloudflare AI (replacing Slack bot)

**Date:** March 2026  
**Status:** Implemented and wired in live. Initially the triage flow used a **Slack bot** for message classification; it is now replaced by **Cloudflare Workers AI** for both session/memory triage and message triage.

---

## 1. History: Slack bot → Cloudflare AI

| Phase                              | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Originally (ai-workspace-temp)** | Triage used a **Slack bot** (and Discord) for message triage: messages from Slack/Discord were classified by an AI + rule-based service (`lib/triage/service.ts`) using Claude or DeepSeek; results were stored in `triage_results` with auto-task creation for urgent items.                                                                                                                                                                                 |
| **Current (integratewise-live)**   | Triage is handled by **Cloudflare Workers AI** inside the Knowledge service. No Slack app is required for classification: the same pipeline supports **session/memory triage** (Flow C: MCP capture → triage → consolidation) and **message triage** (support/Slack-style messages via API). Classification runs on Workers AI (e.g. `@cf/meta/llama-3.1-8b-instruct`); results are written to `triage_results` for consolidation, HITL, and AI agent access. |

So: **Slack bot is replaced by Cloudflare AI** — same `triage_results` table and downstream flow (consolidation, review, actions), with classification done in the Knowledge worker using the `AI` binding.

---

## 2. Where it lives

| Layer        | Location                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **Backend**  | `services/knowledge` — routes under `/v1/triage/*`; uses `env.AI` (Workers AI) for classification.                     |
| **Gateway**  | `/api/v1/knowledge/triage*` → rewritten to Knowledge `/v1/triage*`.                                                    |
| **Frontend** | `apps/web`: api-client `knowledge.triage.*`; **Triage** module (Support / BizOps) → `TriageView` component.            |
| **Schema**   | `triage_results`, `triage_actions` — see `sql-migrations/restore_usage/051_triage_bot.sql` (or equivalent in your DB). |

---

## 3. API (Knowledge service)

| Method   | Path                 | Purpose                                                                                                                                                                                                                                                                    |
| -------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GET**  | `/v1/triage/status`  | Pipeline status for tenant: session counts, consolidated memory counts, recent promotions, pipeline stages.                                                                                                                                                                |
| **POST** | `/v1/triage/run`     | Manually trigger a triage consolidation cycle (`type`: `hourly` \| `daily` \| `weekly`).                                                                                                                                                                                   |
| **POST** | `/v1/triage/session` | **Session/memory triage (Cloudflare AI).** Body: `{ session_id, summary, memories? }`. Uses Workers AI to set priority, category, sentiment, reasoning; writes to `triage_results` with `platform='integratewise_session'`. Called by MCP Connector after session capture. |
| **GET**  | `/v1/triage/results` | List triage results for the tenant (optional: `platform`, `priority`, `limit`, `offset`). For UI and HITL.                                                                                                                                                                 |

Message triage (batch Slack/Discord-style messages) can use the same AI path: POST a message payload to an endpoint that runs Workers AI and writes to `triage_results` with `platform='slack'` or `'discord'` (ingestion can be webhook or API instead of a Slack app).

---

## 4. Frontend wiring

- **api-client:** `knowledge.triage.status()`, `knowledge.triage.run(type)`, `knowledge.triage.session(body)`, `knowledge.triage.results(params)`.
- **Nav:** **Triage** appears in **Support** (CTX_SUPPORT) and **BizOps** (CTX_BIZOPS) modules.
- **View:** `TriageView` shows status, recent results list, and a “Run consolidation” action.

---

## 5. References

- **Flow C memory path:** MCP capture → triage (Cloudflare AI) → consolidation → review → AI access. See `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md` (AI Chat Storage via MCP and After Triage).
- **Asset migration:** Triage was P1 #3 in [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md); port source was ai-workspace-temp `lib/triage/service.ts`. Live implementation uses Cloudflare AI instead of Slack bot + Claude/DeepSeek.
- **Agent workflows:** [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md) — Triage (AI + rule-based) wired in live.
