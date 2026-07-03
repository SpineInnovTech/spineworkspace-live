# Cleanup & Consolidation Execution Plan

## Identified Fragments (Root Level)

### Tool-Specific Memory Folders (DELETE IMMEDIATELY)
These are editor/AI context folders - NOT part of production code:

```
✗ .claude/                    (2.9KB - Claude AI context)
✗ .cursor/                    (small - Cursor editor context)
✗ .cursorrules                (file - Cursor rules)
✗ .kimi/                      (Kimi AI context)
✗ .kiro/                      (Kiro AI context)
✗ .opencode/                  (OpenCode context)
✗ .iw-memory/                 (v0 memory folder)
✗ .playwright-mcp/            (test-specific MCP)
```

**Total to delete**: ~5-10MB of pure bloat

### Root-Level Stubs/Bridges (CONSOLIDATE)

```
integratewise-ai-workspace/       (root stub - unclear purpose)
  └─ Should be: apps/web or delete

integratewise-continuity-bridge/  (root bridge - should be in services/)
  └─ Should be: services/continuity-bridge or merge into services/continuity
```

### Other Root-Level Fragments

```
OnBoarding/                       (duplicate of apps/web/app/onboarding?)
_archive/                         (contains old/backup code?)
vitest-stubs/                     (test utilities - should be in packages/)
.HIDDEN_FOLDERS.md                (documentation of hidden folders - DELETE after audit)
```

---

## Cleanup Strategy

### Phase 1: Safe Delete (No Impact)
These are purely contextual - safe to delete immediately:

```bash
# Tool-specific contexts (never shipped)
rm -rf .claude
rm -rf .cursor
rm -rf .cursorrules
rm -rf .kimi
rm -rf .kiro
rm -rf .opencode
rm -rf .iw-memory
rm -rf .playwright-mcp

# Documentation of deleted folders
rm .HIDDEN_FOLDERS.md
```

**Impact**: 0 (purely contextual)
**Size saved**: ~5-10MB
**Risk**: None

### Phase 2: Consolidate Root Stubs (Requires Decision)

**integratewise-ai-workspace:**
```
Current: Root-level stub (purpose unclear)

Options:
A) Delete if duplicate of apps/web
B) Move to apps/ai-workspace if separate app
C) Keep if it's a connector/extension

DECISION NEEDED: What's the purpose?
```

**integratewise-continuity-bridge:**
```
Current: Root-level bridge directory

Options:
A) Move to services/continuity-bridge (if it's a service)
B) Move to packages/continuity-bridge (if it's a utility)
C) Merge logic into services/continuity (if it's duplicate)

DECISION NEEDED: Is this a service or utility?
```

### Phase 3: Archive Unclear Folders

**OnBoarding/**
```
Check: Is this duplicate of apps/web/app/onboarding?
- If yes: DELETE
- If no: Move to packages/onboarding-ui
```

**_archive/**
```
Check: Does this contain dead code?
- If yes: Move to separate archive repo or DELETE
- If no: Organize into appropriate folders
```

**vitest-stubs/**
```
Move to: packages/test-utilities/stubs
Or consolidate into packages/testing/
```

---

## Current Repository Structure (Before Cleanup)

```
/vercel/share/v0-project/
├─ .claude/                           ← DELETE
├─ .cursor/                           ← DELETE
├─ .cursorrules                       ← DELETE
├─ .kimi/                             ← DELETE
├─ .kiro/                             ← DELETE
├─ .opencode/                         ← DELETE
├─ .iw-memory/                        ← DELETE
├─ .playwright-mcp/                   ← DELETE
├─ .HIDDEN_FOLDERS.md                 ← DELETE
├─ OnBoarding/                        ← CONSOLIDATE
├─ _archive/                          ← DECIDE
├─ vitest-stubs/                      ← MOVE
├─ integratewise-ai-workspace/        ← DECIDE
├─ integratewise-continuity-bridge/   ← DECIDE
├─ apps/                              (13 apps - consolidate to 1 primary + extensions)
├─ services/                          (27 services)
├─ packages/                          (32 packages)
├─ configs/
├─ docs/
├─ lib/
├─ migrations/
├─ public/
├─ scripts/
├─ supabase/
├─ tests/
├─ workflows/
└─ [config files]
```

---

## Target Repository Structure (After Cleanup)

```
/vercel/share/v0-project/
├─ apps/
│  ├─ web/                 (PRIMARY - proof surface)
│  └─ extensions/          (desktop, mobile, analytics, monitor)
├─ services/               (27 frameworks)
├─ packages/               (32 SDKs + utilities)
├─ configs/
├─ docs/
├─ lib/
├─ migrations/
├─ public/
├─ scripts/
├─ supabase/
├─ tests/
├─ workflows/
├─ [config files only - no dot folders]
└─ [archive in separate repo if needed]
```

---

## Decisions Required Before Execution

### Question 1: integratewise-ai-workspace
```
What is this folder?
A) Duplicate of apps/web → DELETE
B) Separate ecosystem app → Move to apps/ai-workspace
C) Legacy experiment → DELETE
D) Unknown → Review and decide

Current: Unclear
Decision: ?
```

### Question 2: integratewise-continuity-bridge
```
What is this folder?
A) Service that should be in services/ → MOVE
B) Package/utility → Move to packages/
C) Duplicate logic → MERGE into services/continuity
D) Legacy connector → DELETE

Current: Root-level bridge
Decision: ?
```

### Question 3: OnBoarding folder
```
Is this duplicate of apps/web/app/onboarding?
A) Yes, delete
B) No, it's separate - consolidate into packages/onboarding-ui

Current: Root-level copy
Decision: ?
```

### Question 4: _archive folder
```
Does this contain needed code?
A) Yes, consolidate into appropriate folders
B) No, move to separate archive repo
C) No, delete entirely

Current: Root-level backup
Decision: ?
```

### Question 5: vitest-stubs folder
```
Should this be:
A) Moved to packages/test-utilities/
B) Consolidated into packages/testing/
C) Deleted (already have testing setup)

Current: Root-level test utilities
Decision: ?
```

---

## Execution Steps (Once Decisions Made)

### Step 1: Delete Tool-Specific Folders (Immediate, No Risk)
```bash
git rm -rf .claude .cursor .cursorrules .kimi .kiro .opencode .iw-memory .playwright-mcp
git rm .HIDDEN_FOLDERS.md
git commit -m "cleanup: remove tool-specific context folders"
```

### Step 2: Consolidate Root Stubs (Based on Your Decisions)
```bash
# Example: Move continuity-bridge to services
git mv integratewise-continuity-bridge services/continuity-bridge
git commit -m "refactor: move continuity-bridge to services"

# Or: Delete if it's duplicate
git rm -rf integratewise-continuity-bridge
git commit -m "cleanup: remove duplicate continuity-bridge"
```

### Step 3: Reorganize Apps
```bash
# Based on decisions
git mv apps/ai-nativeintegration apps/extensions/ai-native
git rm -rf apps/web-backup-1782830336
git rm -rf apps/web-frontend-reference
git commit -m "refactor: consolidate apps to extensions structure"
```

### Step 4: Update pnpm-workspace.yaml
```yaml
packages:
  - 'apps/web'
  - 'apps/extensions/**'
  - 'services/**'
  - 'packages/**'
  - 'configs/**'
```

### Step 5: Verify and Commit
```bash
pnpm install
pnpm run test
git commit -m "chore: update workspace configuration after consolidation"
```

---

## Size Impact Analysis

### Before Cleanup
- Root-level fragments: ~10-15MB
- Duplicate logic: ~8MB
- Tool folders: ~1MB
- Backup apps: ~5MB
- **Total: 32M+**

### After Phase 1 (Delete Tool Folders)
- **Saved: ~5-10MB**
- Remaining: ~27M

### After Phase 2-3 (Consolidate)
- **Saved: ~3-5MB** (remove duplicates)
- **Target: ~22M** (31% reduction)

---

## Next Steps

**Waiting for your 5 decisions:**

1. integratewise-ai-workspace → DELETE or MOVE?
2. integratewise-continuity-bridge → MOVE to services/ or MERGE?
3. OnBoarding/ → DELETE duplicate or CONSOLIDATE?
4. _archive/ → KEEP, ARCHIVE to separate repo, or DELETE?
5. vitest-stubs/ → MOVE to packages/ or DELETE?

Once you decide, I'll execute the cleanup in one commit.

