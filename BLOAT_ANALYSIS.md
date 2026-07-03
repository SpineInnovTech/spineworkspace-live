# IntegrateWise: Repo Bloat Analysis

## The Problem

The repository has massive **duplication and fragmentation**:
- Multiple agent implementations scattered across folders
- Settings/configs duplicated in every app
- Memory/continuity logic in 15+ locations
- Legacy backups still in repo
- Tool-specific memory folders (.iw-memory, .kiro, .kimi, etc.)

---

## Detailed Bloat Inventory

### AGENT FOLDERS (7 locations - should be 1)

```
./.github/agents
  └─ (CI/CD agents for GitHub)

./apps/web-backup-1782830336/lib/agent
  └─ (Backup copy - DELETE)

./apps/web/app/api/ai/agent
  └─ (Web app agent endpoint)

./services/agent-registry
  └─ (Agent registry service)

./services/intelligence/src/agents
  └─ (Agent implementations in intelligence service)

./services/iw-agent-runtime
  └─ (Durable agent runtime - PRIMARY)

./services/mcp-connector/src/agent
  └─ (MCP-specific agent wrapper)
```

**Analysis**: Logic is split across 7 locations. Should consolidate to:
- **Primary**: `services/iw-agent-runtime` (durable state, execution)
- **Registry**: `services/agent-registry` (discovery, management)
- **Web**: `apps/web/app/api/ai/agent` (thin wrapper that calls primary)

**Bloat**: 3-4 duplicate implementations, all should point to primary runtime

---

### SETTINGS FOLDERS (10+ locations - should be 1)

```
./apps/ai-workspace/app/(app)/settings
./apps/web-backup-1782830336/app/(app)/settings
./apps/web-backup-1782830336/app/settings
./apps/web-backup-1782830336/lib/config.ts
./apps/web-backup-1782830336/lib/resource-config.ts
./apps/web/app/api/v1/settings (via route)
```

**Analysis**: Every app has its own settings implementation. 

**Bloat**: 
- Backup app has 2 different settings paths (duplicate)
- Each app reimplements settings logic
- Should be: `apps/web/app/settings` + API proxy to services/govern

---

### MEMORY/CONTINUITY FOLDERS (15+ locations - should be 2-3)

```
PRIMARY IMPLEMENTATIONS:
./packages/hermes-spine-memory      ← Core memory package
./services/continuity              ← Core continuity service
./services/hermes                  ← Memory service
./integratewise-continuity-bridge  ← Root-level bridge

DUPLICATED LOGIC:
./apps/web/app/api/v1/memory       ← Web API wrapper
./apps/web/app/api/v1/continuity   ← Web API wrapper
./apps/web-backup-1782830336/app/settings/browser-memory
./apps/web-frontend-reference/app/components/continuity
./services/intelligence/src/memory ← Intelligence's copy
./services/iw-agent-runtime/src/ecosystem/continuity.ts
./services/knowledge/src/synthesis/continuity-object-factory.ts
./services/pipeline/migrations/0005_org_memory_continuity_columns.sql
./services/think/src/continuity.ts
./supabase/migrations/* (3 migrations for continuity)
./tests/playwright/suites/07-continuity-loop.api.ts
./tests/thesis/cross-ai-continuity.test.ts

TOOL-SPECIFIC MEMORY:
./.iw-memory                       ← v0 memory folder (DELETE)
./.kiro/specs/continuity-bridge-foundation
./scripts/verify-continuity-proofs.mjs
```

**Analysis**: 15+ locations maintain continuity/memory logic. 

**The Problem**:
- Core logic in 3 places (hermes-spine-memory, services/continuity, services/hermes)
- Every service duplicates it (intelligence, pipeline, think, etc.)
- Multiple test suites testing the same thing
- Tool folders contain old specs that should be documented or deleted

**Bloat**: ~8MB in duplicated memory/continuity code across services

---

## Root-Level Stubs (Not Apps, Not Services)

```
./integratewise-ai-workspace
  └─ Appears to be OLD documentation/spec folder

./integratewise-continuity-bridge
  └─ Root-level folder that bridges continuity to multiple services
  └─ Should be in services/ or packages/
```

**Analysis**: These shouldn't be at root level. They clutter the view.

---

## Apps With Duplication

### Backup Apps (DELETE)
- `apps/web-backup-1782830336/` - Full copy of web app (5MB+)
- `apps/web-frontend-reference/` - Reference implementation (1MB+)

### Legacy Apps (EVALUATE)
- `apps/os/` - Old v0.1.0 (archive or delete?)
- `apps/account-success/` - Purpose? (consolidate or delete?)

### Workspace Apps (CONSOLIDATE)
- `apps/ai-workspace/` - Has its own settings, routes, components
- `apps/ai-nativeintegration/` - Native integration wrapper
- Multiple `next.config.mjs`, `tsconfig.json` in each app

---

## Lockfiles

```
pnpm-lock.yaml  ← Primary (use this)
bun.lock        ← Duplicate (DELETE)
```

Both lock the same dependencies. No reason to maintain both.

---

## Tool-Specific Memory Folders (DELETE ALL)

```
./.claude/        ← Claude AI context (DELETE)
./.cursor/        ← Cursor editor context (DELETE)
./.cursorrules    ← Cursor rules (DELETE)
./.kimi/          ← Kimi AI context (DELETE)
./.kiro/          ← Kiro AI context (DELETE)
./.opencode/      ← OpenCode context (DELETE)
./.iw-memory/     ← v0 memory folder (DELETE)
```

These are **AI context folders for different tools**. They should NOT be in the repo - they belong in `.gitignore`.

---

## Summary: Consolidation Targets

### IMMEDIATE DELETE (No Impact)
- `apps/web-backup-1782830336/` - duplicate
- `apps/web-frontend-reference/` - reference only
- `bun.lock` - duplicate lockfile
- `./claude, .cursor, .cursorrules, .kimi, .kiro, .opencode, .iw-memory` - tool contexts

**Saves**: ~8-10MB

### CONSOLIDATE (Requires Wiring)

**Agent Logic** (7 → 1)
- Keep: `services/iw-agent-runtime` (primary runtime)
- Keep: `services/agent-registry` (discovery)
- Delete dupes: remove from intelligence, mcp-connector, web-backup
- Wire: `apps/web/app/api/ai/agent` → `services/iw-agent-runtime`

**Memory/Continuity Logic** (15 → 2)
- Keep: `packages/hermes-spine-memory` (core package)
- Keep: `services/continuity` (core service)
- Consolidate: merge intelligence/memory, pipeline/migrations, think/continuity
- Wire: All services call shared continuity service via API
- Delete: web-backup browser-memory, web-frontend-reference continuity

**Settings** (10+ → 1)
- Keep: `apps/web/app/settings` (web settings page)
- Wire: `apps/web/app/api/v1/settings` → `services/govern` (RBAC service)
- Delete: ai-workspace/settings, backups, duplicates

**Root-Level Stubs** (2 → 0)
- Move: `integratewise-continuity-bridge` → `services/continuity-bridge` or `packages/continuity-bridge`
- Delete: `integratewise-ai-workspace` (outdated spec)

**Apps** (13 → 5)
- Keep: web (primary), mobile, desktop, docs, local-monitor
- Consolidate: ai-workspace → extension of web
- Decide: ai-nativeintegration (keep or delete?), account-success (keep or delete?), bi (keep or delete?)
- Archive: os (legacy v0.1.0)

### RESULT

**Before**: 32M, 14 apps, 15+ memory locations, 7 agent locations
**After**: ~22M, 5 apps + extensions, 2 memory sources, 1 agent runtime

---

## What Needs Your Decision

Before we consolidate, clarify:

1. **`apps/ai-nativeintegration`** - Keep as extension or delete?
2. **`apps/account-success`** - Keep as extension or delete?
3. **`apps/bi`** - Keep as extension or delete?
4. **`integratewise-continuity-bridge`** - Move to services/ or packages/?
5. **`apps/os`** - Archive or delete completely?

After decisions → Execute consolidation in 3 phases:
- Phase 1: Delete dead weight (backups, tool folders, legacy)
- Phase 2: Consolidate logic (agent, memory, settings)
- Phase 3: Reorganize structure (move apps → extensions, stubs → services)

