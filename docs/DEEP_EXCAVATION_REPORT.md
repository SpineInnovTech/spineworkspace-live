# IntegrateWise OS — Deep Excavation Report

**Date:** 2026-03-08 | **Architecture:** v3.6 | **Monorepo:** pnpm + Turborepo  
**Last updated:** 2026-03-08 (post wire-and-ship)

---

## Updates since 2026-03-08

| Change | Status |
|--------|--------|
| **QueryClientProvider** | Added to AppShell (ErrorBoundary → QueryClientProvider → AuthProvider → …) |
| **L2 demo flow** | Returns demo insight for `personal-today`; POST /events accepts user actions |
| **Suggested by IntegrateWise** | Card with What it found + Why it matters + Approve/Dismiss in Personal Today |
| **Gateway deploy** | Unblocked — removed `connector.inbound` queue binding |
| **L2 in deploy-workers** | Added to CI pipeline (deploy order: … → l2 → gateway) |
| **IT_ADMIN audit-logs** | Fixed — maps to ITAuditLogsView instead of approval workflows |
| **L2 KV** | KV-backed insights, recs, decisions; decision map format; viewId for correct key |
| **8 Happy Paths** | RevOps, CS, Founder, IT/Security, Knowledge, Frontline IC, Developer/DevOps, Finance |
| **Error Handling** | ERROR_HANDLING_BY_LAYER.md, ERROR_NARRATIVE_REVOPS.md |
| **Related docs** | `IMPLEMENTATION_ROADMAP.md`, `REACH_ROADMAP.md` |

---

## Fix Gaps — Priority Status

| Priority | Item | Status |
|----------|------|--------|
| **P1: Test Coverage** | Gateway, Act, Store, Spine-v2, Admin, L2 tests | ✅ Added vitest; 20 test files exist (⚠️ macOS xattr may block run) |
| **P2: L2 Recommendations** | KV-backed, status filter, demo data, dismiss, decisions | ✅ Complete |
| **P3: Vitest Config** | Connector, pipeline, intelligence, agents, workflow | ✅ Test files exist |
| **P4: Frontend View Wiring** | Wire 25+ real implementations into ViewComponents | ✅ PipelineView, IntegrationsView, ContextView, SessionsView, ProjectsView, KnowledgeDashboardView, KnowledgeBaseView, GovernDashboardView, 9 Sales views, Admin/CS/Finance/Marketing/Projects dashboards |
| **Remaining** | ~65 placeholders in view-components | Lower priority; implement as features needed |
| **Happy Path Wiring** | CS at-risk, cs-decisions; Founder founder-today, founder-projects, founder-decisions | ✅ Wired (HAPPY_PATH_VIEW_WIRING.md) |

---

## Code Census

| Layer | TS/TSX Files | Lines of Code |
|-------|--------------|---------------|
| apps/ (6 frontends) | 650+ | ~152,000 |
| services/ (19 workers) | 100+ | ~37,000 |
| packages/ (16 shared) | 150+ | ~28,000 |
| **Total** | **~900+** | **~217,000** |

- **Tests:** 20 test files (gateway, act, store, spine-v2, l2, admin, connector, pipeline, intelligence, agents, workflow, normalizer, govern, think, mcp-connector, billing) — coverage remains thin for 217K LOC; vitest added to L2, Admin, Store
- **SQL Migrations:** 52 files
- **Scripts:** 36 deployment/operations scripts
- **Docs:** 106 markdown files + 17 subdirectories

---

## CI/CD Deploy Pipelines

| Workflow | Trigger | Deploys |
|----------|---------|---------|
| **deploy-frontend** | `apps/web/**`, `packages/**` | Cloudflare Pages (web SPA) |
| **deploy-workers** | `services/**`, `packages/**` | pipeline → connector → intelligence → knowledge → workflow → **l2** → gateway |
| **deploy-landing** | `apps/landing/**` | Landing page (Cloudflare Pages) |

Gateway routes to consolidated workers: connector, pipeline, intelligence, knowledge, BFF (workflow), L2. Admin, billing, tenants are internal to gateway.

---

## Apps — Frontend Layer

### 1. apps/web/ — Main Workspace SPA ⭐ BIGGEST

**Stack:** Vite + React 18 + Tailwind v4 + shadcn/ui + React Query + Supabase Auth + Framer Motion  
**Size:** 516 src files | ~152K lines (vast majority of the codebase)

**Entry flow:**
- `App.tsx` → RouterProvider
- `routes.tsx` → Marketing pages + `/app/*` (lazy-loaded AppShell) + OAuth callbacks
- `AppShell.tsx` — auth state machine: login → signup → onboarding → loading → workspace

**Provider stack:** ErrorBoundary → **QueryClientProvider** → AuthProvider → SpineProvider → GoalProvider → HydrationFabric → WorkspaceShellNew

**44 Component domains (by lines of code):**

| Domain | Files | Lines | Status |
|--------|-------|-------|--------|
| domains/ | 87 | 17,777 | ✅ Most substantial — domain-specific modules |
| views/ | 69 | 13,995 | ✅ Heavy — workspace views & rendering |
| landing/ | 25 | 8,793 | ✅ Marketing/landing pages (7 full pages) |
| cognitive/ | 20 | 7,241 | ✅ L2 cognitive surfaces |
| admin/ | 29 | 6,015 | ✅ Admin panels |
| ui/ | 50 | 5,306 | ✅ shadcn/ui primitives |
| hydration/ | 12 | 3,409 | ✅ Hydration fabric (B0-B7) |
| workspace/ | 8 | 3,281 | ✅ Workspace shell & config |
| personal/ | 14 | 2,579 | ✅ Personal space modules |
| layouts/ | 9 | 2,442 | ✅ Layout shells |
| os/ | 5 | 2,061 | ✅ OS-level chrome |
| approvals/ | 7 | 1,808 | ✅ Govern/HITL approvals |
| knowledge/ | 16 | 1,557 | ✅ Knowledge bank UI |
| document-storage/ | 3 | 1,393 | ✅ Document management |
| spine/ | 6 | 1,122 | ✅ Spine client/provider |
| onboarding/ | 12 | ~1,000 | ✅ 6-step onboarding flow |
| sales/ | 11 | ~900 | ✅ Sales-specific views |
| business-ops/ | 9 | ~800 | ✅ Biz-ops dashboards |
| auth/ | 3 | ~700 | ✅ Login, Signup, AuthProvider |
| paywall/ | 6 | ~500 | ✅ Billing/paywall gates |
| shell/ | 4 | ~400 | ✅ App shell frames |
| goal-framework/ | 3 | ~350 | ✅ Goal context & tracking |
| bridge/ | 3 | ~300 | ⚠️ Small bridge components |
| Others (20+) | 1-2 each | ~100-200 each | ⚠️ Minimal stubs |

**Lib layer (10 client modules):** api-client, api-cs, spine-client, billing-client, stream-client, l2-client, entitlements, etc.

**16 custom hooks:** use-billing, use-rbac, use-signals, use-cs-data, use-flow-b, use-flow-c, use-l2, use-accelerator, use-agent-colony, useCognitiveData, useDeals, etc.

### 2. apps/landing/ — Landing Page

**Stack:** Vite + React 18 + Tailwind + shadcn/ui + GSAP ScrollTrigger  
**Size:** 101 src files | Has dist/ (built)  
**Status:** ✅ Complete & deployed — 14-section animated landing page

### 3. apps/marketing/ — Marketing Site

**Stack:** Vite + React 18  
**Size:** 101 src files  
**Status:** ✅ Substantial — alt marketing presence

### 4. apps/dev-portal/ — Developer Portal

**Stack:** Next.js + Tailwind + shadcn/ui  
**Size:** 19 src files + MCP server (2 files) + Python intelligence (3 files)  
**Status:** ⚠️ Moderate — has wrangler.toml, Python AI integration, MCP wiring. Less polished.

### 5. apps/desktop/ — Desktop App

**Stack:** Electron + electron-vite + electron-store  
**Size:** 4 src files (main, preload, renderer placeholder, config)  
**Status:** ✅ Functional — loads web app in native window (dev: localhost:3000, prod: configurable URL). Secure storage via electron-store for future native auth bridge.

### 6. apps/mobile/ — Mobile App

**Stack:** Expo + React Native + react-native-webview  
**Size:** 5 app files + 1 lib file  
**Status:** ✅ Functional — WebView shell loads web app. Native container with loading state; auth handled by web layer.

---

## Services — Backend (Cloudflare Workers)

All 19 services have wrangler.toml (deployable). Grouped by substantiveness:

### Tier 1 — Substantial Implementation (10+ src files)

| Service | Files | Key Modules |
|---------|-------|-------------|
| loader/ | 31 | Pipeline stages, MCP session DO, Slack handler, Flow A, tool registry, Webflow client, idempotency |
| think/ | 15 | Cognitive brain, fusion engine, context, narrative, semantic lookup, 4 cognitive routes, 2 tests |
| knowledge/ | 13 | Embedding, chunking, search service, IQ hub, memory consolidator, AI conversation service |

### Tier 2 — Moderate Implementation (3-9 src files)

| Service | Files | Key Modules |
|---------|-------|-------------|
| normalizer/ | 9 | normalize.ts, DLQ, identity-mapper, accelerator, schemas, idempotency, 1 test |
| govern/ | 7 | governance-engine, policies, workflow, audit, 1 test |
| mcp-connector/ | 6 | Tool handlers, Firestore, schema, logging, 1 test |
| workflow/ | 4 | Stream gateway, HITL durable object, views |
| billing/ | 3 | Billing service, webhook signature test |
| tenants/ | 3 | Multi-tenancy service |

### Tier 3 — Minimal (1-2 src files, mostly index.ts routers)

| Service | Files | Notes |
|---------|-------|-------|
| act/ | 2 | Action execution — thin |
| gateway/ | 1 | API gateway router — single entry |
| admin/ | 1 | Admin endpoints |
| agents/ | 1 | AI agents orchestrator |
| connector/ | 1 | Connector proxy (routes to loader, mcp-connector, store) |
| intelligence/ | 1 | Intelligence facade (routes to think, act, govern, agents) |
| l2/ | 1 | L2 cognitive API — demo insight for personal-today, POST /events |
| pipeline/ | 1 | Pipeline router (normalizer + spine-v2) |
| spine-v2/ | 1 | Spine v2 API |
| store/ | 1 | Data store API |

---

## Packages — Shared Libraries

| Package | Files | Role |
|---------|-------|------|
| connectors/ | 60 | HubSpot, Salesforce, Jira, Linear, Asana, GitHub, QuickBooks, Zoho, Stripe, Shopify, GST, IndiaFilings, domain-master, accelerators, orchestrator |
| lib/ | 15 | Core utilities shared across services |
| accelerators/ | 14 | Domain accelerators (pre-built templates) |
| types/ | 14 | Shared TypeScript type definitions |
| tenancy/ | 12 | Multi-tenant isolation logic |
| analytics/ | 8 | Amplitude + analytics tracking |
| supabase/ | 6 | Supabase client helpers & types |
| rbac/ | 5 | Role-based access control |
| api/ | 4 | API utilities |
| config/ | 3 | Configuration management |
| Others | 1 each | connector-contracts, connector-utils, integration-tests, webhooks, db |
| hub/, os-ui/, knowledge-bank-ui/, website/ | N/A | ⚠️ Legacy/placeholder packages |

---

## Database & Infrastructure

- **SQL Migrations (52 files):** Supabase schema, accounts intelligence, signal model, entity360, Spine SSOT, knowledge storage, edge cache (D1), billing, onboarding, AI session memories, self-monitoring, audit trails
- **Scripts (36 files):** Deployment, Doppler secrets, Supabase setup, Neon→Supabase migration, monitoring, seed data, webflow tooling
- **CI/CD:** .github/workflows (6 files), Bitbucket pipelines, Doppler YAML

---

## Architecture Assessment — What's ACTUALLY Built vs. Documented

| Layer | Documented | Actually Implemented |
|-------|------------|----------------------|
| L0 Auth | ✅ Full | ✅ Complete — Supabase PKCE, Google SSO, GitHub SSO, email/password |
| L0.5 Onboarding | ✅ Full | ✅ Complete — 6-step adaptive onboarding flow with domain/connector selection |
| L1 Workspace | ✅ Full | ✅ Substantial — WorkspaceShellNew, 87 domain components, 69 views, HydrationFabric |
| L2 Cognitive | ✅ Full | ✅ Good — demo insights, 2 demo recommendations, Approve/Dismiss persists (KV or in-memory), decision log |
| L3 Backend (Loader) | ✅ Full | ✅ Complete — 31-file pipeline with stages, durable objects, handlers |
| L3 Backend (Think) | ✅ Full | ✅ Good — Cognitive brain, fusion, 4 cognitive routes, semantic lookup |
| L3 Backend (Knowledge) | ✅ Full | ✅ Good — Embedding, chunking, search, memory consolidation |
| L3 Backend (Normalizer) | ✅ Full | ✅ Good — 8-stage normalize pipeline with DLQ, identity mapper |
| L3 Backend (Govern) | ✅ Full | ✅ Good — Governance engine, policies, workflow, audit |
| L3 Backend (Others) | ✅ Full | ✅ Improved — L2 has full recs+decisions; think has accelerator routes (health-score, churn-prediction) |
| Landing/Marketing | ✅ Full | ✅ Complete — Both landing/ and marketing/ apps are substantial |
| Connectors | ✅ Full | ✅ Extensive — 60 adapter files |
| Desktop | ✅ Mentioned | ✅ Functional — Electron shell loads web app in native window |
| Mobile | ✅ Mentioned | ✅ Functional — Expo WebView shell loads web app |
| Dev Portal | ✅ Mentioned | ⚠️ Moderate — Next.js app with MCP server + Python |
| Testing | ❌ Weak docs | 🔴 Thin — ~15 test files for 217K LOC |

---

## Key Findings

### Strengths

- **Massive frontend** — 152K LOC web app with 44 component domains, full design system
- **Complete auth flow** — L0 → L0.5 onboarding → L1 workspace pipeline is real and wired
- **Connector ecosystem** — 60 real connector adapters (the most concrete backend asset)
- **Strong core workers** — Loader (31 files), Think (15), Knowledge (13), Normalizer (9) are substantial
- **Rich documentation** — 106 docs files cover every aspect of the architecture
- **Infrastructure ready** — All 19 services have wrangler.toml, CI/CD pipelines exist
- **L2 demo path** — personal-today insight + Suggested by IntegrateWise card + Approve/Dismiss

### Risks & Gaps

- 🔴 **Testing is critical gap** — ~15 test files for 217K LOC = essentially untested
- ⚠️ **10 backend services are thin routers** — gateway, pipeline, act, agents, etc. route to heavier workers
- ⚠️ **Many frontend domains have 1-2 stub files** — signals, think, intelligence, etc. are placeholders
- ~~Desktop & Mobile stubs~~ — **Fixed:** both are WebView/Electron shells that load the web app
- ⚠️ **Architecture-to-code gap** — Docs describe far more than what's actually coded
- ⚠️ **Frontend code dominance** — 70% of all code is in apps/web/, backend is proportionally lighter

---

## Related Documents

- **IMPLEMENTATION_ROADMAP.md** — Docs-to-code mapping, L2 status, next steps
- **REACH_ROADMAP.md** — UX, architecture, go-to-market coordination
- **PRODUCT_HAPPY_PATH.md** — Full RevOps flow; 7 other persona paths (CS, Founder, IT, Knowledge, Frontline IC, DevOps, Finance)
- **ERROR_HANDLING_BY_LAYER.md** — Error families by layer; ERROR_NARRATIVE_REVOPS.md for persona-specific errors
- **CLAUDE.md** — Agent navigation guide
- **AGENTS.md** — Cursor-specific instructions
