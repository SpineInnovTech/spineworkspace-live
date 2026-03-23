# IntegrateWise — Agent Instructions

> **Knowledge Workspace over the Spine, empowered by AI**  
> **Tagline**: "AI thinks in context — and works for approvals"  
> **Architecture v4.0** — March 23, 2026  
> **Founder & CEO:** Nirmal Prince J | IntegrateWise LLP | Bengaluru, India

---

## 🏗️ CRITICAL: Frontend-Backend Separation

**Frontend and Backend are DISCONNECTED worlds.**

```
┌─────────────────────────────────────┐         ┌─────────────────────────────────────┐
│           FRONTEND (L1)             │◄───────►│           BACKEND (L1/L2)           │
│                                     │  HTTPS  │                                     │
│  • TODAY view, Accounts, Tasks      │  JSON   │  • Schema Resolution (Backend IP)   │
│  • Health: "85% Healthy"            │  Only   │  • BFF Transformation               │
│  • Revenue: "$2.4M"                 │         │  • Paywall-Gated Sync               │
│                                     │         │  • Domain Accelerators              │
│  **NEVER knows:**                   │         │                                     │
│  ❌ entity_type                     │         │  **Transforms:**                    │
│  ❌ health_score, arr               │         │  health_score: 85 → "85% Healthy"   │
│  ❌ Schema structure                │         │  arr: 2400000 → "$2.4M"             │
│  ❌ Sync state                      │         │                                     │
└─────────────────────────────────────┘         └─────────────────────────────────────┘
```

**Golden Rules:**
1. **Schema is Backend IP** — Never expose `entity_type`, field names, or schema structure
2. **BFF Pattern** — Workflow service transforms schema data to organic views
3. **API Contracts** — Frontend ONLY uses `/api/v1/workspace/*` and `/api/v1/twin/*`
4. **Sync is Invisible** — Frontend sees data freshness, never sync configuration

**Read:** `docs/FRONTEND_BACKEND_SEPARATION.md` for complete architecture.

---

## Project Overview

**IntegrateWise** is a **Knowledge Workspace empowered by AI and the Spine**.

It combines three capabilities into one unified system:
1. **A Workspace for Daily Work** — Clean environment for entities, tasks, goals, records
2. **A Contextual Intelligence Layer** — AI reasons over structured truth and evidence
3. **A Governed Action Model** — Approval-first operating model

The **Spine** is the foundational intelligence layer — structured source of truth connecting entities, relationships, signals, and evidence. The Knowledge Workspace is built **on top of** the Spine.

**Key URLs:**

- App: https://app.integratewise.ai
- Marketing: https://integratewise.ai
- API Gateway: https://gateway.integratewise.ai

---

## Technology Stack

### Core Technologies

| Layer                          | Technology                          | Purpose                               |
| ------------------------------ | ----------------------------------- | ------------------------------------- |
| **Frontend**                   | Vite 6 + React 18 + TypeScript      | Main SPA (apps/web)                   |
| **Frontend (Dev Portal)**      | Next.js 14 + React 18               | Internal ops dashboard                |
| **Backend**                    | Cloudflare Workers (Hono framework) | API Gateway + microservices           |
| **Database (Source of Truth)** | Supabase (PostgreSQL + pgVector)    | Auth, profiles, spine, actions, audit |
| **Database (Ops/Edge)**        | Cloudflare D1                       | Analytics, conversion events          |
| **Cache/Rate Limiting**        | Cloudflare KV                       | Sessions, rate limits, signal cache   |
| **File Storage**               | Cloudflare R2                       | Raw files                             |
| **Message Queue**              | Cloudflare Queues                   | Pipeline ingestion                    |
| **Monorepo**                   | pnpm 9.x + Turborepo                | Workspace management                  |
| **Package Manager**            | pnpm 9.0.0                          | Dependency management                 |

### Key Dependencies

**Frontend (`apps/web`):**

- **UI:** Radix UI primitives, Tailwind CSS v4, Framer Motion, GSAP
- **State:** TanStack Query (React Query), React Hook Form
- **Auth:** Supabase Auth (PKCE JWT)
- **Charts:** Recharts
- **Routing:** React Router v7
- **Testing:** Playwright (E2E)

**Backend (`services/*`):**

- **Framework:** Hono (lightweight web framework)
- **Database:** @neondatabase/serverless (works with Supabase Postgres)
- **Validation:** Zod
- **Testing:** Vitest

---

## Project Structure

```
integratewise/
├── apps/                          # FRONTEND — Schema-free, organic views only
│   ├── web/                       # Main SPA (Vite + React 18) — THE frontend
│   │   ├── src/
│   │   │   ├── api/               # API client (workspace-api.ts) — NO sync APIs
│   │   │   ├── components/        # UI components — display organic views
│   │   │   └── hooks/             # React Query hooks — useTodayView(), useAccounts()
│   │   └── ...
│   └── ...
│
├── services/                      # BACKEND — Schema resolution, BFF transformation
│   ├── gateway/                   # API Gateway — JWT, routing, response filtering
│   ├── connector/                 # Connector Service — Paywall-gated sync
│   │   ├── src/
│   │   │   ├── entitlement-gate.ts    # Plan validation
│   │   │   ├── sync-producer.ts       # Queue with idempotency
│   │   │   └── sync-consumer.ts       # DLQ, retry logic
│   │   └── ...
│   ├── pipeline/                  # Pipeline — 8-stage normalization, schema enforcement
│   ├── intelligence/              # L2 Intelligence — Twin, predictions, ⌘J overlay
│   ├── workflow/                  # L1 BFF — Schema → Organic transformation
│   │   ├── src/
│   │   │   └── transformers/
│   │   │       └── today-transformer.ts   # entity_type/field → display view
│   │   └── ...
│   ├── knowledge/                 # Knowledge Service — Flow B (docs, context)
│   └── ...
│
├── packages/                      # Shared packages
│   ├── types/
│   │   ├── src/
│   │   │   ├── sync-entitlements.ts   # Plan-based sync limits
│   │   │   ├── api-contracts.ts       # Frontend-safe API types
│   │   │   └── adaptive-schema.ts     # Backend-only schema resolution
│   │   └── ...
│   ├── accelerators/
│   │   └── src/
│   │       ├── sync-registry.ts       # Domain Accelerator scoping
│   │       └── ...
│   └── lib/
│       └── src/
│           ├── correlation.ts     # Tracing
│           └── logging.ts         # Structured logging
│
├── docs/                          # Architecture docs
│   ├── FRONTEND_BACKEND_SEPARATION.md      # ⭐ CRITICAL: Separation architecture
│   ├── PAYWALL_SYNC_DOMAIN_ACCELERATORS.md # ⭐ CRITICAL: Sync & paywall
│   └── ...
│
├── sql-migrations/                # Database
│   └── xxx_sync_entitlements_and_paywall.sql  # Tenant sync config, DLQ, retention
│
└── ...
```

### Service Architecture (Consolidated Workers)

| Type | Services | Purpose | Frontend-Accessible |
|------|----------|---------|---------------------|
| **Gateway** | gateway | JWT, routing, response filtering | ✅ All traffic |
| **L1 Workspace** | workflow (BFF) | Schema → Organic transformation | ✅ `/workspace/*` |
| **L2 Intelligence** | intelligence | Twin, predictions, insights | ✅ `/twin/*`, `/intelligence/*` |
| **Sync & Ingest** | connector, pipeline | Paywall-gated sync, 8-stage pipeline | ❌ Internal only |
| **Knowledge** | knowledge | Flow B docs, context | ⚠️ Read-only via L1 |
| **Webhook** | webhook-ingress | Provider webhooks | ❌ Internal only |
| **Internal** | admin, billing, tenants | User/tenant/plan management | ❌ Internal only |

**Component Services** (imported, not standalone): loader, normalizer, spine-v2, think, act, govern

**Frontend Access Rules:**
- ✅ Frontend calls: `/api/v1/workspace/*`, `/api/v1/twin/*`
- ❌ Frontend NEVER calls: `/api/v1/connectors/*`, `/api/v1/pipeline/*`, `/api/v1/sync/*`

---

## Build and Test Commands

### Root-level Commands (run from repo root)

```bash
# Install dependencies (requires pnpm 9.x)
pnpm install

# Development (all apps in parallel)
pnpm dev

# Build (Turborepo pipeline — respects dependency graph)
pnpm build

# Lint all packages
pnpm lint

# Type check all packages
pnpm typecheck

# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate coverage reports
pnpm test:coverage

# Format code
pnpm format

# Check formatting
pnpm format:check

# Pre-flight check (install → typecheck → lint → test → build)
pnpm preflight

# Clean build artifacts
pnpm clean
```

### App-specific Commands

**Web App (`apps/web`):**

```bash
# Development server (port 3000)
pnpm --filter @integratewise/web dev

# Build for production
pnpm --filter @integratewise/web build

# Preview production build
pnpm --filter @integratewise/web preview

# Run E2E tests (Playwright)
pnpm --filter @integratewise/web test:e2e
pnpm --filter @integratewise/web test:e2e:chromium  # Chrome only
pnpm --filter @integratewise/web test:e2e:ui        # Interactive UI

# Install Playwright browsers
pnpm --filter @integratewise/web test:e2e:install

# Type check
pnpm --filter @integratewise/web typecheck

# Lint
pnpm --filter @integratewise/web lint
```

**Dev Portal (`apps/dev-portal`):**

```bash
# Development
pnpm --filter @integratewise/dev-portal dev

# Build
pnpm --filter @integratewise/dev-portal build

# Deploy to Cloudflare Pages
pnpm --filter @integratewise/dev-portal pages:deploy
```

### Service Commands

**Gateway Service (`services/gateway`):**

```bash
# Local development with Wrangler
pnpm --filter @integratewise/gateway dev

# Deploy to production
pnpm --filter @integratewise/gateway deploy

# Deploy to staging
pnpm --filter @integratewise/gateway deploy:staging

# Run tests
pnpm --filter @integratewise/gateway test

# Type check
pnpm --filter @integratewise/gateway typecheck
```

(Other services follow the same pattern.)

### Deployment Commands

```bash
# Deploy specific Worker via script
./scripts/cloudflare-deploy-worker.sh gateway production
./scripts/cloudflare-deploy-worker.sh connector production
./scripts/cloudflare-deploy-worker.sh pipeline production
./scripts/cloudflare-deploy-worker.sh intelligence production
./scripts/cloudflare-deploy-worker.sh knowledge production
./scripts/cloudflare-deploy-worker.sh bff production
./scripts/cloudflare-deploy-worker.sh l2 production

# Deploy all Workers
./scripts/deploy-all-workers.sh production

# Verify deployment
./scripts/verify-deployment.sh
```

---

## Code Style Guidelines

### Editor Configuration

- **EditorConfig** (`.editorconfig`): 2-space indentation, UTF-8, LF line endings
- **Prettier** (`.prettierrc`): 2-space tabs, semicolons, double quotes, 100 char width
- **ESLint**: Flat config (eslint.config.js) with TypeScript and React Hooks rules

### TypeScript Standards

**Base Configuration (`tsconfig.base.json`):**

- Target: ES2022
- Module: NodeNext
- Strict mode enabled
- `noUnusedLocals`: true
- `noUnusedParameters`: true
- `noFallthroughCasesInSwitch`: true
- `isolatedModules`: true

**Frontend (`apps/web/tsconfig.json`):**

- Target: ES2020
- Module: ESNext with bundler resolution
- JSX: react-jsx
- Path alias: `@/*` → `./src/*`

### Code Quality Rules

1. **No orphaned code** — Delete unused code immediately
2. **Single source of truth** — No duplicate logic or configuration
3. **Complete TypeScript coverage** — No implicit any
4. **Comprehensive error boundaries** — Handle errors gracefully
5. **Import organization** — Use path aliases (`@/`, `@integratewise/*`)

### ESLint Configuration

```javascript
// Key rules from apps/web/eslint.config.js
{
  "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
  "@typescript-eslint/no-explicit-any": "warn",
  "@typescript-eslint/no-empty-object-type": "warn",
  "no-undef": "off",
  "no-empty": "warn"
}
```

---

## Testing Instructions

### Unit/Integration Tests (Vitest)

Services use **Vitest** for testing:

```bash
# Run all service tests
pnpm test

# Run specific service tests
pnpm --filter @integratewise/mcp-connector test
pnpm --filter @integratewise/gateway test
pnpm --filter @integratewise/govern test

# Watch mode
pnpm --filter @integratewise/mcp-connector test:watch

# Coverage
pnpm --filter @integratewise/mcp-connector test:coverage
```

**Test Configuration:**

- Tests located in `services/<name>/src/**/*.test.ts`
- Coverage output: `services/<name>/coverage/`

### E2E Tests (Playwright)

Web app uses **Playwright** for end-to-end testing:

```bash
# Run all E2E tests
pnpm --filter @integratewise/web test:e2e

# Run specific browser
pnpm --filter @integratewise/web test:e2e:chromium

# Interactive UI mode
pnpm --filter @integratewise/web test:e2e:ui

# Install browsers (first time)
pnpm --filter @integratewise/web test:e2e:install
```

**Playwright Configuration:**

- Config file: `apps/web/playwright.config.ts`
- Test directory: `apps/web/e2e/`
- Browsers: Chromium, Firefox, WebKit
- Screenshots/videos on failure

### Git Hooks (Lefthook)

Pre-commit and pre-push hooks are configured:

```bash
# Install hooks (run once after clone)
npx lefthook install
# OR from VS Code: Tasks → pnpm: lefthook install
```

**Pre-commit (parallel):**

- `pnpm run format:check` — Verify formatting
- `pnpm run lint` — Run ESLint
- `pnpm run typecheck` — TypeScript check

**Pre-push:**

- `pnpm run test` — Run all tests

---

## Sync Architecture (Paywall-Gated)

**Domain Accelerator-Driven Sync:**

```
Tenant Onboarding
       │
       ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ Select Plan  │───▶│ Pick Domain  │───▶│ Connect Tools│
│ (Free→Ent)   │    │ Accelerator  │    │ (OAuth)      │
└──────────────┘    └──────────────┘    └──────────────┘
                                               │
       ┌───────────────────────────────────────┘
       ▼
┌──────────────────────────────────────────────────────┐
│                 SYNC ENTITLEMENT GATE                │
│  • Validate plan tier allows connector               │
│  • Check sync frequency (Free=daily, Ent=15min)      │
│  • Enforce record quotas (Free=10K/mo, Ent=unlim)    │
│  • Verify accelerator access (CS Growth, Rev Intel)  │
└──────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ Creamy Load  │───▶│   Pipeline   │───▶│   Spine      │
│ (<2 min)     │    │ (8 stages)   │    │  (SSOT)      │
│ 90 days core │    │ Schema-bound │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
       │
       ▼
┌──────────────┐    ┌──────────────┐
│  Full Load   │    │  Delta Sync  │
│ (background) │    │ (15min +     │
│ Historical   │    │  webhooks)   │
└──────────────┘    └──────────────┘
```

**Plan Tiers:**

| Plan | Sync Frequency | Historical | Connectors | Records/Mo | Accelerators |
|------|---------------|------------|------------|------------|--------------|
| Free | Daily (24h) | 30 days | 1 | 10,000 | Foundation |
| Starter | 4-hour | 90 days | 3 | 50,000 | +CS Growth |
| Pro | 1-hour + webhooks | 1 year | 10 | 500,000 | All standard |
| Enterprise | 15-min + real-time | Unlimited | Unlimited | Unlimited | All + Custom |

**Key Files:**
- `packages/types/src/sync-entitlements.ts` — Entitlement matrix
- `packages/accelerators/src/sync-registry.ts` — Accelerator scopes
- `services/connector/src/entitlement-gate.ts` — Validation logic
- `sql-migrations/xxx_sync_entitlements_and_paywall.sql` — DB schema

**Read:** `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md`

---

## Security Considerations

### Authentication & Authorization

- **JWT Validation:** All API endpoints require valid Supabase JWT (Bearer token)
- **RBAC:** Role-based access control enforced at Gateway
- **Tenant Isolation:** `x-tenant-id` header required for all requests
- **Approval Tokens:** `x-approval-token` required for action execution (Govern gate)

### Required Headers

| Header              | Required | Purpose                    |
| ------------------- | -------- | -------------------------- |
| `Authorization`     | Yes      | Bearer JWT (Supabase PKCE) |
| `x-tenant-id`       | Yes      | Tenant isolation           |
| `x-view-context`    | No       | Domain context (CTX_CS...) |
| `x-idempotency-key` | Writes   | Prevent duplicates         |
| `x-approval-token`  | Actions  | Govern gate token          |

### Secrets Management

**Production:**

- Secrets stored in **Cloudflare Dashboard** only
- Pages environment variables for frontend
- Worker Variables and Secrets for backend
- **NO GitHub Actions** — repo connected directly to Cloudflare

**Local Development:**

- `.env` files (gitignored)
- `apps/web/.env.local` — Frontend env vars
- `services/<name>/.dev.vars` — Worker secrets
- Optional: Doppler for secret management

**Required Environment Variables:**

Frontend (`apps/web/.env.local`):

```bash
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
VITE_API_BASE_URL=https://gateway.integratewise.ai
```

Backend Workers:

```bash
SUPABASE_URL=<supabase-url>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
DATABASE_URL=<supabase-pooler-url>
OPENROUTER_API_KEY=<openrouter-key>  # For Think/Knowledge
```

### Security Best Practices

1. **Never commit secrets** — All `.env*` files are gitignored
2. **Supabase RLS** — Row Level Security policies enforced
3. **Webhook signature verification** — All webhooks verify signatures
4. **Encryption** — At rest and in transit
5. **Complete audit trail** — All actions logged to `audit_log` table

---

## Development Workflow

### Initial Setup

```bash
# 1. Clone and install
pnpm install

# 2. Install git hooks
npx lefthook install

# 3. Set up local environment
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local

# 4. Run web app (mock mode works without backend)
pnpm --filter @integratewise/web dev
```

### Development Cycle

```bash
# Before committing:
pnpm run format:check  # Check formatting
pnpm run lint          # Run linting
pnpm run typecheck     # Type check

# Before pushing:
pnpm run test          # Run all tests
pnpm run build         # Build everything

# Or use preflight (does everything):
pnpm preflight
```

### Adding New Code

**New Frontend Feature:**

1. Add to `apps/web/src/`
2. Follow existing component patterns
3. Update relevant documentation

**New API Route:**

1. Implement in correct Worker under `services/`
2. Add route in `services/gateway/src/index.ts`
3. Document in `docs/API_ROUTES.md`

**New Shared Package:**

1. Create `packages/<name>/`
2. Add to root `tsconfig.json` references
3. Use `workspace:*` for internal dependencies

**New Connector:**

1. Add to `packages/connectors/`
2. Update catalog in `catalog.ts`
3. Add loader/webhook handlers in `services/loader/`

---

## Product Clarity (Spine as Core Moat)

**Read `.cursor/rules/product-clarity-spine-moat.mdc`** — Spine is the **core moat**; IntegrateWise is **the intelligence layer across SaaS tools**, not another SaaS tool. **Truth + Context + Intelligence**; Spine must be system of context, power the intelligence layer, improve over time.

**Avoid:**

- Spine as just a database
- Ingest-everything without structure
- Positioning as a migration/ETL tool

Full narrative: `docs/INTEGRATEWISE_PORTFOLIO.md` §6.

---

## Execution Hard Rules (Non-Negotiable)

**Read and follow `.cursor/rules/hard-rules-execution.mdc`** — 15 rules governing every action, plus **NEW** rules for separation:

### Original 15 Rules
1. **Marketing Sophistication** (95% product match)
2. **Mobile-First Absolute** (375px → 768px → 1024px+)
3. **Conversion Obsession** (clear CTAs, A/B testing)
4. **Performance Non-Negotiable** (<2s on 3G, LCP <2.5s)
5. **Accessibility Zero-Tolerance** (WCAG 2.1 AA)
6. **Production Security Absolute** (JWT, RBAC, encryption)
7. **Code Quality Excellence** (no orphaned code, TypeScript strict)
8. **User Experience Obsession** (loading states, error recovery)
9. **Analytics & Measurement** (real analytics, multi-touch attribution)
10. **Communication Excellence** (clear commits, code comments explain WHY)
11. **Spine ↔ UI — Basic-to-Needed Only** (no full field mapping)
12. **Not a Migration Tool** (schema-bound extraction only)
13. **Strict Schema Adherence** (no deviations from Spine schema)
14. **Goals and Metrics Must Be Trackable** (measurable outcomes)
15. **Schema-Bound Fetch** (extract only what schema defines)

### NEW: Frontend-Backend Separation Rules
16. **Schema is Backend IP** — NEVER expose `entity_type`, field names, or schema metadata to frontend
17. **BFF Pattern Mandatory** — All data passes through Workflow transformer (schema → organic)
18. **API Contract Boundaries** — Frontend ONLY uses `/workspace/*` and `/twin/*` routes
19. **Sync is Invisible** — Frontend sees data freshness, never sync state or configuration

### NEW: Paywall & Entitlement Rules
20. **Plan-Gated Everything** — All sync operations validate entitlements first
21. **Accelerator-Scoped Data** — Domain Accelerators define what entities/fields sync
22. **Quota Enforcement** — Hard limits on records, connectors, frequency per plan

**Violation = stop, fix, then proceed.**

---

## Domain Rules Reference

When working on specific areas, read the corresponding Cursor rules:

| Area | Rule File | Doc Reference |
|------|-----------|---------------|
| **Frontend-Backend Separation** | `.cursor/rules/frontend-backend-separation.mdc` | `docs/FRONTEND_BACKEND_SEPARATION.md` |
| **Paywall & Sync** | `.cursor/rules/paywall-sync-gating.mdc` | `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` |
| **Event queues, DLQ** | `.cursor/rules/event-queue-dlq.mdc` | `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` |
| **AI context, grounding** | `.cursor/rules/ai-context-no-hallucination.mdc` | `public/NO_HALLUCINATION_LIBRARY.md` |
| **Execution flows** | `.cursor/rules/execution-flows-and-modules.mdc` | — |
| **User journeys** | `.cursor/rules/user-journey-copilot.mdc` | — |
| **Spine wiring** | `.cursor/rules/spine-ssot-wiring.mdc` | — |
| **Workspace hardening** | `.cursor/rules/workspace-hardening.mdc` | — |
| **Workspace view model** | `.cursor/rules/workspace-view-model.mdc` | — |
| **Supabase/Postgres** | `.cursor/rules/supabase-postgres-best-practices.mdc` | — |

---

## Key Documentation

| Document | Purpose | Priority |
|----------|---------|----------|
| `CLAUDE.md` | **Agent navigation** — structure, quick start, key files | ⭐⭐⭐ |
| `docs/FRONTEND_BACKEND_SEPARATION.md` | **CRITICAL** — Frontend/Backend separation architecture | ⭐⭐⭐ |
| `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` | **CRITICAL** — Paywall-gated sync, Domain Accelerators | ⭐⭐⭐ |
| `docs/THREE_LAYER_ARCHITECTURE.md` | L0 (Onboard) → L1 (Workspace) → L2 (Intelligence) | ⭐⭐⭐ |
| `docs/TECHNICAL_DOCUMENT.md` | Technical reference — terminology, architecture, API pointers | ⭐⭐ |
| `docs/REPO_STRUCTURE.md` | Monorepo layout — where to put new code | ⭐⭐ |
| `docs/GETTING_STARTED.md` | Install, dev, build, deploy instructions | ⭐⭐ |
| `docs/API_ROUTES.md` | Route table (Gateway → Workers) | ⭐⭐ |
| `docs/INFRASTRUCTURE_MAP.md` | Single source of truth for infra (Supabase + Cloudflare) | ⭐ |
| `docs/SECRETS_CHECKLIST.md` | Cloudflare secrets configuration | ⭐ |
| `docs/BEST_PRACTICES_IMPLEMENTATION.md` | Guardrails, integration, security, observability | ⭐⭐ |
| `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` | Queues, DLQ, retries, event design | ⭐⭐ |
| `public/NO_HALLUCINATION_LIBRARY.md` | AI grounding files | ⭐⭐ |

---

## VS Code Configuration

The repo includes pre-configured VS Code settings:

- **`.vscode/settings.json`** — Prettier default formatter, ESLint flat config, format-on-save
- **`.vscode/extensions.json`** — Recommended: Prettier, ESLint, Tailwind, Error Lens, Vitest, Playwright
- **`.vscode/tasks.json`** — Run from Command Palette: format, lint, typecheck, dev, test e2e, preflight

---

_Keep this file in sync with code and architecture. When adding new terminology, build processes, or conventions, update this document._
