# IntegrateWise OS — Implementation Scope & Dec 15–19 Reference

**Purpose:** Define **IntegrateWise OS** scope in the live monorepo and document the **Dec 15–19 implementation** reference (no in-repo changelog for those dates; this doc is the single place for that scope).

---

## 1. What is IntegrateWise OS?

**IntegrateWise OS** is the product name of this repository: the **Universal Cognitive Operating System** — an AI-powered Knowledge Workspace that connects tools, AI, data, context, and memory into one intelligent system.

- **Tagline:** AI that thinks in context and waits for action.
- **Philosophy:** AI That Thinks in Context, Waits for Approvals (Govern = HARD GATE)
- **Category:** Universal Cognitive Operating System
- **Architecture:** v3.6 — Four layers (L0 → L1 → L2 → L3), 8-stage pipeline, three data flows (A/B/C), engine loop LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT

**Source of truth:** This repo (**integratewise-live**) is the IntegrateWise OS production monorepo. The old repo **integratewise-ai-workspace-temp** contained an app named **integrationwise-os** (spine types, loaders, CS views); that was a prior/parallel implementation; live is canonical.

---

## 2. Where IntegrateWise OS is implemented (integratewise-live)

### 2.1 Apps & frontend

| Area              | Path                                                                                   | Purpose                                                                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Web SPA**       | `apps/web/`                                                                            | Vite + React 18 — landing, auth, onboarding (L0), workspace (L1), cognitive overlay (L2). Single domain: app.integratewise.ai.                            |
| **App shell**     | `apps/web/src/AppShell.tsx`, `workspace-shell.tsx`                                     | Auth → Onboarding → Loader → Workspace; Personal/Work views; spine context.                                                                               |
| **L0 Onboarding** | `apps/web/.../onboarding-flow.tsx`                                                     | 7 steps; industry, department, connectors; `initializeWorkspace` → tenant_spine_config.                                                                   |
| **L1 Workspace**  | `apps/web/.../workspace-config.ts`, `content-router.tsx`, domain shells                | 15+ modules; role-domain modules; DOMAIN_CONTENT_MAP; Personal (today, tasks, calendar, notes, goals, knowledge, focus, bookmarks) and Work (per domain). |
| **L2 Cognitive**  | `apps/web/.../spine/types.ts`, `intelligence-overlay-new.tsx`, `l1-module-content.tsx` | SpineUI, ContextUI, KnowledgeUI, Evidence, Signals, Think, Act, HITL, Govern, Adjust, Repeat, Audit, Agent Config, Digital Twin.                          |
| **Dev portal**    | `apps/dev-portal/`                                                                     | Optional ops dashboard; MCP/Python; not required for core OS.                                                                                             |

### 2.2 Services (L3 backend)

| Service            | Path                                   | Purpose                                                                                                           |
| ------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Gateway**        | `services/gateway/`                    | Single ingress; JWT + RBAC; routes to Connector, Pipeline, Intelligence, Knowledge, BFF, Admin, Billing, Tenants. |
| **Connector**      | `services/loader/`, mcp-connector      | Loader: webhooks, sync, 8-stage pipeline trigger; OAuth; MCP session capture (Flow C → Knowledge UI only).        |
| **Pipeline**       | `services/normalizer/`, spine-v2       | 8-stage pipeline (Analyzer → Sectorizer); normalizer; spine write; DLQ.                                           |
| **Intelligence**   | `services/think/`, act, govern, agents | Think, Act, Govern (HARD GATE), agents; cognitive-brain; policies.                                                |
| **Knowledge**      | `services/knowledge/`                  | Search, documents, upload, sessions (IQ Hub); embedding; Flow B + Flow C.                                         |
| **BFF / Workflow** | `services/workflow/`                   | View projection API; buildKnowledgeView; tenant-spine-config; workspace.                                          |
| **Admin**          | Internal in Gateway                    | Tenant/user/workspace CRUD; health.                                                                               |
| **Billing**        | Internal in Gateway                    | Plans, checkout, webhooks, entitlements.                                                                          |
| **Tenants**        | Internal in Gateway                    | Context, resolve, workspaces, users, invitations.                                                                 |

### 2.3 Packages & data

| Area                  | Path                                                                   | Purpose                                                                               |
| --------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Types**             | `packages/types/`                                                      | Spine, webhooks, common, billing.                                                     |
| **Connectors**        | `packages/connectors/`                                                 | Catalog adapters (HubSpot, Salesforce, Notion, Slack, etc.).                          |
| **RBAC**              | `packages/rbac/`                                                       | Roles, middleware.                                                                    |
| **DB**                | `packages/db/`, Supabase                                               | Client; migrations in `supabase/migrations/`, `sql-migrations/`.                      |
| **Spine config**      | `supabase/migrations/20260312100000_tenant_spine_config.sql`           | tenant_spine_config (industry, department, schema).                                   |
| **Seeded workspaces** | `supabase/migrations/20260313300000_seed_integratewise_workspaces.sql` | integratewise-business, integratewise-ai-workspace-temp (IntegrateWise AI Workspace). |

### 2.4 Docs & grounding

| Item                 | Path                                                                                                         | Purpose                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| **Navigation**       | `CLAUDE.md`, `AGENTS.md`                                                                                     | Agent guide; repo structure; quick start.           |
| **Product**          | `docs/architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md`                                                        | Code-derived product architecture.                  |
| **Spine**            | `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`                                                      | Flows, tenant resolution, schema.                   |
| **No-Hallucination** | `public/NO_HALLUCINATION_LIBRARY.md`, `public/llm.txt`, `public/context.json`, `.well-known/ai-context.json` | AI grounding; MCP read-only Library + Knowledge UI. |

---

## 3. Dec 15–19 implementation (reference)

There is **no in-repo changelog or commit range** tagged “Dec 15–19 IntegrateWise OS.” This section is the **reference scope** for that implementation window.

### 3.1 Scope typically included under “IntegrateWise OS implementation”

- **Product identity:** IntegrateWise OS as the Universal Cognitive Operating System; branding, tagline, philosophy (Govern = HARD GATE).
- **Four layers:** L0 (Onboarding), L1 (Workspace — Personal + Work, 15+ modules), L2 (14 cognitive components), L3 (Gateway + 6 consolidated Workers).
- **Engine loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT.
- **8-stage pipeline:** Loader + Normalizer; Spine as SSOT; tenant_spine_config (industry × department).
- **Three flows:** Flow A (structured tools → Spine), Flow B (documents → context + Spine linking), Flow C (AI chat → Knowledge UI only, never Spine).
- **App surface:** Single SPA (apps/web) — landing, signup/login, onboarding, workspace with domain shells and cognitive overlay.
- **API surface:** Gateway routing; auth (JWT, x-tenant-id); billing, tenants, admin, knowledge, cognitive routes.
- **Seeded tenants:** integratewise-business, integratewise-ai-workspace-temp (IntegrateWise AI Workspace) for dogfooding.

### 3.2 What to verify for “Dec 15–19” completion

- [ ] **L0:** Onboarding flow completes and persists tenant_spine_config; user lands in workspace.
- [ ] **L1:** Personal and Work views render; at least one domain (e.g. Account Success / CS) has real or mock module content.
- [ ] **L2:** Intelligence overlay (or equivalent) exposes cognitive components (e.g. SpineUI, KnowledgeUI, Think, Govern).
- [ ] **Pipeline:** Connector webhook or sync triggers pipeline; normalizer writes to spine (or test path).
- [ ] **Govern:** No execution without approval token; audit trail.
- [ ] **Knowledge:** Search/documents/sessions APIs and at least one Knowledge UI entry point.
- [ ] **Billing/entitlements:** Plans and entitlements API; optional checkout.
- [ ] **Tenants:** Context resolve, workspaces, invitations (or minimal tenant creation path).
- [ ] **Grounding:** llm.txt, context.json, ai-context.json served; MCP or read-only access to Library + Knowledge UI documented.

### 3.3 Old repo (ai-workspace-temp) — alignment

Per **docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md**:

- **integrationwise-os** (in ai-workspace-temp) had: spine types (Task, Note, Conversation, Plan, Invoice, Document), loaders (HubSpot, Notion, Gmail, Sheets, Slack), CS views (cs-accounts-view, cs-contacts-view, cs-meetings-view), ai-loader (stage2-full, identity-mapper), governance, metrics (lens-kpis). Root Next.js + nested apps.

Live’s implementation above **is** IntegrateWise OS. The Dec 15–19 window can be treated as the period when the OS (layers, pipeline, workspace, governance, knowledge, and product identity) was brought to a shippable or launch-ready state in live.

---

## 4. References

- **Repo:** `README.md`, `CLAUDE.md`, `AGENTS.md`
- **Product:** `docs/architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md`, `public/context.json`, `public/llm.txt`
- **Spine & flows:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`, `docs/architecture/ARCHITECTURE.md`
- **Audit (old integrationwise-os):** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md` §2.3
- **Knowledge UI (Feb 21–23):** `docs/KNOWLEDGE_UI_IMPLEMENTATION.md`
