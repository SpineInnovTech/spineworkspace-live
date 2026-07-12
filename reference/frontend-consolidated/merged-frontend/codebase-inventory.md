# IntegrateWise `new-web` Codebase Inventory

**Generated:** 2026-07-04 19:54 IST  
**Path:** `/Users/nirmal/Documents/kimi/workspace/integratewise-frontend-consolidated/new-web`  
**Scope:** Every folder, file, and architectural surface — including deprecated and WIP areas.

---

## 1. Framework & Build Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| **Bundler** | Vite 6.4.1 | Fast dev, SWC-based builds |
| **Framework** | React 18.3.1 | Functional components, hooks |
| **Router** | React Router v7 (`react-router`) | Browser router, `createBrowserRouter` |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Custom design tokens, dark mode support |
| **UI Primitives** | Radix UI (full suite) | Headless accessible components |
| **Animation** | Framer Motion / `motion` | Page transitions, overlays, micro-interactions |
| **Charts** | Recharts | KPIs, bar/line/pie charts |
| **Icons** | Lucide React | Consistent iconography |
| **State** | React Context + localStorage | No Redux/Zustand; auth/spine/goal contexts |
| **TypeScript** | v5.5 | Strict typing throughout |

> **Note:** `new-web` does **not** have its own `package.json`, `vite.config.ts`, or `tsconfig.json` at its root. It appears to be a new application iteration that either inherits from the monorepo workspace (`old-web/package.json` defines `@integratewise/config` workspace dep) or is mid-migration. The `old-web/` directory contains the canonical build config.

---

## 2. Entry Points & Config Files

### Root-Level Files
| File | Purpose |
|------|---------|
| `main.tsx` | React 18 `createRoot` entry. Mounts `<App />` into `#root`. Imports `styles/index.css`. |
| `app/App.tsx` | Top-level `<AuthProvider>` + `<RouterProvider router={router}>` wrapper. No layout — routing handles everything. |
| `app/routes.tsx` | **Canonical route definition.** 6 routes: `/` (login), `/login`, `/signup`, `/forgot-password`, `/onboarding`, `/workspace/*`, `*` (404). |

### Styles ( `/styles/` )
| File | Purpose |
|------|---------|
| `index.css` | Root CSS import — likely chains the others. |
| `globals.css` | **Primary design system.** Tailwind v4 `@theme inline` with full brand token palette (`--iw-blue`, `--iw-pink`, `--iw-success`, etc.), dark mode, scrollbar styling, typography resets. |
| `theme.css` | Additional theme overrides. |
| `default_theme.css` | Base theme variables. |
| `fonts.css` | Font declarations. |
| `tailwind.css` | Tailwind directives. |

---

## 3. Routing & Pages

### `/app/pages/` — Top-Level Route Components
| File | Route | Description |
|------|-------|-------------|
| `auth-page.tsx` | `/`, `/login`, `/signup`, `/forgot-password` | Orchestrates login/signup/forgot-password forms. Redirects authenticated users to `/workspace` or `/onboarding`. |
| `onboarding-page.tsx` | `/onboarding` | Guards onboarding flow. Redirects unauthenticated to `/login`, completed users to `/workspace`. |
| `workspace-page.tsx` | `/workspace/*` | **The main application shell.** Injects `<SpineProvider>` + `<WorkspaceShell>` with user context. |
| `landing-page.tsx` | (hash-based) | Stub — landing is actually rendered via `App.tsx` hash routing (`#home`, `#app`, etc.). |
| `not-found-page.tsx` | `*` | 404 fallback. |

---

## 4. Component Inventory

### 4.1 Auth (`/app/components/auth/`)
| File | Description |
|------|-------------|
| `login-page.tsx` | Email/password login form, demo user shortcuts (`alex@integrateWise.io`, `nirmal@integratewise.ai`, `admin@integratewise.ai`). |
| `signup-page.tsx` | Registration form with name, email, password, company. |
| `forgot-password-page.tsx` | Password reset request form. |
| `intelligence-activation.tsx` | Post-auth intelligence onboarding/activation screen. |

### 4.2 Onboarding (`/app/components/onboarding/`)
| File | Description |
|------|-------------|
| `onboarding-flow.tsx` | **4-step wizard:** (1) Workspace Type (Personal/Work/Business), (2) Profile (Industry, Department, Company Size), (3) Goals (Primary objective selection), (4) Connectors (Ingress taxonomy — Direct/MCP/AI/API). Features full Ingress taxonomy with 5 connector groups: `core` (Continuity Bridge), `nango` (Direct OAuth), `mcp` (MCP Servers), `ai` (AI Providers), `api` (Custom). |

### 4.3 Workspace Shell (`/app/components/` — root level)
| File | Description |
|------|-------------|
| `workspace-shell.tsx` | **The central application orchestrator.** Renders `<Sidebar>`, `<TopBar>`, `<IntelligenceOverlay>`, `<CommandPalette>`, and routes to L1 modules or Twin sections. Handles keyboard shortcuts (`⌘K` = command palette, `⌘J` = intelligence overlay). Defines `CTX_MODULES` — per-context module lists. Injects `Operations` and `Admin` for `super_admin`. Shows intelligence alert banners (demo alerts). |
| `sidebar.tsx` | **Complex navigation component.** Context switcher (10 CTXs), Personal section, Department projection nav, Intelligence/Context layer, Twin section (expandable with Think/Do/Run groups), Framework capabilities (Governance, Ingress, Operations, Admin), User avatar + logout. Collapsible (52px ↔ 220px). |
| `top-bar.tsx` | Breadcrumb, global search trigger, notification bell (badge: 3), RBAC role badge, user avatar. |
| `l1-module-content.tsx` | **Module router.** Maps L1 modules to purpose-built components: `DashboardView` (Home), `DocumentStorage`, `MeetingsView`, `NotesView`, `TeamView`, `RisksView`, `ExpansionView`, `ProjectsView`, `SchemaRegistry`, `GovernanceWorkbench`, `IngressPlane`, `ContinuityShell`, `SalesPipeline`, `ContactsView`, `LeadsView`, `AccountsView`, `TasksView`, `CalendarView`, `OpsAnalyticsView`. Includes `CardGridView` fallback for generic entity browsing. |
| `command-palette.tsx` | `⌘K` global search. Commands organized by category: Quick Actions, Pages, Admin & Governance, Accounts, Contacts, Documents. Keyboard-navigable (↑↓, Enter, Esc). |
| `intelligence-overlay.tsx` | `⌘J` cognitive overlay. Bottom-sheet (70vh) with 7 tabs: Activity (signals), Insights (AI-generated), Approvals (HITL proposals), Governance (policies), Sources (evidence/provenance), Handoff (execution packages), Pulse (domain readiness). |
| `profile-page.tsx` | User profile settings. |
| `settings-page.tsx` | General settings (placeholder for tenant self-service). |
| `subscriptions-page.tsx` | Billing/subscription management. |

### 4.4 Spine — Data & API Layer (`/app/components/spine/`)
| File | Description |
|------|-------------|
| `spine-client.tsx` | **The single backend gateway consumer.** 635-line API client + React context/hooks. Defines `API_BASE` from `VITE_IW_GATEWAY_URL`. Exposes: `initializeSpine`, `fetchProjection`, `fetchReadiness`, `fetchEntities`, CSM API (`initializeCSM`, `fetchCSMTable`, `fetchCSMRecord`), Universal Domain API (`fetchDomainRegistry`, `initializeAllDomains`, `fetchDomainTable`, `fetchDomainRecord`, `createDomainRecord`, `updateDomainRecord`, `deleteDomainRecord`). React hooks: `useSpineProjection`, `useSpineReadiness`, `useSpineEntities`, `useDomainTable`, `useDomainRegistry`. `<SpineProvider>` manages global spine initialization state. |
| `types.ts` | Core architecture contracts: `CTXEnum` (10 contexts), `L1Module` (28 modules), `L2Component` (15 components), `GoalRef`, `ApprovalToken`, `HITLProposal`, `SpineEntity`, `ViewContext`, `IntelligenceAlert`. |
| `schema-registry.tsx` | Schema management UI (placeholder). |
| `schema-ai-synthesis.tsx` | AI-driven schema generation UI. |
| `connector-discovery.tsx` | Connector discovery/wizard flow. |
| `readiness-bar.tsx` | Readiness indicator component. |
| `domain-data-registry.ts` | Domain data registry (constants). |
| `spine-projection.ts` | Projection type definitions. |

### 4.5 Domains — Department Shells (`/app/components/domains/`)

#### Domain Infrastructure
| File | Description |
|------|-------------|
| `domain-types.ts` | Defines 5 `DomainId`s: `integratewise-apac`, `personal`, `account-success`, `revops`, `salesops`. Each has config: label, gradient, accent color, spine projection, suggested connectors, default role. |
| `domain-sidebar.tsx` | Reusable collapsible sidebar for domain shells. Supports sections, badges, SSOT source count, back-to-console button. |
| `domain-views.tsx` | Shared domain view primitives: `ViewHeader`, `EmptyState`, `QuickActionRow`. Also contains `MeetingsView`, `NotesView`, `TeamView`, `RisksView`, `ExpansionView`, `ProjectsView` with local state management. |
| `spine-projection.ts` | Spine projection utilities for domains. |

#### Account Success (`/app/components/domains/account-success/`)
**The most elaborate domain shell — 16 entity-table views + intelligence overlay.**
| File | Description |
|------|-------------|
| `shell.tsx` | Domain shell with 17 nav items organized into 6 sections: Executive, Core, Strategy, Capabilities, Operations, Risk & Insights. |
| `dashboard.tsx` | Account Success home dashboard. |
| `intelligence-overlay.tsx` | Domain-specific L2 intelligence overlay. |
| `csm-data.ts` | Mock/seed data for CSM entities. |
| `csm-intelligence-data.ts` | Intelligence seed data. |
| `accounts-view.tsx`, `contacts-view.tsx`, `csm-calendar.tsx`, `documents-view.tsx`, `meetings-view.tsx`, `projects-view.tsx`, `tasks-view.tsx` | Legacy view stubs (now superseded by `views/` folder). |
| **Views (`/views/`):** | |
| `account-master-view.tsx` | Master account registry. |
| `people-team-view.tsx` | Team and stakeholder management. |
| `business-context-view.tsx` | Business context documentation. |
| `strategic-objectives-view.tsx` | OKR/strategic goal tracking. |
| `capabilities-view.tsx` | MuleSoft capability mapping. |
| `value-streams-view.tsx` | Value stream visualization. |
| `api-portfolio-view.tsx` | API asset inventory. |
| `platform-health-view.tsx` | Platform health metrics. |
| `initiatives-view.tsx` | Initiative/project tracking. |
| `risk-register-view.tsx` | Risk register management. |
| `stakeholder-outcomes-view.tsx` | Stakeholder outcome tracking. |
| `engagement-log-view.tsx` | Customer engagement history. |
| `success-plans-view.tsx` | Success plan management. |
| `task-manager-view.tsx` | Task management within CS. |
| `insights-view.tsx` | Generated insights feed. |
| `product-client-view.tsx` | Product intelligence for clients. |
| `company-growth-view.tsx` | Company growth metrics. |

#### RevOps (`/app/components/domains/revops/`)
| File | Description |
|------|-------------|
| `shell.tsx` | 8 views: Dashboard, Pipeline, Forecast, Quota, Analytics, Cohorts, Teams, Metrics. |
| `dashboard.tsx` | Revenue dashboard. |
| `revops-views.tsx` | Exports `PipelineView`, `ForecastView`, `QuotaView`, `AnalyticsView`, `CohortView`, `TeamView`, `MetricsView`. |

#### SalesOps (`/app/components/domains/salesops/`)
| File | Description |
|------|-------------|
| `shell.tsx` | 8 views: Dashboard, Pipeline, Deals, Contacts, Activities, Sequences, Automation, Analytics. |
| `dashboard.tsx` | Sales dashboard. |
| `salesops-views.tsx` | Exports `PipelineKanban`, `DealsView`, `ContactsView`, `ActivitiesView`, `SequencesView`, `SalesAnalyticsView`. |

#### Personal (`/app/components/domains/personal/`)
| File | Description |
|------|-------------|
| `shell.tsx` | 8 views: Today, Tasks, Calendar, Notes, Goals, Knowledge, Focus Timer, Bookmarks. |
| `dashboard.tsx` | Personal productivity dashboard. |
| `personal-views.tsx` | Exports `FocusView`, `KnowledgeView`, `BookmarksView`. |

### 4.6 Business Ops (`/app/components/business-ops/`)
| File | Description |
|------|-------------|
| `dashboard.tsx` | Business operations overview dashboard. |
| `accounts.tsx` | Account management view. |
| `analytics-view.tsx` | Cross-functional analytics. |
| `calendar-view.tsx` | Calendar/schedule view. |
| `documents.tsx` | Document management. |
| `integrations.tsx` | Integration configuration (legacy). |
| `tasks.tsx` | Task management. |
| `workflow-canvas.tsx` | Visual workflow builder/canvas. |
| `workflows.tsx` | Workflow management list. |

### 4.7 Sales (`/app/components/sales/`)
| File | Description |
|------|-------------|
| `dashboard.tsx` | Sales rep dashboard. |
| `activities.tsx` | Activity tracking (calls, emails, meetings). |
| `contacts.tsx` | Contact management. |
| `deals.tsx` | Deal/opportunity management. |
| `forecasting.tsx` | Revenue forecasting. |
| `pipeline.tsx` | Pipeline Kanban/visualization. |
| `quotes.tsx` | Quote/proposal management. |

### 4.8 Marketing (`/app/components/marketing/`)
| File | Description |
|------|-------------|
| `dashboard.tsx` | Marketing performance dashboard. |
| `attribution.tsx` | Attribution modeling. |
| `campaigns.tsx` | Campaign management. |
| `email-studio.tsx` | Email builder/editor. |
| `forms.tsx` | Lead form builder. |
| `social.tsx` | Social media management. |

### 4.9 CRM (`/app/components/crm/`)
| File | Description |
|------|-------------|
| `leads-view.tsx` | Lead capture and qualification view. |

### 4.10 Document Storage (`/app/components/document-storage/`)
| File | Description |
|------|-------------|
| `document-storage.tsx` | Document repository with folder/file browsing. |
| `mock-data.ts` | Sample document data. |
| `types.ts` | Document entity types. |

### 4.11 Admin (`/app/components/admin/`)
| File | Description |
|------|-------------|
| `admin-dashboard.tsx` | **Super-admin surface.** 4 tabs: Release Readiness (7 checkpoints with pass/partial/fail + release gate), Tenants (registry with 6 demo tenants), RBAC (4 role tiers: super_admin/admin/member/viewer with capability lists), Platform Health (CF Workers metrics, 8 canonical worker registry). |
| `approval-workflows.tsx` | HITL approval workflow builder. |
| `mock-data.ts` | Admin mock data. |
| `operations-surface.tsx` | Platform operations surface (super_admin). |
| `rbac-manager.tsx` | Role-based access control manager. |
| `tenant-admin.tsx` | Tenant administration (single tenant view). |
| `tenant-manager.tsx` | Multi-tenant management. |
| `types.ts` | Admin-specific types. |
| `user-management.tsx` | User list and management. |

### 4.12 Twin UI — AI Layer (`/app/components/twin-ui/`)
**The most unique component group. A complete AI agent workbench.**
| File | Description |
|------|-------------|
| `twin-shell.tsx` | Twin workbench shell with 52px icon-nav strip. 7 nav groups: Interact, Continuity, Tasks, Agents, Execution, Config, Health. Supports fullscreen expand. |
| `twin-chat.tsx` | Conversational AI chat interface. |
| `twin-conversations.tsx` | Conversation history browser. |
| `twin-sessions.tsx` | Session management. |
| `twin-memory.tsx` | Working memory / short-term context. |
| `twin-knowledge.tsx` | Knowledge base / long-term memory. |
| `twin-agent-memory.tsx` | Per-agent memory management. |
| `twin-bench.tsx` | Task bench — pending and approved tasks. |
| `twin-logs.tsx` | Agent execution logs. |
| `twin-workflows.tsx` | Agent workflow definitions. |
| `twin-executions.tsx` | Workflow execution history. |
| `twin-config.tsx` | Exports `TwinSkills`, `TwinAgents`, `TwinModels`, `TwinTools` — agent configuration surfaces. |
| `twin-observability.tsx` | Agent health, latency, cost observability. |
| `entity-twin-panel.tsx` | Entity-specific digital twin panel. |

### 4.13 Goal Framework (`/app/components/goal-framework/`)
| File | Description |
|------|-------------|
| `goal-schema.ts` | **637-line comprehensive goal taxonomy.** Defines `PRODUCT_ORG_GOALS` and `SERVICES_ORG_GOALS` with full North Star → Strategic → Department → Team → Individual hierarchies. Includes complete KPI definitions with sparklines, value streams, entity-goal mappings, `traceGoalToNorthStar()`, `computeGoalAlignment()`. |
| `goal-context.tsx` | React context for goal state management. |
| `goal-alignment-bar.tsx` | Visual goal alignment indicator. |

### 4.14 Governance (`/app/components/governance/`)
| File | Description |
|------|-------------|
| `governance-workbench.tsx` | Policy management, audit trail, governance decisions UI. |

### 4.15 Ingress (`/app/components/ingress/`)
| File | Description |
|------|-------------|
| `ingress-plane.tsx` | Connector/schema/source management surface. Proof, lineage, audit. |

### 4.16 Continuity (`/app/components/continuity/`)
| File | Description |
|------|-------------|
| `continuity-shell.tsx` | Memory continuity infrastructure UI. |

### 4.17 Shared Components (`/app/components/shared/`)
| File | Description |
|------|-------------|
| `analytics-shell.tsx` | Reusable analytics layout wrapper. |

### 4.18 UI Primitives (`/app/components/ui/`)
**Full shadcn/ui-style component library — 40+ components:**
`accordion`, `alert-dialog`, `alert`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `button`, `calendar`, `card`, `carousel`, `chart`, `checkbox`, `collapsible`, `command`, `context-menu`, `dialog`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`, `input`, `label`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `sonner`, `switch`, `table`, `tabs`, `textarea`, `toggle-group`, `toggle`, `tooltip`, `use-mobile`, `utils`.

### 4.19 Notifications (`/app/components/notifications/`)
| File | Description |
|------|-------------|
| `notification-center.tsx` | Dropdown notification panel with demo alerts. |

### 4.20 Figma Integration (`/app/components/figma/`)
| File | Description |
|------|-------------|
| `ImageWithFallback.tsx` | Image component with fallback handling for Figma assets. |

### 4.21 Landing Page (`/app/components/landing/`)
**Complete marketing site with 20+ sections:**
| File | Description |
|------|-------------|
| `Navbar.tsx` | Fixed nav with mobile hamburger. Links: The Why, Who It's For, Architecture, Pricing, Go to App. |
| `Hero.tsx` | Hero with animated dashboard mockup, value props, social proof. |
| `Problem.tsx` / `ProblemPage.tsx` | Problem statement section/page. |
| `Audience.tsx` / `AudiencePage.tsx` | Target audience section/page. |
| `HowItWorks.tsx` | Product walkthrough. |
| `Differentiators.tsx` / `DifferentiatorsDetail.tsx` | Competitive differentiation. |
| `ROIStats.tsx` | ROI statistics. |
| `Tier1Features.tsx` | Feature tier breakdown. |
| `Integrations.tsx` | Integration showcase. |
| `Pricing.tsx` / `PricingPage.tsx` | Pricing tiers. |
| `Comparison.tsx` | Competitor comparison. |
| `CustomerStory.tsx` / `StoryPage.tsx` | Customer testimonials. |
| `FounderStory.tsx` | Founder narrative. |
| `DemoPage.tsx` | Demo booking/request. |
| `ContactPage.tsx` | Contact form. |
| `TechnicalPage.tsx` | Technical architecture explanation. |
| `SecurityPage.tsx` | Security/compliance page. |
| `PrivacyPage.tsx` | Privacy policy. |
| `TermsPage.tsx` | Terms of service. |
| `Footer.tsx` | Site footer. |
| `Layout.tsx` | Simple layout wrapper for subpages. |
| `logo.tsx` | Logo component + LogoMark SVG. |

### 4.22 Website (`/app/components/website/`)
| File | Description |
|------|-------------|
| `blog.tsx` | Blog content surface. |
| `dashboard.tsx` | Public-facing dashboard demo. |

---

## 5. Context & State Management

| File | Purpose |
|------|---------|
| `app/context/auth-context.tsx` | **Authentication state.** Mock auth with localStorage persistence. Demo users bypass onboarding. Maps department selection to allowed workspaces (`CTX_SALES`, `CTX_CS`, etc.). 10 CTXs supported. |
| `app/components/goal-framework/goal-context.tsx` | Goal alignment state, org type selection, entity-goal resolution. |
| `app/components/spine/spine-client.tsx` | Spine initialization state, connector management, readiness data. |

---

## 6. Domain Modules (CTX System)

IntegrateWise defines **10 department contexts (CTX):**

| CTX | Label | Domain Shell | Primary Modules | Use Case |
|-----|-------|-------------|-----------------|----------|
| `CTX_BIZOPS` | Business Ops | Main workspace | All modules | Cross-functional ops |
| `CTX_SALES` | Sales | SalesOps domain | Leads, Pipeline, Accounts, Contacts, Meetings, Docs | Sales execution |
| `CTX_CS` | Customer Success | Account Success domain | Accounts, Risks, Expansion, Docs, Meetings, Tasks | Account health & renewals |
| `CTX_MARKETING` | Marketing | Main workspace | Analytics, Contacts, Docs, Calendar | Campaign & MQL management |
| `CTX_SUPPORT` | Support | Main workspace | Accounts, Contacts, Tasks, Calendar, Knowledge Space | Ticket & SLA management |
| `CTX_PM` | Projects | Main workspace | Projects, Tasks, Docs, Meetings, Calendar | Project delivery |
| `CTX_TECH` | Engineering | Main workspace | Projects, Tasks, Docs, Knowledge Space | Dev & sprint ops |
| `CTX_HR` | People | Main workspace | Team, Tasks, Docs, Meetings | HR & hiring |
| `CTX_FINANCE` | Finance | Main workspace | Accounts, Docs, Analytics | Financial reporting |
| `CTX_LEGAL` | Legal | Main workspace | Docs, Tasks, Analytics | Contracts & compliance |

**4 standalone domain shells** exist for specialized work:
- `account-success` (CS)
- `revops` (Revenue Operations)
- `salesops` (Sales Operations)
- `personal` (Individual productivity)

---

## 7. Key Features & Unique Capabilities

### 7.1 The Spine — Canonical Truth Layer
- Single backend gateway via Cloudflare Worker (`integratewise-gateway`)
- Entity normalization across all connected tools
- SSOT (Single Source of Truth) with provenance tracking
- Readiness scoring per department
- 6-layer platform stack: L1 Clerk → L2 Connectivity → L3 Normalizer → L4 Spine → L5 Projection → L6 Accelerators

### 7.2 The Twin — AI Agent Workbench
- 13 surfaces: Chat, Conversations, Sessions, Memory, Knowledge, Bench, Agents, AgentMemory, Logs, Skills, Workflows, Executions, Models, Tools, Observability
- Grouped into: Interact, Continuity, Tasks, Agents, Execution, Config, Health
- Full-screen expandable mode
- HITL (Human-in-the-Loop) approval gate

### 7.3 Intelligence Overlay — Cognitive Layer
- 7 tabs: Activity, Insights, Approvals, Governance, Sources, Handoff, Pulse
- Signals: critical/warning/info severity with real-time indicators
- Insights: Opportunity/Risk/Action/Pattern/Trend types with goal impact scores
- Evidence: Data provenance chain with confidence scores
- Approvals: Approve/Deny AI action proposals with governance stamps
- Handoff: Canonical execution packages with entity, mutation, evidence, governance stamp
- Pulse: Domain readiness scores, spine health, total entities

### 7.4 Goal-Anchored Schema
- Every entity traces to org growth or client outcomes
- Two org archetypes: `PRODUCT` (PLG) and `SERVICES` (delivery excellence)
- Two lenses: `PROVIDER` (internal growth) and `CLIENT` (external value)
- Complete goal trees with KPIs, value streams, alignment computation
- `ENTITY_GOAL_MAP_PRODUCT` and `ENTITY_GOAL_MAP_SERVICES` define which entities contribute to which goals per department

### 7.5 Ingress Taxonomy — 5 Connector Types
1. **Direct** (Nango OAuth): 500+ SaaS apps — Salesforce, HubSpot, Slack, Zendesk, Stripe, Jira, Gmail, etc.
2. **MCP Servers**: One protocol → many downstream systems (GitHub MCP, Notion MCP, Linear MCP, Brave Search MCP)
3. **AI Providers**: Reasoning engines — IW Pro, Claude, GPT-4o, Gemini, Mistral
4. **API/Custom**: REST, GraphQL, Webhooks, PostgreSQL
5. **Domain Projections**: Semantic normalizers — CRM Domain (SF+HubSpot+Zoho), Support Domain (Zendesk+Freshdesk+Intercom), etc.
6. **Accelerators**: L6 pre-built solutions — Customer Success, RevOps Intelligence, Engineering Ops, Support Intelligence

### 7.6 Governance — Hard Architecture
- 4 non-negotiable rules: No write without active schema, No action without approval, Memory via Triage Bot only, Agents speak through Spine
- Release readiness dashboard with 7 checkpoints
- Release gate (Ship / Hold / Rollback)
- RBAC: 4 tiers (super_admin, admin, member, viewer)
- Tenant registry with health, lifecycle, bridge status

### 7.7 Progressive Disclosure Morning Brief (DashboardView)
- "Today's Focus" — role-specific morning brief
- 6 sections: Recall strip (Twin overnight), What changed (signals), Today's map (calendar), Needs you (prioritized tasks), Act (quick actions), Capture (log/note/commit)
- Department-specific: CS, Sales, Marketing, BizOps, Support, PM, Tech, HR, Finance, Legal
- Each has unique KPIs, quick actions, today's focus, and signals

### 7.8 Command Palette (⌘K)
- Global search across all systems via Spine
- Categories: Quick Actions, Pages, Admin & Governance, Accounts, Contacts, Documents
- Keyboard navigation with highlighting

### 7.9 Keyboard Shortcuts
- `⌘K`: Command Palette
- `⌘J`: Intelligence Overlay
- `⌘⇧I`: Domain Intelligence Overlay (in Account Success shell)

---

## 8. Dependencies (from `old-web/package.json` — monorepo shared)

### Production
- `@nangohq/frontend` — OAuth connector wall
- `@radix-ui/react-*` — 20+ headless UI primitives
- `@tanstack/react-query` — Server state management
- `@supabase/supabase-js` — Database (legacy, being phased out per `check:no-supabase` script)
- `class-variance-authority`, `clsx`, `tailwind-merge` — Utility class management
- `cmdk` — Command palette primitive
- `date-fns` — Date manipulation
- `embla-carousel-react` — Carousels
- `framer-motion` / `motion` — Animations
- `gsap` — Advanced animations
- `input-otp` — OTP inputs
- `lucide-react` — Icons
- `react-day-picker` — Calendar component
- `react-dnd` + `react-dnd-html5-backend` — Drag & drop
- `react-hook-form` — Form management
- `react-resizable-panels` — Resizable layouts
- `react-router` — Routing
- `reactflow` — Workflow/node graph visualizations
- `recharts` — Charts
- `sonner` — Toast notifications
- `vaul` — Drawer primitive

### Dev
- `@tailwindcss/vite` — Tailwind v4 Vite integration
- `@vitejs/plugin-react-swc` — SWC-based React plugin
- `playwright` — E2E testing
- `tailwindcss` v4 — Utility CSS
- `typescript` — Type checking
- `vite` 6.4.1 — Build tool

---

## 9. Data / API Layer

### Backend Architecture
- **Gateway:** `integratewise-gateway` (Cloudflare Worker)
- **Environment:** `VITE_IW_GATEWAY_URL` or fallback to `https://mcp.integratewise.ai`
- **Auth:** Clerk JWT Bearer tokens (`session.getToken()`)
- **Internal Services:** Continuity, Knowledge, Pipeline (backend-only bindings)

### API Endpoints (from `spine-client.tsx`)
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/spine/initialize` | POST | Initialize Spine with connectors |
| `/spine/projection/:department` | GET | Fetch department projection |
| `/spine/readiness` | GET | Readiness scores |
| `/spine/entities/:type` | GET | Entity list with provenance |
| `/spine/metadata` | GET | Spine metadata |
| `/spine/connector/add` | POST | Add new connector |
| `/csm/initialize` | POST | Seed CSM 16-table data model |
| `/csm/:table` | GET/POST | CSM table CRUD |
| `/csm/:table/:id` | GET/PUT/DELETE | CSM record CRUD |
| `/domain/registry` | GET | Full domain registry |
| `/domain/initialize-all` | POST | Bulk domain initialization |
| `/domain/:domain/initialize` | POST | Single domain init |
| `/domain/:domain/schema` | GET | Domain schema |
| `/domain/:domain/:table` | GET/POST | Domain table CRUD |
| `/domain/:domain/:table/:id` | GET/PUT/DELETE | Domain record CRUD |

### Real-time / Streaming
- WS `/api/v1/stream` — Real-time SSE/WebSocket
- MCP `/api/v1/mcp` — MCP Server endpoint

---

## 10. Unique Components (Not Found in Typical Apps)

| Component | Why It's Unique |
|-----------|-----------------|
| **Intelligence Overlay** | A dedicated "cognitive layer" with signals, insights, evidence chains, HITL approvals, governance events, and handoff packages — not just a notification panel. |
| **Twin Shell** | A full AI agent workbench with 13 surfaces (Chat, Memory, Knowledge, Bench, Agents, Workflows, Executions, Observability) — essentially an IDE for AI agents. |
| **Goal-Anchored Schema** | Every entity carries `goal_refs[]`. The UI computes alignment scores and traces every metric to North Star goals. Two complete org archetype trees (PRODUCT + SERVICES). |
| **Ingress Taxonomy** | 5 distinct connector types (Direct, MCP, AI, API, Domain Projection) with the concept that "one MCP server gives indirect access to many downstream systems." |
| **Domain Projections** | Semantic normalizers that map multiple tools (e.g., Salesforce + HubSpot + Zoho) into one canonical schema — not just individual connectors. |
| **Accelerators** | L6 pre-packaged business solutions that combine connectors + workflows + memory + Twin prompts into one deployable unit. |
| **Spine Readiness** | Per-department readiness scoring with `off`/`adding`/`seeded`/`live` states, coverage/completeness/freshness/confidence metrics. |
| **Progressive Disclosure Morning Brief** | Dashboard that reveals information in collapsible sections: recall → signals → calendar → priorities → actions → capture. Role-specific for 10 departments. |
| **Governance Workbench** | Hard architectural enforcement (no write without schema, no action without approval) with policy list and recent decision audit. |
| **Release Gate** | Admin surface with 7 checkpoint readiness checks and physical Ship/Hold/Rollback buttons. |
| **HITL Proposals** | AI action proposals with confidence %, goal impact score, and Approve/Deny/Execute flow. |
| **Canonical Packages** | Handoff executions carry a "canonical package" — entity, mutation, evidence, governance stamp — for audit trail. |
| **Entity Twin Panel** | Per-entity digital twin view showing synthesized context from all connected sources. |
| **Schema AI Synthesis** | AI-driven schema generation and drift detection UI. |
| **Spine Client** | A 635-line API client that is also a React context provider with hooks — tightly coupled data fetching and global state. |

---

## 11. File Structure Summary

```
new-web/
├── main.tsx                          # React entry point
├── app/
│   ├── App.tsx                       # Root app wrapper
│   ├── routes.tsx                    # 6-route browser router
│   ├── context/
│   │   └── auth-context.tsx          # Auth state + localStorage
│   ├── pages/
│   │   ├── auth-page.tsx             # Login/Signup/Forgot orchestrator
│   │   ├── onboarding-page.tsx       # Onboarding guard
│   │   ├── workspace-page.tsx        # Main app shell guard
│   │   ├── landing-page.tsx          # Landing stub
│   │   └── not-found-page.tsx        # 404
│   ├── components/
│   │   ├── workspace-shell.tsx         # Central orchestrator
│   │   ├── sidebar.tsx               # 10-CTX navigation + Twin
│   │   ├── top-bar.tsx               # Breadcrumb + search + notifications
│   │   ├── l1-module-content.tsx     # Module router + DashboardView
│   │   ├── command-palette.tsx       # ⌘K global search
│   │   ├── intelligence-overlay.tsx  # ⌘J cognitive layer
│   │   ├── integrations-hub.tsx      # L1-L6 connectivity stack
│   │   ├── profile-page.tsx            # User profile
│   │   ├── settings-page.tsx           # Settings
│   │   ├── subscriptions-page.tsx    # Billing
│   │   ├── auth/                     # 4 auth screens
│   │   ├── onboarding/               # 4-step wizard
│   │   ├── spine/                    # API client + types + registry
│   │   ├── domains/                  # Domain shells + shared views
│   │   │   ├── domain-types.ts
│   │   │   ├── domain-sidebar.tsx
│   │   │   ├── domain-views.tsx
│   │   │   ├── account-success/      # 16-view CS shell + intelligence overlay
│   │   │   ├── revops/               # 8-view RevOps shell
│   │   │   ├── salesops/             # 8-view SalesOps shell
│   │   │   └── personal/             # 8-view Personal shell
│   │   ├── business-ops/             # 9 ops components
│   │   ├── sales/                    # 7 sales components
│   │   ├── marketing/                # 6 marketing components
│   │   ├── crm/                      # Leads view
│   │   ├── document-storage/         # Doc repo + types + mock data
│   │   ├── admin/                    # 8 admin surfaces (super_admin)
│   │   ├── twin-ui/                  # 13 AI agent workbench surfaces
│   │   ├── goal-framework/           # Goal taxonomy + context + alignment bar
│   │   ├── governance/               # Governance workbench
│   │   ├── ingress/                  # Ingress plane
│   │   ├── continuity/             # Continuity shell
│   │   ├── shared/                   # Analytics shell
│   │   ├── ui/                       # 40+ shadcn/ui primitives
│   │   ├── notifications/            # Notification center
│   │   ├── figma/                    # ImageWithFallback
│   │   ├── landing/                  # 20+ marketing sections
│   │   ├── website/                  # Blog + public dashboard
│   │   └── imports/                  # Pasted text imports
│   └── imports/                      # (empty or asset dir)
├── imports/                          # Asset dump (screenshots, videos, wireframes, SVGs, pasted text)
│   ├── pasted_text/
│   └── [~30 image/video/markdown files]
└── styles/
    ├── index.css
    ├── globals.css                   # Full design system tokens
    ├── theme.css
    ├── default_theme.css
    ├── fonts.css
    └── tailwind.css
```

---

## 12. Observations & Notes

1. **No `package.json` in `new-web/`**: This directory is either a work-in-progress app that will merge into the monorepo workspace, or it intentionally shares the `old-web/` build configuration. The `old-web/package.json` defines the full dependency set.

2. **Mock Auth**: Authentication is fully mocked with localStorage. Demo users (`alex@integrateWise.io`, `nirmal@integratewise.ai`, `admin@integratewise.ai`) get `super_admin` role and bypass onboarding.

3. **Backend Not Wired**: The `spine-client.tsx` explicitly notes: "⚠️ SWAP THIS URL when CF gateway endpoint is confirmed." Legacy paths return 4xx errors as expected. The app is designed to gracefully degrade — empty states explain what connectors are needed.

4. **Goal Schema is Enormous**: `goal-schema.ts` at 637 lines is one of the largest single files. It contains two complete organizational goal trees with 50+ goals, 25+ KPIs, and full entity-goal mapping matrices. This is the architectural heart of the product.

5. **Landing Page is Hash-Routed**: The marketing site uses `window.location.hash` routing (`#home`, `#app`, `#problem`, etc.) rather than React Router, suggesting it's designed to be served as a single-page static site or embedded within the app.

6. **imports/ is a Dump**: The top-level `imports/` directory contains screenshots, videos, wireframes, SVG data URLs, and pasted text — this is a **design handoff / asset staging area**, not production code. It includes a 3MB video and multiple 1MB+ PNGs.

7. **Tailwind v4**: Uses the new `@theme inline` directive and `@custom-variant dark` — bleeding-edge Tailwind configuration.

8. **Continuity is Intentionally Hidden**: Per `workspace-shell.tsx` comments: "Continuity is intentionally absent here — it's internal infrastructure. You feel it but you don't navigate to it."
