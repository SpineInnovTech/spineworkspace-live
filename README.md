# IntegrateWise

> **One connection per host. Entire ecosystem discovers. No N×M re-connections.**

IntegrateWise is a production-grade agentic integration platform. It gives every role in an organisation a silent AI Twin, a unified Workbench, and a governed pipeline that connects every tool, every agent, and every workflow — without re-connecting anything.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           IntegrateWise Platform                            │
│                                                                             │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐                   │
│  │  apps/auth   │   │  apps/web    │   │ apps/platform│                   │
│  │  OneAuth MFE │   │  Workbench   │   │  Control     │                   │
│  │  Onboarding  │   │  Product App │   │  Board MFE   │                   │
│  └──────┬───────┘   └──────┬───────┘   └──────┬───────┘                   │
│         │                  │                  │                            │
│         └──────────────────┼──────────────────┘                           │
│                            │                                               │
│                    ┌───────▼────────┐                                      │
│                    │ services/gateway│  ← BFF: auth · routing · format     │
│                    └───────┬────────┘                                      │
│                            │                                               │
│         ┌──────────────────┼──────────────────┐                           │
│         ▼                  ▼                  ▼                            │
│  ┌─────────────┐  ┌────────────────┐  ┌─────────────┐                    │
│  │  services/  │  │ packages/      │  │  services/  │                    │
│  │  pipeline   │  │ projection-    │  │  twin-      │                    │
│  │             │  │ engine         │  │ orchestrator│                    │
│  └──────┬──────┘  └───────┬────────┘  └──────┬──────┘                    │
│         │                 │                   │                           │
│         └─────────────────┼───────────────────┘                          │
│                           │                                               │
│                    ┌──────▼───────┐                                       │
│                    │ services/    │                                        │
│                    │ spine        │  ← Adaptive Spine (SSOT)              │
│                    └──────┬───────┘                                       │
│                           │                                               │
│         ┌─────────────────┼─────────────────┐                            │
│         ▼                 ▼                 ▼                             │
│  ┌──────────────┐  ┌────────────┐  ┌──────────────┐                     │
│  │ Clerk (Auth) │  │ Neon (DB)  │  │ D1/KV Cache  │                     │
│  └──────────────┘  └────────────┘  └──────────────┘                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Pipeline (frozen):**

```
LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT
                        ↑                  ↑
                 Store in Spine     Approve Twin's Action
                 Ask your Twin      Assign your Twin
```

**Four Buttons — OODA Grammar:**

| OODA        | Button                | Meaning             |
| ----------- | --------------------- | ------------------- |
| **Observe** | Store in Spine        | Capture truth       |
| **Orient**  | Ask your Twin         | Understand the work |
| **Decide**  | Assign your Twin      | Delegate intent     |
| **Act**     | Approve Twin's Action | Authorize execution |

> The Twin **never** acts without approval. The user **always** has control.

---

## Quick Start

**Prerequisites:** Node ≥ 20, pnpm ≥ 9, Infisical CLI (for secrets)

```bash
# 1. Clone the repository
git clone https://github.com/integratewise/integratewise-live.git
cd integratewise-live

# 2. Install all dependencies
pnpm install

# 3. Configure environment
cp .env.example .env.local
# Fill in required values — see Environment Variables below

# 4. Start the full platform in development mode
pnpm dev

# 5. Or run a single package
pnpm --filter @integratewise/web dev        # Workbench (localhost:3000)
pnpm --filter @integratewise/platform dev   # Platform Control Board
pnpm --filter @integratewise/auth dev       # Auth & Onboarding MFE
```

---

## Monorepo Structure

```
integratewise-live/
├── apps/                   # 12 canonical application surfaces
│   ├── activation/         # @integratewise/one-access-activation  — Activation Hub MFE
│   ├── auth/               # @integratewise/one-access-auth        — Auth & Onboarding MFE
│   ├── connector/          # @integratewise/one-access-connector   — Connector Tray MFE
│   ├── desktop/            # @integratewise/desktop                — Desktop App Host (Electron)
│   ├── docs/               # @integratewise/docs                   — Developer Documentation Portal
│   ├── marketing/          # @integratewise/marketing              — Public Marketing Site (integratewise.ai)
│   ├── mcp-servers/        # (Worker App)                          — MCP Pool Endpoints
│   ├── mobile/             # @integratewise/mobile                 — Mobile App Host (Expo)
│   ├── one-access/         # @integratewise/one-access             — OneAuth Identity Core
│   ├── platform/           # @integratewise/platform               — Platform Control Board MFE
│   ├── portfolio/          # @integratewise/portfolio              — Demo Portfolio Showcase
│   └── web/                # @integratewise/web                    — Primary Workbench Product App ★
│
├── packages/               # Shared libraries and engines
│   ├── adk/                # Agentic Development Kit — capability-first routing, agent registry
│   ├── auth/               # JWT, session, password hashing, identity resolution
│   ├── contracts/          # Frozen integration contracts
│   ├── design-system/      # UI primitives, shell components, shared hooks
│   ├── kernel/             # Unified connector: MCP, Spine, ADK, Orchestrator, Tools, Agents
│   ├── omni-router/        # OmniRouter — provider-agnostic tool execution engine
│   ├── projection-engine/  # Sole composition layer → produces SharedWorkbench
│   ├── rbac/               # Role-Based Access Control engine
│   ├── sdk/                # Governed client for the Workbench capability API
│   ├── spine-entities/     # 7 canonical Spine entity types
│   ├── spine-schema/       # Canonical IntegrateWise Spine v1 schema
│   ├── types/              # Frozen shared TypeScript types
│   ├── workbench-config/   # 12 roles × departmental modules = 132 views
│   └── ...
│
├── services/               # Cloudflare Worker backend services
│   ├── continuity/         # Governed continuity and context service
│   ├── gateway/            # BFF — auth, routing, response formatting
│   ├── hermes/             # Hermes orchestration intelligence worker
│   ├── intelligence/       # Intelligence runtime
│   ├── iw-agent-runtime/   # Tenant-isolated Cloudflare-native agent runtime
│   ├── mcp-pool/           # 55 registered MCP capabilities
│   ├── pipeline/           # Core pipeline runtime
│   ├── signals/            # Signal event bus — observe() + replay()
│   ├── spine/              # Adaptive Spine service
│   ├── twin-orchestrator/  # Silent Twin runtime
│   ├── webhook-ingress/    # Webhook ingress + real-time connector event broadcasting
│   └── ...
│
├── contracts/              # Frozen shared contracts (SharedWorkbench v1, etc.)
├── docs/
│   ├── architecture/       # ★ Canonical Architecture Lock — read before editing code
│   └── adr/                # Architecture Decision Records
├── scripts/                # CI architecture boundary checks + tooling
├── .env.example            # Required environment variable template
├── pnpm-workspace.yaml     # pnpm workspace definition
├── turbo.json              # Turborepo pipeline configuration
└── CHANGELOG.md            # Version history
```

---

## Applications

| App                | Package                                | Deployment         | Description                                                           |
| ------------------ | -------------------------------------- | ------------------ | --------------------------------------------------------------------- |
| `apps/web`         | `@integratewise/web`                   | Vercel             | **Primary Workbench** — role-specific workspace for all 12 roles      |
| `apps/platform`    | `@integratewise/platform`              | Cloudflare Workers | Platform Control Board — operator configuration surface               |
| `apps/auth`        | `@integratewise/one-access-auth`       | Cloudflare Workers | Auth & Onboarding MFE — login, signup, session bootstrap              |
| `apps/connector`   | `@integratewise/one-access-connector`  | Cloudflare Workers | Connector Tray MFE — universal identity, grants, discovery            |
| `apps/activation`  | `@integratewise/one-access-activation` | Cloudflare Workers | Activation Hub MFE — onboarding completion, capability activation     |
| `apps/one-access`  | `@integratewise/one-access`            | Cloudflare Workers | OneAuth Identity Core — single auth identity per host                 |
| `apps/marketing`   | `@integratewise/marketing`             | Cloudflare Pages   | Public marketing site at [integratewise.ai](https://integratewise.ai) |
| `apps/docs`        | `@integratewise/docs`                  | Cloudflare Pages   | Developer documentation portal                                        |
| `apps/desktop`     | `@integratewise/desktop`               | Electron bundle    | Desktop application host                                              |
| `apps/mobile`      | `@integratewise/mobile`                | Expo / App Stores  | Mobile application host                                               |
| `apps/mcp-servers` | (Worker App)                           | Cloudflare Workers | MCP Pool endpoints (55 capabilities)                                  |
| `apps/portfolio`   | `@integratewise/portfolio`             | Cloudflare Pages   | Demo portfolio showcase                                               |

---

## Key Packages

| Package             | Description                                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `projection-engine` | **Sole composition layer** — produces `SharedWorkbench`. No other package may construct it.                                                                                         |
| `omni-router`       | Provider-agnostic tool execution — routes any agent call to the correct connector. Per-user sliding-window rate limiting, automatic credential refresh, tenant-isolated cache keys. |
| `kernel`            | Unified connector: MCP · Spine · ADK · Orchestrator · Discovery · Tools · Agents                                                                                                    |
| `adk`               | Agentic Development Kit — capability-first routing, agent registry, Spine cache                                                                                                     |
| `workbench-config`  | 12 roles × departmental modules = **132 views**. Single source for `RoleConfig`.                                                                                                    |
| `spine-schema`      | Canonical IntegrateWise Spine v1 schema (7 entity types)                                                                                                                            |
| `design-system`     | UI primitives, shell components, shared hooks                                                                                                                                       |
| `rbac`              | Role-Based Access Control engine                                                                                                                                                    |
| `sdk`               | Governed client for the Workbench capability API                                                                                                                                    |
| `auth`              | JWT, session, password hashing, identity resolution                                                                                                                                 |
| `types`             | Frozen shared TypeScript types                                                                                                                                                      |
| `contracts`         | Frozen integration contracts                                                                                                                                                        |

---

## Services

| Service             | Runtime           | Description                                                                                |
| ------------------- | ----------------- | ------------------------------------------------------------------------------------------ |
| `gateway`           | Cloudflare Worker | BFF — auth, routing, response formatting. Delegates all composition to `ProjectionEngine`. |
| `pipeline`          | Cloudflare Worker | Core pipeline runtime: LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT           |
| `spine`             | Cloudflare Worker | Adaptive Spine — 7 canonical entity types, D1/KV cache                                     |
| `twin-orchestrator` | Cloudflare Worker | Silent Twin runtime — observes pipeline, surfaces contextually                             |
| `hermes`            | Cloudflare Worker | Hermes orchestration intelligence                                                          |
| `intelligence`      | Cloudflare Worker | Intelligence runtime                                                                       |
| `mcp-pool`          | Cloudflare Worker | 55 registered MCP capabilities (registry → resolver → health → routing → versioning)       |
| `continuity`        | Cloudflare Worker | Governed continuity and context service                                                    |
| `signals`           | Cloudflare Worker | Signal event bus — `observe()` + `replay()` pattern                                        |
| `iw-agent-runtime`  | Cloudflare Worker | Tenant-isolated Cloudflare-native agent runtime                                            |
| `webhook-ingress`   | Cloudflare Worker | Webhook ingress and real-time connector event broadcasting                                 |

---

## Technology Stack

| Layer               | Technology                                                                            |
| ------------------- | ------------------------------------------------------------------------------------- |
| **Language**        | TypeScript / Node.js (exclusively — no Python in the product path)                    |
| **Frontend**        | Next.js 16, React 19, Tailwind CSS v4                                                 |
| **Backend / Edge**  | Cloudflare Workers, Hono                                                              |
| **Monorepo**        | pnpm workspaces + Turborepo                                                           |
| **Identity**        | Clerk                                                                                 |
| **Canonical DB**    | Neon (PostgreSQL)                                                                     |
| **Spine Cache**     | Cloudflare D1 + KV                                                                    |
| **Secrets**         | Infisical                                                                             |
| **MCP**             | Model Context Protocol — 55 registered capabilities                                   |
| **AI SDK**          | Vercel AI SDK                                                                         |
| **Auth (packages)** | JWT, session hashing, RBAC                                                            |
| **Deployments**     | Vercel (apps/web) · Cloudflare Pages (apps/marketing) · Cloudflare Workers (services) |

---

## Development Guide

### Common Commands

```bash
# Install dependencies
pnpm install

# Run all apps in development mode (Turborepo parallel execution)
pnpm dev

# Production build across all packages
pnpm build

# Run all test suites
pnpm test

# Run a single package
pnpm --filter @integratewise/web dev
pnpm --filter @integratewise/platform dev
pnpm --filter @integratewise/one-access-auth dev

# Build a single package
pnpm --filter @integratewise/web build

# Lint all packages
pnpm lint

# Type-check all packages
pnpm typecheck
```

### Environment Variables

Copy `.env.example` to `.env.local` and populate required values.
Secrets are managed via **Infisical** — run `infisical run -- pnpm dev` to inject secrets automatically.

```bash
# Core API
NEXT_PUBLIC_IW_API_URL=

# Clerk Identity
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon (Canonical DB)
DATABASE_URL=

# Cloudflare
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=

# MCP / Agents
MCP_POOL_URL=
```

See `.env.example` for the complete list.

### Architecture Boundaries

Architecture boundary checks are enforced in CI via `scripts/check-architecture-boundaries.mjs`:

| Rule | Constraint                                                |
| ---- | --------------------------------------------------------- |
| R1   | Gateway cannot import connector internals                 |
| R2   | UI packages cannot import backend Spine services directly |
| R3   | Only `projection-engine` may export `SharedWorkbench`     |
| R4   | `projection-engine` cannot import UI packages             |
| R5   | Gateway never constructs `SharedWorkbench` directly       |

---

## The 12 Kernel Terms

Irreducible vocabulary. Everything else is downstream.

> `WORK` · `CONTEXT` · `SPINE` · `CONTINUITY` · `WORKBENCH` · `TWIN` · `CAPABILITY` · `GOVERNANCE` · `HERMES` · `SYNC` · `BRIDGE` · `OUTCOME`

Full definitions: [`docs/architecture/ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md)

---

## Hard Rules

- **Spine is SSOT.** Memory informs truth; memory is not truth.
- **Governance is a hard gate.** No approval token = no execution.
- **Twin never acts without approval.**
- **No AI or agent has direct access to the Neon canonical database.** Agents read from the Spine cache (D1) and emit write intent to the governed Pipeline only.
- **Do not introduce new platform concepts.** Platform Lock v1.0 is frozen.
- **L1/L2/L4/L7 never appear in user-facing UI.** Engineering docs may use them; product/UI never does.
- **TypeScript/Node only.** No Python in the product path.

---

## Architecture Documentation

All architecture is frozen under [`docs/architecture/`](docs/architecture/). Read before editing code.

| Doc                                                                                                                  | Purpose                                                                                  |
| -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md)                                                     | **Canonical spec.** 12 kernel terms, OODA Grammar, Frozen Laws, Runtime Sequence         |
| [`IMPLEMENTATION_CONTRACT_v1.1.md`](docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md)                               | Clerk identity, Neon truth, D1/KV bounds, Projection Engine, public 19-tool MCP          |
| [`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`](docs/architecture/CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md) | Environment split, final runtime responsibility chain, marketplace, release gates        |
| [`MASTER_EXECUTION_PLAN.md`](docs/architecture/MASTER_EXECUTION_PLAN.md)                                             | 10 execution phases, four planes, definition of done                                     |
| [`FOUR_BUTTONS.md`](docs/architecture/FOUR_BUTTONS.md)                                                               | The Four Buttons (OODA control grammar) — definitions, placement, pipeline participation |
| [`TWIN_BEHAVIOR.md`](docs/architecture/TWIN_BEHAVIOR.md)                                                             | Twin runtime behavior — silence law, surfacing rules, capability boundaries              |
| [`WORKBENCH_MATRIX.md`](docs/architecture/WORKBENCH_MATRIX.md)                                                       | 12 roles × departmental modules = 132 views                                              |
| [`MICROFRONTENDS.md`](docs/architecture/MICROFRONTENDS.md)                                                           | 3 microfrontends — auth-connectors-mfe, auth-onboarding-mfe, platform-mfe                |
| [`PLATFORM_LOCK_v1.0.md`](docs/architecture/PLATFORM_LOCK_v1.0.md)                                                   | Platform Lock v1.0 declaration — what is frozen and the implementation order             |
| [`docs/adr/`](docs/adr/)                                                                                             | Architecture Decision Records                                                            |

---

## Microfrontends

Three host-neutral, composable microfrontends — other surfaces invoke them:

| #   | Package                              | Role                                                  |
| --- | ------------------------------------ | ----------------------------------------------------- |
| 1   | `@integratewise/auth-connectors-mfe` | Universal identity, grants, discovery, connector tray |
| 2   | `@integratewise/auth-onboarding-mfe` | Login / signup / onboarding flow                      |
| 3   | `@integratewise/platform-mfe`        | Platform Control Board — all kernel features          |

Host is detected during onboarding, not selected at runtime.

---

## Contributing

1. **Read the architecture docs first.** [`docs/architecture/ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md) is the canonical source of truth.
2. **Never introduce new platform concepts.** Platform Lock v1.0 is frozen — new work assembles from existing contracts.
3. **TypeScript only.** No Python, no shell scripts in the product path.
4. **Architecture boundaries are enforced in CI.** Run `node scripts/check-architecture-boundaries.mjs` before pushing.
5. **All PRs must pass:** `pnpm build` (all tasks clean) and `pnpm test` (all tests passing).
6. **Branching:** Feature branches off `main`. Use conventional commits (`feat:`, `fix:`, `docs:`, `refactor:`).
7. **When in doubt:** Halt and ask. Do not assume. Do not invent new platform concepts.

---

## Links

- **GitHub:** [integratewise/integratewise-live](https://github.com/integratewise/integratewise-live)
- **Product:** [integratewise.ai](https://integratewise.ai)
- **Architecture:** [`docs/architecture/`](docs/architecture/)
- **Changelog:** [`CHANGELOG.md`](CHANGELOG.md)

---

_Architecture Lock v1.1 — Status: FROZEN. Last updated: 2026-07-28._
