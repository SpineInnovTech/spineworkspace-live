# IntegrateWise Old-Web Codebase — Comprehensive Inventory

**Date:** 2026-07-04  
**Path:** `/Users/nirmal/Documents/kimi/workspace/integratewise-frontend-consolidated/old-web`  
**Total Source Files:** ~623  
**Component Files:** ~498  
**Lines in Workspace Shell:** 1,242  

---

## 1. Framework & Build

| Layer | Technology | Notes |
|-------|-----------|-------|
| **Build Tool** | **Vite 6.4.1** | Migrated from Next.js. Pure SPA, no SSR. |
| **Framework** | React 18.3.1 + TypeScript 5.5 | Strict mode enabled. |
| **Router** | **React Router v7** (`react-router`) | Clean migration from Next.js App Router. Custom shims for `next/link`, `next/image`, `next/navigation`, `next/router`. |
| **Styling** | **Tailwind CSS v4** (`@tailwindcss/vite`) | Custom Figma-derived tokens. Dual CSS files: `app.css` + `figma-theme-merged.css`. |
| **Component Base** | **Radix UI primitives** | Full coverage: accordion, dialog, dropdown, select, tabs, tooltip, etc. (30+ packages). |
| **Animation** | Framer Motion + GSAP + `motion` | Heavily used in onboarding, shell transitions, cognitive drawer. |
| **State Mgmt** | React Context + TanStack Query v5 | No Zustand/Redux. Local state via `useState`/`useRef` in shells. |
| **Build Target** | `esnext` | Output to `dist/`. Deployed to Cloudflare Pages. |
| **Dev Server** | Port 3000 | Proxy `/couchdb` → local CouchDB (memory substrate). |

**Vite Aliases:** Extensive alias map to clean up Figma-versioned imports (e.g., `vaul@1.1.2` → `vaul`, `@radix-ui/react-tooltip@1.1.8` → `@radix-ui/react-tooltip`).

**Environment Variables:** `VITE_*` and `NEXT_PUBLIC_*` (backward compat). Sourced from Doppler at build time.

---

## 2. Entry Points

### `index.html`
- Standard SPA entry. Google Fonts preload (Inter, Plus Jakarta Sans, IBM Plex Mono, DM Serif Display, Bebas Neue, Instrument Sans).
- Schema.org `SoftwareApplication` LD+JSON.
- Root div: `<div id="root">`

### `src/main.tsx`
- Creates React root, mounts `<App />`, imports `app.css`.
- No providers here — all providers are inside `AppShell`.

### `src/App.tsx`
- Root error boundary + `RootFallback` spinner.
- Wraps `AuthProvider` → `RouterProvider` with `React.Suspense`.
- Imports `router` from `./routes`.

### `src/routes.tsx`
- **Top-level router** using `createBrowserRouter`.
- Defines 8 route categories (see Section 4).
- Lazy loads every page component.

### `src/AppShell.tsx`
- The **main authenticated workspace** (755 lines).
- Provider stack: `ErrorBoundary` → `QueryClientProvider` → `AuthProvider` → `SpineProvider` → `WorkspaceApp`.
- Exports `ErrorBoundary`, `MockUnifiedShell`, `AppShell` (default).
- Toasts via `sonner` (`<Toaster>`).

---

## 3. Component Inventory

### By Directory (All directories, including deprecated)

#### `src/components/ui/` — Design System (68 files)
Full Shadcn/Radix-derived component library. Every primitive is here:
`accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `button`, `button-group`, `calendar`, `card`, `carousel`, `chart`, `checkbox`, `collapsible`, `command`, `context-menu`, `dialog`, `drawer`, `dropdown-menu`, `editable-field`, `empty`, `empty-state`, `field`, `form`, `hover-card`, `input`, `input-group`, `input-otp`, `item`, `kbd`, `knowledge-field`, `label`, `lazy-image`, `loading-states`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `sonner`, `spinner`, `switch`, `table`, `tabs`, `textarea`, `toggle`, `toggle-group`, `tooltip`, `use-mobile.ts`, `utils.ts`.

#### `src/components/core/` — Core Infrastructure (22 files)
- **Auth:** `auth-provider.tsx`, `login-page.tsx`, `signup-page.tsx`, `ProtectedRoute.tsx`
- **Hydration Fabric:** `hydration/` — `fabric-engine.tsx`, `fabric-admin-panel.tsx`, `use-hydrate-projection.ts`, `provider-bus.ts`, `hooks.ts`, `types.ts`, `index.ts`
  - Providers: `doppler-adapter.ts`, `kv-adapter.ts`, `rest-adapter.ts`, `spine-adapter.ts`, `static-adapter.ts`
- **RBAC:** `PermissionGate.tsx`, `rbac-manager.tsx`
- **Realtime:** `RealtimeProvider.tsx`
- **Schema-driven:** `SchemaDashboard.tsx`, `SchemaSection.tsx`, `index.ts`
- **Providers:** `evidence-provider.tsx`, `spine-context-provider.tsx`

#### `src/components/activation/` — Onboarding & Loading (17 files)
- `onboarding/OnboardingFlow.tsx` — 6-step foundation gate
- `onboarding/AILoader.tsx`, `WorkplaceLoading.tsx`
- `onboarding/steps/`: `ConnectorsStep.tsx`, `GoalsStep.tsx`, `ProfileStep.tsx`, `WelcomeStep.tsx`
- `onboarding/role-domain/` — 13 domain module registries (`account-success`, `bizops`, `business-ops`, `finance`, `it-admin`, `marketing`, `procurement`, `product-engineering`, `revops`, `salesops`, `service`, `student-teacher`)
- `loader/file-upload-handler.tsx`

#### `src/components/l1/` — Layer 1: Primary Workspace Surfaces (~180 files)
The **main workspace layer** — day-to-day business views.

- **`l1/workspace/`** — Shell infrastructure
  - `workspace-shell-new.tsx` (1,242 lines) — Main shell with Personal/Work tabs
  - `content-router.tsx` (694 lines) — Lazy module loader for all domains
  - `animated-content-router.tsx`, `dashboard-view.tsx`, `settings-view.tsx`
  - `demo-data-banner.tsx`, `feature-bag-sidebar.tsx`, `loader-phase1.tsx`
  - `data-density-scorer.ts`, `workspace-config.ts` (1,045 lines — domain configs)

- **`l1/domains/`** — Domain-specific L1 views (12 domains)
  - `account-success/` — 35+ files: dashboards, health gauges, kanban, renewals, risk matrix, strategic account success, CSM hub, intelligence overlay, API portfolio, engagement log, value streams, task manager, etc.
  - `bizops/` — 20+ files: CEO view, COO view, CIO/CTO view, operations center, partnerships, knowledge management, legal/compliance, HR view, founder ops, strategic hub, workflow canvas, etc.
  - `finance/` — 6 files: dashboard, expenses, invoice approvals, revenue, finance-views
  - `it-admin/` — 3 files: dashboard, it-admin-views
  - `marketing/` — 7 files: attribution, campaigns, dashboard, email studio, forms, social, marketing-views
  - `personal/` — 10 files: bookmarks, dashboard, founder decisions/projects/today, hub home/today, knowledge hub, personal-views, product-views, whats-new
  - `procurement/` — 4 files: dashboard, procurement-views, renewals
  - `product-engineering/` — 12 files: analytics, bugs, dashboard, features, feedback, incident queue, releases, roadmap, settings, sprints, tasks, product-views
  - `revops/` — 5 files: dashboard, decision-log, pending-review, revops-data, revops-views
  - `salesops/` — 2 files: dashboard, salesops-views
  - `service/` — 8 files: analytics, customers, dashboard, knowledge, satisfaction, SLA dashboard, tickets, service-views
  - `student-teacher/` — 4 files: at-risk, dashboard, student-teacher-views
  - Shared: `domain-sidebar.tsx`, `domain-types.ts`, `spine-projection.ts`

- **`l1/admin/`** — Admin panel (25 files)
  - `admin-shell.tsx`, `data-table.tsx`, `detail-drawer.tsx`, `diff-viewer.tsx`, `edit-flow.tsx`, `rbac-manager.tsx`, `tenant-manager.tsx`, `user-management.tsx`, `use-admin-api.ts`, `types.ts`
  - Pages: `actions-page`, `admin-today-page`, `audit-page`, `billing-page`, `connectors-page`, `governance-page`, `iam-page`, `knowledge-governance-page`, `observability-page`, `provisioning-page`, `registry-page`, `roles-page`, `schema-page`, `tenancy-page`, `tools-page`, `usage-page`, `users-page`

- **`l1/knowledge/`** — Knowledge workbench (6 files)
  - `KnowledgeWorkbench.tsx`, `document-governance-workbench.tsx`, `document-wiki-editor.tsx`, `org-memory-view.tsx`, `useDocumentGovernance.ts`, `useKnowledgeRegistry.ts`

- **`l1/navigation/`** — `command-palette.tsx`
- **`l1/notifications/`** — `notification-center.tsx`
- **`l1/bridge/`** — `bridge-dashboard.tsx`
- **`l1/command-palette/`** — `index.tsx`
- **`l1/twin/`** — `twin-workbench.tsx`
- **`l1/views/`** — `Entity360View.tsx`, `duplicate-resolution-view.tsx`, `entity-browser.tsx`, `knowledge-hub.tsx`, `product-view.tsx`
- **`l1/profile-page.tsx`**, **`l1/settings-page.tsx`**, **`l1/placeholder-view.tsx`**

#### `src/components/l2/` — Layer 2: Cognitive Layer (~25 files)
- `cognitive/`: `cognitive-panel-provider.tsx`, `cognitive-triggers.tsx`, `l2-drawer-animated.tsx`, `l2-redirect.tsx`, `sliding-panel.tsx`, `index.ts`
  - `panels/`: `context-panel.tsx`, `spine-panel.tsx`, `index.tsx`
  - `domain-happy-path/domain-happy-path-views.tsx`
- `insights/`: `ai-insight-popup.tsx`, `insight-popup-provider.tsx`, `twin-insights-surface.tsx`, `types.ts`, `index.ts`
- `signals/`: `live-signals-strip.tsx`
- `spine/`: `domain-data-registry.ts`, `metric-card.tsx`, `page-header.tsx`, `readiness-bar.tsx`, `spine-client.tsx`, `types.ts`

#### `src/components/l4/` — Layer 4: Memory Hub (6 files)
- `MemoryGovernanceStatus.tsx`, `MemoryHub.tsx`, `MemoryProposeForm.tsx`, `MemorySearch.tsx`, `MemoryVisibilityControls.tsx`, `index.ts`

#### `src/components/l7/` — Layer 7: Governance Workbench (6 files)
- `ApprovalCenter.tsx`, `AuditTrail.tsx`, `GovernanceStamp.tsx`, `PendingQueue.tsx`, `ProposalDetail.tsx`, `index.ts`

#### `src/components/layers/` — Layer Workbench Shells (5 files)
- `l4-memory-hub.tsx`, `l5-operations-workbench.tsx`, `l6-execution-workbench.tsx`, `l7-governance-workbench.tsx`, `layer-shell.tsx`

#### `src/components/shells/` — Shell Variants (7 files)
- `UnifiedShell.tsx` (1,016 lines) — New taxonomy shell (parallel route)
- `WorkShell.tsx`, `PersonalShell.tsx`, `memory-shell.tsx`
- `shared/GovernanceOverlay.tsx`, `shared/TwinSidebar.tsx`

#### `src/components/workbench/` — Department Workbenches (20 files)
- `bizops-workbench.tsx`, `cs-workbench.tsx`, `department-workbench.tsx`
- `panels/`: `connector-tile.tsx`, `curation-queue.tsx`, `ingestion-panel.tsx`, `normalization-progress.tsx`
- `primitives/`: `action-tile.tsx`, `entity-card.tsx`, `governance-panel.tsx`, `health-ring.tsx`, `insight-block.tsx`, `metric-tile.tsx`, `operational-canvas.tsx`, `timeline-stream.tsx`, `index.ts`
- `views/`: `department-data-grid.tsx`, `org-view.tsx`, `personal-view.tsx`

#### `src/components/ambient/` — Ambient UI (3 files)
- `context-chip.tsx`, `governance-trail.tsx`, `memory-drawer.tsx`

#### `src/components/bi/` — Business Intelligence (1 file)
- `bi-dashboard.tsx`

#### `src/components/billing/` — Billing & Paywall (7 files)
- `paywall/`: `FeatureGate.tsx`, `PlanBadge.tsx`, `PlanComparisonTable.tsx`, `UpgradePrompt.tsx`, `UsageMeter.tsx`, `index.ts`
- `subscriptions-page.tsx`

#### `src/components/common/` — Shared Utilities (10 files)
- `brand/logo.tsx`, `empty-chart.tsx`, `integratewise-logo.tsx`
- `error/l2-error-boundary.tsx`
- `layouts/kb-header.tsx`, `layouts/page-layouts.tsx`
- `motion/AnimateIn.tsx`, `motion/index.ts`
- `shared/EvidenceDrawer.tsx`, `shared/analytics-shell.tsx`
- `support/help-widget.tsx`
- `utils/numerology.ts`

#### `src/components/connectivity/` — Connectors & Integrations (3 files)
- `connectors/connect-button.tsx`, `connectors/oauth-callback.tsx`
- `integrations-hub.tsx`

#### `src/components/_deprecated/` — Deprecated Components (~130 files)
- `domain-shells/` — 12 old shell variants (account-success, bizops, finance, it-admin, marketing, personal, procurement, product-engineering, revops, salesops, service)
- `l1-views/` — 28 old views (ActHistory, AuditLogs, Today, WebhookEvents, ai-conversations, architecture, bridge, business, campaigns, content-library, context, data-flow, data-sources, finance, govern, home, knowledge, n8n, os-home, products, profile, sales-hub, services, strategic-hub, think, today, website-manager)
- `l2-components/` — 4 files: `CognitiveLayer.tsx`, `enhanced-evidence-drawer.tsx`, `intelligence-overlay-new.tsx`, `l2-drawer.tsx`
- `l2-removed/` — 30+ files: accelerators, ai-chat, approvals, bridge, correct-redo, decision-memory, document-storage, drift-detection, goal-framework, knowledge, policy, proactive-twin, simulation, think, triage-inbox, trust-dashboard, workflow-builder, workflows
- `other/` — 4 files: `command-palette.tsx`, `evidence-drawer.tsx`, `executive-dashboard.tsx`, `onboarding-flow.tsx`

---

## 4. Pages / Routes

### Top-Level Routes (`src/routes.tsx`)

| Route | Component | Auth | Purpose |
|-------|-----------|------|---------|
| `/` | `LandingPage` | Public | Marketing landing page (IntegrateWise brand) |
| `/app` | `Navigate` → `/app/workspace` | — | Redirect to workspace |
| `/app/*` | `AppShell` | **Required** | Main authenticated workspace shell |
| `/auth/callback` | `AuthCallbackPage` | Public | CF Gateway OAuth 2.0 callback |
| `/oauth/callback/:provider` | `OAuthCallbackPage` | Public | Connector-level OAuth callbacks (Nango) |
| `/dev/unified/*` | `MockUnifiedShell` | **None** | Dev preview of UnifiedShell (no auth) |
| `/metrics` | `MetricsPage` | Founder (JWT) | Cloudflare stack monitoring (Tenant 0) |
| `/dashboard` | `FounderDashboard` | Public | Real-time metrics + system health |
| `*` | `NotFound` | — | 404 page |

### App Shell Internal Routes (`/app/*`)
- The `AppShell` (`src/AppShell.tsx`) is a **stage-based state machine**:
  - `login` → `signup` → `provisioning` → `onboarding` → `loading` → `workspace`
- Within `workspace`, the `WorkspaceShellNew` handles its own routing via `ContentRouter` based on URL paths:
  - `/work/*` → Work view (domain-specific)
  - `/personal/*` → Personal view
  - `/app/unified/*` → `UnifiedShell` (parallel route, Option C)

---

## 5. Domain Modules (12 Domains)

Defined in `src/components/l1/workspace/workspace-config.ts`.

| Domain | Label | Primary Entity | Color Theme |
|--------|-------|----------------|-------------|
| `CUSTOMER_SUCCESS` | Account Success | Accounts | `#1a3a2a` (forest green) |
| `SALES` | Sales | Deals | `#2d5a3d` |
| `REVOPS` | Revenue Operations | Revenue | `#28332c` |
| `MARKETING` | Marketing | Campaigns | `#b8943f` (gold) |
| `PRODUCT_ENGINEERING` | Product & Engineering | Incidents | `#2d5a3d` |
| `FINANCE` | Finance | Invoices | `#2d5a3d` |
| `SERVICE` | Customer Service | Tickets | `#3d7a50` |
| `PROCUREMENT` | Procurement | Vendors | `#8a8580` |
| `IT_ADMIN` | IT & Admin | Systems | `#1a3a2a` |
| `STUDENT_TEACHER` | Student / Teacher | Students | `#3d7a50` |
| `BIZOPS` | Business Operations | Projects | `#2d5a3d` |
| `PERSONAL` | Personal | Tasks | `#2d5a3d` |

Each domain has:
- **Work navigation** (3-5 sections: L1 Core, Intelligence, Tools, Admin, plus domain-specific)
- **Dashboard metrics** (5 prioritized KPIs)
- **Primary + secondary entities**
- **Connector recommendations** (CRM, Task, Workspace, Other)
- **Happy Path navigation** (Today, Queue, Decisions — AI Assistant section)
- **Dedicated module registry** in `activation/onboarding/role-domain/{domain}/modules.ts`

---

## 6. Key Features

### Auth & Identity
- **OAuth 2.0 / PKCE** via Cloudflare Gateway (`auth.integratewise.ai` or `gateway.dev.integratewise.ai`)
- **Auth methods:** Email/password, Google SSO, GitHub SSO
- **Token strategy:** Access token in-memory, refresh token in localStorage, proactive refresh (exp - 5min)
- **Tenant isolation:** `tenant_id` in JWT, provisioned to D1 on signup
- **D1 profile reconciliation:** Workspace silently corrects domain/department from D1 on load

### Onboarding
- **6-step foundation gate:** `OnboardingFlow.tsx` (Welcome → Profile → Goals → Connectors → AI Loader → Workplace Loading)
- **Domain selection** during onboarding drives the entire workspace experience
- **Connector selection:** CRM, Task, Workspace, Collaboration, Email, Analytics
- **Persistence:** Onboarding metadata stored in both `localStorage` and `user_metadata`

### Workspace Shell (`WorkspaceShellNew`)
- **2 views:** Personal | Work (header tabs, not sidebar switcher)
- **ContentRouter:** Lazy-loaded, density-gated modules. Each module wrapped in `ModuleErrorBoundary`.
- **Personal:** Tasks, Calendar, Notes, Projects, Knowledge Hub, Bookmarks, AI Chat
- **Work:** Domain-specific content based on chosen role
- **Layer navigation:** Twin Workbench, Knowledge Workbench, Approval Center (L1-L7)

### Cognitive Layer (L2)
- **Event-driven sliding panel:** `l2-drawer-animated.tsx`
- **Surfaces:** Context Panel, Spine Panel, Evidence Panel
- **Triggers:** `iw:evidence:open`, `iw:cognitive:open`, `open-cognitive-layer` (⌘J)
- **Insight popups:** Proactive AI suggestions (`ai-insight-popup.tsx`, `twin-insights-surface.tsx`)
- **Live signals strip:** Real-time intelligence signals

### Digital Twin (L3)
- **Twin Workbench:** `twin-workbench.tsx`
- **Conversational chat:** SSE streaming with Entity 360 context (`twinChat`)
- **Proactive suggestions:** `twin()` endpoint
- **Action execution:** `twinAct` — draft-only or Govern → Act pipeline
- **Memory browser:** `twinMemories()`

### Memory Hub (L4)
- `MemoryHub.tsx`, `MemorySearch.tsx`, `MemoryProposeForm.tsx`
- **Governance status:** `MemoryGovernanceStatus.tsx`
- **Visibility controls:** `MemoryVisibilityControls.tsx`
- **Context-to-Truth loop:** Push AI insights back to Spine (`contextToTruth` API)

### Governance Workbench (L7)
- `ApprovalCenter.tsx`, `AuditTrail.tsx`, `PendingQueue.tsx`, `ProposalDetail.tsx`, `GovernanceStamp.tsx`
- HITL (Human-in-the-Loop) approval queue
- Policy management
- Audit trail export

### Admin Panel (`l1/admin/`)
- Full admin shell with 15+ pages
- Tenant management, user management, RBAC manager
- Schema management, billing, observability, IAM
- Customer Zero verification
- Approval workflows, registry, provisioning, tools, usage

### Billing & Entitlements
- `PlanBadge`, `PlanComparisonTable`, `UpgradePrompt`, `UsageMeter`, `FeatureGate`
- Tiers: `personal`, `free`, `starter`, `growth`, `enterprise`
- `plan-tiers.ts` and `entitlements.ts`

### Connectors & Integrations
- **Nango** (`@nangohq/frontend`) for OAuth-based connector management
- **Connector catalog:** Fetched from gateway (never hardcoded)
- **OAuth callback handler:** `oauth-callback.tsx`
- **Nango session tokens:** For secure Connect UI
- **Integrations Hub:** `integrations-hub.tsx`

### Command Palette
- `CommandPalette` in `l1/navigation/command-palette.tsx`
- Global search & command execution

### Realtime
- `useActionRealtime` hook — Supabase Realtime subscription for action status changes
- `RealtimeProvider` — SSE connections for live updates
- `use-sse.ts`, `sse-client.ts`, `stream-client.ts`

---

## 7. Unique Components (Not Typical)

These are **domain-specific or architecture-specific** components that do not exist in typical SaaS apps:

| Component | What It Is | Why It's Unique |
|-----------|-----------|-----------------|
| **HydrationFabric** | 5-provider data hydration system | Doppler + KV + REST + Spine + Static adapters combined |
| **SpineProvider / spine-client** | SSOT (Single Source of Truth) context | IntegrateWise's "Spine" architecture — all entity data flows through one context |
| **ContentRouter** | Lazy module loader with density gating | Only renders modules if the tenant has data density for them; includes error boundaries per module |
| **CognitivePanelProvider / L2Drawer** | Event-driven sliding panel system | Global cognitive layer triggered by keyboard (⌘J) or custom events |
| **DigitalTwin / TwinWorkbench** | AI conversational agent with Entity 360 | Proactive suggestions, action drafting, memory-aware chat |
| **MemoryHub / L4MemoryHub** | Organizational memory browser | Semantic search, memory governance, context-to-truth loop |
| **GovernanceOverlay / L7GovernanceWorkbench** | HITL approval center | Human-in-the-loop for AI-proposed actions |
| **AgentColony** | Multi-agent orchestration | Research, Analyst, Writer, Planner, Executor agents |
| **Context-to-Truth Loop** | Push AI insights back to Spine | `api.cognitive.contextToTruth()` — closes the feedback loop |
| **Domain Happy Path** | AI Assistant section per domain | Today → Queue → Decisions pattern repeated for every domain |
| **Data Density Scorer** | Module visibility gate | `shouldRenderModule()` — decides if a module should appear based on data availability |
| **Readiness Bar** | Spine connection status indicator | Shows if the Spine is connected, syncing, or offline |
| **Live Signals Strip** | Real-time intelligence signals | Inline alerts about anomalies, opportunities, risks |
| **Evidence Drawer** | Contextual evidence panel for any entity | Pulls evidence from Spine for decision support |
| **Insight Popup Provider** | Proactive AI insight toasts | Non-blocking AI suggestions that appear in-context |
| **L2ErrorBoundary** | Error boundary specifically for cognitive layer | Prevents cognitive layer crashes from breaking the workspace |
| **ModuleErrorBoundary** | Per-module error boundary | Each lazy-loaded module has its own retryable error boundary |
| **WorkplaceLoading / LoaderPhase1** | AI-powered loading phase | Shows connector progress, normalization status, data ingestion |
| **Fabric Admin Panel** | Runtime configuration editor | Admins can modify projection rules without code deploys |
| **SchemaDashboard / SchemaSection** | Schema-driven UI rendering | UI generated from backend schema definitions |
| **Projection system** | `lib/projection/` | Context resolver, module guard, nav builder, RBAC projection — rules engine for what appears |
| **Context Resolver** | `resolveContext()` | Maps domain + department → canonical view context (CTX) |
| **PermissionGate** | RBAC-based component rendering | Fine-grained role/permission checks at component level |
| **Numerology utility** | `utils/numerology.ts` | Likely business-numerology calculations (unique to IntegrateWise brand) |
| **GoalProvider / Goal Alignment Bar** | Goal framework context | Organizational goals tied to every entity and action |
| **UnifiedShell** | New taxonomy shell (Option C) | Parallel shell with 3 interaction modes: Operator, Think, Open Twin |

---

## 8. Dependencies (Key Libraries)

### Production Dependencies
| Library | Version | Purpose |
|---------|---------|---------|
| `react` | ^18.3.1 | UI framework |
| `react-dom` | ^18.3.1 | DOM renderer |
| `react-router` | ^7.0.0 | Client-side routing (Next.js replacement) |
| `@tanstack/react-query` | ^5.59.0 | Server state caching |
| `@supabase/supabase-js` | ^2.45.0 | Auth (legacy compat) + Realtime |
| `@nangohq/frontend` | ^0.70.7 | OAuth connector UI |
| `@radix-ui/*` | various | Headless UI primitives (30+ packages) |
| `tailwindcss` | ^4.1.3 | Utility CSS |
| `@tailwindcss/vite` | ^4.1.3 | Tailwind Vite plugin |
| `framer-motion` | ^11.11.0 | Animations |
| `motion` | ^11.11.0 | Framer Motion re-export |
| `gsap` | ^3.14.2 | Advanced animations |
| `recharts` | ^2.15.2 | Charts & dashboards |
| `reactflow` | ^11.11.4 | Workflow/node graphs |
| `react-dnd` + `react-dnd-html5-backend` | ^16.0.1 | Drag-and-drop |
| `react-hook-form` | ^7.55.0 | Form management |
| `react-resizable-panels` | ^2.1.7 | Resizable panels |
| `react-day-picker` | ^8.10.1 | Date picking |
| `embla-carousel-react` | ^8.6.0 | Carousels |
| `cmdk` | ^1.1.1 | Command palette |
| `vaul` | ^1.1.2 | Drawers |
| `sonner` | ^2.0.3 | Toast notifications |
| `lucide-react` | ^0.487.0 | Icons |
| `date-fns` | ^3.6.0 | Date utilities |
| `class-variance-authority` | ^0.7.1 | Component variants |
| `tailwind-merge` | ^2.5.0 | Tailwind class merging |
| `clsx` | ^2.1.1 | Class name utility |
| `input-otp` | ^1.4.2 | OTP input |

### Workspace Dependencies
| Package | Purpose |
|---------|---------|
| `@integratewise/config` | Shared config (workspace) |
| `@integratewise/rbac` | Shared RBAC rules (workspace) |
| `@integratewise/types` | Shared TypeScript types (workspace) |

### Dev Dependencies
| Library | Version | Purpose |
|---------|---------|---------|
| `vite` | 6.4.1 | Build tool |
| `@vitejs/plugin-react-swc` | ^3.10.2 | Fast SWC compilation |
| `typescript` | ^5.5.0 | Type checking |
| `playwright` | 1.58.2 | E2E testing |
| `@playwright/test` | 1.58.2 | E2E test runner |

---

## 9. Data / API Layer

### Architecture: BFF (Backend for Frontend) via Cloudflare Workers

The frontend talks to **6 backend services** through a single Cloudflare Gateway Worker:

| Service | Route Prefix | Purpose |
|---------|-------------|---------|
| **① Gateway** | `/api/v1/*` (catch-all) | Auth, routing, rate limiting |
| **② Connector Service** | `/api/v1/connector/*` | OAuth, Nango, webhooks, tool connections |
| **③ Pipeline Service** | `/api/v1/pipeline/*` | Entity ingestion, normalization, completeness |
| **④ Intelligence Engine** | `/api/v1/intelligence/*` | Signals, situations, agents, accelerators, predictions |
| **⑤ Knowledge Service** | `/api/v1/knowledge/*` | Documents, search, AI sessions, upload, processing |
| **⑥ Workspace BFF** | `/api/v1/workspace/*` | Dashboards, views, navigation, BI, space data |

### API Clients

#### `src/lib/gateway-client.ts` — `GatewayHttpClient`
- Singleton HTTP client wrapping `fetch`
- **Features:**
  - Auth header injection (`Authorization: Bearer <JWT>`)
  - Tenant ID injection (`x-tenant-id`)
  - **401 interceptor:** Refresh token → replay once
  - **429 interceptor:** Respect `Retry-After` header
  - **5xx retry:** Exponential backoff (1s, 2s, 4s, max 3 attempts)
  - **Offline detection:** Queue GET requests, replay on reconnect
  - **SSE support:** `EventSource` with token as query param
  - **Request timeout:** 30s default

#### `src/lib/api-client.ts` — Unified API Client (v3.6)
- **Primary client** used by all components.
- **Headers:** `Authorization`, `x-tenant-id`, `x-user-id`, `x-view-context`, `x-idempotency-key`, `x-approval-token`
- **Route helpers:** `workspace`, `pipeline`, `connector`, `intelligence`, `accelerator`, `knowledge`, `cognitive`, `agentColony`, `flowB`, `brainstorm`, `mcp`, `support`, `admin`
- **SSE streaming:** `apiStream()` for `brainstorm`, `think`, `twinChat`

#### `src/lib/spine-client.ts` — Spine SSOT Client
- Manages the "Spine" — the single source of truth for all entity data.
- Initializes with connected apps, user role, and domain.
- Used by `SpineProvider` context.

#### `src/lib/api.ts` / `src/lib/api-cs.ts` / `src/api/workspace-api.ts`
- Legacy API wrappers and domain-specific API clients.

### Realtime Data
- **Supabase Realtime:** Action status changes (`useActionRealtime`)
- **SSE (Server-Sent Events):** Brainstorm (⌘J), Think analysis, Twin chat
- **Gateway SSE:** `gatewayClient.sse()` for persistent connections

### Data Flow (Conceptual)
```
[Frontend] → [GatewayHttpClient / api-client.ts]
    ↓
[Cloudflare Gateway Worker] (auth, routing, rate limiting)
    ↓
[6 Microservices] → [Supabase PostgreSQL / D1 / R2 / KV / CouchDB]
```

### Key Data Concepts
- **Spine SSOT:** All entity data normalized into a single "Spine" context.
- **Projection:** Rules engine (`lib/projection/`) that decides what modules, nav items, and fields appear based on role, department, and data density.
- **Context Resolver:** Maps `(domain, department)` → canonical `CTX_*` string.
- **Hydration Fabric:** 5 adapters (Spine, REST, Doppler, KV, Static) that hydrate the frontend state on load.
- **Data Density Gating:** Modules only render if the tenant has sufficient data for them.

---

## 10. File Count Summary

| Category | Count |
|----------|-------|
| Total source files (`src/`) | ~623 |
| Component files (`src/components/`) | ~498 |
| UI primitives (`src/components/ui/`) | 68 |
| Deprecated components (`src/components/_deprecated/`) | ~130 |
| Domain L1 views (`src/components/l1/domains/*`) | ~200 |
| Hooks (`src/hooks/`) | 45 |
| Library files (`src/lib/`) | 35 |
| Contexts (`src/contexts/`) | 7 |
| Pages (`src/pages/`) | 11 |
| API clients (`src/api/`, `src/lib/api*`) | 5 |
| Types (`src/types/`) | 4 |
| Styles (`src/styles/`, `src/*.css`) | 3 |
| Vite plugins | 1 (`no-supabase-gateway-proxy`) |
| Scripts (`scripts/`) | 3 |
| E2E tests (`e2e/`) | Playwright suite |

---

## 11. Notable Architecture Decisions

1. **Next.js → Vite Migration:** Fully complete. Next.js imports are shimmed (`src/shims/next-*`). No Next.js dependencies remain.
2. **No Supabase Direct Calls:** The `no-supabase-gateway-proxy` Vite plugin enforces that all backend calls go through the Gateway Worker, not direct Supabase.
3. **Layer Architecture (L1-L7):** The codebase is explicitly organized around a 7-layer cognitive architecture:
   - L1 = Workspace/Primary surfaces
   - L2 = Cognitive overlay
   - L3 = Twin (AI agent)
   - L4 = Memory
   - L5 = Operations (internal only)
   - L6 = Execution / Handoff (internal only)
   - L7 = Governance
4. **Option C Shell (UnifiedShell):** A parallel shell at `/app/unified/*` that reuses all existing modules but provides a new nav taxonomy and 3 interaction modes (Operator, Think, Open Twin). Can be deleted without affecting `/app/*`.
5. **Mock/Dev Mode:** `MockUnifiedShell` and `MockWorkspaceApp` allow auth-free development.
6. **Figma-Driven Design:** `figma-theme-merged.css` and `integratewise-figma-tokens.json` show the design system is directly extracted from Figma.

---

*End of comprehensive inventory. Every folder, including deprecated, has been documented.*
