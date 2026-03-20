# Micro-Level Treasure Excavation — Nothing Missed

> Archive note: this is a migration treasure map, not a live architecture spec. Reuse it only when selectively extracting ideas into `integratewise-live`.

**Date:** March 2026  
**Purpose:** Deep, micro-level audit of **integratewise-ai-workspace-temp** and **integratewise-brainstroming** so no valuable code, pattern, or spec is left behind.  
**Use:** Cherry-pick or port items into **integratewise-live** as needed; keep this doc as the treasure map.

---

## 1. integratewise-ai-workspace-temp — Treasures

### 1.1 Support / Triage (unique)

| Location                  | What it is                                                                                                                                                                                                                                                                                                                                                                                | Port?                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **lib/triage/service.ts** | Full **AI + rule-based triage**: TriagePriority, TriageCategory, TriageResult (confidence, reasoning, suggested_actions, sentiment, keywords, assignee_suggestion, requires_immediate_attention). Claude or DeepSeek; rule-based fallback with keyword buckets. Persists to `triage_results`; auto-creates task for urgent + enableAutoResponse. `batchTriageMessages`, `getTriageStats`. | ✅ **Yes** — Use for support/HITL triage, Slack/Discord message classification. |

### 1.2 Brainstorming (aligns with Brainstorming Layer)

| Location                                       | What it is                                                                                                                                                                                                                                         | Port?                                                           |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **app/api/brainstorm/analyze/route.ts**        | **generateObject** (AI SDK) with zod schema: key_insights, action_items (type: task \| blog_post \| linkedin_post \| email_campaign \| pipeline_update \| knowledge_article), summary. Reads from brainstorm_sessions; writes brainstorm_insights. | ✅ **Yes** — Align with live brainstorm API; same action types. |
| **app/api/brainstorm/execute/route.ts**        | Execute brainstorm-derived actions.                                                                                                                                                                                                                | Check if live has execute; port pattern if not.                 |
| **app/api/brainstorm/daily-insights/route.ts** | Daily insights from sessions.                                                                                                                                                                                                                      | Optional for live.                                              |

### 1.3 Loader / Creamy (Stage 1 & 2)

| Location                                                                                              | What it is                                                                                                               | Port?                                                                                                     |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| **app/api/loader/creamy-preview/route.ts**                                                            | GET creamy preview by creamyExtractId or inputSourceId; reads **creamy_extracts**, **input_sources**; workspace scoping. | ✅ **Yes** — Same 60-second preview pattern; ensure live has creamy_extracts/input_sources or equivalent. |
| **app/api/loader/stage1/route.ts**, **stage2/route.ts**                                               | Stage 1 (creamy) and Stage 2 (full) processing.                                                                          | Align with live pipeline stages.                                                                          |
| **app/api/loader/input-source/route.ts**, **analyze-template/route.ts**, **generate-schema/route.ts** | Input source CRUD, template analysis, schema generation.                                                                 | Useful for BYOT/schema discovery.                                                                         |

### 1.4 Webhook Security & Billing (reusable pattern)

| Location                                              | What it is                                                                                                                                                                                                                                                                     | Port?                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| **lib/billing/webhooks.ts**                           | **WebhookVerifier**: HMAC sha256, **timingSafeEqual**, 5-minute replay window; **verifyStripe**(payload, signature, secret, timestamp), **verifyRazorpay**. **WebhookProcessor**: processPaymentSuccess with **idempotency** (payments table by provider+provider_payment_id). | ✅ **Yes** — Reference for live billing webhooks; ensure timingSafeEqual + replay window in live. |
| **lib/billing/**tests**/webhook-idempotency.test.ts** | Tests for webhook verification and idempotency.                                                                                                                                                                                                                                | Port test patterns to live.                                                                       |
| **lib/billing/examples.md**                           | **Entitlement checks** (protect API route, check usage before creating resource), middleware helpers, React examples (feature gate, usage progress, subscription status, plan comparison).                                                                                     | ✅ **Yes** — Document in live or copy to docs.                                                    |

### 1.5 Types & Contracts (compare with live)

| Location                                         | What it is                                                                                                                                                                                                                                                                                                                                                                      | Port?                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **packages/types** (ai-workspace-temp)           | **webhooks.ts**: StripeWebhookSchema, SlackWebhookSchema, DiscordInteractionSchema, NotionWebhookSchema (zod). **spine_contracts.ts**: SPINE_SCHEMA_VERSION, TaskSchema, NoteSchema, ConversationSchema, PlanSchema, IntegrationSchema, LoaderAuditSchema, LoaderResultSchema, ApprovalSchema + validate* / safeValidate*. **spine.ts**: SpineEventSchema, ActionRequestSchema. | Compare with live packages/types; port any missing schemas or validators.                    |
| **packages/lib normalizers** (ai-workspace-temp) | normalizeStripeEvent, normalizeSlackEvent, normalizeDiscordEvent, normalizeNotionEvent → SpineEvent.                                                                                                                                                                                                                                                                            | Live has Normalizer service; these are app-layer normalizers — align event shapes if needed. |

### 1.6 API Routes (cron, goals, CS, neutron, support)

| Location                                                                                            | What it is                     | Port?                                                |
| --------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------- |
| **app/api/cron/outbox/route.ts**                                                                    | Outbox processor cron.         | If live uses outbox pattern, align.                  |
| **app/api/cron/spend-insights/route.ts**, **hourly-insights/route.ts**, **daily-insights/route.ts** | Scheduled insights.            | Optional.                                            |
| **app/api/cron/sync-scheduler/route.ts**                                                            | Sync scheduling.               | Align with live connector-sync cron.                 |
| **app/api/cron/integrity-check/route.ts**                                                           | Data integrity checks.         | Useful for ops.                                      |
| **app/api/goals/progress/route.ts**                                                                 | Goals progress API.            | Live has goal-framework; ensure progress API exists. |
| **app/api/cs/health-score/route.ts**                                                                | CS health score (accelerator). | Live has accelerator.healthScore; align.             |
| **app/api/neutron/promote/route.ts**, **ingest/route.ts**, **clear/route.ts**                       | Content/knowledge (neutron).   | Map to live knowledge or content pipeline.           |
| **app/api/support/contact/route.ts**                                                                | Support contact form.          | Optional; live may have similar.                     |

### 1.7 Webhooks (per-provider)

| Location                                                                                                                                            | What it is                                        | Port?                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------- |
| **app/api/webhooks/slack/route.ts**                                                                                                                 | Slack webhook; **timingSafeEqual** for signature. | Live has Slack in loader; ensure verification.             |
| **app/api/webhooks/discord/route.ts**, **brainstorm/route.ts**, **ai-relay/route.ts**, **hubspot/route.ts**, **asana/route.ts**, **clerk/route.ts** | Provider-specific webhooks.                       | Catalog; port verification + routing to live where needed. |
| **app/api/webhooks/[provider]/route.ts**                                                                                                            | Generic provider route; verifySignature helper.   | Pattern for live gateway.                                  |

### 1.8 Config & Landing

| Location                   | What it is                                                                                                                                  | Port?                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **config/landing.json**    | **JSON-driven landing**: hero (headline, subhead, ctaPrimary, ctaSecondary, trustLine), problem, solution (pillars: Loader, Spine, IQ Hub). | ✅ **Yes** — Use for marketing/landing content as data; single source for copy. |
| **lib/tenant-settings.ts** | TenantSettings interface; getTenantSettings().                                                                                              | Compare with live tenant_spine_config / settings.                               |
| **lib/workspace.ts**       | WorkspaceContext type.                                                                                                                      | Compare with live workspace context.                                            |

### 1.9 Specs & Docs (high value)

| Location                | What it is                                                                                                                                                                                                                                                                                      | Port?                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **schema-discovery.md** | **Tool Connection & Auto Schema Discovery**: Notion, Coda, Airtable, Google Sheets, HubSpot, Salesforce (read schema per tool). Mapping algorithm, confidence scoring, BYOT, normalization rules, formula/rollup handling, database schema for discovery tables, API endpoints, error handling. | ✅ **Yes** — Reference for live connector schema discovery and BYOT; extract into live docs or ENTERPRISE_CONNECTOR_SPEC. |

### 1.10 Security & Scripts

| Location                | What it is                                         | Port?                           |
| ----------------------- | -------------------------------------------------- | ------------------------------- |
| **security-check.ts**   | Security checks (content unknown; read if needed). | Audit; port any missing checks. |
| **tools/vault_sync.ts** | Vault sync utility.                                | Optional for secrets sync.      |
| **middleware.ts**       | Next.js middleware (auth, etc.).                   | Compare with live middleware.   |

### 1.11 App Routes (UI coverage)

| Location                                                                | What it is                     | Port?                                    |
| ----------------------------------------------------------------------- | ------------------------------ | ---------------------------------------- |
| **app/(cs)/tam/**, **risks/**, **war-room/**                            | CS TAM, risks, war-room pages. | Ideas for live CS module.                |
| **app/(business)/spend/**                                               | Business spend view.           | Optional.                                |
| **app/security/privacy**, **datasentinel**, **compliance**              | Security & compliance pages.   | Optional; hard rules mention compliance. |
| **app/solutions/** (individuals, business-ops, customer-success, teams) | Solution landing pages.        | Optional for marketing.                  |
| **app/admin/hubs/** (website, content, marketing, assets)               | Admin hub management.          | Reference for live admin.                |

---

## 2. integratewise-brainstroming — Treasures

### 2.1 Connector Utilities (beyond live)

| Location                     | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Port?                                                                                                                                                                                                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **packages/connector-utils** | **handleConnectorError** (RETRY/MANUAL_REVIEW/PERMANENT_FAILURE; logs to connector_failures). **withRetry** (exponential backoff). **checkRateLimit** (sliding window per tenant+tool, per-isolate). **recordMetric** (events table: metric_name, value, tags). **callLLM** (usage tracking, ai_usage table, cost estimate, recordMetric for latency). **enforceTenantLimits** (tenant_limits, tenant_usage_daily; 80% threshold alert; increment docs_ingested/chunks_embedded/api_calls). **triggerSystemAlert** (system_alerts table). | ✅ **Yes** — Live has handleConnectorError + withRetry + payloadHash; brainstorming adds **recordMetric**, **enforceTenantLimits**, **triggerSystemAlert**, **checkRateLimit**. Port these to live packages/connector-utils or packages/lib if not present. |

### 2.2 Connector Contracts (compare)

| Location                         | What it is                                                                                                                                                                                                                                                            | Port?                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **packages/connector-contracts** | ConnectorConfig, ConnectorError, **BaseConnector**, **CircuitStatus**, **ResilienceConfig**, ConnectorMetadata, **SyncResult**, AcceleratorConfig, BaseAccelerator, **StripePaymentEventSchema**, **SalesforceLeadSchema**, **NormalizedConnectorEventSchema** (zod). | Live has connector-contracts; compare and add any missing (e.g. SyncResult, NormalizedConnectorEventSchema). |

### 2.3 Outbox & Resilience (brainstorming packages/lib)

| Location                       | What it is                                                                                                                         | Port?      |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **packages/lib/src/outbox.ts** | **OutboxEvent** (id, eventType, payload, destinationUrl, tenantId, processedAt, attempts, maxAttempts, nextRetryAt, status pending | processing | completed | failed | dead_letter). **OUTBOX_MIGRATIONS** (SQL for outbox_events). **EventHandler**, **OutboxProcessor**, processEvent. ResilientApiClient, withApiResilience. | Live has outbox in packages/lib; compare options (maxAttempts, baseDelayMs, maxDelayMs, batchSize) and SQL; align. |

### 2.4 Analytics (brainstorming)

| Location               | What it is                                                                               | Port?                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **packages/analytics** | AnalyticsManager; PostHogProvider, MixpanelProvider, AmplitudeProvider, ConsoleProvider. | Live has analytics; ensure providers and hooks aligned. |

### 2.5 Tenancy & Billing (brainstorming)

| Location             | What it is                                                      | Port?                              |
| -------------------- | --------------------------------------------------------------- | ---------------------------------- |
| **packages/tenancy** | Billing manager, resolver, provider (Stripe/Razorpay?), worker. | Compare with live tenancy/billing. |

### 2.6 SQL Migrations (brainstorming)

| Location              | What it is                                                                                                                                                                                                                                          | Port?                                                                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **sql-migrations/\*** | 027_data_migration_to_spine, 026_universal_spine_schema, 025_brainstorm_sessions, 009_spine_ssot (normalization_errors, vw_sales_accounts, vw_cs_accounts, tenant_ai_config, tenant_limits, tenant_usage_daily), 002_accounts_intelligence_os, etc. | Already referenced in RELATED_REPOS_AUDIT; apply or adapt any missing table (e.g. tenant_limits, tenant_usage_daily, system_alerts, connector_failures) in live. |

### 2.7 Docs (brainstorming)

| Location                                 | What it is                                                                      | Port?                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **docs/ACCOUNTS_INTELLIGENCE_SCHEMA.md** | Already excavated; account_master, people_team, business_context, etc.          | Live has MULESOFT_ACCOUNT_SUCCESS_SPINE + cs schema. |
| **docs/ENGINEERING_CONTRACT.md**         | L0–L3 boundaries; "Never" list (L1→DB, L2 ungoverned writes, implicit context). | Align with live BEST_PRACTICES_IMPLEMENTATION.       |

---

## 3. Cross-Repo Summary: Port Priority

| Priority | Item                                                                   | Repo              | Action                                                                                                |
| -------- | ---------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------- |
| **P0**   | WebhookVerifier (timingSafeEqual + replay) + billing idempotency       | ai-workspace-temp | Ensure live billing webhooks use same pattern; add to BEST_PRACTICES_MASTER_CHECKLIST if not already. |
| **P0**   | enforceTenantLimits, triggerSystemAlert, recordMetric, checkRateLimit  | brainstorming     | Add to live packages/connector-utils or lib if missing.                                               |
| **P1**   | Triage service (AI + rule-based triage, triage_results, auto-task)     | ai-workspace-temp | Port to live for support/HITL.                                                                        |
| **P1**   | Brainstorm analyze (generateObject, action_types, brainstorm_insights) | ai-workspace-temp | Align live brainstorm API with same schema.                                                           |
| **P1**   | config/landing.json (JSON-driven landing)                              | ai-workspace-temp | Use in live for landing copy/sections.                                                                |
| **P1**   | schema-discovery.md (BYOT, tool schema reading, mapping)               | ai-workspace-temp | Extract into live docs or ENTERPRISE_CONNECTOR_SPEC.                                                  |
| **P2**   | Creamy preview + creamy_extracts, input_sources                        | ai-workspace-temp | Align live loader with same tables/route.                                                             |
| **P2**   | lib/billing/examples.md (entitlements, usage, React examples)          | ai-workspace-temp | Copy to live docs or reference.                                                                       |
| **P2**   | Connector-contracts: SyncResult, NormalizedConnectorEventSchema        | brainstorming     | Add to live connector-contracts if missing.                                                           |
| **P2**   | Outbox options and SQL                                                 | brainstorming     | Compare with live outbox; align.                                                                      |
| **P3**   | Cron routes (outbox, insights, sync-scheduler, integrity-check)        | ai-workspace-temp | Patterns for live cron jobs.                                                                          |
| **P3**   | Neutron (promote, ingest, clear)                                       | ai-workspace-temp | Map to knowledge/content in live.                                                                     |
| **P3**   | CS routes (tam, risks, war-room), security/compliance pages            | ai-workspace-temp | Ideas for live CS and security UI.                                                                    |

---

## 4. Already in Live (no duplicate port)

- **packages/connector-utils**: handleConnectorError, withRetry, payloadHash (live has these).
- **packages/lib**: circuit-breaker, outbox, correlation (live has these).
- **Gateway**: Webhook signature verification (Stripe, HubSpot, etc.); idempotency.
- **Accelerator API**: healthScore, churnPrediction, etc. (live api-client).
- **Connectors, domain-master, accelerators packages**: Live has equivalent structure.

---

## 5. Agent workflows (don’t miss)

Product agent workflows are catalogued in **`docs/AGENT_WORKFLOWS_INDEX.md`**. When porting from old repos:

- **Brainstorm execute** (ai-workspace-temp `app/api/brainstorm/execute`) — Live does not have a separate route; brainstorm-derived actions are executed via **HITL queue → Approve → ACT /execute**. No port needed for a separate “execute” endpoint.
- **Brain Agent (analyze)** — P1: align live brainstorm schema with old (action_types, brainstorm_insights).
- **Triage** — P1: port to services (intelligence or triage) + apps/web UI.
- **Agent Colony, Twin, AI relay** — Already in live; see index.

---

## 6. References

- **Audit (high-level):** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md`
- **Best practices master:** `docs/BEST_PRACTICES_MASTER_CHECKLIST.md`
- **Single repo:** `docs/SINGLE_REPO_CONSOLIDATION.md`
- **Agent workflows index:** `docs/AGENT_WORKFLOWS_INDEX.md`

---

_Update this doc when new treasures are found or when items are ported into live. For a full list of agent workflows (product + CI) so none are missed, see `docs/AGENT_WORKFLOWS_INDEX.md`._
