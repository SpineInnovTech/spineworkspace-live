# Repo Consolidation & Triage Plan

## Current State Analysis

### Repository Bloat

**Size Distribution:**
- `apps/`: 32M (14 directories - too many)
- `services/`: 5.7M (27 services - correct)
- `packages/`: 4.4M (32 packages - correct)
- `docs/`: 11M (correct)

**Root-level App Directories:**
- `integratewise-ai-workspace/` - Appears empty or stub
- `integratewise-continuity-bridge/` - Bridge/connector pattern

**Tool-Specific Folders (Remove):**
- `.claude/` - Claude AI context
- `.cursor/` - Cursor editor config
- `.cursorrules/` - Cursor rules
- `.iw-memory/` - Internal memory
- `.kimi/` - Kimi AI context
- `.kiro/` - Kiro AI context
- `.opencode/` - OpenCode context

**Lockfiles:**
- `pnpm-lock.yaml` (correct - using pnpm)
- `bun.lock` (unnecessary - duplicate)

**Apps Folder Issues:**
- `web-backup-1782830336` - Legacy backup
- `web-frontend-reference` - Reference/archive
- `os` - Legacy operating system shell (v0.1.0)
- `account-success` - Legacy/unused
- `ai-workspace` - Duplicates functionality of main web
- `bi` - Business intelligence (experimental?)
- `desktop` - Electron shell
- `mobile` - React Native shell
- `integratewise-core-engine` - Should be in services/
- `integratewise-webhooks` - Should be in services/

---

## Consolidation Strategy

### Primary App (Keep)
**`apps/web`** - The core proof surface
- Next.js 16 application
- Currently has all UI components
- All role dashboards
- Command palette
- Settings

**Primary Data Persistence:**
- Supabase (primary database)
- Upstash Redis (cache + sessions)

---

## Phase 1: Identify & Categorize (This Phase)

### Category A: Delete (Dead Weight)
```
DELETE:
  - apps/web-backup-1782830336    (backup, no longer needed)
  - apps/web-frontend-reference   (reference only)
  - apps/account-success          (legacy, unused)
  - bun.lock                       (duplicate lockfile)
  - .claude/                       (tool-specific config)
  - .cursor/                       (tool-specific config)
  - .cursorrules/                 (tool-specific config)
  - .kimi/                         (tool-specific config)
  - .kiro/                         (tool-specific config)
  - .opencode/                     (tool-specific config)
  - integratewise-ai-workspace/    (empty stub)

SIZE SAVED: ~2-3MB
```

### Category B: Move to Services (Consolidate)
```
MOVE to services/:
  - apps/integratewise-core-engine  → services/core-engine (if not already there)
  - apps/integratewise-webhooks     → services/webhooks (if not already there)
```

### Category C: Convert to Extensions/Connectors
```
CONVERT to packages/@iw/extension-*:
  - apps/bi                → @iw/extension-analytics
  - apps/desktop           → @iw/extension-desktop (Electron wrapper)
  - apps/mobile            → @iw/extension-mobile (React Native wrapper)
  - apps/docs              → @iw/extension-docs (Documentation site)
  - apps/local-monitor     → @iw/extension-dev-monitor (Dev tool)
```

### Category D: Archive (Document & Keep)
```
ARCHIVE (move to /archive and document):
  - apps/os                  (v0.1.0 legacy - keep for reference)
  - apps/ai-workspace        (if different from main web)
```

### Category E: Evaluate (Need Decision)
```
EVALUATE (what's the purpose?):
  - apps/ai-nativeintegration   (unclear purpose - AI native?)
  - integratewise-continuity-bridge (bridge pattern - keep or merge?)

ACTION: You decide what these are for
```

---

## Phase 2: Data Consolidation (Next Phase)

### Current State
- Supabase (primary - good)
- Upstash Redis (cache - good)
- Multiple databases per app (bad)

### Consolidation

**Single Database (Supabase)**
```
ALL apps read/write to single Supabase project:
  - Workspace data
  - Event logs
  - User preferences
  - Memory store
  - Continuity events
  
Multi-tenant isolation: All queries filtered by tenant_id
RLS Policies: Database enforces access control
```

**Single Cache (Upstash Redis)**
```
Shared Redis for:
  - Session management
  - Hot data cache (recent events)
  - Rate limiting keys
  - Presence indicators
  - Pub/sub for real-time
```

**No Per-App Databases**
```
REMOVE:
  - Any SQLite files in app dirs
  - Any MongoDB connections
  - Any local storage patterns
  - Any app-specific Redis instances

USE:
  - Supabase + Upstash only (single source of truth)
```

---

## Phase 3: Cleanup (After Phases 1-2)

### Remove Dead Code
```
DELETE:
  - Unused packages (audit first)
  - Obsolete migrations
  - Old test fixtures
  - Backup configs
```

### Consolidate Configs
```
KEEP:
  - pnpm-workspace.yaml (root)
  - turbo.json (root)
  - tsconfig.json (root)
  - playwright.config.ts (root)
  - next.config.js (in apps/web only)
  - vite.config.ts (only for apps/docs, apps/bi, etc.)
  
DELETE:
  - Duplicate tsconfig files
  - Duplicate prettier configs
  - Duplicate eslint configs
```

### Organize Docs
```
KEEP in /docs:
  - Feature documentation
  - Architecture docs
  - API docs
  
REMOVE from root:
  - FEATURES_INVENTORY.md → move to /docs
  - PIN_DISCOVERY_AND_WIRING_MAP.md → move to /docs
  - REPOSITORY_UNDERSTANDING.md → move to /docs
  - QUICKSTART_PREVIEW_AND_TESTS.md → move to /docs
  
CONSOLIDATE:
  - All roadmap docs
  - All strategy docs
  - All implementation guides
```

---

## Target Structure After Consolidation

```
integratewise-live/
├── apps/
│   ├── web/                    (Primary app - proof surface)
│   ├── docs/                   (Documentation site)
│   └── [extensions]            (Desktop, Mobile, etc.)
│
├── extensions/                 (New - user-facing extensions)
│   ├── desktop/
│   ├── mobile/
│   ├── analytics/
│   └── dev-monitor/
│
├── services/                   (27 core services)
│   ├── gateway/
│   ├── intelligence/
│   ├── continuity/
│   └── ...
│
├── packages/                   (32 packages/SDKs)
│   ├── sdk/
│   ├── types/
│   ├── adk/
│   └── ...
│
├── docs/                       (All documentation)
│   ├── features/
│   ├── architecture/
│   ├── api/
│   └── guides/
│
├── configs/                    (Shared configs)
├── lib/                        (Shared libraries)
├── workflows/                  (Workflow definitions)
├── migrations/                 (Database migrations)
└── scripts/                    (Build/deploy scripts)

REMOVED:
  ✗ Tool-specific folders
  ✗ Backup/reference directories
  ✗ Multiple lockfiles
  ✗ Duplicate apps
  ✗ Root-level stubs
```

---

## Size Projections

### Before
- apps/: 32M
- docs/: 11M
- Total: ~50M+

### After (Estimated)
- apps/web: 5M (primary)
- extensions/: 8M (optional user tools)
- docs/: 4M (consolidated)
- services: 5.7M (unchanged)
- packages: 4.4M (unchanged)
- Total: ~27M (46% reduction)

---

## Data Consolidation Details

### Database Schema (Single Source)
```sql
-- All data in Supabase
CREATE TABLE workspaces (
  id UUID PRIMARY KEY,
  name TEXT,
  tenant_id UUID,
  created_at TIMESTAMP
);

CREATE TABLE events (
  id UUID PRIMARY KEY,
  workspace_id UUID REFERENCES workspaces(id),
  tenant_id UUID,
  event_type TEXT,
  payload JSONB,
  created_at TIMESTAMP
);

CREATE TABLE memory (
  id UUID PRIMARY KEY,
  workspace_id UUID REFERENCES workspaces(id),
  tenant_id UUID,
  content JSONB,
  embedding vector(1536),
  created_at TIMESTAMP
);

-- RLS Policies ensure tenant isolation
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON events
  FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
```

### Redis Keys (Shared Cache)
```
session:{sessionId}              → User session data
presence:{workspaceId}           → Who's online
ratelimit:{userId}:{endpoint}    → Rate limiting
cache:{entityId}                 → Hot data cache
events:live:{workspaceId}        → Pub/sub for real-time
```

---

## Implementation Order

1. **Week 1: Delete Dead Weight**
   - Remove backups, references, tool configs
   - Clean up lockfiles
   - Document what you're deleting (archive if needed)

2. **Week 2: Consolidate Services**
   - Move core-engine, webhooks to services/
   - Verify no breaking changes
   - Update imports

3. **Week 3: Convert Extensions**
   - Move desktop, mobile, bi to extensions/
   - Create extension manifests
   - Update workspace.yaml

4. **Week 4: Data Consolidation**
   - Audit all database connections
   - Migrate to single Supabase
   - Test multi-tenant isolation

5. **Week 5: Final Cleanup**
   - Consolidate configs
   - Organize docs
   - Update README

---

## Risks & Mitigation

### Risk: Breaking Changes
**Mitigation:**
- Create branches for each phase
- Tag releases before deletion
- Document removed components
- Keep archive for reference

### Risk: Data Loss
**Mitigation:**
- Export all data before migration
- Test migrations on copy first
- Keep transaction logs
- Backup Supabase before consolidation

### Risk: Import Path Changes
**Mitigation:**
- Use TypeScript path aliases
- Update all imports before deployment
- Test builds after moving code
- Keep breaking change notes

---

## Commands (Phase 1)

```bash
# Backup current state
git branch consolidation-backup

# Delete dead weight (one at a time)
git rm -r apps/web-backup-1782830336
git rm -r apps/web-frontend-reference
git rm -r apps/account-success
git rm bun.lock
git rm -r .claude
git rm -r .cursor
git rm -r .cursorrules
git rm -r .kimi
git rm -r .kiro
git rm -r .opencode
git rm -rf integratewise-ai-workspace

# Commit
git commit -m "chore: remove dead weight (backups, tool configs, legacy stubs)"

# Ready for Phase 2
```

---

## Decision Required

Before implementing, please clarify:

1. **What is `apps/ai-nativeintegration`?** (Keep or move?)
2. **What is `integratewise-continuity-bridge`?** (Keep or consolidate?)
3. **Should `apps/os` be archived or deleted?** (Legacy v0.1.0)
4. **Any other apps you want to keep as-is?**

After you clarify, I'll create detailed migration commands for each phase.

