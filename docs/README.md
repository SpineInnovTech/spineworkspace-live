# IntegrateWise OS — Documentation

Documentation is **derived from the codebase**. When in doubt, treat these as the source of truth:

- **Structure & architecture:** `CLAUDE.md` (repo root) + this folder
- **Technical reference:** [TECHNICAL_DOCUMENT.md](TECHNICAL_DOCUMENT.md) — terminology, architecture summary, code paths, API pointer, document index
- **Glossary:** [GLOSSARY_INDEX.md](GLOSSARY_INDEX.md) — single index of all terms and abbreviations (A–Z + headers + layer quick ref)
- **Brand:** [PRODUCT_BRAND_COLOR_GUIDE.md](PRODUCT_BRAND_COLOR_GUIDE.md) — **only** source for product colors and logos; no other palettes or marks
- **API routes:** `docs/API_ROUTES.md` ← generated from `services/gateway/src/index.ts`
- **Getting started:** `docs/GETTING_STARTED.md` ← from `package.json` and repo scripts
- **Architecture:** `docs/architecture/` — all architecture docs; index: [architecture/SYSTEM_ARCHITECTURE_INDEX.md](architecture/SYSTEM_ARCHITECTURE_INDEX.md); one-pager: [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md)

## What’s in this folder

**Architecture (grouped):** All architecture docs in [architecture/](architecture/). Entry: [architecture/SYSTEM_ARCHITECTURE_INDEX.md](architecture/SYSTEM_ARCHITECTURE_INDEX.md). **First hardening sequence:** [architecture/FIRST_HARDENING_SCOPE.md](architecture/FIRST_HARDENING_SCOPE.md) (MuleSoft Account Success → IntegrateWise Business Ops → Automotive → SGA Automobiles). **Consolidated plan (24 items):** [architecture/CONSOLIDATED_HARDENING_PLAN.md](architecture/CONSOLIDATED_HARDENING_PLAN.md). **Wiring execution order:** [architecture/WIRING_ROADMAP.md](architecture/WIRING_ROADMAP.md) (connector path → Phase 1 [5 deps → 12] → Flow B → Initial Sync → full wiring). **Single sources:** Connector Catalog Plan = [architecture/CONNECTOR_CATALOG_PLAN.md](architecture/CONNECTOR_CATALOG_PLAN.md) only. Sequence & data flow = [architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md) only.

**One-page index** for implementation, verification, and cross-repo: [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md).

**Agent work — consolidated todo (final table):** [CONSOLIDATED_AGENT_TODO.md](CONSOLIDATED_AGENT_TODO.md) — **single table:** each todo/suggested item, present status, pending action (delivered work, Phase 0, A–E hardening, AGENTS next-phase, 12 depts, 11 industries). Replaces/consolidates CONSOLIDATED_HARDENING_PLAN, DESIGN_SOURCES, HARDENING_AND_WIRING status, session deliverables.

**Consolidated work review (recent pass):** [CONSOLIDATED_WORK_REVIEW.md](CONSOLIDATED_WORK_REVIEW.md) — Intelligence/BFF wiring, orphan audit, analytics gating, data-leak audit, P0/P1 app excellence, doc alignment; status and follow-ups.

| Doc | Source (code) | Purpose |
|-----|----------------|---------|
| [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md) | All implementation/verification/cross-repo | **Single entry** — from **first exploration of 2 repos** (audit → treasure → standards → single repo) through live timelines (Dec 15–19 OS, Feb 21–23 Knowledge UI), verification (paywall, admin, tenant, user), BYOM/templates, webhooks/Slack, best practices; links to each detail doc |
| [AGENT_WORK_CONSOLIDATED_TABLE.md](AGENT_WORK_CONSOLIDATED_TABLE.md) | AGENTS.md, DONE_AND_PENDING, CONSOLIDATED_* , WIRING_ROADMAP, DESIGN_SOURCES, BEST_PRACTICES, EXPLORATION_GAPS | **Single table** — every agent todo/suggested item, present status, pending action; next-phase priorities, 24-item hardening, wiring roadmap, 12 departments, CI/quality, best practices, exploration gaps; recommended execution order |
| [REPO_STRUCTURE.md](REPO_STRUCTURE.md) | Repo layout | **Single source of truth for repo organization** — apps, services, packages, where to put new code, what to avoid |
| [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md) | Infra | **Single source of truth for infrastructure** — canonical stack (Supabase + Cloudflare); Neon = legacy/exploration only; avoid confusion from multiple providers |
| [NEON_TO_SUPABASE_MIGRATION.md](NEON_TO_SUPABASE_MIGRATION.md) | Migration | **Neon → Supabase one-way migration** — scope, order (harden from Neon, then cutover), codebase alignment, checklist; final state = everything in Supabase |
| [SOLO_FOUNDER_BEST_PRACTICES.md](SOLO_FOUNDER_BEST_PRACTICES.md) | Ops | **Best practices for a solo founder** — one stack, one journey, one truth; scope, code quality, deploy, product, energy |
image.png| [EXPLORATION_AND_CONSOLIDATION_STATE.md](EXPLORATION_AND_CONSOLIDATION_STATE.md) | State | **Exploratory mode** — single connected workspace; already explored (ai-workspace, brainstorming); next: harden UI directly (Spine-based), Neon→Supabase migration |
| [AGENT_WORK_CONSOLIDATED_TABLE.md](AGENT_WORK_CONSOLIDATED_TABLE.md) | Agent work | **Consolidated final table** — every todo/suggested item, present status, pending action (exploration, migration, wiring, next-phase, hardening, best practices, audit, Slack, CI, security) |
| [Work_Pending items.md](Work_Pending%20items.md) | Agent work | **Pending items** — summaries and findings; focused view of pending work by area; refs AGENT_WORK_CONSOLIDATED_TABLE |
| [Work_Cursor_Request_ID.md](Work_Cursor_Request_ID.md) | Session | **Summaries and findings** — rename to Work_&lt;your-id&gt;.md; high-level summaries (done/in progress/pending) and key findings from consolidated agent work |
| [BUSINESS_USER_NAV_AND_SCHEMA.md](BUSINESS_USER_NAV_AND_SCHEMA.md) | Reference | **Business User (CS/Account Success)** — nav sections (§2a from screenshots, §2b from code), details per view, robust schema (CUSTOMER_SUCCESS entity_types + priority_fields, cs.\* tables, CSM_TABLE_REGISTRY); use to compare with product screenshots |
| [MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md](architecture/MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md) | Strategy | **Primary focus:** MuleSoft CS + Business Users’ dashboards; extend same excellence to full CSM and TAM markets; references Account Success shell and schema |
| [LEGACY_NEON_AND_DB_EXPLORATION.md](LEGACY_NEON_AND_DB_EXPLORATION.md) | Reference | **Legacy Neon & Supabase** — explore previous canonical Neon DB for assets; reconcile with Supabase / second Supabase account; runbook tables, V11 entities, env vars |
| [WORKSPACE_AUDIT_ORPHANS.md](WORKSPACE_AUDIT_ORPHANS.md) | Audit | **Orphan and legacy audit** — backup paths (src.bak), unreferenced packages, orphan files, broken doc links |
| [architecture/DATA_LEAK_AUDIT_LAYERS.md](architecture/DATA_LEAK_AUDIT_LAYERS.md) | Audit | **Data leak audit** — no data leaks between layers or tenants; tenant isolation, truth boundary (Flow C), spine write path |
| [API_ROUTES.md](API_ROUTES.md) | `services/gateway/src/index.ts` `ROUTES` | Route prefix → Worker binding |
| [GETTING_STARTED.md](GETTING_STARTED.md) | `package.json`, `pnpm-workspace.yaml`, CLAUDE.md | Install, dev, build, deploy |
| [INSTRUCTION_MANUAL.md](INSTRUCTION_MANUAL.md) | Local dev, env, Cursor | **Follow this** — one-time setup, env wiring, run local dev, git hooks, Cursor workspace |
| [CURSOR_AND_ENVIRONMENTS.md](CURSOR_AND_ENVIRONMENTS.md) | Cursor + env wiring | **Cursor and connecting environments** — prior Cursor work, local/staging/production, Cursor ↔ Cloudflare ↔ Supabase |
| [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md) | .env.example, sync script | Local env vars — one .env, Cursor Secrets, sync to web + Workers |
| [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md) | Cloudflare Dashboard | **Production deploy** — Cloudflare only (no GitHub Actions). Pages env + Worker secrets; what to set where. |
| [SECRETS_STORE_SETUP.md](SECRETS_STORE_SETUP.md) | Cloudflare Secrets Store | **Single source for Workers** — create all secrets in Secrets Store once; Workers bind via wrangler; Pages uses same values in Dashboard. |
| [CLOUDFLARE_ENV_AND_E2E_ALIGNMENT.md](CLOUDFLARE_ENV_AND_E2E_ALIGNMENT.md) | Cloudflare + flow docs | **Cloudflare env and E2E** — connect (MCP or env); checklist for Pages, Secrets Store, Workers, bindings; alignment with FULL_DATA_FLOW_SPEC, FULL_DATA_FLOW_FROM_LANDING, FLOW_C. |
| [CUSTOM_DOMAINS_CLOUDFLARE.md](CUSTOM_DOMAINS_CLOUDFLARE.md) | Cloudflare DNS + Pages/Workers | **app.integratewise.ai** and **integratewise.ai** — where to attach custom domains (Pages project, Workers routes), SSL. |
| [WORKERS_OBSERVABILITY_OTLP.md](WORKERS_OBSERVABILITY_OTLP.md) | wrangler.toml, Dashboard | **Workers observability** — traces and logs, OTLP export (Honeycomb, Grafana, Sentry, Axiom), sampling, early-startup Sentry. |
| [SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md](SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md) | Supabase + Cloudflare | **Binding map** — Supabase = primary DB, Cloudflare = ops; queues, DLQ, reprocessing, file/docs, pgvector, AI sessions, long-running workflows; linking via Secrets Store + deploy. |
| [INTEGRATEWISE_WEBHOOKS_EXPLORATION.md](INTEGRATEWISE_WEBHOOKS_EXPLORATION.md) | ai-workspace-temp app | **integratewise-webhooks Worker** — where it lives, bindings and secrets (already connected to Cloudflare); how to align with live and Secrets Store. |
| [CURSOR_WORKSPACE_SETUP.md](CURSOR_WORKSPACE_SETUP.md) | .vscode/mcp.json, .cursor/mcp.json | Application builder + MCP for entire Cursor workspace |
| [CURSOR_DEVELOPMENT_BEST_PRACTICES.md](CURSOR_DEVELOPMENT_BEST_PRACTICES.md) | Hooks, rules, skills, subagents, commands | Hooks, Docs, Rules, Skills, Subagents, Commands, MCP — Cursor dev best practices |
| [CI_CD_DEPLOYMENT.md](CI_CD_DEPLOYMENT.md) | Deploy model, optional workflows | Deploy = Cloudflare only (Pages + Workers connected to GitHub); secrets in Cloudflare. Optional: GitHub Actions for CI. See [SECRETS_CHECKLIST.md](SECRETS_CHECKLIST.md). |
| [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) | Vision, 12×11, phases | Product blueprint: vision, model, engine loop, phases, outcomes |
| [TECHNICAL_DOCUMENT.md](TECHNICAL_DOCUMENT.md) | Code + architecture | **Technical reference** — terminology, architecture summary, key code paths, API pointer, full doc index |
| [GLOSSARY_INDEX.md](GLOSSARY_INDEX.md) | Docs + code | **Glossary** — single index of all terms and terminology (A–Z, auth headers, layer quick ref); links to defining docs |
| [INTEGRATEWISE_PORTFOLIO.md](INTEGRATEWISE_PORTFOLIO.md) | Company, founder | **Official portfolio** — company overview, problem/solution, architecture, core loop, founder profile, target users, competitive positioning; terminology table + Spine-as-moat rationale |
| [FEATURE_LIST.md](FEATURE_LIST.md) | Layers, flows, domains | Feature list by L0–L3, flows A/B/C, governance |
| [architecture/PRODUCT_ARCHITECTURE.md](architecture/PRODUCT_ARCHITECTURE.md) | Layers, spine, flows | One-page product architecture; detail in PRODUCT_ARCHITECTURE_FROM_CODE |
| [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md) | Connectors, ENTERPRISE_CONNECTOR_SPEC | Integrations catalog by department/category; spine mapping, MVP list |
| [DEV_PORTAL_AND_GLOWING_PANCAKE.md](DEV_PORTAL_AND_GLOWING_PANCAKE.md) | `apps/dev-portal/` | Ops Portal (optional) — internal ops dashboard; MCP/Python code; not required for current phase |
| [FULL_DATA_FLOW_FROM_LANDING.md](FULL_DATA_FLOW_FROM_LANDING.md) | App.tsx, routing, flows | **Full journey** — landing pages → auth → onboarding → workspace → Flow A/B/C → cognitive loop |
| [WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md](WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md) | New Folder With Items | **Work ordered for flow** — session work from docs/New Folder With Items aligned by flow stage; ordered pickup list and wiring checklist. |
| [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md) | `apps/web/.../onboarding-flow.tsx`, BFF `initializeWorkspace` | L0 Onboarding: 7 steps → API → tenant_spine_config → Workspace (first domain, nav) |
| [ONBOARDING_DESIGN_ALIGNMENT.md](ONBOARDING_DESIGN_ALIGNMENT.md) | Figma design (node 1-2), L0 four-stage spec | Design alignment: Figma / L0 four stages vs current 7 steps; gaps (Entry + AI Insights, AI Loader Demo, Context Selection) and recommended sequence |
| [ONBOARDING_QUESTIONS_CHECK.md](ONBOARDING_QUESTIONS_CHECK.md) | Onboarding UI + BFF | Onboarding questions, payload, and backend usage |
| [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md) | External repos | Deep audit + excavation of integratewise-ai-workspace-temp and integratewise-brainstroming (specs, spine, migration patterns) |
| [COMMIT_SCAN_RELATED_REPOS.md](COMMIT_SCAN_RELATED_REPOS.md) | External repos | **One-time commit scan** — integratewise-os, integratewise-ai-workspace-monorepo, agents-starter-archive, hub-controller (authors, dates, themes) |
| [EXPLORATION_EXCAVATION_AUDIT_GAPS.md](EXPLORATION_EXCAVATION_AUDIT_GAPS.md) | Cross-repo | **What we may have missed** — repos only commit-scanned, under-sampled areas, verification gaps, P0–P3 follow-through, suggested next steps |
| [CODE_STANDARDS_COMPARISON_REPOS.md](CODE_STANDARDS_COMPARISON_REPOS.md) | Cross-repo | Code standards & quality comparison: live vs ai-workspace-temp vs brainstorming (lint, typecheck, CI, Cursor rules, gaps) |
| [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md) | Policy | Live is the single repo; cherry-picks and complete wire (connectors, accelerators, knowledge-ui, standards) documented here |
| [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md) | Plan | **Bringing excavated assets into live** — together (no separate app); destination map (web, services, packages); P0→P1→P2→P3 migration order |
| [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md) | Cross-repo | Micro-level treasure map: every valuable asset in ai-workspace-temp and brainstorming (paths, one-liners, port vs reference) |
| [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md) | Gateway, Loader | Webhook signature verification, 20+ connector endpoints, Slack app as connection layer for AIs/tools/connectors |
| [SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md](SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md) | Plan | **Slack as hub:** one Slack app replacing/supplementing many connectors; Slack Workflow Builder + our APIs; connectivity by department; implementation phases. |
| [VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md](VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md) | Billing, Admin, Tenants | **Verification** of paywall gates, Admin, Tenant, and user creation/auto-assignment (live + checklist for old repos) |
| [BYOM_AND_TEMPLATES.md](BYOM_AND_TEMPLATES.md) | Spine, Think, Knowledge | **BYOM** (tenant_ai_config, Bring Your Own Model) and **templates/BYOT** (templates table, Bring Your Own Templates); what’s implemented vs wired |
| [KNOWLEDGE_UI_IMPLEMENTATION.md](KNOWLEDGE_UI_IMPLEMENTATION.md) | Knowledge, apps/web, knowledge-bank-ui | **Knowledge UI** scope, where it's implemented in live, and **Feb 21–23 implementation** reference + verification checklist |
| [INTEGRATEWISE_OS_IMPLEMENTATION.md](INTEGRATEWISE_OS_IMPLEMENTATION.md) | Repo-wide | **IntegrateWise OS** scope (L0–L3, pipeline, workspace, governance), where it's implemented in live, and **Dec 15–19 implementation** reference + verification checklist |
| [BEST_PRACTICES_MASTER_CHECKLIST.md](BEST_PRACTICES_MASTER_CHECKLIST.md) | Practices | **Single checklist** for polling, queues, cache, object store, persistence, logging, observability, reprocessing, DLQ, webhook security, flow control, billing, release control, and code quality |
| [BEST_PRACTICES_IMPLEMENTATION.md](BEST_PRACTICES_IMPLEMENTATION.md) | Guardrails | Guardrails, integration, security, observability, queues, DLQ, logging (detailed) |
| [EVENT_DRIVEN_QUEUE_CHECKLIST.md](EVENT_DRIVEN_QUEUE_CHECKLIST.md) | Queues | Event-driven and queue checklist with IntegrateWise implementation map |
| [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md) | Agent workflows | **Index** of all agent workflows (Colony, Twin, Brainstorm, HITL, AI relay, Triage, Python/n8n, CI) so none are missed |
| [TRIAGE_SERVICE.md](TRIAGE_SERVICE.md) | Triage | **Triage service** — Slack bot → Cloudflare AI; Knowledge `/v1/triage/*`, api-client, TriageView (Support/BizOps). |
| [AGENTS_AND_WORKFLOWS_EFFICIENT_BUSINESS_OPS.md](AGENTS_AND_WORKFLOWS_EFFICIENT_BUSINESS_OPS.md) | Business ops | **Agents and workflows for efficient business ops** — BizOps, RevOps, cross-dept; which agents/workflows serve them; Spine config; accelerators; workflow ideas |

## Reference schemas and assets

| Doc / asset | Purpose |
|-------------|---------|
| [reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql](reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql) | **CSM Account Management** PostgreSQL schema (n8n-driven): accounts, metrics_history, initiatives, risks, automation_rules, sync_log, workflow_variables, notifications_queue, renewal_pipeline, views. Reference only (not run as migration). |
| [reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md](reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md) | Mapping from CSM reference schema to IntegrateWise Spine / account_master / csm_account_master / spine_accounts. |
| [ref_01.png](ref_01.png) | **Strategic Hub** — Business goals, values, tools, ROI mapping. Reference for goals-and-metrics-tracking principle: product owner (our company or client) must be able to measure goals and metrics for whatever is delivered (website tracking, tools, service, product). See [INTEGRATEWISE_PORTFOLIO.md](INTEGRATEWISE_PORTFOLIO.md) §1.11; hard rules Rule 14. |

## Repo root references

- **CLAUDE.md** — Agent navigation, codebase structure, quick start, auth headers
- **AGENTS.md** — Cursor/agent instructions, monorepo and run commands
- **docs/REPO_STRUCTURE.md** — Where things live and where to put new code (keep repo organized)

---

*Keep docs in sync with code. Prefer updating code and CLAUDE.md; regenerate or edit these docs when routes or structure change. For **where to put new code** and **repo layout**, use `docs/REPO_STRUCTURE.md`.*
