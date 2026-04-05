# Repository Structure — Single Source of Truth

**Purpose:** Keep the monorepo well organized so everything stays in pace. Use this doc when adding new code, onboarding, or auditing layout.

**Related:** `CLAUDE.md` (navigation), `docs/README.md` (doc index), `AGENTS.md` (agent instructions).

---

## 1. Root-level contents

| Item                  | Purpose                                                                           |
| --------------------- | --------------------------------------------------------------------------------- |
| `package.json`        | Root scripts (build, dev, test, deploy), pnpm workspace entry                     |
| `pnpm-workspace.yaml` | Workspace: `apps/*`, `packages/*`, `services/*`                                   |
| `turbo.json`          | Turborepo pipeline (build, dev, lint, test, deploy, clean)                        |
| `CLAUDE.md`           | **Agent navigation** — structure, quick start, key files                          |
| `AGENTS.md`           | Cursor/agent instructions, invariants, next-phase priorities                      |
| `README.md`           | Human-facing overview, live services, 6 consolidated workers                      |
| `doppler.yaml`        | Secret management config (optional for local)                                     |
| `.gitignore`          | Root ignore (node_modules, .env, dist, .wrangler, .venv, etc.)                    |
| `apps/`               | Frontend and optional apps                                                        |
| `services/`           | Cloudflare Workers (gateway + downstream)                                         |
| `packages/`           | Shared TypeScript packages                                                        |
| `docs/`               | Architecture and operational documentation                                        |
| `scripts/`            | Deployment and utility scripts (run from root)                                    |
| `configs/`            | Shared configs (tsconfig, turbo, templates)                                       |
| `sql-migrations/`     | Supabase PostgreSQL + D1 migrations                                               |
| `public/`             | Static assets + **No-Hallucination Library** (llm.txt, context.json, .well-known) |
| `migrations/`         | Supabase export / other migration artifacts (if used)                             |
| `.cursor/`            | Cursor rules and plans                                                            |
| `.vscode/`            | Editor settings                                                                   |

**Do not** put new app or service code at repo root. Use `apps/`, `services/`, or `packages/` as below.

---

## 2. Apps (`apps/`)

| App            | Package name                | Purpose                                                                                                                                            |
| -------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **web**                 | `@integratewise/web`                 | **Main SPA** — Vite + React 18. Auth, workspace (app.integratewise.ai). Canonical frontend.                                                          |
| **technical_marketing** | `@integratewise/technical-marketing` | **Technical marketing** — Vite + React. Figma/Relume landings and previews; not the public integratewise.ai site.                                  |
| **dev-portal**          | `@integratewise/dev-portal`          | Ops Portal (Next.js). Internal ops dashboard, MCP server definitions, **Python Intelligence** (`python-intelligence/`). Optional for main product. |
| **mobile**              | —                                    | Placeholder (package.json only).                                                                                                                     |
| **desktop**             | —                                    | Placeholder (package.json only).                                                                                                                     |

**Note:** Public consumer marketing is **integratewise.ai** (separate repo `integratewise-marketing` per `CLAUDE.md`). In-repo **`technical_marketing`** is intentionally separate from that surface.

**Where to add:** New user-facing app → `apps/<name>/` with its own `package.json` and workspace name. New Ops-only tooling can go under `apps/dev-portal` or a new app.

---

## 3. Services (`services/`)

All are Cloudflare Workers (Hono). **All service code lives under `services/`** — none are “out of” services. The split is **how they run at runtime**:

| Runtime       | Meaning                                                                                                      | Examples                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Internal**  | Same process as Gateway; Gateway imports and calls them. No separate Worker deploy.                          | admin, billing, **tenants**                                                                                                                      |
| **Component** | Same process as a consolidated Worker; that Worker imports and delegates to them. No separate Worker deploy. | **store**, loader, mcp-connector (used by connector); normalizer, spine-v2 (used by pipeline); think, act, govern, agents (used by intelligence) |
| **Bound**     | Deployed as their **own** Worker; Gateway has a binding and forwards requests. Separate process.             | connector, pipeline, intelligence, knowledge, **workflow** (BFF), l2, **webhook-ingress**                                                        |

**Why this mix**

- **Internal (admin, billing, tenants):** Run inside the Gateway process so there’s no extra network hop; they’re lower scale and share the gateway’s env/secrets. Simpler ops (one Worker for “front door + admin + billing + tenants”).
- **Component (store, loader, normalizer, spine-v2, …):** Code lives in `services/<name>/` but is **bundled into** a consolidated Worker (connector or pipeline). You deploy **one** Worker (e.g. `integratewise-connector`) that imports loader, mcp-connector, and store; you do **not** deploy “store” or “loader” as separate Workers. That keeps deployment units fewer while keeping code split by responsibility.
- **Bound (workflow, webhook-ingress, knowledge, …):** Run as **separate** Workers so they can scale and be configured independently. Gateway binds to them by name (e.g. `BFF` → integratewise-bff, `WEBHOOK_INGRESS` → integratewise-webhook-ingress).

So: **tenants** and **store** are “inside” (same process as gateway or connector). **Workflow** and **webhook-ingress** are “out” (their own Worker, bound from gateway). All of them still live in the repo under `services/`.

### 3.1 Internal (no binding — run inside Gateway)

| Service     | Role                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------- |
| **admin**   | Tenant/user/workspace CRUD, newsletter, contact, support, system stats/audit/maintenance |
| **billing** | Plans, checkout, subscriptions, Stripe/Razorpay webhooks                                 |
| **tenants** | Tenant context, resolve, limits, OAuth                                                   |

### 3.2 Bound Workers (Gateway forwards by route)

| Service             | Role                                                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **gateway**         | Single ingress; JWT auth; rate limits; routes to all below                                                                   |
| **connector**       | Loader + MCP Connector + Store — connectors, OAuth, pipeline ingestion, many webhook handlers                                |
| **pipeline**        | **Normalizer + spine-v2** — normalization and Spine SSOT reads/writes (spine-v2 is a core component, not orphaned; see §3.3) |
| **intelligence**    | Think + Act + Govern + Agents — signals, reasoning, execution, policies, agents                                              |
| **knowledge**       | Memories, search, ingest                                                                                                     |
| **workflow**        | BFF — workspace, stream, HITL, evidence, audit                                                                               |
| **l2**              | L2 APIs                                                                                                                      |
| **webhook-ingress** | Real-time webhook receive → verify → pipeline + broadcast (HubSpot, Salesforce, Stripe, GitHub)                              |

### 3.3 Component services (used by consolidated Workers, not deployed standalone)

These services are **not orphaned** — they are imported and used by the consolidated Workers above. They do not receive traffic directly from the gateway; the consolidated Worker (e.g. pipeline, connector, intelligence) delegates to them.

| Service            | Role                                                                | Used by      |
| ------------------ | ------------------------------------------------------------------- | ------------ |
| **normalizer**     | 8-stage normalization                                               | **pipeline** |
| **spine-v2**       | Spine SSOT reads/writes (only service with Spine write credentials) | **pipeline** |
| **act**            | Execution engine                                                    | intelligence |
| **agents**         | Agent runtime                                                       | intelligence |
| **govern**         | Approval gate                                                       | intelligence |
| **think**          | Reasoning engine                                                    | intelligence |
| **loader**         | Pipeline stages, webhook handlers                                   | connector    |
| **mcp-connector**  | MCP tool routing                                                    | connector    |
| **store**          | Storage adapter                                                     | connector    |
| **connector-sync** | Connector sync                                                      | connector    |

**Where to add:** New HTTP/Worker capability → either new dir `services/<name>/` with wrangler + package.json, or add to an existing consolidated Worker and document in gateway routes. Prefer consolidating into gateway, connector, pipeline, intelligence, knowledge, workflow, l2, webhook-ingress where it fits.

---

## 4. Packages (`packages/`)

Shared TypeScript (and shared config). Consumed by `apps/` and `services/`.

| Package                              | Purpose                                       |
| ------------------------------------ | --------------------------------------------- |
| **types**                            | Shared TypeScript types                       |
| **config**                           | Shared config (env, feature flags)            |
| **rbac**                             | Role-based access control                     |
| **supabase**                         | Supabase client and DB utilities              |
| **connectors**                       | Connector adapters and catalog                |
| **connector-utils**                  | Connector helpers (tenant entity types, etc.) |
| **connector-contracts**              | Connector API contracts                       |
| **db**                               | Database utilities                            |
| **lib**                              | Shared lib (db-gate, etc.)                    |
| **api**                              | API client / shared API code                  |
| **webhooks**                         | Webhook verification/processing helpers       |
| **accelerators**                     | Accelerator logic                             |
| **analytics**                        | Analytics helpers                             |
| **tenancy**                          | Tenancy utilities                             |
| **integration-tests**                | Shared integration test setup                 |
| **integratewise-mcp-tool-connector** | MCP tool connector package                    |
| **knowledge-bank-ui**                | Canonical standalone Knowledge UI package (former `integratewise-knowledge-bank`) |
| **hub**                              | Hub/portal shared code (if used)              |
| **os-ui**                            | OS UI components (if used)                    |

**Where to add:** New shared types → `packages/types`. New shared runtime used by multiple apps/services → `packages/<name>/` with package.json and `workspace:*` deps. Keep single responsibility; avoid duplicate packages for the same concern. When retiring legacy repos, fold reusable code into an existing in-repo package instead of leaving loose folders behind.

---

## 5. Other directories

| Directory           | Purpose                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **docs/**           | All architecture and operational docs. Entry: `docs/README.md`. Code-derived; update when routes or structure change.                          |
| **scripts/**        | Scripts run from repo root (deploy, verify, setup, rotate secrets). Entry: `scripts/README.md`.                                                |
| **configs/**        | Shared tsconfig, turbo, wrangler templates, sync scripts. Entry: `configs/README.md`.                                                          |
| **sql-migrations/** | Supabase PostgreSQL and D1 migrations (flow-a, d1, restore_usage, etc.).                                                                       |
| **public/**         | Static assets and **No-Hallucination Library** (llm.txt, context.json, .well-known/ai-context.json). See `public/NO_HALLUCINATION_LIBRARY.md`. |
| **migrations/**     | Supabase export or other migration artifacts (if used).                                                                                        |

---

## 6. Organization rules

### Where to put new code

- **New frontend page/feature** → `apps/web/src/` (or the appropriate app). Not in `packages/` unless it’s a reusable component library.
- **New API route** → Implement in the correct Worker under `services/`, then add route in `services/gateway/src/index.ts` and document in `docs/API_ROUTES.md`.
- **New shared type or util** → `packages/types` or new `packages/<name>` if it’s a distinct shared layer.
- **New connector** → `packages/connectors` and catalog; loader/webhook in `services/loader` or `services/connector`.
- **New doc** → `docs/` and add to `docs/README.md` table if it’s a key doc.
- **New script** → `scripts/` and add to `scripts/README.md`.

### What to avoid

- **Orphaned code** — Remove or archive when no longer used (see hard rules: no orphaned code).
- **Duplicate sources of truth** — One place for routes (gateway), one for schema (Spine/sql-migrations), one for grounding (public/).
- **Backup/legacy inside active trees** — `apps/web/src.bak` is legacy backup; use `apps/web/src` only. Plan to archive or delete `src.bak` when nothing unique is needed (see `apps/web/src.bak/README.md`).
- **Secrets in repo** — Use `.env*` (gitignored) for local dev. Production: Cloudflare Dashboard only (Pages env, Worker secrets). Never commit secrets.
- **Python venv in repo** — Use `.venv` locally (gitignored); do not commit.

---

## 7. Legacy and cleanup

| Item                                   | Recommendation                                                                                                                                 |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **apps/web/src.bak/**                  | Backup of `src/`. Do not use for new work. Archive or delete once any unique pieces are merged or discarded. See `apps/web/src.bak/README.md`. |
| **.venv/**                             | Python virtualenv (e.g. for dev-portal/python-intelligence). Should be gitignored; do not commit.                                              |
| **migrations/** vs **sql-migrations/** | Use `sql-migrations/` for Supabase/D1. If `migrations/` is only for exports, keep it or fold into `sql-migrations` and update any references.  |
| **Legacy sibling repos**               | Track canonical owner + retirement status in `docs/LEGACY_REPO_RETIREMENT.md`; do not use sibling repos as active sources of truth.           |

---

## 8. Quick reference

- **Entry points for humans:** `README.md`, `docs/README.md`, `docs/GETTING_STARTED.md`.
- **Entry points for agents:** `CLAUDE.md`, `AGENTS.md`, this file (`docs/REPO_STRUCTURE.md`).
- **Routes and bindings:** `services/gateway/src/index.ts` → `docs/API_ROUTES.md`.
- **Grounding (no-hallucination):** `public/NO_HALLUCINATION_LIBRARY.md`, `public/llm.txt`, `public/context.json`.

Keeping this file updated when you add apps, services, or packages keeps the repo organized and in pace.
