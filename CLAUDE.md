# IntegrateWise OS — Agent Navigation Guide

> **Architecture v3.6 LOCKED** — February 28, 2026
> **Founder & CEO:** Nirmal Prince J | IntegrateWise LLP | Bengaluru, India

## Repository Overview

This is the **IntegrateWise OS** unified monorepo — the world's first Universal Cognitive Operating System. All directories have been consolidated into a single structure.

**Infrastructure (LOCKED):** Supabase (Auth + PostgreSQL + pgVector) | Cloudflare (Workers + Pages + Queues + D1 + R2). **Deployment:** Cloudflare directly connected to GitHub; secrets in Cloudflare (Pages env, Wrangler secrets). Doppler optional for local dev.

**Data split:** Supabase is the **actual DB** (source of truth): auth, profiles, spine schema/observations, actions, audit_log, decision_memory, extraction_feedback, connector tokens. Cloudflare is the **ops DB** (operational/edge): D1 for analytics (conversion_events, funnel_sessions, etc.), KV for rate limits/session state, R2 for raw files, Queues for pipelines.

**App domain:** **https://app.integratewise.ai** — SPA with landing pages (architecture details), signup/auth/login, and workspace. API traffic goes through the Gateway; configure `VITE_API_BASE_URL` (e.g. `https://gateway.integratewise.ai`) for production. Marketing site is at **https://integratewise.ai** (separate repo: integratewise-marketing).

**Layer flows:** L0 → L1 (onboarding/connectors feed workspace); L0 → L3 → L0 (auth/webhooks round-trip through platform); L1 → L2 → L3 (workspace → cognitive overlay → backend). See `docs/ARCHITECTURE_OVERVIEW.md` § Canonical layer flows.

## Codebase Structure

```
integratewise/
├── apps/
│   ├── web/                 # Vite + React 18 SPA (THE frontend)
│   │   ├── src/
│   │   │   ├── components/  # UI components
│   │   │   │   ├── auth/          # Supabase PKCE auth (Google SSO, GitHub SSO)
│   │   │   │   ├── domains/       # Domain shells (CS, Sales, RevOps, Marketing, etc.)
│   │   │   │   ├── workspace/     # Workspace shell + L1 modules
│   │   │   │   ├── hydration/     # Hydration Fabric (5 providers)
│   │   │   │   ├── onboarding/    # L0 onboarding flow
│   │   │   │   ├── spine/         # Spine SSOT client
│   │   │   │   ├── goal-framework/# Goal/Metric/Outcome objects
│   │   │   │   └── ui/            # Radix UI component library
│   │   │   ├── lib/
│   │   │   │   ├── api-client.ts  # Unified v3.5 API client (all routes)
│   │   │   │   └── stream-client.ts # WebSocket/SSE real-time client
│   │   │   └── AppShell.tsx       # Root: AuthProvider → SpineProvider → WorkspaceApp
│   │   └── .env.example
│   ├── marketing/           # Landing page (Vite + React 18 + Tailwind v4)
│   ├── desktop/             # Placeholder
│   └── mobile/              # Placeholder
├── services/                # 25 Cloudflare Workers (consolidating to 6 → 3)
│   ├── gateway/             # Service ① — API Gateway (routes ALL requests)
│   ├── mcp-connector/       # Service ② — Connector Service
│   ├── spine-v2/            # Service ③ — Pipeline (Supabase PostgreSQL)
│   ├── cognitive-brain/     # Service ④ — Intelligence Engine
│   ├── knowledge/           # Service ⑤ — Knowledge Service
│   ├── stream-gateway/      # Service ⑥ — BFF + WebSocket
│   ├── govern/              # Approval gate (HARD GATE)
│   ├── act/                 # Execution engine
│   ├── think/               # Reasoning engine
│   └── ...                  # Additional services
├── packages/                # 18 shared packages
│   ├── types/               # Shared TypeScript types
│   ├── db/                  # Database utilities
│   ├── rbac/                # Role-based access control
│   ├── connectors/          # Connector adapters
│   └── ...
├── docs/                    # All documentation (100+ files)
├── scripts/                 # Deployment & utility scripts
├── sql-migrations/          # Supabase PostgreSQL migrations
├── public/                  # Static assets + No-Hallucination Library
├── configs/                 # Build configs (turbo, pnpm)
├── doppler.yaml             # Secret management config
├── pnpm-workspace.yaml      # Monorepo workspace definition
├── turbo.json               # Turborepo pipeline config
└── package.json             # Root package
```

## Architecture (v3.6)

**Four Layers:** L0 (Onboarding) → L1 (15 Workspace Modules) → L2 (14 Cognitive Components) → L3 (Backend Engine)

**Engine Loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT

**Three Data Flows:** Flow A (Structured Tool Data) | Flow B (Unstructured Docs) | Flow C (AI Chat via MCP — always HITL)

**8-Stage Pipeline:** Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer

**Govern is a HARD GATE:** No token = No execution. No exceptions.

## Key Files for Agents

### Frontend
- `apps/web/src/AppShell.tsx` — App lifecycle (Auth → Onboarding → Loader → Workspace)
- `apps/web/src/lib/api-client.ts` — ALL API routes (v3.5 contract)
- `apps/web/src/lib/stream-client.ts` — Real-time WebSocket/SSE
- `apps/web/src/components/spine/spine-client.tsx` — Spine SSOT consumer
- `apps/web/src/components/hydration/fabric-engine.tsx` — Hydration Fabric v3.5

### Backend
- `services/gateway/src/index.ts` — Gateway router (Hono) with JWT + RBAC
- `services/gateway/wrangler.toml` — Service bindings to all Workers

### Infrastructure
- **Deploy:** Cloudflare connected to GitHub — push to main triggers Pages (and Workers Builds where configured); no GitHub Actions or Doppler for pipeline
- **Secrets:** Cloudflare (Pages environment variables, Wrangler secrets); optional: `doppler.yaml` and scripts for local dev
- `.github/workflows/` — Optional (CI only); frontend/workers deploy via Cloudflare

### Docs
- `docs/PRODUCT_HAPPY_PATH.md` — RevOps flow: signup → onboarding → L2 → approvals → audit
- `docs/HAPPY_PATH_CUSTOMER_SUCCESS.md` — CS flow: cs-today, at-risk, playbooks, renewals
- `docs/HAPPY_PATH_FOUNDER_OPERATOR.md` — Founder flow: personal desk, founder-today, projects
- `docs/HAPPY_PATH_IT_SECURITY.md` — IT/Security flow: governance, audit, compliance
- `docs/HAPPY_PATH_KNOWLEDGE_RESEARCH.md` — Knowledge flow: shared brain, playbooks
- `docs/HAPPY_PATH_FRONTLINE_IC.md` — Frontline IC flow: AE/CSM/PM, smarter Today, no setup
- `docs/HAPPY_PATH_DEVELOPER_DEVOPS.md` — Developer/DevOps flow: integration, observability, incident 360
- `docs/HAPPY_PATH_FINANCE_LEADERSHIP.md` — Finance/Leadership flow: executive overview, strategy, board prep
- `docs/ERROR_HANDLING_BY_LAYER.md` — Error families by layer (auth, connectors, pipeline, L2, govern, knowledge, audit, infra)
- `docs/ERROR_NARRATIVE_REVOPS.md` — "What happens when things break" for RevOps
- `docs/L2_FROM_SUGGESTION_TO_DECISION.md` — L2 mental model
- `scripts/verify-l2-happy-path.sh` — Run L2 slice end-to-end

## API Route Map (v3.5 Section 22.1)

All routes go through Gateway → downstream Worker via Service Bindings:

| Route                    | Worker                         |
|--------------------------|--------------------------------|
| /api/v1/connector/*      | integratewise-mcp-connector    |
| /api/v1/pipeline/*       | integratewise-spine-v2         |
| /api/v1/intelligence/*   | integratewise-cognitive-brain  |
| /api/v1/knowledge/*      | integratewise-knowledge        |
| /api/v1/workspace/*      | integratewise-stream-gateway   |
| /api/v1/brainstorm       | integratewise-cognitive-brain  |
| /api/v1/cognitive/*      | Split across multiple Workers  |
| /stream/*                | integratewise-stream-gateway   |
| /admin/*                 | integratewise-admin            |

## Auth Headers (v3.5 Section 22.3)

| Header              | Required | Purpose                    |
|---------------------|----------|----------------------------|
| Authorization       | Yes      | Bearer JWT (Supabase PKCE) |
| x-tenant-id         | Yes      | Tenant isolation           |
| x-view-context      | No       | Domain context (CTX_CS...) |
| x-idempotency-key   | Writes   | Prevent duplicates         |
| x-approval-token    | Actions  | Govern gate token          |

## Quick Start

```bash
# Install dependencies
pnpm install

# Dev (frontend only — no backend needed, runs in mock mode)
pnpm --filter @integratewise/web dev

# Dev with live backend
doppler run --config dev_web -- pnpm --filter @integratewise/web dev

# Build
pnpm build

# Deploy frontend — push to main; Cloudflare Pages (connected to GitHub) auto-builds and deploys
# Deploy Gateway Worker (when not using Workers Builds): set secrets in Cloudflare then:
wrangler deploy -c services/gateway/wrangler.toml
```

---
**Last Updated:** February 28, 2026
**Architecture Version:** 3.6 (LOCKED)
