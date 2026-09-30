# Codebase Structure Analysis

> Generated from direct code inspection only. No documentation files used.

## 1. Repo Root Organization

**Monorepo manager:** pnpm workspaces + turbo

- `pnpm-workspace.yaml` scope: `services/*`, `packages/*`, `packages/connectors/*`, `apps/*`
- Root `package.json` scripts: `turbo build/test/dev/typecheck/lint`, plus deploy scripts for Cloudflare Workers
- Deploy target split:
  - Marketing site → `spineworkspace.com` via Cloudflare Pages from `apps/web/dist`
  - App platform → `app.spineworkspace.com` on Vercel project `wise-e0bb3bfe`
  - Worker services → Cloudflare Workers via wrangler

## 2. Workspace Packages

### services/gateway/

**Purpose:** Main Cloudflare Worker entrypoint for all runtime APIs.

Key source files:

- `src/index.ts` — Main worker fetch handler; routes `/api/v1/connectors/catalog`, OAuth callbacks, workspace spine profile
- `src/workspace-spine.ts` — Contains `getConnectorCatalog()` which now returns real internal catalog via `getSerializableCatalog()` instead of Nango API
- `src/workbench-capabilities.ts` — Workbench capability execution and env handling
- `src/ai-plugin-marketplace.ts` — AI plugin/marketplace serving
- `src/spine-schema.ts` — Spine schema management
- `src/runtime-wiring.ts` — Runtime service wiring
- `src/adk-middleware.ts` — ADK middleware integration
- `src/hitl-orchestrator.ts` — Human-in-the-loop orchestration
- `src/descope-auth.ts` / `descope-callback.ts` — Descope authentication
- `src/oauth.ts` — OAuth flows
- `src/lib/nango-client.ts` — Nango client wrapper

Tests:

- `gateway.test.ts` (51 tests) — Integration tests including connector catalog auth
- `workbench-capabilities.test.ts`
- `descope-auth.test.ts`, `oauth.test.ts`
- `spine-schema.test.ts`, `runtime-wiring.test.ts`
- `engineering-projection.test.ts`, `adk-middleware.test.ts`
- `security-hardening.test.ts`, `connected-ecosystem.test.ts`
- `hitl-orchestrator.test.ts`, `projection-facade-wiring.test.ts`

### services/pipeline/

**Purpose:** Pipeline/workflow processing service

### services/intelligence/

**Purpose:** AI intelligence, dispatch, memory writeback

- Tests passing: dispatch, memory-writeback, action-loop, morning-context-builder

### services/billing/

**Purpose:** Billing/webhook processing

- Tests passing: webhook idempotency, signature verification, entitlement enforcement

### services/act/

**Purpose:** Execution service

- Tests passing: 7 tests

### services/l2/

**Purpose:** L2 cognitive overlay service

- Tests passing: 17 tests

### packages/connectors/

**Purpose:** Connector registry and typed catalog

- Tests passing: 32 tests across github-spine-mapping, revenue-sync, registry

### packages/workbench-config/

**Purpose:** Workbench configuration types

### packages/ui/

**Purpose:** Shared UI components

## 3. Frontend App (`apps/web/`)

### 3.1 Core Structure

```
apps/web/src/
├── App.tsx                    # Root app component
├── AppShell.tsx               # Main app shell (post-login)
├── OnboardingShell.tsx        # Onboarding shell
├── main.tsx                   # Entry point
├── contexts/                  # React contexts
│   ├── auth-context.tsx
│   ├── tenant-context.tsx
│   ├── workspace-bag-context.tsx
│   └── network-context.tsx
├── pages/                     # Route pages
│   ├── LandingPage.tsx
│   ├── Dashboard.tsx
│   ├── AuthCallback.tsx
│   ├── marketing/             # Marketing site pages
│   └── work/                  # Workbench pages
├── components/
│   ├── ui/                    # Shared UI primitives
│   ├── core/                  # Core hydration/auth
│   ├── l1/                    # L1 workbench layer
│   │   └── domains/           # Domain surfaces
│   │       ├── salesops/
│   │       ├── bizops/
│   │       ├── marketing/
│   │       └── ...
│   └── activation/            # Onboarding components
├── lib/                       # Core libraries
│   ├── workspace/             # Workspace primitives
│   ├── operations/            # Operation registry
│   ├── spine/                 # Spine data layer
│   ├── projection/            # Projection manifest
│   └── api-client.ts          # Gateway API client
└── hooks/                     # React hooks
```

### 3.2 Generic Workspace Layer (NEW)

**`apps/web/src/lib/workspace/workspace-config.ts`**

- Central registry mapping 12 departments × industries to workspace configs
- Each config defines:
  - `objectType`: BusinessObjectType
  - `fields`: EntityFieldSchema[] with fieldType, sortable, width, align
  - `stages`: WorkspaceStage[] for kanban boards
  - `views`: WorkspaceViewSchema[] with mode, label, columns, defaultSort
  - `operationFamilies`: string[]
  - `relatedTypes`: typed relationships
- Exported functions:
  - `getWorkspaceConfig(department, industry)` → single config
  - `getWorkspaceConfigs()` → all configs
- **12 departments registered:**
  1. sales (opportunity)
  2. service (ticket)
  3. marketing (campaign)
  4. finance (invoice)
  5. customer-success (customer)
  6. revops (opportunity)
  7. product-engineering (project)
  8. procurement (vendor)
  9. it-admin (project)
  10. bizops (risk)
  11. personal (task)
  12. student-teacher (task/education)

**`apps/web/src/components/l1/domains/salesops/sales-workspace.tsx`**

- Now generic `DepartmentWorkspace` component (no longer Sales-only)
- Props: `{ department, industry? }`
- Reads config via `getWorkspaceConfig()`
- Fetches entities via `useSpineEntitiesBatch([config.objectType])`
- Renders either `EntityKanban` or `EntityList` based on viewMode
- View switcher derived from `config.views[]`

**`apps/web/src/lib/workspace/business-object.ts`**

- Core type definitions:
  - `BusinessObject` — id, type, name, attentionState, confidence, fields, operations, decisions, timeline, relationships, twin, evidence, providerMapping
  - `BusinessObjectField` — id, label, value, origin, confidence, editable
  - `WorkspaceOperation` — id, label, icon, family, available, requiresApproval
  - `Decision` — id, title, reasoning, recommendation, evidence, status, proposedOperation
  - `TimelineEntry` — id, timestamp, intent, action, actor, source, evidence
  - `Relationship`, `TwinContext`, `EvidenceItem`, `ProviderMapping`
- State machine: `getNextAttentionState()` — observe/assist/execute transitions
- Visual indicators: `attentionStateIndicator()`, `attentionStateLabel()`
- `ColumnDef<T>` export for EntityList/EntityKanban

### 3.3 Component Library (Generic Primitives)

**`apps/web/src/components/l1/workbench/living-business-object.tsx`**

- Core entity renderer: shows fields, relationships, evidence
- Attaches OperationsBar + DecisionRail
- Attention state visual indicator

**`apps/web/src/components/l1/workbench/operations-bar.tsx`**

- 3-phase state machine: idle → preparing → ready → approving → executed
- Operation icons from registry
- Overflow menu for excess operations

**`apps/web/src/components/l1/workbench/decision-rail.tsx`**

- Decision approval bridge
- Expand/collapse decision cards
- Approve/decline/edit actions

**`apps/web/src/components/l1/workbench/entity-list.tsx`**

- Generic table/list view
- Pagination, column rendering, sort config
- Uses `ColumnDef<T>` from shared types

**`apps/web/src/components/l1/workbench/entity-kanban.tsx`**

- Generic kanban/board view
- Stage columns with drag indicators
- Card expansion, context menus, operations

**`apps/web/src/components/l1/workbench/entity-detail.tsx`**

- Detail drawer/panel
- Tabs: details, timeline, decisions, related
- Quick actions: edit, duplicate, export, print, archive, delete

### 3.4 Operation Registry

**`apps/web/src/lib/operations/operation-registry.ts`**

- 40 operations across 6 families
- Maps entityType → available operations
- Used by OperationsBar and DomainWorkspace

### 3.5 Data Layer

**`apps/web/src/hooks/use-spine-entities.ts`**

- `useSpineEntities<T>(entityType, options)` — single type fetch
- `useSpineEntitiesBatch<T>(entityTypes, options)` — batch fetch
- `useSpineEntityCounts(entityTypes, options)` — count fetch
- All fail-open to seeded mock data when API unreachable
- Return shapes: `{ data, isLoading, error, refetch }`

**`apps/web/src/lib/spine/department-seed.ts`**

- Canonical per-department seed projections
- Shapes: `DeptSeed { projection, entities }`
- Used as fallback when Gateway/Spine API unavailable
- Aligned to field names read by domain views

**`apps/web/src/lib/api-client.ts`**

- Gateway API client with fail-open behavior
- Fetches from `/api/v1/pipeline/entities`, `/batch`, `/counts`

### 3.6 Existing Domain Folders

```
apps/web/src/components/l1/domains/
├── salesops/
│   └── sales-workspace.tsx      # NOW GENERIC DepartmentWorkspace
├── bizops/                      # Pre-existing folder, dashboards pending conversion
├── marketing/                   # Pre-existing folder, dashboards pending conversion
├── service/                     # Pre-existing folder
├── finance/                     # Pre-existing folder
├── revops/                      # Pre-existing folder
├── product-engineering/         # Pre-existing folder
├── procurement/                 # Pre-existing folder
├── it-admin/                    # Pre-existing folder
├── customer-success/            # Pre-existing folder
├── personal/                    # Pre-existing folder
└── student-teacher/             # Pre-existing folder
```

Each domain folder typically contains:

- `dashboard.tsx` — Current dashboard view (to be converted)
- Specific view components

## 4. Architecture Patterns

### 4.1 Spine as Logical Abstraction

- PostgreSQL = Operational store
- Vector DB = Semantic store
- R2/S3 = Object storage
- KV/Redis = Cache
- Event store = Immutable events
- Knowledge graph + Memory store

### 4.2 UI Consumption Rule

- UI consumes projection contracts only
- Fails open with realistic data
- Never surfaces raw 401/500/empty
- Providers invisible to user (e.g., "Email" not "Gmail")

### 4.3 Workspace Model

- Capability → declares intent
- Execution → governs/commits
- Sync → propagates
- Two-gate governance
- Universal grammar: Store/Ask/Assign/Approve

## 5. Current Demo State

### 5.1 Demo1: Workspace Demo

- **Generic mapping layer built:** `workspace-config.ts` with 12 departments
- **Generic shell built:** `DepartmentWorkspace(department, industry)` component
- **Component library built:** EntityList, EntityKanban, EntityDetail, LivingBusinessObject, OperationsBar, DecisionRail
- **Data layer verified:** useSpineEntitiesBatch with fail-open seed fallback
- **Verification:**
  - `pnpm run typecheck` ✅ PASSED
  - `pnpm -w run test` ❌ FAILED due to pre-existing gateway test: `gateway.test.ts > Public connector catalog > resolves a Secrets Store NANGO_SECRET_KEY binding before calling Nango`
  - Test failure location: `services/gateway/src/workspace-spine.ts:1022` — code now uses `getSerializableCatalog()` instead of Nango API
  - Test expectation mismatch: expects `source: "nango"` and `fetch("https://api.nango.dev/providers")`, but code returns `source: "spineworkspace-connectors"` with no Nango fetch
  - **This is a stale test, not a production bug**

### 5.2 Demo2: Twin Overlay

- Pending — Twin as click-surface overlay (not sidebar)

## 6. Next Steps for Full 12×11 Mapping

1. Convert each domain folder's `dashboard.tsx` to use `DepartmentWorkspace(department, industry)`
2. Extend `workspace-config.ts` with industry-specific config variants
3. Wire domain routing in `AppShell.tsx` or equivalent
4. Update gateway tests to match current catalog implementation
5. Implement Twin overlay click-surface (demo2)

## 7. Key Files Reference

| File                                                              | Role                                            |
| ----------------------------------------------------------------- | ----------------------------------------------- |
| `packages/connectors/src/catalog/index.ts`                        | Real connector catalog source                   |
| `services/gateway/src/workspace-spine.ts:1022`                    | `getConnectorCatalog()` — uses internal catalog |
| `apps/web/src/lib/workspace/workspace-config.ts`                  | Generic department×industry mapping             |
| `apps/web/src/components/l1/domains/salesops/sales-workspace.tsx` | Generic `DepartmentWorkspace` shell             |
| `apps/web/src/hooks/use-spine-entities.ts`                        | Data fetching with fail-open                    |
| `apps/web/src/lib/spine/department-seed.ts`                       | Mock data per department                        |
| `apps/web/src/components/l1/workbench/entity-*.tsx`               | Generic workbench primitives                    |
| `apps/web/src/lib/operations/operation-registry.ts`               | 40 operations, 6 families                       |
