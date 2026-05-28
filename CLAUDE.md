# IntegrateWise — Knowledge Workspace Agent Guide

> **Architecture v3.7** — March 16, 2026
> **Founder & CEO:** Nirmal Prince J | IntegrateWise LLP | Bengaluru, India

## Repository Overview

This is the **IntegrateWise** unified monorepo — a **Knowledge Workspace** built on the Spine, powered by governed AI. All directories have been consolidated into a single structure.

> **Identity rule:** IntegrateWise is a Knowledge Workspace — NOT an OS, NOT a platform, NOT a tool. The Spine is the adaptive intelligence layer (synonyms: Adaptive Spine, Unified Intelligence Layer). Never say "IntegrateWise OS", "Cognitive OS", or "we are a platform" in code, comments, or docs.

**Infrastructure (LOCKED):** Supabase (Auth + PostgreSQL + pgVector) | Cloudflare (Workers + Pages + Queues + D1 + R2). **Deployment:** Cloudflare only — repo connected to GitHub; push to main triggers Pages + Workers. No GitHub Actions for deploy; all secrets in Cloudflare Dashboard (Pages env, Worker secrets). See docs/SECRETS_CHECKLIST.md. Doppler optional for local dev.

**Data split:** Supabase is the **actual DB** (source of truth): auth, profiles, spine schema/observations, actions, audit_log, decision_memory, extraction_feedback, connector tokens. Cloudflare is the **ops DB** (operational/edge): D1 for analytics (conversion_events, funnel_sessions, etc.), KV for rate limits/session state, R2 for raw files, Queues for pipelines.

**Infrastructure (no confusion):** Use **one canonical stack**: Supabase (data) + Cloudflare (run + ops). Neon appears in code and env for legacy/exploration only — **do not** use it as a second primary DB. Single source of truth: **`docs/INFRASTRUCTURE_MAP.md`**.

**App domain:** **https://app.integratewise.ai** — SPA with signup/auth/login, workspace, and in-app entry points. API traffic goes through the Gateway; configure `VITE_API_BASE_URL` (e.g. `https://gateway.integratewise.ai`) for production. **Public consumer marketing** is **https://integratewise.ai** (separate repo: integratewise-marketing). **Technical marketing** (Figma/Relume landings, engineering-facing previews) lives in this repo at **`apps/technical_marketing`** (own Vite app; not the public site).

**Layer flows:** L0 → L1 (onboarding/connectors feed workspace); L0 → L3 → L0 (auth/webhooks round-trip through backend); L1 → L2 → L3 (workspace → cognitive overlay → backend). See `docs/architecture/ARCHITECTURE.md`.

## Codebase Structure

**Full layout and “where to put new code”:** see **`docs/REPO_STRUCTURE.md`** (single source of truth for repo organization).

```
integratewise/
├── apps/
│   ├── web/                 # Vite + React 18 SPA (THE frontend — workspace + app shell)
│   ├── technical_marketing/ # Vite app — technical marketing / Figma landings (not integratewise.ai)
│   ├── dev-portal/          # Ops Portal (optional) — internal ops dashboard; MCP/Python code; see docs/DEV_PORTAL_AND_GLOWING_PANCAKE.md
│   │   ├── src/             # Next.js app (components, auth, domains, workspace, etc.)
│   │   ├── python-intelligence/  # Python Intelligence API (ChurnShield, SuccessPilot, etc.)
│   │   └── mcp-server/      # MCP tool definitions
│   ├── desktop/             # Placeholder
│   └── mobile/              # Placeholder
├── services/                # Cloudflare Workers (gateway + consolidated downstream)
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
├── docs/                    # Code-derived docs (README, API_ROUTES, GETTING_STARTED, ARCHITECTURE)
├── scripts/                 # Deployment & utility scripts
├── _archived/sql-migrations/ # ARCHIVED — legacy migration iterations (v1–v2). Not part of live schema.
├── public/                  # Static assets + No-Hallucination Library (llm.txt, context.json, .well-known/ai-context.json; see public/NO_HALLUCINATION_LIBRARY.md)
├── configs/                 # Build configs (turbo, pnpm)
├── doppler.yaml             # Secret management config
├── pnpm-workspace.yaml      # Monorepo workspace definition
├── turbo.json               # Turborepo pipeline config
└── package.json             # Root package
```

## Architecture (v3.7)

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

- **Deploy:** Cloudflare only — repo connected to GitHub; push to main triggers Pages + Workers. No GitHub Actions for deploy; secrets in Cloudflare Dashboard (Pages env, Worker secrets). See docs/SECRETS_CHECKLIST.md.
- **Secrets:** Cloudflare (Pages env vars, Worker Variables and Secrets). Local: `.env`, `apps/web/.env.local`, `services/*/.dev.vars`; optional `doppler.yaml`.
- `.github/workflows/` — Optional (CI only); not used for production deploy.

### Docs (code-derived)

- `docs/README.md` — Doc index and source-of-truth pointers
- `docs/TECHNICAL_DOCUMENT.md` — **Technical reference**: terminology, architecture summary, key code paths, API pointer, full doc index
- `docs/INFRASTRUCTURE_MAP.md` — **Single source of truth for infra** (Supabase + Cloudflare; Neon = legacy only; no confusion)
- `docs/API_ROUTES.md` — Route table from `services/gateway/src/index.ts`
- `docs/GETTING_STARTED.md` — Install, dev, build, deploy from package.json and scripts
- `docs/architecture/ARCHITECTURE.md` — Structure, layers, key files from codebase

## API Route Map (v3.5 Section 22.1)

All routes go through Gateway → downstream Worker via Service Bindings:

| Route                   | Worker                        |
| ----------------------- | ----------------------------- |
| /api/v1/connector/\*    | integratewise-mcp-connector   |
| /api/v1/pipeline/\*     | integratewise-spine-v2        |
| /api/v1/intelligence/\* | integratewise-cognitive-brain |
| /api/v1/knowledge/\*    | integratewise-knowledge       |
| /api/v1/workspace/\*    | integratewise-stream-gateway  |
| /api/v1/brainstorm      | integratewise-cognitive-brain |
| /api/v1/cognitive/\*    | Split across multiple Workers |
| /stream/\*              | integratewise-stream-gateway  |
| /admin/\*               | integratewise-admin           |

## Auth Headers (v3.5 Section 22.3)

| Header            | Required | Purpose                    |
| ----------------- | -------- | -------------------------- |
| Authorization     | Yes      | Bearer JWT (Supabase PKCE) |
| x-tenant-id       | Yes      | Tenant isolation           |
| x-view-context    | No       | Domain context (CTX_CS...) |
| x-idempotency-key | Writes   | Prevent duplicates         |
| x-approval-token  | Actions  | Govern gate token          |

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
**Architecture Version:** 3.7
