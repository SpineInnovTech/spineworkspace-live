# Consolidated Code Changes — All Cursor Work + Anti-Gravity

Single reference for **all code and doc changes** from **multiple Cursor agents/sessions** (and **Anti-Gravity** design assets). Commits share one author; work is grouped by **theme/area** for review and handoff.

**Scope:** Code-changing commits from ~Mar 10–15, 2026 (Phase 2 wiring, adaptive spine, landing/workspace, security, P0/P1 hardening, audits, §17 Flow C). Anti-Gravity = design system and confetti canvas in **backup** (`src.bak`); not in active app path.

**§17 Flow C (cb96deb):** link_knowledge_ui consumer, approval gate, two spaces, Think→actions, Strategic Hub, Twin gating. See [REPLAN_TODO.md](REPLAN_TODO.md).

## Latest wiring snapshot (current repo state)

| Area                        | Status update                                                                                                                                                                                                                     | Where                                                                                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine routed writes**     | `spine-v2` now uses `ENTITY_TYPE_TO_TABLE` and routes writes to schema tables with mapped PK upserts; fallback remains `public.entities`. Primary route is `POST /v1/spine/{entity_type}` with legacy `/api/write` compatibility. | `services/spine-v2/src/index.ts`                                                                                                                   |
| **Normalizer write path**   | Sectorize writes to `https://spine/v1/spine/{entity_type}` (primary), with standard body `{ tenant_id, entities, trace_id }`.                                                                                                     | `services/normalizer/src/index.ts`, `services/normalizer/src/normalizer-accelerator.ts`                                                            |
| **Think accelerators**      | Health/churn accelerators call Python Intelligence API with fallback logic; no random scoring path in active accelerator flow.                                                                                                    | `services/think/src/index.ts`                                                                                                                      |
| **Knowledge embeddings**    | Embeddings use real OpenAI/OpenRouter provider calls (no mock embedding path in active ingest flow).                                                                                                                              | `services/knowledge/src/index.ts`                                                                                                                  |
| **Connector sync coverage** | Universal sync adapters are exported and available for 18 real-API connector paths.                                                                                                                                               | `packages/connectors/src/sync-adapters.ts`, `packages/connectors/src/index.ts`                                                                     |
| **Act write-back route**    | Connector service exposes `POST /api/v1/connector/execute` for governed write-back and re-ingest.                                                                                                                                 | `services/connector/src/index.ts`                                                                                                                  |
| **Billing path in web app** | Billing client + billing hook + paywall components + entitlement helpers are present in active `apps/web/src`.                                                                                                                    | `apps/web/src/lib/billing-client.ts`, `apps/web/src/hooks/use-billing.ts`, `apps/web/src/components/paywall/*`, `apps/web/src/lib/entitlements.ts` |

---

## 1. Auth, app domain & routing

| Change                                                   | Commits | Where                                                                                |
| -------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| **app.integratewise.ai** domain, auth route wiring       | 8587937 | `App.tsx`, `services/gateway`                                                        |
| **Real Supabase auth**, OAuth callbacks, streams, logout | bf8b013 | `auth-provider`, login/signup, sidebar, workspace-shell, api-client, supabase client |
| **Onboarding domain** into L1 route state                | acea4c4 | Route state                                                                          |
| **Replace /app** with Workspace Live shell               | ae1df72 | App / workspace shell                                                                |
| **Auth validation**, typography, shell UI refinements    | 8875e08 | login-page, signup-page, domain-sidebar, domain-types, onboarding-flow               |

---

## 2. Gateway & services (routes, bindings, BFF)

| Change                                                                                                                     | Commits                                              | Where                                                  |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------ |
| **Gateway** route table, CORS, path → Worker                                                                               | 8fa0950, 9c3a701, ffa6bc9, e9c99a6, c3d89b8, ef18aa3 | `services/gateway/src/index.ts`                        |
| **Brainstorm** rewrite `/api/v1/brainstorm` → INTELLIGENCE `/v1/brainstorm`                                                | 9c3a701                                              | gateway                                                |
| **BFF (workflow)** ACT binding → integratewise-intelligence; workspace/navigation, space, view, hydration → stream-gateway | 9c3a701, f058f79, ffa6bc9, 09b0f21                   | `services/workflow/src/index.ts`, wrangler.toml        |
| **Loader** index, pipeline stages, tenant config filter                                                                    | 8fa0950, f058f79, d69fa06, e48b16f, 53d37f8, ef18aa3 | `services/loader`                                      |
| **MCP → Triage** (Cloudflare AI), consolidation, memory access                                                             | 3ad973d                                              | knowledge, mcp-connector                               |
| **Connector-sync** HubSpot, gateway, intelligence, normalizer types                                                        | c3d89b8, f201cf3                                     | connector-sync, gateway, intelligence, workflow, think |
| **Real-time** connector system, webhook ingress                                                                            | 29bddfc                                              | (webhook/connector wiring)                             |

---

## 3. Spine, SQL & Supabase migrations

| Change                                                                                                                     | Commits               | Where                                                                   |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------------------------------------------------------------------- |
| **Adaptive Spine 12×11** full schema, tenant_id TEXT, v_entity360, RLS                                                     | f058f79, ef18aa3      | `sql-migrations/055_adaptive_spine_12x11_full.sql`, supabase migrations |
| **tenant_spine_config**, industry columns                                                                                  | 4c43cb0, 5ec63eb, 054 | `supabase/migrations/20260312100000_tenant_spine_config.sql`, 054       |
| **MuleSoft Account Success** spine (cs schema)                                                                             | 4c43cb0               | `20260313100000_cs_mulesoft_account_success_spine.sql`                  |
| **Spine account + Account_Master** detail (csm_narrative, contract, arr, health_score, etc.)                               | f3718c2               | `20260313200000_spine_account_account_master_detail.sql`                |
| **Seed** integratewise-business, integratewise-ai-workspace-temp                                                           | f3718c2, 505cc43      | `20260313300000_seed_integratewise_workspaces.sql`                      |
| **Spine growth router**, BFF merges baseline + tenant-grown spine_schema_registry; getReadiness uses spine_schema_registry | 3e25ffa               | workflow, docs                                                          |

---

## 4. Frontend — workspace, shell, 12 departments

| Change                                                                                         | Commits                                              | Where                                                             |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| **12-dept happy paths**, CTX_CONFIG, ctxToDomainId, allowedDeepDives                           | 3e25ffa                                              | sidebar, workspace-shell                                          |
| **Workspace Live** shell, domain shells (Account Success, RevOps, SalesOps, Personal, Dynamic) | 09b0f21, fd7bc70, ae1df72                            | workspace-shell, domains/\*/shell                                 |
| **Dashboard**, L1 module content, BizOps, integrations                                         | f058f79, 09b0f21, 1c0f020                            | DashboardShell, l1-module-content, business-ops, integrations-hub |
| **Finance domain** AR/AP, Invoice Approvals                                                    | 00d918b                                              | `domains/finance/ar-ap-view`, `invoice-approvals-view`, index     |
| **Dynamic Work view**, module catalog/renderer, layout, packs                                  | f058f79, fd7bc70, c3d89b8                            | DynamicWorkView, ModuleCatalog, ModuleRenderer, use-module-data   |
| **Intelligence drawer/overlay** triggers across shells                                         | fd7bc70                                              | intelligence-drawer, intelligence-overlay-new, workspace-shell    |
| **API client** getTenantConfig, getDashboard, getReadiness, initialize, streams                | 8fa0950, f058f79, ffa6bc9, 074859b, bf8b013, 67cc804 | `api-client.ts`                                                   |

---

## 5. Landing & UI (design tokens, brand, CTA)

| Change                                                                              | Commits                                     | Where                                                                                                                                                                          |
| ----------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **UnifiedLandingPage**, Hero, page-content, enterprise copy (12×11, Adaptive Spine) | 1c0f020, 09b0f21, 7ede015, 5ec63eb, 5db6495 | landing/UnifiedLandingPage, Hero, page-content, Navbar                                                                                                                         |
| **Showcase Animation** (12-domain), Footer, TechnicalPage, DifferentiatorsDetail    | 09b0f21, fd7bc70                            | ShowcaseAnimation, Footer, TechnicalPage, DifferentiatorsDetail                                                                                                                |
| **Brand color tokens**, Figma palette, cleanup redundant images                     | 89ab8d6, 1e0a0e1, ebfb118, d4afb88          | landing/\* (Audience, Comparison, Differentiators, Hero, Integrations, Pricing, TechnicalPage, UnifiedLandingPage, sections), button.tsx, Logo, Navbar, unified-colors, colors |
| **CTA buttons** (transparent fix), sticky header overlap                            | 5db6495                                     | Navbar, UnifiedLandingPage, globals.css                                                                                                                                        |
| **Logo** typography, DashboardShell, profile, settings, subscriptions, sidebar      | ebfb118                                     | Logo, DashboardShell, profile-page, settings-page, subscriptions-page, sidebar                                                                                                 |
| **Enterprise design tokens**, unified color scheme, logo-derived palette            | d4afb88                                     | e2e, package.json, playwright, src.bak (many files)                                                                                                                            |

---

## 6. Onboarding

| Change                                                                                 | Commits | Where                                                                             |
| -------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| **7-step progressive flow** wired to workspace/Spine                                   | 074859b | App, onboarding-flow, api-client, spine types, connectors catalog-types, workflow |
| **BFF** initializeWorkspace (desired_outcome, workspace_name in depth_matrix_snapshot) | f058f79 | workflow                                                                          |
| **Auth validation**, onboarding refinements                                            | 8875e08 | onboarding-flow                                                                   |

---

## 7. Security, RBAC & data isolation

| Change                                                                           | Commits | Where                                                            |
| -------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------- |
| **Data isolation**, module RBAC guard, remove prod dev-tool                      | 957ab2e | use-auth-guard, l1-module-content, spine-client, workspace-shell |
| **Analytics admin-only** (sidebar + command palette for admin/owner/super_admin) | 9c3a701 | workspace-shell, command-palette                                 |
| **Data leak audit** doc (tenant isolation, truth boundary, spine write path)     | 9c3a701 | [DATA_LEAK_AUDIT_LAYERS.md](DATA_LEAK_AUDIT_LAYERS.md)           |

---

## 8. Analytics & real-time stream

| Change                                                     | Commits          | Where                                                                                        |
| ---------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| **Analytics backend** + real-time stream (Workstreams 1–2) | 67cc804          | api-client, stream-client, workflow D1 migrations, analytics.ts, stream-gateway.ts, wrangler |
| **Phase 2** full frontend wiring, happy-path audit         | 6992662, c2f7147 | App, integrations-hub, intelligence-overlay, workspace-shell                                 |
| **P1 conversion** A/B testing framework & funnel analysis  | 1b6fd78          | (web)                                                                                        |
| **P1 performance** Core Web Vitals, RUM                    | 966f7d8          | (web)                                                                                        |

---

## 9. Connectors, loader, normalizer

| Change                                                                                | Commits                   | Where                                                   |
| ------------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------- |
| **Loader + Normalizer** tenant config filter (allowed domains, entity types)          | d69fa06, e48b16f, c3d89b8 | pipeline-stages, pipeline, normalizer                   |
| **Connectors** catalog, registry, accounting/analytics placeholders, workflow/tenants | ffa6bc9, f058f79          | packages/connectors, connector-utils, workflow, tenants |
| **Pipeline hardening** (Flow C), workstreams 3–5                                      | 53d37f8                   | intelligence, loader pipeline                           |

---

## 10. Cleanup, orphan audit & removals

| Change                                                                                       | Commits          | Where                                                                                                                                 |
| -------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Removed** pipeline.corrupted.bak, inbox.ts.old, index-new.ts                               | 9c3a701          | services/loader, knowledge, packages                                                                                                  |
| **Removed** app-overview-page.tsx (staging design file)                                      | 45a7361          | apps/web/src/imports                                                                                                                  |
| **Orphan audit** doc, DUPLICATES_AUDIT, package READMEs (db, analytics), src.bak README link | 9c3a701, d69fa06 | [WORKSPACE_AUDIT_ORPHANS.md](WORKSPACE_AUDIT_ORPHANS.md), [DUPLICATES_AUDIT.md](DUPLICATES_AUDIT.md), packages/db, packages/analytics |
| **Scripts** trimmed; code-derived docs only                                                  | 2399a68          | package.json, scripts/\*, docs/archive                                                                                                |

---

## 11. P0/P1 app excellence (hardening)

| Change                                                                                   | Commits | Where                                                                                                            |
| ---------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| **Skip link** “Skip to main content”, main id, 44px touch target                         | ca11a08 | workspace-shell                                                                                                  |
| **Touch targets** 44×44px (button, sidebar nav, dialog close, error retry)               | ca11a08 | button, sidebar, dialog, error-boundary                                                                          |
| **Aria** labels (sidebar trigger, dialog close, alert dismiss, mock switcher)            | ca11a08 | workspace-shell, sidebar, dialog                                                                                 |
| **Overflow-x** hidden on html/body; **sidebar CSS** vars in index.css (no inline styles) | ca11a08 | index.css, sidebar.tsx                                                                                           |
| **Responsive checklist** & **Design tokens** doc                                         | ca11a08 | [RESPONSIVE_CHECKLIST.md](../apps/web/RESPONSIVE_CHECKLIST.md), [DESIGN_TOKENS.md](../apps/web/DESIGN_TOKENS.md) |

---

## 12. Anti-Gravity (design — backup only)

**Anti-Gravity** is a **design style** (confetti canvas, dark theme, floating particles). It is **not** a separate agent; it lives in **backup** code and is **not** in the active app path.

| Location                                                        | What                                                                          |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `apps/web/src.bak/components/landing/AntiGravityBackground.tsx` | Confetti canvas — dots/confetti floating upward (Google Antigravity-inspired) |
| `apps/web/src.bak/components/landing/Layout.tsx`                | Uses `AntiGravityBackground`                                                  |
| `apps/web/src.bak/app.css`                                      | Antigravity accent palette, dark section utility                              |
| `apps/web/src.bak/components/landing/MarketingHero.tsx`         | Float / anti-gravity drift                                                    |
| `apps/web/src.bak/components/bridge/bridge.css`                 | Bridge UI — Anti-Gravity effects                                              |
| `apps/web/src.bak/pages/landing/SignupPage.tsx`                 | Anti-Gravity dark theme for brand                                             |
| `README.md`                                                     | Stack line: “Framer Motion (antigravity style)”                               |

**Review:** No active route or component in `apps/web/src` imports Anti-Gravity. To use it in the live app, copy or adapt from `src.bak` and wire into the active landing layout.

---

## 13. Documentation (code-derived)

| Change                                                                                                  | Commits                   | Where                                                                |
| ------------------------------------------------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------- |
| **COMPLETE_PRODUCT_ARCHITECTURE** repo structure, key files, next phases                                | ca11a08, 64a20f8, 2126acb | [COMPLETE_PRODUCT_ARCHITECTURE.md](COMPLETE_PRODUCT_ARCHITECTURE.md) |
| **HARDENING_AND_WIRING**, Flow A/B/C, BFF, INTELLIGENCE_LAYER_SERVICES, BFF_WIRING, DATA_LEAK_AUDIT\*\* | 9c3a701, f058f79, 1c0f020 | docs/\*                                                              |
| **Schema discovery**, PRODUCT_BLUEPRINT, FEATURE_LIST, INTEGRATIONS_SUPPORT, DESIGN_SOURCES_INTEGRATION | 1c0f020                   | docs/\*                                                              |
| **Onboarding** ONBOARDING_FLOW, ONBOARDING_QUESTIONS_CHECK                                              | f058f79                   | docs/\*                                                              |
| **Best practices**, No-Hallucination Library, event/queue checklist, Cursor rules                       | e9c99a6                   | docs/\*, .cursor                                                     |
| **CI/CD** Workers deploy, Workers Builds doc                                                            | 8043b96                   | .github/workflows, docs                                              |
| **MuleSoft Account Success** spine doc                                                                  | 6926fbd, 1bc257d          | docs/\*                                                              |

---

## Summary table (by area)

| Area                             | Status                           | Follow-up                                                   |
| -------------------------------- | -------------------------------- | ----------------------------------------------------------- |
| Auth & app domain                | ✅ Wired                         | —                                                           |
| Gateway & BFF                    | ✅ Aligned                       | —                                                           |
| Spine & migrations               | ✅ In place                      | —                                                           |
| Workspace & 12 depts             | ✅ Wired                         | Fallback domains upgrade                                    |
| Landing & UI                     | ✅ Tokens, CTA, animation        | —                                                           |
| Onboarding                       | ✅ 7-step → Spine                | Optional 2-step core                                        |
| Security & RBAC                  | ✅ Isolation, analytics gating   | —                                                           |
| Analytics & stream               | ✅ Backend + stream              | —                                                           |
| Connectors / loader / normalizer | ✅ Tenant filter                 | —                                                           |
| Cleanup & orphans                | ✅ Doc + removals                | Re-run audit when adding apps                               |
| P0/P1 hardening                  | ✅ Skip link, 44px, aria, tokens | —                                                           |
| Anti-Gravity                     | 📁 Backup only                   | Use from src.bak if needed                                  |
| Docs                             | ✅ Aligned                       | Keep REPO_STRUCTURE + COMPLETE_PRODUCT_ARCHITECTURE in sync |

---

## Next-phase priorities (from AGENTS.md / COMPLETE_PRODUCT_ARCHITECTURE)

1. **Upgrade fallback domains** — First 1–2 real modules per fallback domain; wire via nav checklist.
2. **Flagship Work experience** — One department end-to-end (e.g. RevOps or Customer Success) with real data and AI recommendation → review → action → audit.
3. **Real flows** — One CRM/ERP path + doc ingest + signals → Work; governance UI; onboarding drives Work.

---

_Consolidated from git history (code-changing commits, multiple Cursor sessions/agents) and Anti-Gravity assets in src.bak. Update when completing a major pass or changing wiring/audit status._
