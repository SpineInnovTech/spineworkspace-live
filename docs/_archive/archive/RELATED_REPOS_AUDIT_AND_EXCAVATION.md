# Deep Audit & Excavation: integratewise-ai-workspace-temp & integratewise-brainstroming

> Archive note: this audit is historical research material. Use it to understand what was extracted from retired repos, not as the contract for current runtime behavior.

**Date:** March 13, 2026  
**Purpose:** Deep audit of two related repos; excavation of specs, spine/workspace concepts, and migration patterns for use in **integratewise-live** (IntegrateWise OS production monorepo).

---

## 1. Executive Summary

| Repo                                | Role                                             | Key Finding                                                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **integratewise-ai-workspace-temp** | Earlier/parallel AI Workspace + planning surface | Next.js + Vercel; 100+ MD docs; Brainstorming Layer, V11 canonical spec, multi-department spec, Atlas Spine, AI loader; merge conflicts in root `package.json`.                    |
| **integratewise-brainstroming**     | v3.6 architecture & D1→Supabase migration        | Same CLAUDE.md structure as live; 6 services migrated to Supabase-as-SSOT; Accounts Intelligence schema; 27 SQL migrations including universal spine; ~19.7k TS/TSX files in apps. |

**Excavated value for live:** Brainstorming Layer flow, V11 LOAD→NORMALIZE→THINK→ACT loop, multi-department layers, Accounts Intelligence ↔ MuleSoft/cs spine alignment, D1-as-edge-cache pattern, universal spine schema, integration hardening. **In brainstorming only:** Connectors (MCP + OAuth, `connectors` table), **accelerators** (6 domain: health_score, churn_prediction, revenue_forecast, pipeline_velocity, nps_analysis, data_quality; package accelerators: India Accounting, Subscription, Finance, Support-Marketing, Engineering, HR), **domain-level connectors** (`packages/connectors`: ConnectorRegistry, DomainMasterConnector, 11 domains — CRM, Communication, Support, Finance, Marketing, Analytics, Productivity, Engineering, Compliance, Commerce, AI), **Knowledge-UI** (knowledge-view, knowledge-panel, knowledge-dashboard, knowledge-governance-page; services/knowledge).

---

## 2. Repo: integratewise-ai-workspace-temp

### 2.1 Structure

- **Root:** Next.js App Router at `.` (monorepo root); `app/`, `components/`, `config/`, `lib/`, `packages/`, `scripts/`, `public/`, `supabase/`.
- **Apps:** `apps/integrationwise-os/`, `apps/hub-frontend-app/`, `apps/integratewise-core-engine/`, `apps/integratewise-webhooks/`.
- **Nested clones/copies:** `integrationwise-os/`, `integrate-wise-operating-syst-2/`, `integratewise-ai-workspace/` (subdirs at root).
- **Docs:** 180+ files at root (e.g. `*_COMPLETE.md`, `*_ARCHITECTURE.md`, `SPINE_*.md`, `ATLAS_*.md`, `BRAINSTORMING_*.md`, `V11_*.md`).
- **Notable scripts:** `ai-loader-*.js`, Notion updaters, `read-notion-structure.js`, `update-notion-page*.js`.
- **Package.json:** Merge conflicts (HEAD vs `origin/this-is-the-full-system`, `origin/consolidation/*`, `origin/cursor/*`); Next 16, React 19, Radix, Supabase, Stripe, Turbo.

### 2.2 Key Documents Excavated

| Document                                | Content (excavated)                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BRAINSTORMING_LAYER_ARCHITECTURE.md** | “Second Brain”: Human↔AI (Claude/GPT/Gemini) → Slack aggregation → IntegrateWise Slack app → brainstorm_sessions → Brain Agent (/api/brainstorm/analyze) → brainstorm_insights (task, blog_post, pipeline_update, etc.) → bidirectional tool integration (HubSpot, Asana, Notion, Zendesk, GitHub, etc.). Session types: general, meeting, planning, ideation, review.                                                                                |
| **V11_CANONICAL_SPEC.md**               | LOAD→NORMALIZE→THINK→ACT→LEARN. Loader = control plane (file upload, OAuth, webhooks→tool-shaped JSON). Normalize = SPINE SSOT (Neon Postgres); 10 canonical entities (spine_accounts, spine_contacts, spine_deals, spine_tasks, spine_notes, spine_conversations, spine_events, spine_plans, spine_invoices, spine_documents). “Normalize Once. Render Anywhere.” Zero-friction onboarding; Slack optional; proactive default Suggest→Draft→Confirm. |
| **integratewise-multi-department.md**   | Same account, different departmental views (CS, Sales, Support, Finance, Product). Layers: DEPARTMENTS → USER_DEPARTMENT → ACCOUNT_DEPARTMENT → SCHEMA_FIELD_VISIBILITY → DEPARTMENT_METRICS. Department context flow: user → primary/multi dept → active department in session.                                                                                                                                                                      |
| **SPINE_ARCHITECTURE_ANALYSIS.md**      | Gaps: no packages/spine, no normalizer pipeline, no normalize-view UI; spine types in integrationwise-os and packages/types; core engine partial. Expected: processor, normalizer, validator, entity factories, field-mapper, schema-builder.                                                                                                                                                                                                         |
| **ATLAS_SPINE_TABLE_RELATIONSHIPS.md**  | Airtable-style Master Spine: MASTER_SPINE (Source Entity↔Target Entity, relationship type, workstream). 16 tables: 01_ENTITIES, 02_ACCOUNTS, 04_CONTACTS, 14_CSM_METRICS, 13_CONTRACTS, 09_DEALS, 10_INVOICES, 11_MRR, 16_BOOKINGS, 03_PROJECTS, 05_CLIENTS, 08_MILESTONES, 15_PERSONAL_FINANCE, 06_ARTIFACTS, 07_TASKS, TASKS_SPINE, CONVERSATIONS.                                                                                                  |
| **integration_hardening_spec.md**       | Data ownership (PERSONAL / TEAM / WORKSPACE / PUBLIC); user relationships (Assignee, Owner, Reporter, Watcher); connector tiers (OAuth, Webhooks, Polling); event-driven bulk; retry, caching, observability.                                                                                                                                                                                                                                         |

### 2.3 Code Excavated (integrationwise-os)

- **Spine types:** `apps/integrationwise-os/lib/types/spine-types.ts` — Task, Note, Conversation, Participant, Message, Reaction, Attachment, Plan, Invoice, Document (workspace_id, source_id, source_type, status, etc.).
- **Spine usage:** Loaders (HubSpot, Notion, Gmail, Sheets, Slack), CS views (cs-accounts-view, cs-account-detail-view, cs-contacts-view, cs-meetings-view), ai-loader (stage2-full, identity-mapper), governance, metrics (lens-kpis).
- **App routes:** `app/(app)/`, `(auth)/`, `(business)/`, `(cs)/`, `(personal)/`, plus account, admin, api, dashboard, cs, deals, insights, integrations, iq-hub, knowledge, governance, etc.

### 2.4 Issues Noted

- Unresolved merge conflicts in root `package.json`.
- Duplicate or nested copies of “integrationwise-os” at root; clarify which is canonical.
- Many “COMPLETE”/status docs; verify against actual code paths.

---

## 3. Repo: integratewise-brainstroming

### 3.1 Structure

- **Root:** Minimal (turbo, pnpm 9); no root app.
- **Apps:** `apps/web/` (Vite + React — AppShell, routes, components, lib), `apps/technical_marketing/` (technical marketing Vite app), `apps/desktop/`, `apps/mobile/`.
- **Services:** 22 Workers: gateway, cognitive-brain, spine-v2, mcp-connector, stream-gateway, knowledge, govern, act, think, loader, normalizer, workflow, iq-hub, memory-consolidator, billing, store, admin, agents, tenants, views.
- **Docs:** 100+ in `docs/` (ACCOUNTS_INTELLIGENCE_SCHEMA, ACTIONABLE_SIGNALS, BACKEND_WIRING_GUIDE, CANONICAL_ARCH_SPEC, CORE_WORKER_ROUTES, etc.).
- **SQL:** `sql-migrations/` — 27 migrations (001_supabase_schema through 027_data_migration_to_spine); `migrations/` also present.
- **Artifacts:** IntegrateWise-Complete-Architecture-v3.6.docx, IntegrateWise-v3.6-Architecture-Audit.xlsx.

### 3.2 Key Documents Excavated

| Document                                 | Content (excavated)                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CLAUDE.md**                            | Same v3.6 LOCKED narrative as live: L0→L1→L2→L3, Engine Loop, 3 Flows, 8-Stage Pipeline, Govern HARD GATE. Apps: web (Vite), marketing, desktop/mobile placeholders. Services: gateway, mcp-connector, spine-v2, cognitive-brain, knowledge, stream-gateway, govern, act, think.                                                                                                                          |
| **MIGRATION_v3.6_D1_TO_SUPABASE.md**     | Supabase = SSOT; D1 = edge cache only (idempotency, cursors, cached projections). Six services migrated: billing, store, iq-hub, workflow, memory-consolidator; govern has bindings for Phase 2. Pattern: supabaseQuery/supabaseMutate; Doppler SUPABASE_URL, SUPABASE_SERVICE_KEY.                                                                                                                       |
| **IMPLEMENTATION_SUMMARY.md**            | Payment gateway (Stripe + Razorpay), SKU/product catalog, product_skus, payment_transactions, tenant_subscriptions; billing routes and webhooks; gateway proxy routes.                                                                                                                                                                                                                                    |
| **docs/ACCOUNTS_INTELLIGENCE_SCHEMA.md** | Account-centric schema: account_master, people_team, account_people_roles; business_context, strategic_objectives; platform_health_metrics, value_streams, api_portfolio; initiatives, risk_register; engagement_log, stakeholder_outcomes, success_plan_tracker, task_manager, generated_insights. “Flow-ready” to Spine + Knowledge. Direct alignment with MuleSoft Account Success / cs spine in live. |

### 3.3 SQL Migrations Excavated

| Migration                            | Purpose                                                                                                                                                                                                                     |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **009_spine_ssot.sql**               | events + entity_type, entity_id, normalized_at; normalization_errors (DLQ); vw_sales_accounts, vw_cs_accounts; tenant enabled_modules; tenant_ai_config (BYOM); tenant_limits, tenant_usage_daily; integration_state.       |
| **026_universal_spine_schema.sql**   | Universal spine: category (personal \| csm \| business \| team), scope (owner_id, account_id, team_id, visibility), data (JSONB), relationships (JSONB). spine_tasks, spine_accounts (and more); context-optimized indexes. |
| **002_accounts_intelligence_os.sql** | Accounts Intelligence OS tables (account_master, people_team, business_context, etc.).                                                                                                                                      |
| **025_brainstorm_sessions.sql**      | Brainstorm session storage.                                                                                                                                                                                                 |
| **027_data_migration_to_spine.sql**  | Data migration into spine.                                                                                                                                                                                                  |

### 3.4 Connectors, Accelerators, Domain Connectors & Knowledge-UI (integratewise-brainstroming)

Verified present in **integratewise-brainstroming**:

#### Connectors

- **Gateway routes:** `/api/v1/connector/*` → MCP Connector (list, connect, disconnect, status, webhook, mcp/session, mcp/memory). `/api/v1/connectors/:provider/authorize`, `callback`, `status`, `disconnect`, `list` → Tenants service (OAuth).
- **DB:** `connectors` table (packages/supabase/migrations/001_core_schema.sql); `sql-migrations/006_connector_robustness.sql`, `027_create_connectors_table.sql`, `044_connectors_tenant_id.sql`.
- **Frontend:** `apps/web/src/lib/api-client.ts` — `connector` object (list, listStatuses, authorize, callback, connect, disconnect, status, webhook); `connectors-page.tsx` (admin).
- **Docs:** `docs/CONNECTORS.md` (CRM, Billing, Communication, AI, Storage inventory); `docs/CONNECTOR_LIMITS.md`.

#### Accelerators

- **Domain accelerators (6):** health_score, churn_prediction, revenue_forecast, pipeline_velocity, nps_analysis, data_quality. API: `/api/v1/intelligence/accelerator/{slug}` (health-score, churn-prediction, revenue-forecast, pipeline-velocity, nps-analysis, data-quality).
- **Frontend:** `apps/web/src/components/accelerators/accelerator-panel.tsx`, `accelerator-card.tsx`; `use-accelerator.ts` hook with typed hooks (useHealthScore, useChurnPrediction, etc.). `DOMAIN_ACCELERATORS` map: customer_success, sales, revops, salesops, marketing, bizops, finance, product_engineering, service, procurement, it_admin, personal.
- **Package accelerators (pre-built workflows):** `packages/connectors/src/accelerators/` — IndiaAccountingAccelerator, SubscriptionMetricsAccelerator, FinanceAccelerator, SupportMarketingAccelerator, EngineeringAccelerator, HRAccelerator.
- **Normalizer:** `services/normalizer/src/normalizer-accelerator.ts`; queue `integratewise-accelerator-trigger`.
- **Billing:** Docs reference SKUs IW-ACC-CSM, IW-ACC-SALES, IW-ACC-REVOPS, IW-ACC-MKTG (accelerator add-ons).

#### Domain-level connectors

- **`packages/connectors`:** Domain Master pattern — one master per domain, credential vault, primary provider, health checks.
- **ConnectorRegistry** (`domain-master/connector-registry.ts`): Singleton; `registerDomain()`, `getDomain<T>()`, `configure(domain, providerId, config)`, `healthCheckAll()`, `getHealthReport()`, `exportAllConfigs` / `importAllConfigs`, `onConfigChange`.
- **DomainMasterConnector** (`domain-master/domain-master-connector.ts`): Abstract base — `domain`, `domainName`, `supportedProviders`; `configureProvider`, `getProvider<T>()`, `getPrimary<T>()`, `testAllConnections`, `getHealthSummary`.
- **Registered domains** (`domain-master/domains/index.ts`): CRM, Communication, Support, Finance, Marketing, Analytics, Productivity, Engineering, Compliance, Commerce, AI. Per-domain files: `crm.ts` (e.g. Salesforce, HubSpot), `communication.ts`, `support.ts`, `finance.ts`, `marketing.ts`, `analytics.ts`, `productivity.ts`, `engineering.ts`, `compliance.ts`, `commerce.ts`, `ai.ts`.
- **Provider-level connectors** (under packages/connectors): accounting (zoho-books, stripe, quickbooks), crm (hubspot, salesforce), project-management (github, jira, linear, asana), ecommerce (shopify), compliance (gst-portal, indiafilings).

#### Knowledge-UI

- **Components:** `apps/web/src/components/views/knowledge-view.tsx` — Knowledge Base Management (UnifiedPageTemplate, playbooks/guides/reference, mock then API). `apps/web/src/components/os/knowledge-panel.tsx` — slide-out panel, `/api/documents`. `apps/web/src/components/personal/knowledge/personal-knowledge-view.tsx`. `apps/web/src/components/views/knowledge-dashboard.tsx`. `apps/web/src/components/admin/pages/knowledge-governance-page.tsx`.
- **Backend:** `services/knowledge`; docs reference Knowledge Space, KnowledgeUI at `components/knowledge/`, `docs/KNOWLEDGE_WORKER_ROUTES.md`.
- **SQL:** `sql-migrations/010_knowledge_storage.sql`, `022_day2_semantic_knowledge.sql`.
- **Docs:** INFRASTRUCTURE_MAPPING.md — “Knowledge Space | components/knowledge/ | ✅”; “KnowledgeUI | components/knowledge/ | ✅”; “knowledge | services/knowledge/ | KnowledgeUI”.

### 3.5 Service List (for alignment with live)

- gateway, cognitive-brain, spine-v2, mcp-connector, stream-gateway, knowledge, govern, act, think, loader, normalizer, workflow, iq-hub, memory-consolidator, billing, store, admin, agents, tenants, views.

---

## 4. Excavation Summary: What to Reuse in integratewise-live

### 4.1 Concepts Already Aligned in Live

- L0→L1→L2→L3, Engine Loop, Govern as HARD GATE (CLAUDE.md, AGENTS.md).
- Spine as SSOT; industry × department spine router; tenant_spine_config; MuleSoft Account Success / cs spine (docs/architecture/MULESOFT_ACCOUNT_SUCCESS_SPINE.md, supabase migrations).
- 12 departments happy path, CTX\_\* context, domain shells (HAPPY_PATH_WIRING_12_DEPARTMENTS.md).
- Supabase as primary DB; Cloudflare for edge/ops (live uses Cloudflare connected to GitHub; no Doppler for deploy).

### 4.2 Ideas to Pull From ai-workspace-temp

- **Brainstorming Layer:** Explicit flow (AI chats → Slack → brainstorm_sessions → analyze → insights → tools). Live has `/api/v1/brainstorm` → cognitive-brain; consider documenting or extending session types and bidirectional tool list.
- **V11 “Loader as control plane”:** Single intake/triage/routing; aligns with live pipeline + connector flow; no code copy needed, concept only.
- **Multi-department layers:** USER_DEPARTMENT, ACCOUNT_DEPARTMENT, SCHEMA_FIELD_VISIBILITY — useful for future RBAC/visibility; live has role-domain modules; consider schema_field_visibility for per-field access.
- **Integration hardening:** Data ownership (PERSONAL/TEAM/WORKSPACE), connector tiers, event-driven bulk — reference in BEST_PRACTICES_IMPLEMENTATION.md or event-queue checklist.
- **Atlas-style relationship registry:** MASTER_SPINE link table (source_entity, target_entity, relationship_type) — optional future spine relationship graph.

### 4.3 Ideas to Pull From brainstorming

- **Connectors, accelerators, domain connectors, Knowledge-UI:** Brainstorming has full wiring: connector OAuth + MCP routes, `connectors` table; 6 domain accelerator APIs + AcceleratorPanel/DOMAIN_ACCELERATORS + useAccelerator hooks; `packages/connectors` with ConnectorRegistry + DomainMasterConnector + 11 domain masters (CRM, Communication, Support, Finance, Marketing, Analytics, Productivity, Engineering, Compliance, Commerce, AI); Knowledge-UI (knowledge-view, knowledge-panel, knowledge-dashboard, knowledge-governance). Compare with live’s `packages/connectors`, gateway connector routes, intelligence/accelerator routes, and knowledge service/UI; port or align patterns as needed.
- **D1 as edge cache only:** Already stated in brainstorming migration; live uses Supabase as DB and Cloudflare D1 for ops/analytics where applicable; keep pattern explicit in deployment docs.
- **supabaseQuery / supabaseMutate pattern:** Standardize in Workers that talk to Supabase (live gateway and downstream Workers).
- **Universal spine schema (026):** category + scope + data + relationships; live spine tables are entity-specific; consider a unified pattern for new entities or a view layer.
- **Accounts Intelligence schema:** Already mirrored in live as cs.\* + spine.account Account_Master detail (see MULESOFT_ACCOUNT_SUCCESS_SPINE.md and supabase migrations 20260313100000, 20260313200000).
- **009_spine_ssot:** normalization_errors (DLQ), department views (vw_sales_accounts, vw_cs_accounts), tenant_ai_config (BYOM), tenant_limits/usage_daily — adopt or adapt in live migrations if not already present.

### 4.4 Doc References to Add in Live

- In PRODUCT_ARCHITECTURE_FROM_CODE.md or REPO_STRUCTURE.md: “Related repos: **integratewise-ai-workspace-temp** (planning, V11 spec, Brainstorming Layer, multi-department spec); **integratewise-brainstroming** (v3.6 migration, D1→Supabase, Accounts Intelligence schema, universal spine SQL). Use for reference only; code and schema truth is in integratewise-live.”

---

## 5. File and Scale Summary

| Repo                            | ~MD (root/docs) | ~TS/TSX | Apps                  | Services                | SQL migrations                      |
| ------------------------------- | --------------- | ------- | --------------------- | ----------------------- | ----------------------------------- |
| integratewise-ai-workspace-temp | 180+ root       | ~1,019  | 4 + root Next         | 0 (webhooks in apps)    | Under apps/integrationwise-os       |
| integratewise-brainstroming     | 100+ docs       | ~19,701 | 4                     | 22                      | 27 (sql-migrations)                 |
| integratewise-live              | —               | —       | web, dev-portal, etc. | gateway, spine-v2, etc. | supabase/migrations, sql-migrations |

---

## 6. Recommendations

1. **Resolve ai-workspace-temp:** Fix root `package.json` merge conflicts; treat repo as read-only reference or archive; avoid copying large blocks of code — extract concepts only.
2. **Treat brainstorming as v3.6 migration source:** Keep MIGRATION_v3.6_D1_TO_SUPABASE.md and ACCOUNTS_INTELLIGENCE_SCHEMA as references; live already has Supabase as DB and cs + Account_Master spine.
3. **Document “Related Repos”** in live (e.g. REPO_STRUCTURE.md or PRODUCT_ARCHITECTURE_FROM_CODE.md) with pointers and “excavation” summary.
4. **Optional:** Add normalization_errors (DLQ) and tenant_limits/usage_daily/tenant_ai_config from brainstorming 009 if not already in live.
5. **Optional:** Add a short “Brainstorming Layer” subsection under cognitive/brainstorm in live docs, referencing ai-workspace-temp flow for product context.

---

## 7. Code Standards Comparison

For a **code standards and quality comparison** (lint, typecheck, test, CI, pre-commit, Cursor rules, best practices) across integratewise-live, integratewise-ai-workspace-temp, and integratewise-brainstroming, see **`docs/CODE_STANDARDS_COMPARISON_REPOS.md`**. It lists what is missing or weaker in each repo and gives recommendations.

For a **micro-level treasure excavation** (every file/pattern worth porting or referencing), see **`docs/TREASURE_EXCAVATION_MICRO.md`**. It lists paths, one-line descriptions, and port vs reference recommendations so nothing valuable is missed.

---

_This audit and excavation report is in integratewise-live; it does not modify integratewise-ai-workspace-temp or integratewise-brainstroming._
