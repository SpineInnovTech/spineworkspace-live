# IntegrateWise OS — Comprehensive Web Backup Inventory

**Date:** 2026-07-04  
**Source:** `/Users/nirmal/Documents/kimi/workspace/web-backup-extracted/web-backup-1782830336/`  
**Status:** Production-ready codebase snapshot

---

## 1. Framework & Build Configuration

### Next.js App Router (v16.0.10)
This is a **Next.js App Router** application using **React 19.2.0** and **TypeScript 5.x**. The `app/` directory is named `app_real/` in this backup (likely a deployment artifact or extracted rename).

| Config File | Key Details |
|-------------|-------------|
| `package.json` | `@integratewise/os` v1.0.0, private. Next.js 16.0.10, React 19.2.0, Tailwind 4.1.9 |
| `next.config.mjs` | ESM config. `ignoreBuildErrors: true`. Turbopack root set to `../..`. Image optimization enabled (avif/webp). Strict security headers (X-Frame-Options: DENY, nosniff, XSS protection). API routes cache `no-store`. Static assets cache `immutable` 1 year. Images cache `max-age=86400` |
| `tsconfig.json` | `target: ES6`, `module: esnext`, `moduleResolution: bundler`, `jsx: react-jsx`. Path aliases: `@/*`, `@/components/*`, `@/lib/*` |
| `postcss.config.mjs` | Single plugin: `@tailwindcss/postcss` (Tailwind v4) |
| `tailwind.config.ts` | Minimal config: `darkMode: ['class']`, content `src/**/*` (legacy from v3, likely overridden by v4 CSS) |
| `vercel.json` | Framework: nextjs, clean URLs, trailing slash false, `NODE_ENV=production` |
| `components.json` | **shadcn/ui** configured: style `new-york`, RSC enabled, TSX, baseColor `neutral`, CSS variables, icon library `lucide` |

### Dependencies of Note
- **Auth:** `@clerk/nextjs` v7.5.8 (though `lib/clerk-auth.ts` is a shim to `descope-auth.ts` — migration in progress)
- **AI:** `@ai-sdk/openai`, `@ai-sdk/react`, `ai` v5.0.115
- **UI:** Full `@radix-ui/react-*` suite (27+ primitives), `framer-motion`, `vaul`, `embla-carousel-react`, `recharts`, `react-day-picker`, `cmdk`, `input-otp`
- **Data:** `swr` v2.3.8, `zod` v3.25.76, `cloudinary`, `next-cloudinary`
- **Vercel:** `@vercel/analytics`, `@vercel/speed-insights`
- **Testing:** `@playwright/test` v1.57.0

---

## 2. Directory Structure

### Top-Level Layout
```
web-backup-1782830336/
├── app_real/                 # Next.js App Router (renamed from app/)
├── components/               # Top-level shared React components
├── components-v11-restore/  # Legacy v11 component backup
├── hooks/                    # Top-level React hooks (only use-toast.ts)
├── lib/                      # 53+ subdirectories of utility libraries
├── public/                   # Static assets (logos, icons, placeholders)
├── scripts/                  # 39 SQL scripts for database setup
├── styles/                   # globals.css, theme.css
├── supabase/                 # Supabase migrations (9 files)
├── e2e/                      # Playwright E2E tests
├── middleware.ts             # Next.js middleware (Clerk auth)
├── next.config.mjs
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.mjs
├── components.json
├── vercel.json
├── eslint.config.js / .mjs
└── playwright.config.ts
```

### `app_real/` vs Top-Level `components/`, `hooks/`, `lib/`

| Location | Purpose |
|----------|---------|
| `app_real/` | Next.js App Router pages, layouts, API routes, and **co-located** components (`app_real/components/`) |
| `components/` | **Top-level shared components** used across the app. This is the primary component library. Contains `views/`, `ui/`, `layouts/`, `dialogs/`, `sidebars/`, etc. |
| `hooks/` | Root-level React hooks. Only `use-toast.ts` lives here. Most hooks are in `lib/hooks/` |
| `lib/` | The **main business logic layer** — 53+ directories covering auth, billing, AI, CMS, database, RBAC, etc. |
| `components-v11-restore/` | A **legacy backup** of earlier components: `brand-header.tsx`, `cognitive-twin-chat.tsx`, `enhanced-header.tsx`, `enhanced-sidebar.tsx`, `enhanced-user-menu.tsx`, `enterprise-app-shell.tsx`, `enterprise-footer.tsx`, plus `department/` and `layouts/` subdirs. These appear to have been superseded by versions in `components/` |

### Key Insight
This codebase uses a **dual component structure**: the canonical components live at the top level (`components/`), while `app_real/components/` contains a **subset** of UI primitives and views that are co-located with the App Router for colocation convenience. However, the top-level `components/` is the richer, more complete library.

---

## 3. Pages & Routes (98+ App Routes)

### Route Groups (Next.js App Router convention — `(group)` does not affect URL)

#### `(app)/` — Main authenticated app shell (8 routes)
- `/browser-read` — Browser memory reader
- `/chat` — Chat interface
- `/command-center` — Command center UI
- `/dashboard` — Main dashboard
- `/insights` — AI insights
- `/loader` — AI data loader page
- `/profile` — User profile
- `/settings` — App settings

#### `(auth)/` — Authentication (3 routes)
- `/login` — Sign in
- `/signup` — Sign up
- `/signup-success` — Post-signup success

#### `(business)/` — Business lens (5 routes)
- `/clients` — Client management
- `/metrics` — Business metrics
- `/pipeline` — Sales pipeline
- `/projects` — Project management
- `/spend` — Spend analytics

#### `(cs)/` — Customer Success lens (4 routes)
- `/accounts` — CS account list
- `/risks` — Risk management
- `/tam` — Technical Account Management
- `/war-room` — CS war room

#### `(personal)/` — Personal lens (4 routes)
- `/goals` — Personal goals
- `/home` — Personal home
- `/knowledge` — Personal knowledge base
- `/today` — Today view

#### `(docs)/` — Documentation (1 route)
- `/docs` — Docs page

#### `(ops)/` — Operations (1 route)
- `/ops` — Operations hub

#### `(workspace)/` — Workspace (1 route)
- `/workspace` — Workspace page

### Standalone Routes (Not in route groups)

| Route | Purpose | Notes |
|-------|---------|-------|
| `/` | **Landing page** | Two-column entry: Customer Success vs Personal OS |
| `/account/billing` | Billing management | Subscription, invoices |
| `/ai-loader` | AI Loader landing | 2-stage data processing |
| `/architecture` | Architecture explorer | System architecture view |
| `/auth/callback` | OAuth callback | Route handler (not page) |
| `/auth/error` | Auth error page | |
| `/auth/forgot-password` | Password reset flow | |
| `/auth/reset-password` | Password reset | |
| `/blog` | Blog listing | `/blog/[slug]` for individual posts |
| `/brainstorming` | AI brainstorming hub | |
| `/campaigns` | Marketing campaigns | |
| `/case-studies` | Case studies | `/case-studies/[slug]` |
| `/clients/[id]` | Client detail | |
| `/cockpit` | Business cockpit | |
| `/company/about` | About page | |
| `/company/careers` | Careers | |
| `/company/contact` | Contact | |
| `/content` | Content library | |
| `/cs` | CS hub page | Plus `/cs/accounts/[id]`, `/cs/contacts`, `/cs/meetings` |
| `/data-flow` | Data flow visualization | |
| `/data-sources` | Data sources management | |
| `/deals` | Deal management | |
| `/docs` | Documentation | |
| `/env` | Environment management | |
| `/governance` | Governance & compliance | |
| `/iq-hub` | IQ Hub (knowledge/AI) | |
| `/knowledge/[category]` | Knowledge categories | |
| `/leads` | Lead management | |
| `/normalize` | Data normalization | |
| `/onboarding` | Onboarding flow | 7 sub-pages: `/load-data`, `/normalize`, `/persona-analysis`, `/persona-insights`, `/personal-insights`, `/processing` |
| `/os` | OS landing page | |
| `/overview` | Overview dashboard | |
| `/platform` | Platform page | |
| `/pricing` | Pricing page | |
| `/product` | Product page | |
| `/products` | Product listing | |
| `/public-demo` | Public demo | |
| `/release-control` | Release management | |
| `/resources/*` | Resources hub | `/api`, `/blog`, `/case-studies`, `/changelog`, `/community`, `/docs` |
| `/sales` | Sales hub | |
| `/security` | Security hub | Plus `/compliance`, `/datasentinel`, `/privacy` |
| `/services` | Services page | |
| `/sessions` | Session management | |
| `/settings/browser-memory` | Browser memory settings | |
| `/solutions` | Solutions page | |
| `/start` | Start hub | Plus `/start/cs`, `/start/os` |
| `/strategy` | Strategy hub | |
| `/support/contact` | Support contact form | |
| `/tasks` | Task management | |
| `/templates` | Templates | Plus `/templates/success` |
| `/today` | Today view | |
| `/integrations` | Integrations hub | |

---

## 4. API Routes (65+ Endpoints)

All API routes are in `app_real/api/` using Next.js App Router `route.ts` pattern.

### Health & System (4)
- `GET /api/health` — Health check
- `GET /api/liveness` — Kubernetes liveness
- `GET /api/readiness` — Kubernetes readiness
- `GET /api/ping` — Simple ping

### AI & Brainstorming (4)
- `POST /api/ai/chat` — AI chat
- `POST /api/brainstorm/analyze` — Analyze brainstorming
- `POST /api/brainstorm/execute` — Execute brainstorm actions
- `GET /api/brainstorm/daily-insights` — Daily insights

### Billing (9) — Full Stripe/subscription system
- `POST /api/billing/cancel` — Cancel subscription
- `POST /api/billing/change-plan` — Change plan
- `POST /api/billing/checkout` — Checkout session
- `GET /api/billing/entitlements` — Feature entitlements
- `GET /api/billing/invoices` — Invoice list
- `GET /api/billing/plans` — Available plans
- `POST /api/billing/subscribe` — Subscribe
- `GET /api/billing/subscription` — Subscription status
- `POST /api/billing/webhook/[provider]` — Billing webhooks

### AI Loader (9) — 2-stage data ingestion
- `POST /api/loader/[source]` — Load from any source
- `POST /api/loader/analyze-template` — Template analysis
- `POST /api/loader/creamy-preview` — Stage 1 preview
- `POST /api/loader/generate-schema` — Schema generation
- `POST /api/loader/input-source` — Register input source
- `POST /api/loader/render` — Render loader UI
- `POST /api/loader/stage1` — Stage 1 processing (creamy layer)
- `POST /api/loader/stage2` — Stage 2 processing (full normalization)
- `POST /api/loader/sync` — Sync loader

### Webhooks (9)
- `POST /api/webhook` — Generic webhook
- `POST /api/webhooks/[provider]` — Dynamic provider webhook
- `POST /api/webhooks/ai-relay` — AI relay webhook
- `POST /api/webhooks/asana` — Asana integration
- `POST /api/webhooks/brainstorm` — Brainstorm webhook
- `POST /api/webhooks/discord` — Discord integration
- `GET /api/webhooks/health` — Webhook health check
- `POST /api/webhooks/hubspot` — HubSpot integration
- `POST /api/webhooks/slack` — Slack integration

### Cron Jobs (7)
- `GET /api/cron/daily-insights` — Daily insights generation
- `GET /api/cron/hourly-insights` — Hourly insights
- `GET /api/cron/integrity-check` — Data integrity check
- `GET /api/cron/outbox` — Outbox pattern processor
- `GET /api/cron/spend-insights` — Spend analytics cron
- `GET /api/cron/sync-scheduler` — Sync scheduling cron

### Other Services (23)
- `POST /api/byom` — Bring Your Own Model
- `POST /api/byot` — Bring Your Own Template
- `POST /api/capture` — Data capture
- `POST /api/cs/health-score` — CS health score calculation
- `POST /api/data-sync` — Data synchronization
- `GET /api/env/health` — Environment health
- `GET /api/goals/progress` — Goals progress
- `POST /api/hubspot/sync` — HubSpot sync
- `POST /api/insights/patterns` — Pattern detection
- `GET /api/metrics/kpis` — KPI metrics
- `POST /api/neutron/clear` — Neutron data clear
- `POST /api/neutron/ingest` — Neutron data ingest
- `POST /api/neutron/promote` — Neutron data promote
- `GET /api/session` — Session management
- `GET /api/spend/summary` — Spend summary
- `GET /api/spend/trend` — Spend trend
- `POST /api/stripe/webhook` — Stripe webhook (direct)
- `POST /api/support/contact` — Support contact form
- `POST /api/sync/schedule` — Sync schedule
- `GET /api/templates/download` — Template download
- `POST /api/webhook-scheduler/trigger` — Webhook scheduler trigger
- `POST /api/website/track` — Website tracking
- `POST /api/workspace/bootstrap` — Workspace bootstrap

### Chat Streaming
- `POST /api/chat/stream` — Streaming chat endpoint

---

## 5. Components Analysis

### Top-Level `components/` (The Main Library — 117+ files)

This is the **primary** component library. It is significantly richer than `app_real/components/`.

#### Categories:

| Category | Components |
|----------|------------|
| **Brand** | `brand-header.tsx`, `integratewise-logo.tsx` |
| **Dashboard** | `dashboard/*` |
| **Department** | `department/department-switcher.tsx` |
| **Dialogs** | `dialogs/add-project-dialog.tsx`, `add-session-dialog.tsx`, `add-lead-dialog.tsx` |
| **Enhanced / Enterprise** | `enhanced-header.tsx`, `enhanced-sidebar.tsx`, `enhanced-user-menu.tsx`, `enterprise-app-shell.tsx`, `enterprise-footer.tsx` |
| **Hubs** | `hubs-dropdown.tsx`, `command-center.tsx`, `tam-command-center.tsx`, `technical-command-center.tsx` |
| **Integrations** | `integrations/`, `integrations-selection.tsx`, `integrations/CalendarReader.tsx`, `integrations/MemoryInsights.tsx` |
| **Layouts** | `layouts/page-layout.tsx`, `layouts/standard-view.tsx`, `layouts/workspace-container.tsx` |
| **Loader** | `loader/creamy-preview.tsx`, `loader/stage2-progress.tsx`, `loader/template-byot.tsx` |
| **Media** | `media/CloudinaryImage.tsx` |
| **Onboarding** | `onboarding/ai-loader-processing-view.tsx`, `load-data-view.tsx`, `persona-analysis-view.tsx`, `persona-insights-view.tsx`, `persona-reveal.tsx`, `personality-scanner.tsx`, `template-selector.tsx`, `onboarding-wizard.tsx` |
| **Paywall** | `paywall/EntitlementBanner.tsx`, `PaywallGate.tsx`, `UpgradePrompt.tsx` |
| **RBAC** | `rbac/permission-guard.tsx` |
| **Shells** | `shells/` |
| **Sidebars** | `sidebars/business-sidebar.tsx`, `cs-sidebar.tsx`, `personal-sidebar.tsx`, `sidebar-mailerlite.tsx`, `sidebar-ssot.tsx` |
| **Twin Workbench** | `twin-workbench/` |
| **UI** | `ui/alert.tsx`, `avatar.tsx`, `badge.tsx`, `button.tsx`, `card.tsx`, `checkbox.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `progress.tsx`, `scroll-area.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `skeleton.tsx`, `switch.tsx`, `tabs.tsx`, `textarea.tsx`, `toast.tsx` (20 shadcn/ui primitives) |
| **Views** | **38 view components** (see §6) |
| **Widgets** | `widgets/webhook-scheduler-widget.tsx`, `widgets/environment-preview.tsx` |
| **Core** | `app-shell.tsx`, `ai-assistant.tsx`, `command-search.tsx`, `demo-banner.tsx`, `cognitive-twin-chat.tsx`, `error-boundary.tsx`, `footer.tsx`, `gateway-provider.tsx`, `insights-home.tsx`, `navbar.tsx`, `pricing-page.tsx`, `sidebar.tsx`, `theme-provider.tsx`, `theme-switcher.tsx`, `user-menu.tsx` |

### `app_real/components/` (Co-located Subset — 17 items)
- `ai-assistant.tsx`, `app-shell.tsx`, `command-search.tsx`, `demo-banner.tsx`
- `dialogs/` (subdirectory)
- `integratewise-logo.tsx`, `integrations/`, `integrations-selection.tsx`
- `onboarding/`, `onboarding-wizard.tsx`, `pricing-page.tsx`
- `sidebar.tsx`, `theme-provider.tsx`, `ui/` (20 primitives), `user-menu.tsx`
- `views/` (21 view components — subset of top-level `components/views/`)
- `widgets/` (subdirectory)

### `components-v11-restore/` (Legacy Backup — 8 items)
Contains earlier versions of enterprise components before the current structure. These are **not active** in the build but preserved:
- `brand-header.tsx`, `cognitive-twin-chat.tsx`, `enhanced-header.tsx`, `enhanced-sidebar.tsx`, `enhanced-user-menu.tsx`, `enterprise-app-shell.tsx`, `enterprise-footer.tsx`
- `department/`, `layouts/`

---

## 6. View Components (`components/views/`)

There are **38 view components** in the top-level `components/views/` directory. These are the main page-level view components rendered by route pages.

### Full List:

| View | Purpose | Department |
|------|---------|------------|
| `admin-view.tsx` | Admin dashboard | Admin |
| `architecture-view.tsx` | System architecture | Business |
| `brainstorming-view.tsx` | AI brainstorming | Personal/Business |
| `campaigns-view.tsx` | Marketing campaigns | Business |
| `chat-shell-view.tsx` | Chat interface | All |
| `client-detail-view.tsx` | Client detail page | Business |
| `clients-view.tsx` | Client list | Business |
| `cockpit-view.tsx` | Business cockpit | Business |
| `content-library-view.tsx` | Content management | Business |
| `cs-account-detail-view.tsx` | CS account detail | CS |
| `cs-accounts-view.tsx` | CS account list | CS |
| `cs-contacts-view.tsx` | CS contacts | CS |
| `cs-meetings-view.tsx` | CS meetings | CS |
| `data-flow-view.tsx` | Data flow visualization | Business |
| `data-sources-view.tsx` | Data sources | Business |
| `deals-view.tsx` | Deals pipeline | Business |
| `governance-view.tsx` | Governance & compliance | Admin |
| `home-view.tsx` | Personal home | Personal |
| `insights-view.tsx` | AI insights | All |
| `integrations-view.tsx` | Integrations hub | All |
| `iq-hub-view.tsx` | IQ Hub | All |
| `knowledge-view.tsx` | Knowledge base | All |
| `leads-view.tsx` | Lead management | Business |
| `loader-view.tsx` | AI data loader | All |
| `metrics-view.tsx` | Metrics dashboard | Business |
| `pipeline-view.tsx` | Sales pipeline | Business |
| `products-view.tsx` | Products | Business |
| `profile-view.tsx` | User profile | All |
| `projects-view.tsx` | Projects | Business |
| `release-control-view.tsx` | Release management | Engineering |
| `sales-hub-view.tsx` | Sales hub | Business |
| `services-view.tsx` | Services | Business |
| `sessions-view.tsx` | Sessions | Business |
| `settings-view.tsx` | Settings | All |
| `spend-insights-view.tsx` | Spend analytics | Business |
| `strategic-hub-view.tsx` | Strategy hub | Business |
| `tasks-view.tsx` | Task management | All |
| `today-view.tsx` | Today dashboard | Personal |
| `website-manager-view.tsx` | Website management | Business |

---

## 7. Unique Features — What Makes This Different?

This is **not** a typical Next.js app. It is a full **Operating System (OS)** for business operations with several unique architectural patterns:

### A. Multi-Lens Architecture
The app is organized around **departmental lenses** that completely change the UI context:
- **Personal Lens** — Blue brand (`#2563eb`), task management, knowledge, today view
- **Business Lens** — Green brand (`#10b981`), pipeline, deals, clients, projects
- **CS Lens** — Purple brand (`#8b5cf6`), accounts, contacts, meetings, health scores
- **Admin Lens** — Amber brand (`#f59e0b`), governance, release control

This is implemented via CSS view classes (`.view-personal`, `.view-business`, `.view-cs`, `.view-admin`) in `globals.css` and the `DepartmentProvider` context.

### B. AI Loader (2-Stage Data Processing)
A unique feature for onboarding: the **AI Loader** takes any data source (CSV, email export, clipboard, folder upload) and processes it in two stages:
1. **Stage 1 (Creamy)** — 60-second fast preview using `gpt-4o-mini`. Extracts entities, tasks, threads, and highlights with confidence scores.
2. **Stage 2 (Full)** — Deep normalization into the Spine schema (tasks, notes, conversations, plans).

This is backed by 9 API routes under `/api/loader/` and the `lib/ai-loader/` module.

### C. Spine Data Layer
A unified schema (`lib/types/spine-types.ts`) that normalizes all external data into four core entities:
- **Tasks** — Unified task model from any source
- **Notes** — Normalized notes
- **Conversations** — Chat/email threads
- **Plans** — Strategic plans with goals and budgets

This is the "Single Source of Truth" (SSOT) for the entire platform.

### D. Governance & PII System
Enterprise-grade data governance in `lib/governance.ts`:
- **PII Classification** — Auto-detects emails, phones, SSNs, credit cards, addresses
- **PII Redaction** — Reversible redaction with `[EMAIL_1_REDACTED]` patterns
- **Pre-render checks** — Validates data before publishing to external tools (Notion, Linear, Jira)
- **Approval workflows** — Requires approval for publishing PII/confidential data or deletion
- **Artifact registry** — Audit trail with checksums for all published artifacts

### E. RBAC + Department Context (Dual Permission System)
Two overlapping permission systems:
1. **Role-based** (`lib/rbac/types.ts`): `owner`, `admin`, `manager`, `member`, `viewer`, `guest` with 39 fine-grained permissions (`read:accounts`, `manage:billing`, etc.)
2. **Capability-based** (`lib/feature/capabilities.ts`): `super_admin`, `org_admin`, `billing_admin`, `ops_manager`, `member`, `viewer` with feature-level capabilities (`view.overview`, `integrations.calendar.read`, etc.)

### F. Complete Billing System
Not just Stripe checkout — a **full subscription management system** (`lib/billing/`):
- Plan management with feature entitlements (`max_workflows`, `rag_quota_tokens_month`, `analytics_level`, `support_sla`)
- Invoice generation with line items
- Payment tracking (pending, succeeded, failed, refunded)
- Audit logging for all billing events
- Webhook handling for multiple providers
- Currency support (INR, USD, EUR)

### G. Neutron System
A data pipeline system (`api/neutron/*`):
- `ingest` — Ingest raw data
- `promote` — Promote to production
- `clear` — Clear staging data

### H. Outbox Pattern
`lib/outbox.ts` implements the **outbox pattern** for reliable message delivery — messages are written to a database table first, then a cron job processes them asynchronously.

### I. Cognitive Twin Chat
A dedicated AI assistant component (`cognitive-twin-chat.tsx`) that acts as a personal operating assistant.

### J. Shadow Mode
`lib/shadow/shadow-mode.ts` allows running new features in "shadow" mode — they execute but don't affect production data, for safe testing.

### K. Triage Bot
`lib/triage/service.ts` — Automated triage system for incoming data/tasks.

### L. Vedic Numerology
`lib/vedic-numerology.ts` — An unusual feature for personal operating style analysis during onboarding.

---

## 8. Supabase

### `supabase/migrations/` (9 migration files)

| Migration | Purpose |
|-----------|---------|
| `20260106_spine.sql` | Core Spine tables (tasks, notes, conversations, plans) |
| `20260110_byot_tables.sql` | Bring Your Own Template tables |
| `20260112_ai_loader_schema.sql` | AI Loader schema (input_sources, creamy_extracts, stage2_results) |
| `20260113_billing_audit_enhancements.sql` | Billing audit tables |
| `20260113_phase3_tables.sql` | Phase 3 feature tables |
| `20260113_shadow_jobs.sql` | Shadow mode job tables |
| `20260113_support_requests.sql` | Support request tracking |
| `20260116_enable_pgvector.sql` | PostgreSQL vector extension (for embeddings) |
| `20260116_triage_bot.sql` | Triage bot tables |

### `lib/supabase/` (Client utilities)
- `client.ts` — Browser client (with RLS)
- `server.ts` — Server-side client (bypasses RLS)
- `middleware.ts` — Middleware integration
- `proxy.ts` — Proxy utilities

### Database Technology Stack
- **Primary DB:** Neon PostgreSQL (noted in DIRECTORY_CONTENTS.md)
- **Auth:** Originally Supabase Auth, now migrating to **Descope** (via `lib/clerk-auth.ts` shim)
- **Vector Search:** pgvector enabled
- **Storage:** Supabase Storage (for media), Cloudinary (for optimized images)
- **RLS:** Row-level security with tenant isolation (`029_rls_tenant.sql` in scripts)

---

## 9. Comparison: Next.js App Router vs Vite + React Router

This codebase is fundamentally architected as a **Next.js App Router** application. Here's how it differs from a typical Vite + React Router setup:

| Aspect | This Codebase (Next.js App Router) | Typical Vite + React Router |
|--------|-----------------------------------|------------------------------|
| **Routing** | File-system based in `app_real/`. Route groups `(app)/`, `(auth)/`, `(business)/` organize without affecting URL. API routes co-located with pages (`api/*/route.ts`). | Client-side routing in `src/routes.tsx`. API requires separate backend (Express, Fastify, etc.). |
| **Rendering** | **Server Components by default** (RSC). `app-shell.tsx` is a Client Component (`"use client"`), but layouts like `app_real/(app)/layout.tsx` are async Server Components that fetch data before hydration. | All components are Client Components. Data fetching happens after mount (useEffect + fetch). |
| **Data Fetching** | Server Components call `getSession()` directly in layout. No API round-trip for auth. | Requires API call to `/api/session` on every route change. |
| **API Routes** | 65+ API routes are **co-located** in the same codebase using `route.ts` files. Built-in middleware (`middleware.ts`). | No built-in API. Requires separate backend deployment. |
| **Build Output** | Static + Server-rendered hybrid. Images optimized via Next.js Image API. | Static SPA only. Images are static assets. |
| **Middleware** | `middleware.ts` runs at the edge for auth, redirects, headers. | No middleware concept. Route guards are client-side. |
| **Font Loading** | `next/font/google` (Inter) with automatic optimization and CSS variable injection. | Manual font loading or Google Fonts CDN. |
| **Image Optimization** | `next/image` with `unoptimized: false`, avif/webp formats, responsive sizes. | Static images only. No built-in optimization. |
| **Route Groups** | `(app)/`, `(auth)/` allow shared layouts without URL prefixes. | No equivalent. Would use layout routes or nested route configs. |
| **Streaming** | `api/chat/stream` uses Next.js streaming. | Requires manual ReadableStream handling. |
| **Deployment** | Optimized for Vercel (edge functions, serverless). | Static hosting (Netlify, S3, Cloudflare Pages). API needs separate server. |
| **Colocation** | Components can be co-located with pages (`app_real/components/`). | All components typically in `src/components/`. |
| **Environment** | `NODE_ENV=production` in `vercel.json`. | Usually `.env` files only. |

### Key Architectural Differences
1. **No separate frontend/backend** — This is a monolithic full-stack app. A Vite + React Router app would need a separate Express/Fastify server for 65 API endpoints.
2. **Server-first auth** — The `(app)/layout.tsx` is an async Server Component that fetches the session before sending HTML. In Vite, auth state is unknown until JavaScript hydrates.
3. **Middleware auth** — `middleware.ts` rejects unauthenticated requests at the edge, before any page code runs. In Vite, route guards run in the browser after initial load.
4. **API colocation** — Billing webhooks, cron jobs, and AI streaming endpoints live in the same repo and deploy together. In Vite, these would typically be a separate service.
5. **Shadcn/ui + Tailwind v4** — The component system is built on Next.js-optimized shadcn/ui with RSC support. Vite would need explicit RSC configuration.

---

## 10. File Statistics Summary

| Metric | Count |
|--------|-------|
| TypeScript/TSX Files | ~442 |
| App Routes (pages) | 98+ |
| API Routes | 65+ |
| Component Files | 117+ |
| View Components | 38 |
| UI Primitives (shadcn) | 20+ |
| Library Modules | 53+ directories |
| SQL Scripts | 39 |
| Supabase Migrations | 9 |
| E2E Tests | 2 Playwright suites |
| Total Directories | 267 |

---

## 11. Notable Files for Quick Reference

| File | Why It Matters |
|------|---------------|
| `app_real/layout.tsx` | Root layout: ClerkProvider → ThemeProvider → RBACProvider → DepartmentProvider |
| `app_real/(app)/layout.tsx` | App shell layout: fetches session, wraps in GatewayProvider + AppShell |
| `app_real/components/app-shell.tsx` | Main app chrome: sidebar, header, search, AI assistant, demo banner |
| `app_real/globals.css` | Design system v5.0: CSS variables, view-based theming, health badges, Tailwind v4 @theme |
| `middleware.ts` | Edge auth: Clerk middleware, public route whitelist, protect all others |
| `lib/rbac/types.ts` | 6 roles, 39 permissions, 8 departments, route mappings |
| `lib/governance.ts` | PII classification, redaction, approval workflows, artifact registry |
| `lib/ai-loader/stage1-creamy.ts` | 60-second AI data extraction using gpt-4o-mini |
| `lib/billing/types.ts` | Full subscription model: plans, invoices, payments, entitlements |
| `lib/feature/capabilities.ts` | Dual RBAC system: capability-based access control |
| `components/views/` | 38 page-level view components |
| `components/app-shell.tsx` | Top-level app shell (mirrors `app_real/components/app-shell.tsx`) |

---

*Report generated from static analysis of the IntegrateWise OS backup on 2026-07-04.*
