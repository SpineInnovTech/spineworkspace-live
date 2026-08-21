# Prompt 2: Decision Log

**Status:** Active  
**Workstream:** Prompt 2 (Everything outside `apps/web`)  
**Last Updated:** $(date)

---

## Decision Template

```markdown
### Decision [#]: [Title]

**Status:** [PROPOSED | APPROVED | REJECTED | DEFERRED]  
**Date:** YYYY-MM-DD  
**Context:** [Brief description of the issue]  
**Options Considered:**
1. [Option A]
   - Pros: [list]
   - Cons: [list]
2. [Option B]
   - Pros: [list]
   - Cons: [list]

**Decision:** [Chosen option]  
**Rationale:** [Why this option was chosen]  
**Action Items:**
- [ ] [Action 1]
- [ ] [Action 2]

**Related:** [Links to other decisions, files, or docs]
```

---

## 🔴 CRITICAL DECISIONS (Blockers)

---

### Decision 1: Direct DB Access Fix Priority

**Status:** ✅ **APPROVED**  
**Date:** 2026-08-21  
**Context:** Multiple apps have direct database/provider access, violating the canonical boundary "Browser → Gateway → Platform".

**Options Considered:**
1. **Fix all immediately** (mobile, desktop, platform)
   - Pros: Addresses critical security/architecture violation
   - Cons: May delay other work
2. **Fix only mobile/desktop first** (client apps)
   - Pros: Fixes the most critical violations (browser direct access)
   - Cons: Leaves platform with direct DB calls
3. **Defer all fixes**
   - Pros: Focus on structural changes first
   - Cons: **REJECTED** - This violates stop-ship rules

**Decision:** **Option 1 - Fix all immediately**  
**Rationale:** Direct DB access from browser is a **stop-ship violation** (Rule #1: No AI direct DB access, Rule #24: Zero-trust). Must be fixed before any structural changes.

**Action Items:**
- [ ] Fix `apps/mobile` (10 direct DB occurrences)
- [ ] Fix `apps/desktop` (Supabase dependency)
- [ ] Fix `apps/platform` (9 direct DB occurrences)
- [ ] Verify `apps/web` fixes (Prompt 1 responsibility)

**Priority:** 🔴 **CRITICAL**  
**ETA:** 3-4 days

---

### Decision 2: apps/portfolio Resolution

**Status:** ⚠️ **PROPOSED** (Awaiting user confirmation)  
**Date:** 2026-08-21  
**Context:** `apps/portfolio` is currently a personal portfolio showcase (skills, projects, timeline), but canonical model defines it as executive/portfolio experience (organizations, KPIs, cross-workspace views).

**Options Considered:**
1. **Transform into executive experience**
   - Pros: Aligns with canonical model
   - Cons: Requires significant rewrite (23 files), delays other work
2. **Merge into apps/marketing** as `/portfolio` route
   - Pros: Consolidates public surfaces, quick to implement
   - Cons: Loses portfolio subdomain, doesn't match canonical definition
3. **Keep as separate personal portfolio**
   - Pros: No changes needed
   - Cons: Misaligned with canonical model, confusing naming
4. **Delete entirely**
   - Pros: Clean
   - Cons: Lose portfolio showcase functionality

**Decision:** **Option 2 - Merge into apps/marketing**  
**Rationale:** 
- Current implementation is a **public showcase**, not executive experience
- Building canonical executive experience would require major new development
- Public portfolio logically belongs with other public content
- Quick to implement (move files, update routes)

**Action Items:**
- [ ] Move `apps/portfolio/` → `apps/marketing/app/portfolio/`
- [ ] Update `apps/marketing` navigation to include portfolio
- [ ] Update `apps/marketing` layout to support portfolio route
- [ ] Delete `apps/portfolio` directory
- [ ] Update turbo/pnpm workspace configuration

**Priority:** 🟡 **HIGH**  
**ETA:** 1 day

**User Confirmation Required:** Yes - This changes the public site structure

---

### Decision 3: apps/auth and apps/activation Consolidation

**Status:** ✅ **APPROVED**  
**Date:** 2026-08-21  
**Context:** `apps/auth` and `apps/activation` contain identity-related functionality that duplicates or overlaps with `apps/one-access` and `apps/one-access-console`.

**Analysis:**
- `apps/auth`: Identity administration pages (activity, clients, grants, sessions, consent)
- `apps/activation`: Onboarding/activation flow (complete, readiness, journey)
- `apps/one-access`: User-facing auth (signin, signup, SSO)
- `apps/one-access-console`: Identity control plane (overlaps with auth)

**Options Considered:**
1. **Merge auth into one-access-console, activation into one-access**
   - Pros: Clean separation (user auth vs admin console)
   - Cons: Requires careful route mapping
2. **Merge both into one-access**
   - Pros: Single identity app
   - Cons: Mixes user and admin concerns
3. **Keep all separate**
   - Pros: No changes
   - Cons: **REJECTED** - Duplication violates canonical model

**Decision:** **Option 1 - Split merge**  
**Rationale:**
- User-facing auth flows → `apps/one-access`
- Admin/console pages → `apps/one-access-console`
- Maintains clean separation of concerns

**Action Items:**
- [ ] Move `apps/activation/app/*` → `apps/one-access/app/activation/`
- [ ] Move `apps/auth/app/*` → `apps/one-access-console/app/auth/`
- [ ] Update `apps/one-access` package.json (add activation dependencies)
- [ ] Update `apps/one-access-console` package.json (add auth dependencies)
- [ ] Update imports in moved files
- [ ] Delete `apps/auth` directory
- [ ] Delete `apps/activation` directory
- [ ] Update turbo/pnpm workspace configuration

**Priority:** 🟡 **HIGH**  
**ETA:** 3-4 days

---

### Decision 4: apps/connector Package Name and Ownership

**Status:** ⚠️ **PROPOSED** (Awaiting user confirmation)  
**Date:** 2026-08-21  
**Context:** `apps/connector` has package name `@integratewise/one-access-connector` but contains connector management UI, not identity-related code.

**Analysis:**
- Current package name: `@integratewise/one-access-connector` (misleading)
- Actual functionality: Connector management UI (capabilities, connections, discovery, marketplace)
- Overlap: Nearly identical structure to `apps/one-access-console`

**Options Considered:**
1. **Rename package only** (`@integratewise/connector`)
   - Pros: Fixes naming, minimal changes
   - Cons: Doesn't address duplication with one-access-console
2. **Merge into apps/platform-console**
   - Pros: Consolidates platform-level UIs
   - Cons: Mixes connector management with platform operations
3. **Merge into apps/one-access-console**
   - Pros: Consolidates all console-like UIs
   - Cons: Mixes identity console with connector management
4. **Keep separate, rename package**
   - Pros: Clean separation, correct naming
   - Cons: Duplication with one-access-console remains

**Decision:** **Option 1 - Rename package only**  
**Rationale:**
- Connector management is a **distinct concern** from identity management
- The duplication with `apps/one-access-console` is **superficial** (both use similar patterns but serve different purposes)
- Renaming fixes the immediate issue (wrong package name)
- Future consolidation can be considered after other work is complete

**Action Items:**
- [ ] Rename package from `@integratewise/one-access-connector` to `@integratewise/connector`
- [ ] Update `apps/connector/package.json`
- [ ] Update all imports in `apps/connector/*`
- [ ] Update workspace references in root `package.json`
- [ ] Update turbo configuration

**Priority:** 🟢 **MEDIUM**  
**ETA:** 1 hour

**User Confirmation Required:** Yes - Package naming affects imports

---

### Decision 5: CMS Ownership

**Status:** ⏳ **DEFERRED**  
**Date:** 2026-08-21  
**Context:** CMS/content authoring functionality exists in multiple places (`apps/docs/lib/cms.ts`, WebsiteManager in `apps/web`), but canonical model doesn't clearly define CMS ownership.

**Analysis:**
- `apps/docs/lib/cms.ts`: CMS functionality in docs app
- WebsiteManager in `apps/web`: Page authoring with direct Supabase calls
- No dedicated `apps/cms` exists
- Canonical model suggests CMS should be separate if it has distinct deployment boundary

**Options Considered:**
1. **Create apps/cms** as dedicated content management app
   - Pros: Clear ownership, matches canonical model
   - Cons: Another app to maintain
2. **Keep CMS in apps/docs**
   - Pros: No new app
   - Cons: Mixes documentation with CMS concerns
3. **Extract CMS to packages/cms**
   - Pros: Reusable across apps
   - Cons: CMS is an app-level concern, not package-level

**Decision:** **DEFER**  
**Rationale:**
- WebsiteManager audit is **Prompt 1 responsibility** (in `apps/web`)
- `apps/docs/lib/cms.ts` is **Prompt 2 responsibility**
- Should coordinate with Prompt 1 on WebsiteManager decision
- CMS architecture needs more investigation

**Action Items (Future):**
- [ ] Audit WebsiteManager in `apps/web` (Prompt 1)
- [ ] Audit `apps/docs/lib/cms.ts` (Prompt 2)
- [ ] Decide on dedicated `apps/cms` vs integrated approach
- [ ] Extract reusable CMS functionality to packages if appropriate

**Priority:** 🟢 **MEDIUM**  
**ETA:** 1 week (after direct DB fixes)

---

### Decision 6: apps/workspace Deletion

**Status:** ✅ **APPROVED**  
**Date:** 2026-08-21  
**Context:** `apps/workspace` appears to be a legacy/duplicate app with minimal code (5 files).

**Analysis:**
- Only contains: `src/app/layout.tsx`, `src/app/page.tsx`
- Package name: `@integratewise/workspace`
- No significant functionality
- Likely a stub or old version of `apps/web`

**Options Considered:**
1. **Delete entirely**
   - Pros: Removes legacy code, simplifies repo
   - Cons: None identified
2. **Consolidate into apps/web**
   - Pros: Preserves any unique functionality
   - Cons: Unlikely to have unique functionality
3. **Keep as-is**
   - Pros: No risk
   - Cons: **REJECTED** - Legacy code with no clear purpose

**Decision:** **Option 1 - Delete entirely**  
**Rationale:** Minimal code, no clear purpose, appears to be legacy/duplicate.

**Action Items:**
- [ ] Delete `apps/workspace` directory
- [ ] Remove from turbo/pnpm workspace configuration
- [ ] Remove from root `package.json` workspaces
- [ ] Verify no other files reference `apps/workspace`

**Priority:** 🟢 **MEDIUM**  
**ETA:** 1 hour

---

### Decision 7: Shared Shells Extraction

**Status:** ⏳ **DEFERRED**  
**Date:** 2026-08-21  
**Context:** Multiple apps have similar shell/navigation components that could be shared.

**Analysis:**
- `apps/marketing`: Has marketing-specific shell
- `apps/docs`: Has docs-specific shell (ecosystem-shell)
- `apps/one-access`: Has auth shell
- `apps/one-access-console`: Has console shell
- `apps/platform`: Has platform shell
- `apps/connector`: Has connector shell

**Options Considered:**
1. **Extract all shells to packages/ui**
   - Pros: Maximum reuse, consistent styling
   - Cons: May be too generic, loses app-specific customization
2. **Extract common patterns only**
   - Pros: Balance of reuse and customization
   - Cons: Requires careful analysis of what's truly shared
3. **Keep shells in apps**
   - Pros: App-specific control
   - Cons: **REJECTED** - Duplication exists

**Decision:** **Option 2 - Extract common patterns only**  
**Rationale:**
- Some shell components are app-specific (marketing vs console)
- Common patterns (navigation, branding, layout primitives) can be shared
- Should be done **after** structural changes are complete

**Action Items (Future):**
- [ ] Audit shell components across apps
- [ ] Identify truly shared patterns
- [ ] Extract to `packages/ui` or `packages/design-system`
- [ ] Update apps to use shared components

**Priority:** 🔵 **LOW**  
**ETA:** 1 week

---

### Decision 8: packages/blocks Creation

**Status:** ⏳ **DEFERRED**  
**Date:** 2026-08-21  
**Context:** Canonical model calls for `packages/blocks` as shared composition infrastructure, but it doesn't exist yet.

**Analysis:**
- No `packages/blocks` currently exists
- Multiple apps likely have reusable block-like components
- Canonical model defines 15+ block types

**Options Considered:**
1. **Create packages/blocks now**
   - Pros: Establishes infrastructure early
   - Cons: May be premature without clear consumers
2. **Create when first consumer needs it**
   - Pros: Driven by actual needs
   - Cons: **REJECTED** - Canonical model explicitly calls for it
3. **Skip for now**
   - Pros: Focus on higher priority work
   - Cons: **REJECTED** - Violates canonical model

**Decision:** **Option 1 - Create packages/blocks now**  
**Rationale:**
- Canonical model explicitly requires `packages/blocks`
- Should be created with canonical structure even if empty initially
- Allows apps to start using it as they're refactored

**Action Items:**
- [ ] Create `packages/blocks/` directory structure
- [ ] Add `package.json` for `@integratewise/blocks`
- [ ] Add TypeScript configuration
- [ ] Define block contracts/interfaces
- [ ] Add to turbo/pnpm workspace

**Priority:** 🟢 **MEDIUM**  
**ETA:** 1 day

**Note:** Can be done in parallel with other work

---

## 🟡 HIGH PRIORITY DECISIONS

---

### Decision 9: apps/marketing Workbench References Cleanup

**Status:** ✅ **APPROVED**  
**Date:** 2026-08-21  
**Context:** `apps/marketing` has 52 occurrences of "Workbench" and 303 of "Spine", which violates the public-only boundary.

**Analysis:**
- Phase 1 created marketing structure
- Likely imported/shared code from `apps/web`
- Marketing should be **public-only**, no workbench/runtime code

**Decision:** **Clean up all workbench/runtime references**  
**Rationale:** Marketing app must not contain any authenticated product runtime code.

**Action Items:**
- [ ] Remove all Workbench-related imports from `apps/marketing`
- [ ] Remove all Spine-related imports (except possibly in content/config)
- [ ] Remove all Twin-related imports
- [ ] Verify marketing is truly public-only
- [ ] Ensure all dynamic content uses Gateway

**Priority:** 🟡 **HIGH**  
**ETA:** 2 days

---

## 🟢 MEDIUM PRIORITY DECISIONS

---

### Decision 10: Gateway SDK Adoption

**Status:** ✅ **APPROVED**  
**Date:** 2026-08-21  
**Context:** Not all apps use `@integratewise/gateway-sdk` for Gateway access.

**Decision:** **All apps must use @integratewise/gateway-sdk**  
**Rationale:** Consistent Gateway access across all apps.

**Action Items:**
- [ ] Audit all apps for Gateway usage
- [ ] Ensure all use `@integratewise/gateway-sdk`
- [ ] Remove any custom Gateway clients

**Priority:** 🟢 **MEDIUM**  
**ETA:** 2 days

---

## 📊 DECISION SUMMARY

| # | Decision | Status | Priority | ETA | User Confirmation |
|---|----------|--------|----------|-----|-------------------|
| 1 | Fix direct DB access | ✅ APPROVED | 🔴 CRITICAL | 3-4 days | No |
| 2 | Merge portfolio into marketing | ⚠️ PROPOSED | 🟡 HIGH | 1 day | **Yes** |
| 3 | Consolidate auth/activation | ✅ APPROVED | 🟡 HIGH | 3-4 days | No |
| 4 | Rename connector package | ⚠️ PROPOSED | 🟢 MEDIUM | 1 hour | **Yes** |
| 5 | CMS ownership | ⏳ DEFERRED | 🟢 MEDIUM | 1 week | No |
| 6 | Delete workspace | ✅ APPROVED | 🟢 MEDIUM | 1 hour | No |
| 7 | Extract shared shells | ⏳ DEFERRED | 🔵 LOW | 1 week | No |
| 8 | Create packages/blocks | ⏳ DEFERRED | 🟢 MEDIUM | 1 day | No |
| 9 | Clean marketing workbench refs | ✅ APPROVED | 🟡 HIGH | 2 days | No |
| 10 | Adopt Gateway SDK | ✅ APPROVED | 🟢 MEDIUM | 2 days | No |

---

## 🎯 IMMEDIATE ACTION ITEMS (No User Confirmation Needed)

These decisions are approved and can start immediately:

1. **Fix direct DB access** (Critical)
   - `apps/mobile` (Supabase dependency)
   - `apps/desktop` (Supabase dependency)
   - `apps/platform` (9 direct DB calls)

2. **Clean marketing workbench references** (High)
   - Remove 52 Workbench references
   - Remove 303 Spine references
   - Remove 16 Twin references

3. **Consolidate auth/activation** (High)
   - Merge `apps/activation` → `apps/one-access`
   - Merge `apps/auth` → `apps/one-access-console`

4. **Delete workspace** (Medium)
   - Delete `apps/workspace` directory

5. **Adopt Gateway SDK** (Medium)
   - Audit all apps
   - Ensure consistent usage

---

## ⏳ AWAITING USER CONFIRMATION

These decisions need user approval before proceeding:

1. **apps/portfolio**: Merge into `apps/marketing`?
   - **Recommendation:** Yes (merge as `/portfolio` route)
   - **Impact:** Changes public site structure

2. **apps/connector**: Rename package to `@integratewise/connector`?
   - **Recommendation:** Yes (fixes misleading name)
   - **Impact:** Breaking change for imports

---

## 📝 DECISION LOG FORMAT

For new decisions, use this template:

```markdown
### Decision [#]: [Title]

**Status:** [PROPOSED | APPROVED | REJECTED | DEFERRED]  
**Date:** YYYY-MM-DD  
**Context:** [Brief description]  

**Decision:** [Chosen option]  
**Rationale:** [Why]  

**Action Items:**
- [ ] [Action 1]
- [ ] [Action 2]

**Related:** [Links]
**User Confirmation Required:** [Yes | No]
```

---

**Last Updated:** $(date)  
**Next Review:** After user confirmation on pending decisions
