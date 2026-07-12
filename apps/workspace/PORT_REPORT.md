# IntegrateWise Workspace App — Port Report

## Summary
Successfully created `apps/workspace/` from `apps/web/` as base and merged the entire frontend from `_reference/app/app/`. The working backend (packages/api/, services/gateway/) and existing deployments (apps/web/) are preserved and untouched.

## File Counts
| Category | Count |
|----------|-------|
| Total source files | 250 |
| Pages (page.tsx) | 117 |
| Layouts (layout.tsx) | 12 |
| Components | 93 |
| Hooks | 1 |
| Lib files | 13 |
| Config files | 5 |

## Route Groups Ported (8)
- `(app)` — dashboard, profile, settings, chat, browser-read, insights, loader, command-center
- `(auth)` — login, signup, signup-success
- `(business)` — clients, metrics, pipeline, projects, spend
- `(cs)` — accounts, risks, tam, war-room
- `(docs)` — docs
- `(ops)` — ops
- `(personal)` — goals, home, knowledge, today
- `(workspace)` — workspace

## Top-Level Routes Ported (Selection)
All 117 pages were ported. Key routes include:

**From original `apps/web/` (preserved):**
- `/ai-home`, `/ai-workbench`, `/connectors`, `/dashboard-home`, `/entities-browser`, `/entity-detail-generic`, `/governance-approvals`, `/leads`, `/leads/[id]`, `/memory-knowledge`, `/onboarding`, `/settings-workspace`, `/signals-intelligence`, `/workflows`

**From reference app `_reference/app/app/` (merged):**
- `/` (landing page), `/account/billing`, `/architecture`, `/blog`, `/blog/[slug]`, `/brainstorming`, `/campaigns`, `/case-studies`, `/case-studies/[slug]`, `/clients/[id]`, `/cockpit`, `/company/about`, `/company/careers`, `/company/contact`, `/content`, `/cs`, `/cs/accounts/[id]`, `/cs/contacts`, `/cs/meetings`, `/data-flow`, `/data-sources`, `/deals`, `/docs`, `/env`, `/governance`, `/integrations`, `/iq-hub`, `/knowledge/[category]`, `/normalize`, `/onboarding/load-data`, `/onboarding/normalize`, `/onboarding/persona-analysis`, `/onboarding/persona-insights`, `/onboarding/personal-insights`, `/onboarding/processing`, `/os`, `/overview`, `/platform`, `/pricing`, `/product`, `/products`, `/release-control`, `/resources/api`, `/resources/blog`, `/resources/blog/[slug]`, `/resources/case-studies`, `/resources/changelog`, `/resources/community`, `/resources/docs`, `/sales`, `/security`, `/security/compliance`, `/security/datasentinel`, `/security/privacy`, `/services`, `/sessions`, `/settings`, `/settings/browser-memory`, `/solutions`, `/start`, `/start/cs`, `/start/os`, `/strategy`, `/support/contact`, `/tasks`, `/templates`, `/templates/success`, `/website`, `/work`, and all route-group pages.

## Layouts Ported (12)
1. `src/app/layout.tsx` — root layout (merged: our auth stubs + reference design system CSS)
2. `src/app/(app)/layout.tsx` — app shell wrapper with sidebar
3. `src/app/(app)/chat/layout.tsx` — full-screen chat layout
4. `src/app/(auth)/layout.tsx` — auth pages layout
5. `src/app/(business)/layout.tsx` — business lens layout
6. `src/app/(cs)/layout.tsx` — customer success lens layout
7. `src/app/(docs)/layout.tsx` — docs lens layout
8. `src/app/(ops)/layout.tsx` — ops lens layout
9. `src/app/(personal)/layout.tsx` — personal OS lens layout
10. `src/app/(workspace)/layout.tsx` — workspace lens layout
11. `src/app/cs/layout.tsx` — standalone CS layout (fixed broken imports)
12. `src/app/os/layout.tsx` — standalone OS layout (fixed broken imports)

## Components Ported (93)
All UI primitives, shell components, view components, and widgets from the reference app were copied to `src/components/`:

**UI Primitives (20):** `alert`, `avatar`, `badge`, `button`, `card`, `checkbox`, `dialog`, `dropdown-menu`, `input`, `label`, `progress`, `scroll-area`, `select`, `separator`, `sheet`, `skeleton`, `switch`, `tabs`, `textarea`, `toast`

**Shell & Navigation (12):** `ai-assistant`, `app-shell`, `command-center`, `command-search`, `demo-banner`, `integratewise-logo`, `onboarding-wizard`, `pricing-page`, `sidebar`, `user-menu`, `ai-workspace-shell`, and 6 view shells (`business-shell`, `cs-shell`, `docs-shell`, `ops-shell`, `personal-shell`, `workspace-shell`)

**Views (30+):** `architecture`, `brainstorming`, `campaigns`, `client-detail`, `clients`, `cockpit`, `content-library`, `cs-account-detail`, `cs-accounts`, `cs-contacts`, `cs-meetings`, `data-flow`, `data-sources`, `deals`, `governance`, `home`, `insights`, `integrations`, `iq-hub`, `knowledge`, `leads`, `loader`, `metrics`, `pipeline`, `products`, `projects`, `release-control`, `sales-hub`, `services`, `sessions`, `settings`, `spend-insights`, `strategic-hub`, `tasks`, `today`, `website-manager`

**Widgets & Dialogs (7):** `environment-preview`, `webhook-scheduler-widget`, `add-lead-dialog`, `add-project-dialog`, `add-session-dialog`, `CalendarReader`, `MemoryInsights`

**Onboarding (5):** `ai-loader-processing-view`, `load-data-view`, `persona-analysis-view`, `persona-insights-view`, `template-selector`

**Preserved from `apps/web/`:** `TopBar.tsx`

## Stubs Created for Missing Dependencies
Since the reference app used Clerk, Supabase, and Vercel Analytics (which we don't have in our backend), we created minimal stubs so the app compiles while preserving the working auth pattern:

- `src/components/theme-provider.tsx` — lightweight theme provider (no `next-themes` dependency)
- `src/lib/rbac/context.tsx` — RBAC provider stub
- `src/lib/department/context.tsx` — Department provider stub
- `src/lib/utils.ts` — standard `cn()` utility (clsx + tailwind-merge)
- `src/lib/clerk-auth.ts` — `getSession()` and `computeNextTarget()` stubs
- `src/lib/supabase/client.ts` — Supabase client stub with full Postgrest builder mock
- `src/lib/supabase/server.ts` — Supabase server client stub
- `src/components/navbar.tsx` — Navbar stub
- `src/components/footer.tsx` — Footer stub
- `src/components/gateway-provider.tsx` — Gateway provider stub
- `src/components/media/CloudinaryImage.tsx` — Cloudinary image stub using Next.js Image

## Working Auth Preserved
- `src/lib/api.ts` — kept intact from `apps/web/`. Uses JWT from localStorage, calls `gateway.integratewise.ai/api`.

## Removed from Port
- `__MACOSX` directories and `.DS_Store` files (cleaned from entire workspace)
- `src/app/api/` — Next.js API route handlers (we have a separate backend: packages/api/ + services/gateway/)
- `src/app/auth/callback/route.ts` — Supabase auth callback (we use our own gateway auth)
- Broken imports in `cs/layout.tsx` and `os/layout.tsx` (`../../app/globals.css`, `../../styles/theme.css`, `@vercel/analytics`) — fixed to use local `globals.css` and removed Vercel deps

## Config Files
- `package.json` — merged dependencies from both apps, added missing Radix UI primitives, clsx, tailwind-merge, class-variance-authority, swr, recharts, sonner, tw-animate-css
- `next.config.js` — static export for Cloudflare Pages, unoptimized images
- `postcss.config.mjs` — Tailwind v4 PostCSS plugin
- `tsconfig.json` — `@/*` maps to `./src/*` (preserved from apps/web)
- `next-env.d.ts` — preserved
- `public/favicon.ico` — copied

## What Remains / Next Steps
1. **Migrate pages to unified API** — The ported pages still use Supabase/Clerk stubs. They need to be rewritten to use `src/lib/api.ts` for entities, metrics, auth, etc.
2. **Install dependencies** — Run `pnpm install` in `apps/workspace/` to resolve the new dependencies.
3. **Build & test** — Run `pnpm build` to verify the app compiles. Fix any remaining import issues.
4. **Design system extraction** — The user mentioned extracting shared components into `packages/design-system/`. This is a future step.
5. **Auth integration** — Replace `src/lib/clerk-auth.ts` stub with real auth calls to the gateway.
6. **Remove unused stubs** — As pages are migrated to the real API, remove `src/lib/supabase/`, `src/components/navbar.tsx`, `src/components/footer.tsx`, etc.

## Status
✅ `apps/workspace/` created and populated with 250 source files
✅ 117 pages, 12 layouts, 93 components ported
✅ Working auth (`src/lib/api.ts`) preserved
✅ Backend (`packages/api/`, `services/gateway/`) untouched
✅ Existing `apps/web/` deployment preserved and restored to original state
✅ All `__MACOSX` and `.DS_Store` artifacts removed
