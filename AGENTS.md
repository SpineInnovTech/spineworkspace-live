# IntegrateWise — Agent Instructions

> **Knowledge Workspace over the Spine, empowered by AI**  
> **Tagline**: "AI thinks in context — and works for approvals"  
> **Architecture v4.1** — March 23, 2026  
> **Founder & CEO:** Nirmal Prince J | IntegrateWise LLP | Bengaluru, India

---

## 🔄 AGENT SESSION PROTOCOL (MANDATORY)

### At Session START → READ This File

**You MUST read `AGENTS.md` at the beginning of every session.**

This file contains:
- Current architecture state
- What to refer / what NOT to refer
- Execution rules and constraints
- Next priority tasks

**Failure to read this file = working with outdated context.**

### At Session END (Compacting) → UPDATE This File

**Before context compaction, you MUST update `AGENTS.md` with:**

1. **What was completed** — Mark done items in "Next Agent Prompt" section
2. **What was learned** — Add new patterns, gotchas, or discoveries
3. **What changed** — Update rules, constraints, or architecture decisions
4. **Next priority** — Update the "Next Agent Prompt" section for the next session

**Format for updates:**
```markdown
<!-- Session Update: March 23, 2026 -->
- Completed: [task description]
- Learned: [new insight]
- Changed: [architecture/rule update]
- Next: [updated priority]
```

**This file is the source of truth for agent context continuity.**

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

## 📚 What to Refer (Authoritative Sources)

### ⭐⭐⭐ CRITICAL — Always Check First

| Document | Why | When to Read |
|----------|-----|--------------|
| `AGENTS.md` (this file) | Master instruction file | Every session start |
| `docs/FRONTEND_BACKEND_SEPARATION.md` | Frontend/Backend architecture | Before any frontend OR backend work |
| `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` | Sync & paywall architecture | Before any sync/connector work |
| `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` | Schema → UI data flow | Before any schema, normalizer, or BFF work |
| `docs/DONE_AND_PENDING_SUMMARY.md` | Current state & priorities | Every session start |
| `.cursor/rules/hard-rules-execution.mdc` | Non-negotiable rules | Before any implementation |

### ⭐⭐ HIGH PRIORITY — Check for Specific Work

| Document | Why | When to Read |
|----------|-----|--------------|
| `docs/THREE_LAYER_ARCHITECTURE.md` | L0/L1/L2 layers | When working on onboarding, workspace, or intelligence |
| `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` | Queues, DLQ, retries | Before any queue consumer work |
| `docs/AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md` | THINK → GOVERN → ACT | Before intelligence/signals/evidence work |
| `docs/FULL_DATA_FLOW_SPEC.md` | End-to-end data flow | When connecting multiple services |
| `packages/types/src/schema.ts` | Schema constants | When working with entity types, priority fields |
| `CLAUDE.md` | Quick navigation | When exploring unfamiliar code |

### ⭐ REFERENCE — Check When Needed

| Document | Why | When to Read |
|----------|-----|--------------|
| `docs/API_ROUTES.md` | Route table | When adding new endpoints |
| `docs/TECHNICAL_DOCUMENT.md` | Terminology | When confused by terms |
| `docs/INFRASTRUCTURE_MAP.md` | Infra details | When deploying or debugging |
| `docs/REPO_STRUCTURE.md` | Where to put code | When creating new files |
| `public/NO_HALLUCINATION_LIBRARY.md` | AI grounding | When working on AI features |

---

## 🚫 What NOT to Refer (Outdated/Misleading)

### ⚠️ ARCHIVED — Do Not Use

| Document | Status | Why | Use Instead |
|----------|--------|-----|-------------|
| `docs/archive/` | ❌ **ARCHIVED** | Legacy docs, outdated | `AGENTS.md`, `docs/FRONTEND_BACKEND_SEPARATION.md` |
| `docs/EXPLORATION_*` | ⚠️ **HISTORICAL** | Exploration notes, not specs | `docs/DONE_AND_PENDING_SUMMARY.md` |
| `docs/REPLAN_TODO.md` | ⚠️ **STALE** | Outdated replan items | `docs/DONE_AND_PENDING_SUMMARY.md` |
| `docs/WORK_*` | ⚠️ **CONSOLIDATED** | Old work summaries | `docs/DONE_AND_PENDING_SUMMARY.md` |

### ⚠️ SUPERSEDED — Check Modern Version First

| Document | Status | Why | Use Instead |
|----------|--------|-----|-------------|
| `docs/CLEAN_ARCHITECTURE.md` | ⚠️ **PARTIAL** | Conceptual, not current | `docs/FRONTEND_BACKEND_SEPARATION.md` |
| `docs/FINAL_ARCHITECTURE_SUMMARY.md` | ⚠️ **OUTDATED** | Pre-separation | `docs/FRONTEND_BACKEND_SEPARATION.md` |
| `docs/ARCHITECTURE_COMPLETE.md` | ⚠️ **OUTDATED** | Pre-schema-driven | `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` |
| `docs/DATA_FLOW_ARCHITECTURE.md` | ⚠️ **PARTIAL** | Missing BFF layer | `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` |
| `docs/BUSINESS_USER_NAV_AND_SCHEMA.md` | ⚠️ **OUTDATED** | Pre-schema IP rules | `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` |
| `docs/12_DEPARTMENT_UI_TO_SCHEMA_MAPPING.md` | ⚠️ **BACKEND ONLY** | Contains entity_type names | `packages/types/src/schema.ts` (code), `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` (concept) |

### ⚠️ DEPRECATED PATTERNS — Do Not Copy

| Pattern | Status | Why | Use Instead |
|---------|--------|-----|-------------|
| Direct frontend → Connector API calls | ❌ **BROKEN** | Violates separation | Frontend → Gateway → Workflow (BFF) |
| Frontend using `entity_type` names | ❌ **BROKEN** | Schema is Backend IP | Organic section IDs from BFF |
| Frontend using field names (`health_score`) | ❌ **BROKEN** | Schema is Backend IP | Organic labels from BFF |
| Sync state in UI | ❌ **BROKEN** | Sync is invisible | Data freshness indicators only |
| Old Onboarding (4-step) | ⚠️ **PARTIAL** | Current but evolving | Check `docs/DONE_AND_PENDING_SUMMARY.md` for latest |

---

## 🎯 Next Agent Prompt (What to Focus On)

### Current Priority: Intelligence Layer Activation

**Context:** Schema-driven architecture is wired. Next: Activate the full intelligence loop.

**Your Mission:** Implement **1.1 Signals Ingestion** from `docs/DONE_AND_PENDING_SUMMARY.md`

```
Entity 360 (Spine + Knowledge + Signals) → THINK → GOVERN → HITL → ACT → ADJUST → Audit/Evidence
```

### Specific Tasks (Pick One)

#### Option A: Signals Ingestion Pipeline
**File:** `services/normalizer/src/index.ts`  
**What:** Wire S8 (sectorize) → Signal queue

1. After Spine write in `sectorize()`, emit signal if entity meets criteria:
   - Health score change > 10 points
   - Renewal date within 90 days
   - Risk level elevated
2. Send to `SIGNAL_QUEUE` with shape:
   ```typescript
   {
     signal_id: string;
     tenant_id: string;
     entity_type: string;  // Backend only
     entity_id: string;
     signal_type: 'health_change' | 'renewal_approaching' | 'risk_elevated';
     severity: 'low' | 'medium' | 'high';
     confidence: number;
     payload: {
       old_value: any;
       new_value: any;
       delta: number;
     };
     created_at: string;
   }
   ```
3. Store signal in Supabase `signals` table

**Test:** Run normalizer, verify signals appear in DB after entity write.

---

#### Option B: Evidence Refs Schema
**File:** `packages/types/src/schema.ts` (add new file: `evidence.ts`)  
**What:** Define evidence reference types for THINK → proposals

1. Create `EvidenceRef` union type:
   ```typescript
   type EvidenceRef =
     | { type: 'spine_signal'; signal_id: string; entity_type: string; entity_id: string }
     | { type: 'context_artifact'; file_id: string; chunk_index?: number }
     | { type: 'ai_session'; session_id: string; message_index?: number }
     | { type: 'knowledge_chunk'; chunk_id: string; similarity_score: number };
   ```
2. Add to `ActionProposal` type:
   ```typescript
   interface ActionProposal {
     // ... existing fields
     evidence_refs: EvidenceRef[];
     reasoning_chain: string[];
   }
   ```
3. Export from `packages/types/src/index.ts`

**Test:** Typecheck passes, imports work in Think service.

---

#### Option C: THINK → Proposal Producer
**File:** `services/think/src/index.ts`  
**What:** Consume Entity 360, produce action proposals

1. Add queue consumer for `entity360.updated` events
2. Call Python Intelligence API for analysis
3. If action recommended, create `action_proposals` row:
   ```typescript
   {
     id: string;
     tenant_id: string;
     entity_type: string;
     entity_id: string;
     proposal_type: 'health_alert' | 'renewal_risk' | 'expansion_opportunity';
     title: string;
     description: string;
     recommended_action: string;
     requires_approval: boolean;
     confidence: number;
     evidence_refs: EvidenceRef[];
     status: 'proposed';
     created_at: string;
   }
   ```
4. Send to `PROPOSAL_QUEUE` for GOVERN

**Test:** Mock Entity 360 event, verify proposal created.

---

### Before You Start

1. **Read:** `docs/AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md` (THINK → GOVERN → ACT flow)
2. **Read:** `docs/DONE_AND_PENDING_SUMMARY.md` section "1. Intelligence Layer Activation"
3. **Check:** `packages/types/src/schema.ts` for existing types to reuse
4. **Ask:** If unclear on separation rules, check `docs/FRONTEND_BACKEND_SEPARATION.md`

### Success Criteria

- [ ] Backend code follows schema-driven patterns
- [ ] Frontend NEVER sees entity_type or field names
- [ ] All queue messages include correlation IDs
- [ ] Evidence refs are typed and validated
- [ ] Tests pass (or skipped with TODO if mocks missing)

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
│   │   │   ├── schema.ts              # ⭐ NEW: Schema-driven types
│   │   │   ├── schema-accessor.ts     # ⭐ NEW: Service-side schema resolution
│   │   │   ├── bff-transform.ts       # ⭐ NEW: BFF transform layer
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
│   ├── SCHEMA_DRIVEN_ARCHITECTURE.md       # ⭐ CRITICAL: Schema → UI flow
│   ├── DONE_AND_PENDING_SUMMARY.md         # ⭐ CRITICAL: Current state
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
3. **CRITICAL:** Use organic view APIs only (`/workspace/*`), never schema APIs
4. Update relevant documentation

**New API Route:**

1. Implement in correct Worker under `services/`
2. Add route in `services/gateway/src/index.ts`
3. **CRITICAL:** If frontend-facing, add BFF transformation layer
4. Document in `docs/API_ROUTES.md`

**New Shared Package:**

1. Create `packages/<name>/`
2. Add to root `tsconfig.json` references
3. Use `workspace:*` for internal dependencies

**New Connector:**

1. Add to `packages/connectors/`
2. Update catalog in `catalog.ts`
3. Add loader/webhook handlers in `services/loader/`
4. Add entitlement checks in `services/connector/src/entitlement-gate.ts`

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

### NEW: Intelligence Layer Rules
23. **Signal-Driven** — All intelligence starts with Spine signals (health, renewal, risk)
24. **Evidence-Backed** — Every AI proposal includes `evidence_refs` to source data
25. **Governed Execution** — All actions flow through THINK → GOVERN → HITL → ACT

**Violation = stop, fix, then proceed.**

---

## Domain Rules Reference

When working on specific areas, read the corresponding Cursor rules:

| Area | Rule File | Doc Reference |
|------|-----------|---------------|
| **Frontend-Backend Separation** | `.cursor/rules/frontend-backend-separation.mdc` | `docs/FRONTEND_BACKEND_SEPARATION.md` |
| **Paywall & Sync** | `.cursor/rules/paywall-sync-gating.mdc` | `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` |
| **Schema-Driven** | `.cursor/rules/schema-driven-architecture.mdc` | `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` |
| **Event queues, DLQ** | `.cursor/rules/event-queue-dlq.mdc` | `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` |
| **AI context, grounding** | `.cursor/rules/ai-context-no-hallucination.mdc` | `public/NO_HALLUCINATION_LIBRARY.md` |
| **Execution flows** | `.cursor/rules/execution-flows-and-modules.mdc` | — |
| **User journeys** | `.cursor/rules/user-journey-copilot.mdc` | — |
| **Spine wiring** | `.cursor/rules/spine-ssot-wiring.mdc` | — |
| **Workspace hardening** | `.cursor/rules/workspace-hardening.mdc` | — |
| **Workspace view model** | `.cursor/rules/workspace-view-model.mdc` | — |
| **Supabase/Postgres** | `.cursor/rules/supabase-postgres-best-practices.mdc` | — |

---

## Key Documentation (Quick Reference)

| Document | Purpose | Priority |
|----------|---------|----------|
| `AGENTS.md` | **Master instructions** — Start here every session | ⭐⭐⭐ |
| `docs/DONE_AND_PENDING_SUMMARY.md` | **Current state** — What's done, what's pending | ⭐⭐⭐ |
| `docs/FRONTEND_BACKEND_SEPARATION.md` | **CRITICAL** — Frontend/Backend architecture | ⭐⭐⭐ |
| `docs/PAYWALL_SYNC_DOMAIN_ACCELERATORS.md` | **CRITICAL** — Paywall-gated sync | ⭐⭐⭐ |
| `docs/SCHEMA_DRIVEN_ARCHITECTURE.md` | **CRITICAL** — Schema → UI data flow | ⭐⭐⭐ |
| `docs/THREE_LAYER_ARCHITECTURE.md` | L0 → L1 → L2 layers | ⭐⭐⭐ |
| `docs/AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md` | THINK → GOVERN → ACT | ⭐⭐⭐ |
| `CLAUDE.md` | **Agent navigation** — Quick start | ⭐⭐ |
| `docs/TECHNICAL_DOCUMENT.md` | Terminology, API pointers | ⭐⭐ |
| `docs/REPO_STRUCTURE.md` | Where to put new code | ⭐⭐ |
| `docs/API_ROUTES.md` | Route table | ⭐⭐ |
| `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` | Queues, DLQ, retries | ⭐⭐ |
| `docs/INFRASTRUCTURE_MAP.md` | Infra details | ⭐ |
| `docs/SECRETS_CHECKLIST.md` | Cloudflare secrets | ⭐ |
| `public/NO_HALLUCINATION_LIBRARY.md` | AI grounding | ⭐⭐ |

---

## VS Code Configuration

The repo includes pre-configured VS Code settings:

- **`.vscode/settings.json`** — Prettier default formatter, ESLint flat config, format-on-save
- **`.vscode/extensions.json`** — Recommended: Prettier, ESLint, Tailwind, Error Lens, Vitest, Playwright
- **`.vscode/tasks.json`** — Run from Command Palette: format, lint, typecheck, dev, test e2e, preflight

---

## 📝 SESSION UPDATE TEMPLATE

**Use this template when compacting context at session end:**

```markdown
<!-- SESSION UPDATE: [Date] -->

### Completed
- [Task completed with brief description]
- [Files modified]

### Learned
- [New pattern discovered]
- [Gotcha or edge case found]
- [Architecture insight]

### Changed
- [Rule added/modified]
- [Architecture decision updated]
- [New constraint identified]

### Next Priority (Updated)
[Updated next agent prompt - what should be done next]

### Notes for Next Session
- [Context that next agent needs to know]
- [Unfinished items to continue]
```

**REMEMBER:**
- ✅ Session START → READ this file
- ✅ Session END → UPDATE this file
- ✅ This file is the source of truth for agent context continuity

---

_Keep this file in sync with code and architecture. When adding new terminology, build processes, or conventions, update this document._
