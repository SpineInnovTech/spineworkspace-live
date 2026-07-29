# IntegrateWise Codebase Overview

> **Status: HISTORICAL CODE EXCAVATION SNAPSHOT.** This inventory records the
> repository state when it was generated; it is not an architecture authority.
> In particular, its D1-as-canonical and older service/storage conclusions are
> superseded by
> [`docs/architecture/ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md),
> [`docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md`](docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md)
> and
> [`docs/architecture/TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md`](docs/architecture/TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md).

**Generated from source-code excavation** — documentation files were excluded from the analysis.

---

## 1. Repository at a Glance

| Property               | Value                                                              |
| ---------------------- | ------------------------------------------------------------------ |
| Repository             | `integratewise-live`                                               |
| Package manager        | pnpm 9.0.0 (workspace)                                             |
| Build tool             | Turborepo 2.8.14                                                   |
| Primary language       | TypeScript                                                         |
| Target runtime         | Cloudflare Workers / Node                                          |
| Base TypeScript config | `tsconfig.base.json` — ES2022, NodeNext, strict, noEmit, composite |

### Root workspace layout

```
integratewise-live/
├── apps/                  # User-facing applications
├── packages/              # Shared libraries & domain packages
├── services/              # Cloudflare Worker services
├── tests/                 # E2E, functional, edge, thesis tests
├── scripts/               # Automation, deployment, verification scripts
├── configs/               # Shared configuration presets
├── sql-migrations/        # D1 / PostgreSQL migrations
├── marketplace/           # Connector marketplace manifest
├── public/                # Static assets
├── package.json           # Root workspace manifest
├── turbo.json             # Turborepo pipeline
├── pnpm-workspace.yaml    # pnpm workspace globs
├── wrangler.jsonc         # Root Wrangler project entry
├── vitest.config.ts       # Unit/integration test config
├── playwright.config.ts   # E2E test config
├── eslint.config.js
├── lefthook.yml
└── verify-pages.js
```

### Workspace globs (`pnpm-workspace.yaml`)

- `services/*`
- `packages/*`
- `packages/connectors/*`
- `apps/*`
- Excludes backup/ref/archive directories

### Turborepo tasks (`turbo.json`)

- **build**: depends on `^build`, outputs `.next/**`, `dist/**`, `.wrangler/**`
- **dev**: persistent, no cache
- **typecheck**: depends on `^build`
- **test**: depends on `^build`
- **deploy**: depends on `^build`, `build`, `test`, outputs `.wrangler/**`

---

## 2. Frontend Applications (`apps/`)

### 2.1 `apps/web` — Unified Workbench + Marketing

|              |                                                                      |
| ------------ | -------------------------------------------------------------------- |
| Framework    | Vite 6 + React 18 + React Router 7 + Tailwind CSS 4 + TanStack Query |
| Entry        | `src/main.tsx` → `App.tsx` → `createAppRouter()`                     |
| Build target | Cloudflare Pages (`dist/`)                                           |
| Dev port     | 5173                                                                 |

Key source tree:

```
apps/web/src/
├── adapters/              # Adapter modules
├── api/                   # Onboarding / workspace REST contracts
├── clients/               # Typed clients
├── components/            # UI by layer & workbench
│   ├── l1/                # Operational workspace shell
│   ├── l2/                # Evidence / cognitive / memory surfaces
│   ├── l4/                # Governance / approvals
│   ├── l7/                # Platform admin
│   ├── shells/            # UnifiedShell, WorkspaceShellNew
│   ├── workbench/         # WorkbenchApp
│   └── ui/                # Design-system primitives
├── config/                # OS shell registry, plan tiers
├── content/               # Static marketing/workbench data
├── contexts/              # Auth, tenant, network, workspace-bag, world-scope
├── hooks/                 # useAuth, useRBAC, useGatewayQuery, useTwinChat, useProposals, etc.
├── lib/                   # API clients, platform facade, projections, spine logic
├── pages/                 # Route pages (LandingPage, Dashboard, Onboarding, ...)
├── projections/           # Projection builders
├── shims/                 # Next.js compatibility shims
├── store/                 # Global app store
└── types/                 # TypeScript types
```

Main routes (`src/routes.tsx`):

- `/` — marketing landing
- `/:slug` — marketing sub-pages
- `/marketplace`
- `/onboarding/*` — OnboardingShell
- `/app/*` — authenticated WorkspaceShellNew
- `/login`, `/auth/callback`, `/oauth/callback/:provider`
- `/dev/workspace/*` — mock workspace

Auth: Supabase PKCE (Google SSO, GitHub SSO, email/password) via `contexts/auth-context.tsx` and `components/core/auth/auth-provider.tsx`.

Provider stack: `ErrorBoundary → AuthProvider → SpineProvider → GoalProvider → HydrationFabric → WorkspaceShellNew`.

### 2.2 `apps/marketing`

|                |                                                   |
| -------------- | ------------------------------------------------- |
| Framework      | Next.js 16 App Router + React 19 + Tailwind CSS 4 |
| Output mode    | Static export (`output: 'export'`)                |
| Primary domain | `integratewise.ai`                                |

Routes include `/`, `/about`, `/ai`, `/platform/*`, `/pricing`, `/product/*`, `/solutions/*`, `/integrations`, `/contact`, `/terms`, `/privacy`, `/spine`, etc.

Key files: `app/layout.tsx`, `app/page.tsx`, `app/sitemap.ts`, `lib/firebase.ts` (analytics), `lib/utils.ts`.

### 2.3 `apps/desktop`

|           |                                                |
| --------- | ---------------------------------------------- |
| Framework | Electron + electron-vite                       |
| Entry     | `src/main/index.ts`                            |
| Preload   | `src/preload/index.ts` (secure-storage bridge) |
| Renderer  | `src/renderer/index.html` loads web app        |

IPC surface: `storage:get`, `storage:set`, `storage:remove` via `expo-secure-store`-like API.

### 2.4 `apps/mobile`

|            |                                                 |
| ---------- | ----------------------------------------------- |
| Framework  | Expo SDK 52 + expo-router + React Native 0.76   |
| Tabs       | Dashboard, Signals, Playbook, Settings          |
| API client | `lib/api-client.ts` (IntegrateWiseMobileClient) |

### 2.5 `apps/portfolio`

|           |                                                   |
| --------- | ------------------------------------------------- |
| Framework | Next.js 15 App Router + React 19 + Tailwind CSS 3 |
| Type      | Single-page creative portfolio                    |

---

## 3. Shared Packages (`packages/`)

### 3.1 Core Foundation

| Package                        | Purpose                                                                                       | Key Exports                                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `@integratewise/core`          | Capability Fabric (registry, context builder, engine, workflow router, orchestrator, metrics) | `CapabilityRegistryImpl`, `ContextBuilder`, `CapabilityEngine`, `WorkflowRouter`, `ExecutionOrchestrator`, `CapabilityMetrics` |
| `@integratewise/types`         | Canonical Zod schemas & TypeScript types                                                      | `SpineEvent`, `ActionRequest`, `ResolvedSchema`, pipeline & sync contracts, customer-zero, workbench-intelligence types        |
| `@integratewise/lib`           | Shared utilities                                                                              | `crypto` (AES-256-GCM token encryption), `logging`, `correlation`, `utils`, `ai-provider`, `normalizers`                       |
| `@integratewise/config`        | Runtime env validation & feature flags                                                        | `serverEnvSchema`, `clientEnvSchema`, `validateServerEnv`, `isFeatureEnabled`                                                  |
| `@integratewise/rbac`          | Role-based access control                                                                     | `Role`, `Permission`, `hasPermission`, `seedDefaultRoles`, default roles/permissions                                           |
| `@integratewise/auth`          | Authentication stub                                                                           | `AUTH_STUB = true`                                                                                                             |
| `@integratewise/ui`            | Shared React Radix primitives                                                                 | Buttons, cards, dialogs, forms, etc.                                                                                           |
| `@integratewise/design-system` | Higher-level shell components                                                                 | `AppShell`, `Sidebar`, `ThemeProvider`, `OnboardingWizard`, `AIAssistant`                                                      |
| `@integratewise/analytics`     | Cross-platform analytics abstraction                                                          | `AnalyticsManager`, provider impls (PostHog, Mixpanel, Amplitude, Console), React hooks                                        |
| `@integratewise/bootstrap`     | React platform bootstrap                                                                      | `PlatformProvider`, `usePlatform`, `WorkspaceContext`                                                                          |
| `@integratewise/sdk`           | Unified TypeScript SDK                                                                        | `IntegrateWise` client, sub-clients (accounts, capability, memory, proposals)                                                  |
| `@integratewise/gateway-sdk`   | Browser/Next gateway client                                                                   | `getUser`, `hydrateEntity360`, `searchMemory`, `addMemory`                                                                     |
| `@integratewise/tenancy`       | Tenant resolution for Workers / Next.js / Hono                                                | `resolveTenant`, `createTenantMiddleware`, `tenantMiddleware`, `resolveTenantForWorker`                                        |
| `@integratewise/db`            | Supabase client helpers                                                                       | `createAdminClient`, `createDbClient`, `query`                                                                                 |

### 3.2 Integration & Connectors

| Package                              | Purpose                                   | Key Concepts                                                                                                  |
| ------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@integratewise/provider-base`       | Provider contract types                   | `Provider`, `DataProvider`, `ProviderRegistration`, `ProviderEntitySchema`                                    |
| `@integratewise/connector-contracts` | Base connector/accelerator contracts      | `BaseConnector`, `BaseAccelerator`, `NormalizedConnectorEventSchema`, Salesforce/Stripe schemas               |
| `@integratewise/connector-utils`     | Connector runtime helpers                 | `payloadHash`, `withRetry`, `checkRateLimit`, `callLLM`, `enforceTenantLimits`, `getTenantAllowedEntityTypes` |
| `@integratewise/connectors`          | 50+ connector catalog & sync adapters     | `CONNECTOR_CATALOG`, registry, sync adapters, domain masters, accelerators, placeholders                      |
| `@integratewise/webhooks`            | Cloudflare Worker webhook receiver/triage | Signature verification, `persistEvent`, `handleTriage`                                                        |

### 3.3 Spine, Workbench & Twin

| Package                                 | Purpose                                    | Key Exports                                                                                                     |
| --------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `@integratewise/spine-entities`         | Adaptive Spine canonical entity types      | `Connection`, `Connector`, `SyncJob`, `Webhook`, `Schema`, `Capability`, `TimelineEvent` + factories            |
| `@integratewise/spine-schema-generator` | Provider → Spine TS/SQL generator          | `SpineSchemaGenerator`, `GeneratedEntityFile`, `GeneratedMigration`                                             |
| `@integratewise/workbench-config`       | 12-role × department-module mapping        | `RoleId`, `RoleConfig`, `PLATFORM_MODULES`, `getRoleConfig`                                                     |
| `@integratewise/handoff-adapters`       | Governance handoff serialization           | `HandoffAdapter`, `JsonAdapter`, `generateIdempotencyKey`                                                       |
| `@integratewise/hermes-spine-memory`    | CouchDB-based continuity/memory layer      | `CouchDbClient`, `ContinuityObjectStore`, `routeTwinMemory`, memory scopes                                      |
| `@integratewise/domain-shells`          | Workbench shells & hooks                   | `AccountSuccessShell`, `SalesRevOpsWorkbench`, `useSpineData`, `useSignalDetection`, `useGovernanceIntegration` |
| `@integratewise/knowledge-bank-ui`      | Knowledge bank UI                          | Sessions, topics, search inbox                                                                                  |
| `@integratewise/accelerators`           | Accelerator manifests & sync registry      | `AcceleratorManifest`, `AcceleratorRegistry`, sync governance                                                   |
| `@integratewise/adk`                    | Capability-first routing / MCP Pool client | `CapabilityRegistry`, `CapabilityResolver`, `AgentRegistry`, `SpineCache`, `BUILTIN_CAPABILITIES`               |

### 3.4 External Interfaces

| Package                                           | Purpose                                             |
| ------------------------------------------------- | --------------------------------------------------- |
| `@integratewise/coda-pack`                        | Coda Pack for memory/projects sync tables & actions |
| `@integratewise/integratewise-mcp-tool-connector` | MCP server exposing 7 D1-backed tools               |

### 3.5 Internal API Package

| Package                               | Framework | Worker deployment            | Notes                                                                                                                                                      |
| ------------------------------------- | --------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hub-controller-api` (`packages/api`) | Hono      | `packages/api/wrangler.toml` | Main API for entities, projects, onboarding, tenant spine, AI, auth/sync sub-routes. **Contains unresolved Git merge conflict markers in `src/index.ts`.** |

---

## 4. Cloudflare Worker Services (`services/`)

### 4.1 Gateway — Unified Entry Point

- **Service**: `@integratewise/gateway` → `gateway.dev.integratewise.ai` (dev)
- **Entry**: `services/gateway/src/index.ts`
- **Framework**: Hono + internal JWT/Descope auth + circuit-breaking fetch

Route table (prefix → target):

| Prefix                                                                                                   | Target service                                    |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `/api/v1/auth`, `/oauth`                                                                                 | INTERNAL_AUTH                                     |
| `/api/v1/projections`                                                                                    | INTERNAL_PROJECTIONS                              |
| `/api/v1/billing`                                                                                        | INTERNAL_BILLING                                  |
| `/api/v1/tenants`                                                                                        | INTERNAL_TENANTS                                  |
| `/api/v1/connectors`, `/api/v1/connector`, `/api/v1/loader`, `/api/v1/continuity-bridge`                 | CONNECTOR (`integratewise-mcp-connector`)         |
| `/api/v1/pipeline`, `/api/v1/cognitive/spine`, `/api/v1/entity360`, `/api/v1/identity`                   | PIPELINE (`integratewise-pipeline`)               |
| `/api/v1/intelligence`, `/api/v1/cognitive/*` (think/act/govern/signals), `/api/v1/brainstorm`           | INTELLIGENCE (`integratewise-intelligence`)       |
| `/api/v1/cognitive/twin`, `/api/v1/cognitive/brain`, `/api/v1/execution-packages`                        | AGENT_RUNTIME (`iw-agent-runtime`)                |
| `/api/v1/knowledge`, `/api/v1/cognitive/memory`, `/api/v1/cognitive/truth`, `/api/v1/cognitive/projects` | KNOWLEDGE (`integratewise-knowledge`)             |
| `/api/v1/workspace` (BFF), `/ws`, `/sse`, `/stream`, `/api/v1/analytics`, HITL                           | BFF (`workflow`)                                  |
| `/api/v1/l2`                                                                                             | L2 (`integratewise-l2`)                           |
| `/admin`                                                                                                 | INTERNAL_ADMIN                                    |
| `/webhooks/*`                                                                                            | WEBHOOK_INGRESS (`integratewise-webhook-ingress`) |
| `/api` (catch-all)                                                                                       | HUB_CONTROLLER (`hub-controller-api`)             |

Security: JWT validation, `x-tenant-id` injection, CORS allowlist, rate-limiting, webhook signature verification.

Key bindings: `DB` (D1), `RATE_LIMITS`, `SESSIONS`, `CONNECTOR_STATUS`, `SIGNAL_CACHE`, `METRICS`, `OAUTH_STATE_KV`, `AI`, plus service bindings to downstream workers.

### 4.2 Pipeline — Spine SSOT Writer

- **Service**: `@integratewise/pipeline` → `integratewise-pipeline`
- **Entry**: `services/pipeline/src/index.ts`
- **Role**: Consolidated normalizer + spine-v2. **The only service with Spine write credentials.**

8-stage normalization pipeline:

1. ANALYZE
2. CLASSIFY
3. FILTER
4. REFINE
5. EXTRACT
6. VALIDATE
7. SANITY
8. SECTORIZE

Queue consumers: `pipeline-process`, `accelerator-trigger`, `memory-promote`.
Queue producers: `PIPELINE_QUEUE`, `KNOWLEDGE_QUEUE`, `ACCELERATOR_QUEUE`, `INTELLIGENCE_QUEUE`, `DLQ_QUEUE`, `SIGNAL_QUEUE`, `MEMORY_PROMOTE`.

Bindings: `CACHE_DB` (D1), `CANONICAL_SPINE_DB` (D1), `CACHE`/`KV_CACHE`, `SIGNAL_CACHE`, `METRICS`, `SCHEMA_CACHE`, `SPINE_STORAGE` (R2), `AI`, plus service bindings to KNOWLEDGE, MCP, INTELLIGENCE.

### 4.3 Spine — CRUD Service

- **Service**: `@integratewise/spine` → `integratewise-spine`
- **Entry**: `services/spine/src/index.ts`
- **Framework**: Hono
- **Entities exposed**: `connections`, `connectors`, `sync-jobs`, `webhooks`, `schemas`, `capabilities`, `timeline-events`
- **Routes**: `GET /api/v1/{entity}`, `GET /api/v1/{entity}/:id`, `POST`, `PATCH`, `DELETE` (except timeline/sync-jobs)
- **Also**: `GET /api/v1/stats`

### 4.4 Intelligence — Consolidated Cognitive Worker

- **Service**: `@integratewise/intelligence` → `integratewise-intelligence`
- **Entry**: `services/intelligence/src/index.ts`
- **Components merged**: think + act + govern + agents + cognitive-brain

Exports: `HandoffTimeoutDO` (Durable Object), `BulkCleanupSwarmWorkflow`, `TriageWorkflow`.

Key flows:

- `/api/v1/intelligence/action-loop` — governed Action Loop
- `/v1/test/morning-brief` — morning brief trigger
- `/v1/test/rag` — RAG test route
- `/v1/ai/agent` — OpenRouter agent endpoint

Bindings: `PIPELINE_QUEUE`, `OPS_DLQ_QUEUE`, `D1`, `FILES` (R2), `AGENT_COLONY` (Workflow), `TRIAGE_WORKFLOW` (Workflow), `AI`, `AI_SEARCH`, plus service bindings CONNECTOR, WORKFLOW, KNOWLEDGE, GOVERN, PIPELINE.

### 4.5 Connector Compatibility Router

- **Service**: `@integratewise/connector` → `integratewise-connector`
- **Entry**: `services/connector/src/index.ts`
- **Role**: Compatibility router; forwards to `LOADER`, `MCP` (`integratewise-mcp-connector`), and `STORE` service bindings.
- **Routes**: `/api/v1/connector/*`, `/api/v1/loader/*`, `/nango/webhook`, `/tools`, `/invoke`, `/v1/mcp/*`, `/files/*`, `/upload/*`

### 4.6 MCP Connector — Tool Server + Continuity Bridge

- **Service**: `@integratewise/mcp-connector` → `integratewise-mcp-connector`
- **Entry**: `services/mcp-connector/src/index.ts`
- **Role**: MCP-style tool discovery/invocation + OAuth-protected resource server + Continuity Bridge

Notable surfaces:

- `/.well-known/oauth-protected-resource`
- `/.well-known/oauth-authorization-server`
- `/invoke`
- `/active-context`
- Continuity Bridge `resolveWorkbenchContinuity`, `dispatchBridgeTool`

Bindings: `DB` (D1), `KNOWLEDGE` (service), `CONTINUITY`, `PIPELINE`, `PIPELINE_QUEUE`, `MCP_IDEMPOTENCY` (KV).

### 4.7 Loader — Schema-Driven Extraction

- **Service**: `@integratewise/loader` → `integratewise-loader`
- **Entry**: `services/loader/src/index.ts`
- **Role**: Creamy (onboarding) sync, background sync, scheduled polling
- **Data source**: `tenant_spine_config` (D1 or Neon fallback) determines allowed entity types

### 4.8 Connector Sync — Universal Sync Scheduler

- **Service**: `@integratewise/connector-sync`
- **Entry**: `services/connector-sync/src/index.ts`
- **Role**: Scheduled + on-demand sync for all providers; schema-driven via `tenant_spine_config`
- **Queue**: `SYNC_QUEUE`

### 4.9 Normalizer — Standalone 8-Stage Pipeline

- **Service**: `@integratewise/normalizer`
- **Entry**: `services/normalizer/src/index.ts`
- **Role**: Dedicated 8-stage normalizer worker (also embedded inside pipeline)
- **API**: `/health`, `/api/v1/pipeline/status`, `/v1/identity/*`

### 4.10 Knowledge — Semantic Search / Chunking / Embeddings

- **Service**: `@integratewise/knowledge` → `integratewise-knowledge`
- **Entry**: `services/knowledge/src/index.ts`
- **Features**: chunking, embedding (Workers AI `@cf/baai/bge-base-en-v1.5`, OpenRouter, OpenAI fallbacks), vector search, hybrid search, session search
- **IQ Hub**: mounted at `/iq`

Bindings: `DATABASE_URL`, `DB` (D1), `AI`, `VECTORIZE_INDEX`, `AI_SEARCH`, `TASKS_QUEUE`.

### 4.11 Think / Act / Govern (also merged into Intelligence)

- **Think** (`services/think`): signal analysis, success intelligence, CS fact families, `SignalAnalyzer`
- **Act** (`services/act`): executes only with `approval_token`; writes outcomes back through `PIPELINE_QUEUE`
- **Govern** (`services/govern`): policies, `canExecute`, proposal approval/rejection, audit log, HITL queue

### 4.12 Continuity — D1 Memory Layer

- **Service**: `@integratewise/continuity` → `integratewise-continuity`
- **Entry**: `services/continuity/src/index.ts`
- **Role**: Session events, session read/list, triage integration, TTL cleanup
- **Storage**: D1 reads + Pipeline db-proxy writes

### 4.13 Workflow — BFF / Workspace Runtime / Streaming

- **Service**: `workflow` (BFF)
- **Entry**: `services/workflow/src/index.ts`
- **Role**: Backend-for-Frontend for the Workbench
- **Durable Objects**: `HITLGate`, `SignalStreamDO`, `PresenceDO`, `RoomDO`
- **Endpoints**: spine initialization, tenant-config, projections, readiness, register-connector, dashboard, HITL queue/history, audit log, goals, WebSocket/SSE streaming, analytics

### 4.14 Hermes — Orchestration Intelligence

- **Service**: `@integratewise/hermes` → `integratewise-hermes`
- **Entry**: `services/hermes/src/index.ts`
- **Role**: Execute approved actions, SSE streams, n8n orchestration, durable-object execution engine
- **Durable Objects**: `StreamHubDO`, `ExecutionEngineDO`

### 4.15 Twin Orchestrator & Agent Runtime

- **Twin Orchestrator** (`services/twin-orchestrator`): cognitive orchestration layer with `/v1/twin/observe`, `/v1/chat/completions`, `/v1/models`, reasoning + proposals + coordination + learning
- **IW Agent Runtime** (`services/iw-agent-runtime`): user-facing Twin agent runtime with HMAC JWT tenant isolation, D1/KV, service binding health checks, `/v1/agent/invoke`

### 4.16 MCP Pool & MCP Services

- **MCP Pool** (`services/mcp-pool`): registry + capability routing + health checking
  - Pre-wired: PROVIDER_MANAGEMENT, INTEGRATION_MANAGEMENT, TASK_MANAGEMENT, SPINE
  - Routes: `/register`, `/unregister`, `/capabilities`, `/invoke`, `/health/check`
- **Provider Management MCP** (`services/provider-management-mcp`): tools under `provider.*`, `apps.*`, `connections.*`, `oauth.*`, `schemas.*`
- **Integration Management MCP** (`services/integration-management-mcp`): tools under `connectors.*`, `sync.*`, `webhooks.*`, `schemas.*`
- **Task Management MCP** (`services/task-management`): tools under `tasks.*`

### 4.17 Other Services

| Service           | Entry             | Role                                                                                                                 |
| ----------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| `webhook-ingress` | `src/index.ts`    | Receives HubSpot, Salesforce, Stripe, GitHub, Slack webhooks; verifies signatures; forwards to pipeline + broadcasts |
| `signals`         | `src/index.ts`    | Signal event bus / event sourcing with replay engine                                                                 |
| `store`           | `src/index.ts`    | File upload metadata (D1) + blob storage (R2) + knowledge ingestion trigger                                          |
| `tenants`         | `src/index.ts`    | Tenant CRUD, context resolution, plan limits, OAuth configs, connector catalog access                                |
| `billing`         | `src/index.ts`    | Billing logic                                                                                                        |
| `admin`           | `src/index.ts`    | Admin panel / support endpoints                                                                                      |
| `l2`              | `src/index.ts`    | Cognitive L2 backend: insights, recommendations, decisions                                                           |
| `agent-registry`  | `src/index.ts`    | Agent registry                                                                                                       |
| `schema-ai`       | `src/index.ts`    | AI-driven schema generation                                                                                          |
| `folder-watcher`  | `src/index.ts`    | Folder monitor bridge                                                                                                |
| `telemetry`       | `src/index.ts`    | Telemetry ingestion                                                                                                  |
| `vercel-mcp`      | `src/index.ts`    | Vercel MCP integration                                                                                               |
| `ai-provider-mcp` | per-provider dirs | Anthropic / OpenAI / Perplexity provider adapters                                                                    |

### 4.18 Empty / Minimal Services

- `services/core-engine` — only `node_modules/`
- `services/huggingface-inference` — only `node_modules/`
- `packages/memory` — only `node_modules/`

---

## 5. Workbench Architecture (from code)

The frontend composes around these concepts:

```
Configuration → Integration → Pipeline → Adaptive Spine → Workbench Composition
→ Continuity Bridge → User Workbench → Twin → Capability → Governance → Hermes → Sync → Promotion
```

Frontend vocabulary:

- `Entity`
- `Projection`
- `Capability`
- `Signal`
- `Context`
- `Twin`

### Pipeline (LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT)

- **Store in Spine** — capture truth
- **Ask your Twin** — understand the work
- **Assign your Twin** — delegate intent
- **Approve Twin's Action** — authorize execution

### Workbench surfaces

Single surface; no user-facing L1/L2/L4/L7 labels. Sidebar concepts:

- Personal / Department / Awareness modules
- Open Twin, Open Continuity, Open Governance
- Platform modules: Integration Manager, Configuration Manager, Activation Hub, Network Graphs, Governance, Continuity

---

## 6. Key Shared Packages in Detail

### `@integratewise/connectors`

- `CONNECTOR_CATALOG`: 50+ connectors across CRM, Support, Communication, Marketing, Finance/Accounting, Analytics, Engineering, Productivity, Commerce, AI, Billing, Payments, Compliance, Database
- `sync-adapters.ts`: `syncHubSpot`, `syncSalesforce`, `syncStripe`, `syncGitHub`, `syncJira`, `syncZendesk`, etc.
- Domain masters under `src/domain-master/`
- Accelerators under `src/accelerators/`
- Tests: `registry.test.ts`, `revenue-connectors.test.ts`, `revenue-sync-adapters.test.ts`

### `@integratewise/workbench-config`

- 12 roles: founder, customer-success, sales, support, project-management, marketing, business-operations, technology, human-resources, finance, legal, personal
- Departmental modules + `PLATFORM_MODULES`
- `RoleConfig` defines modules, connected systems, AI capabilities, operational features, MCP capabilities, Spine projection

### `@integratewise/spine-entities`

Seven canonical entity types:

1. `Connection`
2. `Connector`
3. `SyncJob`
4. `Webhook`
5. `Schema`
6. `Capability`
7. `TimelineEvent`

---

## 7. Tests Summary

### Unit / Integration tests

- Root `vitest.config.ts` excludes `tests/e2e`, `tests/edge`, `tests/functional`, `tests/thesis`, `apps/web`, etc.
- `packages/connectors/*.test.ts`
- `packages/integration-tests/flows-abc-*.test.ts`
- Service-level `vitest.config.ts` in billing, govern, knowledge, tenants, think, workflow, normalizer

### Functional tests (`tests/functional/`)

| File                                      | Target                                  |
| ----------------------------------------- | --------------------------------------- |
| `01-auth-functional.test.ts`              | JWT sign/verify, tenant isolation       |
| `02-memory-hub-functional.test.ts`        | Governed memory writeback, DLQ, search  |
| `03-approval-center-functional.test.ts`   | Handoff state machine, governance stamp |
| `04-handoff-lifecycle-functional.test.ts` | HandoffPackage lifecycle                |
| `05-outcome-ingestion-functional.test.ts` | Outcome event validation                |
| `06-tenant-class-functional.test.ts`      | Tenant class routing + fallback         |

### E2E / Playwright (`tests/e2e/`, `tests/playwright/`)

- `external-customer-surface.test.ts`
- Playwright suites: auth isolation, memory-hub UI, approval-center UI, handoff lifecycle, outcomes, tenant-class enforcement, continuity loop

### Thesis tests (`tests/thesis/`)

| File                                 | Thesis                                     |
| ------------------------------------ | ------------------------------------------ |
| `normalization-independence.test.ts` | Provider payloads → canonical entities     |
| `execution-portability.test.ts`      | Model-neutral execution via HandoffPackage |
| `workbench-continuity.test.ts`       | Single workbench surface across tools      |
| `cross-ai-continuity.test.ts`        | AI-agnostic memory & Entity360             |

### Edge tests (`tests/edge/`)

- State machine adversarial transitions
- Tenant boundary inputs
- DLQ/memory failure modes
- Concurrent dispatch races

---

## 8. Scripts & Tooling Highlights

### Deployment

- `scripts/deploy-all-workers.sh`
- `scripts/cloudflare-deploy-worker.sh`
- `scripts/deploy-production.sh`
- `scripts/deploy-rc1.sh`
- `scripts/detect-deploy-targets.sh`
- `scripts/sync-doppler-to-workers.sh`

### Verification

- `scripts/preflight-check.sh`
- `scripts/deploy-check.sh`
- `scripts/verify-continuity-proofs.mjs`
- `scripts/verify-deployment.sh`

### MCP / OAuth / Bridge

- `scripts/integratewise-mcp-bridge.mjs`
- `scripts/setup-ai-mcp-clients.sh`
- `scripts/mcp-get-token.sh`
- `scripts/test-mcp-oauth.sh`

### Memory / Migration

- `scripts/initial-memory-load.ts`
- `scripts/sync-memory-vault.ts`
- `scripts/bulk-promote-org-memory.mjs`
- `scripts/run-adaptive-spine-migration.sh`

### Capture

- `scripts/capture-*.mjs` — marketing / auth screenshot automation via Playwright

### Git hooks (`lefthook.yml`)

- `pre-commit`: format check, lint, typecheck (parallel)
- `pre-push`: tests

---

## 9. Configuration & Deployment

### Cloudflare platform identifiers (from `wrangler.toml` files)

- Account ID: `a1bbbb12a32cdbb68dd170b09fe8b5f3`
- Secrets Store ID: `1fd83fc5881e4cd296ae3c2fbe80693c`
- Root D1 (`integratewise-spine-cache`): `ed1f534a-df1e-4783-8a74-8d6d70d067ff`

### Common bindings across workers

- D1: `DB` (`integratewise-spine-cache`)
- KV: `RATE_LIMITS`, `SESSIONS`, `CONNECTOR_STATUS`, `SIGNAL_CACHE`, `METRICS`, `OAUTH_STATE_KV`, `CACHE`
- AI: `AI` (Workers AI)
- Queues: `PIPELINE_QUEUE`, `KNOWLEDGE_QUEUE`, `ACCELERATOR_QUEUE`, `INTELLIGENCE_QUEUE`, `DLQ_QUEUE`, `SIGNAL_QUEUE`, `MEMORY_PROMOTE`
- R2: `FILES` / `R2_BUCKET`

### Environments

Most services define:

- Default = dev
- `env.test`
- `env.prod`

### Vercel / Netlify

- `netlify.toml`: skip builds
- `vercel.json`: disable Git deployments
- Cloudflare is the canonical deployment platform.

---

## 10. Notable Patterns & Rules Observed in Code

1. **Spine is SSOT** — only Pipeline writes to canonical Spine.
2. **Governance is a hard gate** — `Act` requires `x-approval-token`; `Govern` validates policies.
3. **Twin never acts without approval**.
4. **8-stage normalization** for all inbound data.
5. **Queue-based decoupling** between pipeline, knowledge, accelerators, intelligence, DLQ.
6. **Service bindings** are the internal RPC mechanism; Gateway is the single external entry point.
7. **Tenant isolation** via `x-tenant-id` (and JWT tenant claim checks in iw-agent-runtime).
8. **Correlation ID tracing** (`x-correlation-id`) across services.
9. **Schema-driven architecture** — `tenant_spine_config` drives allowed entities.
10. **Cloudflare-only product plane** (DECISION 22) — D1/KV/R2 preferred over Supabase/Neon, though legacy fallbacks remain.
11. **No user-facing L1/L2/L4/L7** — engineering labels only.
12. **TypeScript/Node** only in product path.

---

## 11. Potential Issues Observed

- `packages/api/src/index.ts` contains unresolved Git merge-conflict markers (`<<<<<<< HEAD`, `=======`, `>>>>>>>`).
- `@integratewise/auth` is currently an auth stub (`AUTH_STUB = true`).
- `packages/memory`, `services/core-engine`, `services/huggingface-inference` are essentially empty directories.
- Some comments reference legacy Supabase/Neon paths; D1 is the target canonical store per DECISION 22.
- `integratewise-canonical-spine` D1 ID in `pipeline/wrangler.toml` is still `YOUR_D1_DATABASE_ID_HERE`.

---

## 12. Package / Service Count

| Category           | Count                                                  |
| ------------------ | ------------------------------------------------------ |
| Apps               | 5 (web, marketing, mobile, desktop, portfolio)         |
| Shared packages    | 38+ (including nested connectors)                      |
| Cloudflare Workers | 31+ registered service directories                     |
| Test suites        | 13+ test files across e2e / functional / edge / thesis |
| Deployment scripts | 15+                                                    |

---

_End of codebase overview._
