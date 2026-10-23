# Canonical product frontend

`apps/web` owns the nine authenticated product areas: `/home`, `/recents`, `/personal`, `/communications`, `/work`, `/twin`, `/platform`, `/admin`, `/profile`. Public, authentication and onboarding routes use separate route groups. Page-specific UI lives in private folders beside its route; shared UI and domain renderers remain in `components`.

Business views use `/work/domains/<domain>/<view>`. Use the typed routes in `@spineworkspace/workbench-config`; do not construct new `/workspace/*` links. Legacy URLs remain compatibility rewrites. Other browser apps are adapters; identity, platform and MCP protocols retain their service ownership.

See `docs/canonical/adr/ADR-2026-10-23-01-product-browser-routing.md` and `docs/evidence/2026-10-23/product-ia-migration.md` for inventories, unavailable integrations and verification.

---

# @spineworkspace/web — Primary Workbench Product App

The primary Next.js 16 application for the SpineWorkspace platform. This is the role-specific Workbench that every user lands in after onboarding — a unified, governed surface composed dynamically from the Projection Engine based on the authenticated user's role and connected systems.

---

## Stack

| Layer             | Technology                |
| ----------------- | ------------------------- |
| **Framework**     | Next.js 16 (App Router)   |
| **UI**            | React 19, Tailwind CSS v4 |
| **Identity**      | Clerk                     |
| **Data Fetching** | SWR                       |
| **AI**            | Vercel AI SDK             |
| **Type Safety**   | TypeScript (strict)       |
| **Testing**       | Vitest + Testing Library  |
| **Linting**       | ESLint + Prettier         |

---

## Quick Start

From the monorepo root:

```bash
# Install all dependencies (if not already done)
pnpm install

# Start the Workbench in development mode (localhost:3000)
pnpm --filter @spineworkspace/web dev
```

Or navigate to the package directly:

```bash
cd apps/web
pnpm dev
```

The dev server starts on **port 3000** by default.

---

## Commands

```bash
# Development server (localhost:3000)
pnpm --filter @spineworkspace/web dev

# Production build
pnpm --filter @spineworkspace/web build

# Start production server (after build)
pnpm --filter @spineworkspace/web start

# Run test suite
pnpm --filter @spineworkspace/web test

# Type-check
pnpm --filter @spineworkspace/web typecheck

# Lint
pnpm --filter @spineworkspace/web lint
```

---

## Key Directories

```
apps/web/
├── app/
│   ├── (workspace)/        # Authenticated Workbench routes — role-projected layouts
│   │   ├── dashboard/      # Workbench landing — morning context + entity overview
│   │   ├── integrations/   # Integrations view (accessible from all workspace domains)
│   │   ├── governance/     # Approval flows, audit trail, policy gates
│   │   ├── continuity/     # Memory and context surface
│   │   └── ...             # Department-specific views (Sales, HR, Partnerships, etc.)
│   ├── api/
│   │   ├── mcp/            # MCP tool execution endpoint — structured error responses
│   │   ├── spine/          # Spine query and write-intent relay
│   │   ├── twin/           # Twin engagement API (Four Buttons)
│   │   └── ...
│   ├── layout.tsx          # Root layout — Clerk provider, design system shell
│   └── page.tsx            # Entry point — redirects to workspace or onboarding
│
├── components/
│   ├── workbench/          # Workbench shell — sidebar, header, Twin surface
│   ├── four-buttons/       # OODA Four Buttons UI controls
│   ├── spine/              # Spine entity cards and relationship graph
│   ├── governance/         # Approval panels and audit components
│   └── ...
│
├── lib/
│   ├── platform/           # Platform API client (SpineWorkspaceClient), types, data helpers
│   │   ├── client.ts       # SpineWorkspaceClient — get/post/patch/delete helpers
│   │   ├── data.ts         # SpineSummaryEntity, dashboard projections
│   │   └── types.ts        # AuthSession, CapabilityId, platform types
│   ├── spineworkspace/      # SpineWorkspace SDK wrappers and hooks
│   │   ├── useAuthSession.ts   # Returns AuthSession + client instance
│   │   ├── useSpineData.ts     # Projection contract-driven Spine data hook
│   │   └── useWorkbench.ts     # Role projection composition hook
│   ├── omni-router/        # OmniRouter usage — tool execution, rate-limit handling
│   └── ...
│
├── public/                 # Static assets
├── next.config.ts          # Next.js configuration
├── tailwind.config.ts      # Tailwind v4 configuration
└── tsconfig.json           # TypeScript configuration (extends monorepo root)
```

---

## Environment Variables

Copy `.env.example` from the monorepo root and populate values for local development:

```bash
# Workbench API — points to services/gateway
NEXT_PUBLIC_IW_API_URL=

# Clerk Identity
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# MCP Pool
NEXT_PUBLIC_MCP_POOL_URL=

# Spine / Gateway
NEXT_PUBLIC_SPINE_URL=

# Feature Flags (optional)
NEXT_PUBLIC_ENABLE_TWIN=true
NEXT_PUBLIC_ENABLE_GOVERNANCE=true
```

In production, secrets are injected via **Infisical**. Run `infisical run -- pnpm dev` to use managed secrets locally.

---

## Architecture Notes

### Workbench is One Surface

The Workbench is a **single surface** — not layers. The sidebar contains:

- **Operational** sections: role-specific workspace, integrations, inbox
- **Platform** sections: Integration Manager, Configuration Manager, Activation Hub, Network Graphs, Governance, Continuity

`L1`/`L2`/`L4`/`L7` are internal engineering labels only — **never** appear in the UI.

### Projection Engine

All Workbench composition is delegated to `packages/projection-engine` via `services/gateway`. The web app consumes the composed `SharedWorkbench` — it **never** assembles entities directly.

### Silent Twin

The Twin is a **capability of the Workbench**, not a panel or sidebar destination. It surfaces only when there is material value, or when the user explicitly engages via the **Four Buttons**:

| Button                | OODA    | Action              |
| --------------------- | ------- | ------------------- |
| Store in Spine        | Observe | Capture truth       |
| Ask your Twin         | Orient  | Understand the work |
| Assign your Twin      | Decide  | Delegate intent     |
| Approve Twin's Action | Act     | Authorize execution |

The Twin **never** acts without explicit user approval.

### MCP API Route

`app/api/mcp/route.ts` — MCP tool execution failures return structured `${error.code}: ${error.message}` strings for downstream diagnostic clarity.

### OmniRouter

`lib/omni-router/` wraps `@spineworkspace/omni-router` for:

- Per-user sliding-window rate limiting (returns `RATE_LIMIT_EXCEEDED` with retryable flag)
- Automatic credential refresh before tool execution
- Tenant-isolated cache keys (prefixed with `tenantId`)

---

## Deployment

`apps/web` is deployed to **Vercel** on every push to `main`.

```bash
# Production build (validates correctness before deploy)
pnpm --filter @spineworkspace/web build
```

Vercel preview deployments are created for every PR automatically.

---

## Related Packages

| Package                      | Description                                             |
| ---------------------------- | ------------------------------------------------------- |
| `packages/projection-engine` | Sole composition layer → produces `SharedWorkbench`     |
| `packages/design-system`     | UI primitives and shell components consumed by this app |
| `packages/workbench-config`  | 12 roles × departmental modules = 132 views             |
| `packages/omni-router`       | Provider-agnostic tool execution engine                 |
| `packages/sdk`               | Governed Workbench capability API client                |
| `packages/rbac`              | Role-Based Access Control engine                        |
| `services/gateway`           | BFF this app talks to for all platform data             |

---

## Architecture Documentation

Before contributing, read:

- [`docs/architecture/ARCHITECTURE_LOCK.md`](../../docs/architecture/ARCHITECTURE_LOCK.md) — Canonical spec
- [`docs/architecture/TWIN_BEHAVIOR.md`](../../docs/architecture/TWIN_BEHAVIOR.md) — Twin silence law and surfacing rules
- [`docs/architecture/FOUR_BUTTONS.md`](../../docs/architecture/FOUR_BUTTONS.md) — OODA control grammar
- [`docs/architecture/WORKBENCH_MATRIX.md`](../../docs/architecture/WORKBENCH_MATRIX.md) — Role × module matrix
