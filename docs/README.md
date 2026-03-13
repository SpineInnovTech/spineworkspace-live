# IntegrateWise OS — Documentation

Documentation is **derived from the codebase**. When in doubt, treat these as the source of truth:

- **Structure & architecture:** `CLAUDE.md` (repo root) + this folder
- **API routes:** `docs/API_ROUTES.md` ← generated from `services/gateway/src/index.ts`
- **Getting started:** `docs/GETTING_STARTED.md` ← from `package.json` and repo scripts
- **Architecture one-pager:** `docs/ARCHITECTURE.md` ← from CLAUDE.md and code layout

## What’s in this folder

**One-page index** for implementation, verification, and cross-repo: [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md).

**Consolidated work review (recent pass):** [CONSOLIDATED_WORK_REVIEW.md](CONSOLIDATED_WORK_REVIEW.md) — Intelligence/BFF wiring, orphan audit, analytics gating, data-leak audit, P0/P1 app excellence, doc alignment; status and follow-ups.

| Doc | Source (code) | Purpose |
|-----|----------------|---------|
| [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md) | All implementation/verification/cross-repo | **Single entry** — from **first exploration of 2 repos** (audit → treasure → standards → single repo) through live timelines (Dec 15–19 OS, Feb 21–23 Knowledge UI), verification (paywall, admin, tenant, user), BYOM/templates, webhooks/Slack, best practices; links to each detail doc |
| [REPO_STRUCTURE.md](REPO_STRUCTURE.md) | Repo layout | **Single source of truth for repo organization** — apps, services, packages, where to put new code, what to avoid |
| [WORKSPACE_AUDIT_ORPHANS.md](WORKSPACE_AUDIT_ORPHANS.md) | Audit | **Orphan and legacy audit** — backup paths (src.bak), unreferenced packages, orphan files, broken doc links |
| [DATA_LEAK_AUDIT_LAYERS.md](DATA_LEAK_AUDIT_LAYERS.md) | Audit | **Data leak audit** — no data leaks between layers or tenants; tenant isolation, truth boundary (Flow C), spine write path |
| [API_ROUTES.md](API_ROUTES.md) | `services/gateway/src/index.ts` `ROUTES` | Route prefix → Worker binding |
| [GETTING_STARTED.md](GETTING_STARTED.md) | `package.json`, `pnpm-workspace.yaml`, CLAUDE.md | Install, dev, build, deploy |
| [CI_CD_DEPLOYMENT.md](CI_CD_DEPLOYMENT.md) | `.github/workflows/*.yml` | CI and auto deployment on push (frontend, workers, landing); required secrets |
| [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) | Vision, 12×11, phases | Product blueprint: vision, model, engine loop, phases, outcomes |
| [FEATURE_LIST.md](FEATURE_LIST.md) | Layers, flows, domains | Feature list by L0–L3, flows A/B/C, governance |
| [PRODUCT_ARCHITECTURE.md](PRODUCT_ARCHITECTURE.md) | Layers, spine, flows | One-page product architecture; detail in PRODUCT_ARCHITECTURE_FROM_CODE |
| [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md) | Connectors, ENTERPRISE_CONNECTOR_SPEC | Integrations catalog by department/category; spine mapping, MVP list |
| [ARCHITECTURE.md](ARCHITECTURE.md) | CLAUDE.md, `apps/`, `services/`, `packages/` | Layers, engine loop, key paths |
| [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md) | Connector plan, Spine mapping | Enterprise connectors by dept/industry, profiles, top-30 MVP, onboarding, pipeline order, architecture corrections |
| [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md) | Schema discovery, 12×11 | **Schema discovery** (tool/source schema reading, BYOT) vs MuleSoft Traits/Resource Types; canonical **12 Departments × 11 Industries**; Resource Types (Industry) + Traits (Department). |
| [DEV_PORTAL_AND_GLOWING_PANCAKE.md](DEV_PORTAL_AND_GLOWING_PANCAKE.md) | `apps/dev-portal/` | Ops Portal (optional) — internal ops dashboard; MCP/Python code; not required for current phase |
| [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md) | `apps/web/.../onboarding-flow.tsx`, BFF `initializeWorkspace` | L0 Onboarding: 7 steps → API → tenant_spine_config → Workspace (first domain, nav) |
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

## Reference schemas

| Doc | Purpose |
|-----|---------|
| [reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql](reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql) | **CSM Account Management** PostgreSQL schema (n8n-driven): accounts, metrics_history, initiatives, risks, automation_rules, sync_log, workflow_variables, notifications_queue, renewal_pipeline, views. Reference only (not run as migration). |
| [reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md](reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md) | Mapping from CSM reference schema to IntegrateWise Spine / account_master / csm_account_master / spine_accounts. |

## Repo root references

- **CLAUDE.md** — Agent navigation, codebase structure, quick start, auth headers
- **AGENTS.md** — Cursor/agent instructions, monorepo and run commands
- **docs/REPO_STRUCTURE.md** — Where things live and where to put new code (keep repo organized)

---

*Keep docs in sync with code. Prefer updating code and CLAUDE.md; regenerate or edit these docs when routes or structure change. For **where to put new code** and **repo layout**, use `docs/REPO_STRUCTURE.md`.*
