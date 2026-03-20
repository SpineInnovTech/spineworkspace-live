# Consolidated Implementation & Verification Reference

> Archive note: this is a historical consolidation log. It is useful for understanding how legacy repo exploration fed the live monorepo, but it is not the primary source for current architecture decisions.

For current product guidance, start with [README.md](README.md), [TECHNICAL_DOCUMENT.md](TECHNICAL_DOCUMENT.md), and the docs under [architecture/](architecture/).

---

## Table of contents

| Section         | Topic                                                                                                                   | Detail doc                                                                                                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Recent work** | **§17 Flow C + Replan** (link_knowledge_ui, approval gate, two spaces, Think→actions, Strategic Hub, Twin; REPLAN_TODO) | [REPLAN_TODO.md](REPLAN_TODO.md), [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md) §17                                                                                                               |
| **Recent work** | **Consolidated work review** (Intelligence/BFF, audits, P0/P1 hardening, doc alignment)                                 | [CONSOLIDATED_WORK_REVIEW.md](CONSOLIDATED_WORK_REVIEW.md)                                                                                                                                           |
| **Phases**      | **Execution phases** (wiring alignment)                                                                                 | [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § Phases; [AGENTS.md](../AGENTS.md) next-phase priorities                                                                                         |
| **0**           | **Historical repo exploration** (audit & excavation)                                                                    | [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md)                                                                                                                       |
| 0b              | **Historical gap review** (what the legacy audits may have missed)                                                      | [EXPLORATION_EXCAVATION_AUDIT_GAPS.md](EXPLORATION_EXCAVATION_AUDIT_GAPS.md)                                                                                                                         |
| 1               | Historical consolidation chain (treasure, standards, single repo policy)                                                | [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md), [CODE_STANDARDS_COMPARISON_REPOS.md](CODE_STANDARDS_COMPARISON_REPOS.md), [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md) |
| 1b              | **Plan: bringing assets into live** (together, not separate)                                                            | [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md)                                                                                                                                                   |
| 2               | Implementation timelines in live (Dec 15–19, Feb 21–23)                                                                 | [INTEGRATEWISE_OS_IMPLEMENTATION.md](INTEGRATEWISE_OS_IMPLEMENTATION.md), [KNOWLEDGE_UI_IMPLEMENTATION.md](KNOWLEDGE_UI_IMPLEMENTATION.md)                                                           |
| 3               | Verification (paywall, admin, tenant, user)                                                                             | [VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md](VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md)                                                                                                               |
| 4               | BYOM & templates (BYOT)                                                                                                 | [BYOM_AND_TEMPLATES.md](BYOM_AND_TEMPLATES.md)                                                                                                                                                       |
| 5               | Webhooks & Slack app                                                                                                    | [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md)                                                                                                                                               |
| 6               | Best practices & queues                                                                                                 | [BEST_PRACTICES_MASTER_CHECKLIST.md](BEST_PRACTICES_MASTER_CHECKLIST.md), [EVENT_DRIVEN_QUEUE_CHECKLIST.md](EVENT_DRIVEN_QUEUE_CHECKLIST.md)                                                         |
| 7               | **Agent workflows** (ensure none missed)                                                                                | [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md)                                                                                                                                                 |

---

## Current implementation status corrections

| Topic                         | Current status                                                                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine write endpoint**      | Primary route is `POST /v1/spine/{entity_type}`; `/api/write` remains compatibility.                                                         |
| **Normalizer sectorize path** | Sectorize publishes to the routed Spine endpoint with `{ tenant_id, entities, trace_id }`.                                                   |
| **Spine table routing**       | `spine-v2` routes entity types to schema tables using `ENTITY_TYPE_TO_TABLE` with mapped PK upserts; fallback remains `public.entities`.     |
| **Think accelerators**        | Health and churn paths call Python Intelligence API (with fallback behavior), replacing placeholder random scoring behavior in active paths. |
| **Knowledge embeddings**      | Active ingestion uses real provider embeddings (OpenAI/OpenRouter) instead of mock embedding placeholders.                                   |
| **Connector execution**       | Governed write-back path exists: `POST /api/v1/connector/execute` in connector service.                                                      |
| **Connector sync adapters**   | 18 real-API sync adapters are available via `packages/connectors/src/sync-adapters.ts` export path.                                          |
| **Billing in app**            | Active billing client and paywall stack exist in `apps/web/src` (client, hooks, paywall components, entitlements).                           |

---

## Why wiring and phases reduce delay

**Before** wiring (request path, API contracts, service bindings) and **phases** (execution order, wiring touchpoints per phase) were consolidated in one place, several **uncertainties** contributed to delay:

- **Where things connect:** Unclear which doc or code path was the source of truth for Gateway → Worker → Spine, Flow A/B/C, and cognitive loop.
- **Schema model:** Traits vs Resource Types and the 1:Many relationship were not clearly tied to code (SQL, types, normalizer, connectors), so implementation and discovery stayed ambiguous.
- **Execution order:** No single ordered list of “what to do next” and which wiring steps each phase implied, so work could stall on “what to harden first.”
- **Single source of truth:** Multiple docs described similar concepts (Spine, 12×11, onboarding) without a clear index, causing rework and misalignment.

**After** consolidating wiring in [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) (including § Phases), schema discovery and codebase audit in [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md), and product/architecture docs (Blueprint, Feature List, Product Architecture, Integrations Support), those uncertainties are reduced: one place for wiring, one place for phases, and clear pointers from phases to wiring steps. Keeping this consolidated helps avoid the same delays going forward.

---

## 0. First exploration of the two repos

The consolidation story **starts here**: a deep audit and excavation of **integratewise-ai-workspace-temp** and **integratewise-brainstroming** to identify specs, spine/workspace concepts, connectors, accelerators, Knowledge-UI, and migration patterns for **integratewise-live** (IntegrateWise OS production monorepo).

| Repo                  | Role                                     | Excavated value                                                                                                                                                                                                                                           |
| --------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ai-workspace-temp** | Earlier/parallel AI Workspace + planning | Next.js + Vercel; Brainstorming Layer, V11 LOAD→NORMALIZE→THINK→ACT, multi-department layers, Atlas Spine, AI loader; 100+ MD docs.                                                                                                                       |
| **brainstroming**     | v3.6 + D1→Supabase migration             | Same CLAUDE.md as live; 6 services to Supabase; Accounts Intelligence schema; connectors (MCP + OAuth), **accelerators** (6 domain + package), **domain-level connectors** (11 domains), **Knowledge-UI** (knowledge-view, panel, dashboard, governance). |

**Full audit (structure, docs, code, SQL, service alignment):**  
→ [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md)

From this first exploration follow: **treasure map** (every valuable path, port vs reference) → **standards comparison** (live vs both repos) → **single-repo policy** (live = canonical; cherry-picks and wire). Then: what’s **implemented in live** (timelines, verification, BYOM, webhooks, practices).

---

## 1. Cross-repo chain (treasure, standards, single repo)

| Doc                                                                      | Purpose                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md)             | Micro-level treasure map: every valuable path in both repos; port vs reference; P0–P3.                                                                                                                                     |
| [CODE_STANDARDS_COMPARISON_REPOS.md](CODE_STANDARDS_COMPARISON_REPOS.md) | Lint, typecheck, test, CI, Prettier, Cursor rules across live vs ai-workspace-temp vs brainstorming.                                                                                                                       |
| [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md)             | Live = single repo; cherry-picks (lefthook, Prettier, error boundary, accelerator API); where connectors/accelerators/knowledge live.                                                                                      |
| [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md)                       | **Plan for bringing assets over:** together into apps/web + services + packages (no separate app); **frontend: old = Next.js, live = Vite + React** (reimplement UI, don’t copy); destination map; P0→P1→P2→P3; checklist. |

---

## 2. Implementation timelines (in live)

| Window        | Scope                                                                                                                | Verification                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Dec 15–19** | **IntegrateWise OS** — product identity, L0–L3, 8-stage pipeline, three flows, workspace, governance, seeded tenants | L0 complete → workspace; L1 Personal/Work; L2 overlay; pipeline; Govern; Knowledge APIs; billing/tenants; grounding. |
| **Feb 21–23** | **Knowledge UI** — search, documents, topics, sessions (IQ Hub), Knowledge Base + IQ Hub tab + knowledge-bank-ui     | Search/documents/sessions/topics APIs; Personal Knowledge Base; IQ Hub tab; knowledge-bank-ui build.                 |

**Full scope and checklists:**  
→ [INTEGRATEWISE_OS_IMPLEMENTATION.md](INTEGRATEWISE_OS_IMPLEMENTATION.md)  
→ [KNOWLEDGE_UI_IMPLEMENTATION.md](KNOWLEDGE_UI_IMPLEMENTATION.md)

---

## 3. Verification (paywall, admin, tenant, user)

| Area                                | Live status                                                                                                                      | Old-repos checklist                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Paywall gates**                   | EntitlementEnforcement, withEntitlement, GET /v1/entitlements/:tenantId; invite gated by plan. Not yet on all high-value routes. | Verify entitlement/billing in ai-workspace-temp and brainstorming. |
| **Admin**                           | Full CRUD tenants/users/workspaces; JWT or x-admin-api-key; role admin/super_admin/owner. UI in src.bak.                         | Verify admin routes and auth in both repos.                        |
| **Tenant**                          | Tenants service: context, resolve, workspaces, users, invitations, accept. Plan limits on invite.                                | Verify tenant context and limits in both repos.                    |
| **User creation / auto-assignment** | Invitations + accept; plan user limit; owner at tenant create. Email send and Auth link still gaps.                              | Verify invite flow and Auth link in both repos.                    |

**Full verification and E2E checklist:**  
→ [VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md](VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md)

---

## 4. BYOM & templates (BYOT)

| Item                 | Implemented                                                                                                  | Gaps                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| **BYOM**             | tenant_ai_config (009); RBAC byom_manage; UI banner + Configure (no API).                                    | Wire tenant_ai_config to Think/Knowledge; API for config; Configure → settings. |
| **Templates (BYOT)** | templates table (040: email, doc, prompt, workflow, report, notification). Think ACTION_TEMPLATES (in-code). | No CRUD API for templates; no flow uses DB templates yet.                       |

**Full BYOM/BYOT and next steps:**  
→ [BYOM_AND_TEMPLATES.md](BYOM_AND_TEMPLATES.md)

---

## 5. Webhooks & Slack app

- **Signature verification:** Gateway (HubSpot, GitHub, Stripe, Salesforce, Razorpay, **Slack**); Loader per-tool; Billing for Stripe/Razorpay.
- **Endpoints:** 20+ connector webhooks via Gateway → CONNECTOR (Loader); billing → INTERNAL_BILLING.
- **Slack app:** Connection layer for AIs, tools, connectors; POST /webhooks/slack → verify → Loader → Flow A → Spine.

**Full endpoint table and Slack setup:**  
→ [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md)

---

## 6. Best practices & queues

- **Master checklist:** Polling, queues, cache, object store, persistence, logging, observability, reprocessing, DLQ, webhook security, flow control, billing, release control → [BEST_PRACTICES_MASTER_CHECKLIST.md](BEST_PRACTICES_MASTER_CHECKLIST.md)
- **Event-driven & queue:** IntegrateWise implementation map, retry/DLQ, correlation → [EVENT_DRIVEN_QUEUE_CHECKLIST.md](EVENT_DRIVEN_QUEUE_CHECKLIST.md)
- **Guardrails (detailed):** [BEST_PRACTICES_IMPLEMENTATION.md](BEST_PRACTICES_IMPLEMENTATION.md)

---

## 7. Agent workflows (ensure none missed)

| Workflow                     | Live status | Detail                                                                                                        |
| ---------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| **Agent Colony**             | ✅ Wired    | INTELLIGENCE: colony/run, colony/history, single-agent routes (research, analyst, writer, planner, executor). |
| **Twin Agent**               | ✅ Wired    | cognitive-brain: twin/proactive, twin/memories, twin/act.                                                     |
| **Brainstorm (Brain Agent)** | ✅ Wired    | POST /brainstorm; action execution via HITL + ACT.                                                            |
| **HITL / approval**          | ✅ Wired    | BFF + Govern + ACT.                                                                                           |
| **AI relay**                 | ✅ Wired    | Loader ai-relay handler, tool-registry.                                                                       |
| **Triage**                   | ✅ Wired    | Knowledge /v1/triage/\* (Cloudflare AI), api-client, TriageView. [TRIAGE_SERVICE.md](TRIAGE_SERVICE.md).      |
| **Python / n8n**             | ✅ Optional | dev-portal.                                                                                                   |

**Full index (product + CI):** [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md)

**Agents and workflows for efficient business ops (BizOps, RevOps):** [AGENTS_AND_WORKFLOWS_EFFICIENT_BUSINESS_OPS.md](AGENTS_AND_WORKFLOWS_EFFICIENT_BUSINESS_OPS.md)

---

## Quick links (all docs in this folder)

- **Structure & layout:** [REPO_STRUCTURE.md](REPO_STRUCTURE.md), [API_ROUTES.md](API_ROUTES.md), [ARCHITECTURE.md](ARCHITECTURE.md)
- **Product:** [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md), [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md)
- **Onboarding:** [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md), [ONBOARDING_QUESTIONS_CHECK.md](ONBOARDING_QUESTIONS_CHECK.md)
- **Getting started:** [GETTING_STARTED.md](GETTING_STARTED.md)
