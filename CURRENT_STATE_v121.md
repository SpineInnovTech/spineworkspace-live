# Current State - v121 (Reverted to v101)

## Repository Status

**Branch:** v0/integratewi-65f82643  
**Latest Commits:**
- v121: Restored v101 (current HEAD)
- v120: Restored v96 (previous revert attempt)
- Earlier: Platform completion checklist, docs reorganization, bloat cleanup

---

## What We Have Now

### Primary Application
- **apps/web/** (15MB) - Proof surface, Vite-based, React UI
  - src/ (components, pages, logic)
  - e2e/ (Playwright tests)
  - vite.config.ts, tsconfig.json

### Secondary Applications (Extensions)
- **apps/desktop/** (428KB) - Desktop client
- **apps/mobile/** (96KB) - Mobile client
- **apps/local-monitor/** (8KB) - Local monitoring

### Core Platform
- **27 Services** (implementing 12 frameworks)
  - gateway, intelligence, continuity, pipeline, think, etc.
- **21 Packages** (SDKs and utilities)
  - @iw/sdk, @iw/types, @iw/adk, @iw/rbac, etc.

### Organizational Memory (All Preserved)
- **.claude/** - Claude AI context
- **.cursor/** - Cursor editor context
- **.kimi/** - Kimi AI context
- **.kiro/** - Kiro AI context
- **.opencode/** - OpenCode context
- **.iw-memory/** - v0 memory folder

### Documentation
- **docs/INDEX.md** - Documentation index
- **ECOSYSTEM_PLATFORM_STRATEGY.md**
- **ECOSYSTEM_MOAT_ARCHITECTURE.md**
- **CONTINUITY_MOAT_IMPLEMENTATION.md**
- **OODA-ARCHITECTURE.md**
- **NOTION_CODA_TRIAGE_PATH.md**
- **MEMORY_ARCHITECTURE_MULTIPLATFORM.md**
- Plus: spec docs, architecture docs, implementation guides

---

## What's Different from v96 → v101 → v120 → v121

**v96 (base):**
- Full monorepo with 14 apps
- docs/archive/ (319 stale files)
- Multiple planning docs

**v101 (target state):**
- 4 apps (web, desktop, mobile, local-monitor)
- Cleaned docs
- Bloat removed but memory preserved

**v120 & v121:**
- User reverted to v101 intentionally
- Restored to this point twice (suggesting v96 wasn't the right target)

---

## Immediate State

**Build Status:** Unknown (needs verification)
- No uncommitted changes
- pnpm-workspace.yaml present
- turbo.json present
- All services/packages intact

**Memory Status:** Preserved
- All 6 memory folders present
- No triage/migration to Upstash happened yet
- Ready for consolidation when needed

**Documentation Status:** Clean
- Active docs present
- Archive cleaned
- But multiple planning docs may be redundant

---

## Next Step

What should we focus on? The repository is now stable at v101 state with:
- Platform infrastructure in place (27 services, 21 packages)
- Primary app (web) ready for work
- Memory preserved for later triage
- Clean documentation structure

Are you ready to:
1. Verify the build works?
2. Start implementing missing platform APIs?
3. Define what "platform complete" means for app consumption?
4. Something else?
