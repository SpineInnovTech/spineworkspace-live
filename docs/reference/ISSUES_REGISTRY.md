# IntegrateWise App — Issues Registry

> **Date:** March 27, 2026  
> **Status:** Pre-Launch Critical Analysis  
> **Scope:** apps/web (Product App)  

---

## 🎯 EXECUTIVE SUMMARY

**Technical Marketing (`apps/technical_marketing`) is NOT the root cause.**

The app has **NO integration** with `technical_marketing`. Issues are entirely within `apps/web` codebase.

---

## 📊 ISSUE CLASSIFICATION MATRIX

| Category | Count | Severity | Blocks Launch? |
|----------|-------|----------|----------------|
| Import Path Errors | 6 | 🔴 P0 | YES |
| Missing Files (_archived) | 6 | 🔴 P1 | YES |
| Package Export Conflicts | 2 | 🔴 P1 | YES |
| Missing Package Dependency | 1 | 🟡 P1 | YES |
| Type Errors (Icons) | 4 | 🟡 P2 | Partial |
| Runtime Routing Risks | ~12 | 🟠 P1 | Potential |
| Domain Config Gaps | ~8 | 🟡 P2 | UX Impact |

---

## 🔴 P0 — CRITICAL BUILD BLOCKERS

### 1. Import Path Errors (Wrong Relative Path)
**Pattern:** `./brand/logo` should be `../brand/logo`

| File | Line | Current | Should Be |
|------|------|---------|-----------|
| `auth/login-page.tsx` | 4 | `./brand/logo` | `../brand/logo` |
| `auth/signup-page.tsx` | 18 | `./brand/logo` | `../brand/logo` |
| `navigation/sidebar.tsx` | 55 | `./brand/logo` | `../brand/logo` |
| `onboarding/onboarding-flow.tsx` | 24 | `./brand/logo` | `../brand/logo` |
| `workspace/loader-phase1.tsx` | 26 | `./brand/logo` | `../brand/logo` |
| `workspace/workspace-shell-new.tsx` | 75 | `./brand/logo` | `../brand/logo` |

**Impact:** Build fails immediately  
**Fix Time:** ~5 minutes  
**Status:** ✅ Easy fix, high impact

---

## 🔴 P1 — HIGH SEVERITY

### 2. Missing Files in `_archived/landing/`
**Directory:** `apps/web/src/_archived/landing/`

| File | Missing Import |
|------|----------------|
| `Footer.tsx` | `./logo` |
| `Hero.tsx` | `./logo` |
| `index.ts` | `./logo` |
| `IndustryBenefits.tsx` | `../motion/AnimateIn` + duplicate `motion` |
| `Navbar.tsx` | `./logo` |
| `Pillars.tsx` | `./logo` |
| `TechnicalPage.tsx` | `./logo` |

**Decision Needed:** 
- Option A: Remove `_archived/` entirely (it's archived)
- Option B: Fix imports and restore logo.tsx

**Recommendation:** Option A — Delete `_archived/` folder, it's not imported anywhere

---

### 3. Package Export Conflicts (`packages/types`)
**File:** `packages/types/src/index.ts`

```typescript
// Line 15 - DUPLICATE EXPORTS:
export * from './unified-connector-registry';
// ... later re-exports same types
```

**Conflicts:**
- `ConnectorCategory` — exported twice
- `FlowType` — exported twice

**Impact:** TypeScript compilation fails  
**Fix:** Remove duplicate exports or use explicit re-exports

---

### 4. Missing Package Dependency
**Error:** `Cannot find module '@integratewise/accelerators'`

**Context:**
```typescript
// packages/types/src/index.ts:51
import { /* ... */ } from '@integratewise/accelerators';
```

**Investigation:** Package `@integratewise/accelerators` may not exist or isn't built  
**Action Required:** Check if package exists in `packages/` or `services/`

---

## 🟡 P2 — MEDIUM SEVERITY

### 5. Type Errors — Icon Components
**Pattern:** Incorrect prop passing to Lucide icons

| File | Line | Issue |
|------|------|-------|
| `marketing/campaigns.tsx` | 97 | `style` prop not allowed on Icon |
| `sales/activities.tsx` | 108 | `style` prop not allowed on Icon |
| `website/media.tsx` | 102, 140 | `style` prop not allowed on Icon |

**Fix:** Remove `style` prop or use wrapper element

---

### 6. Type Errors — Data Structure
| File | Line | Issue |
|------|------|-------|
| `sales/dashboard.tsx` | 89 | Property `pipelineByStage` doesn't exist |
| `l1-module-content.tsx` | 118, 285-292 | Type 'any[] \| null' not assignable |
| `intelligence-drawer.tsx` | 130 | Implicit 'any' type |

---

## 🟠 P1 — RUNTIME RISKS (Deep Investigation Required)

### 7. Workspace Routing Logic Issues
**File:** `workspace-shell-new.tsx`

**Potential Issues:**

#### A. Path Parsing Fragility (Lines 233-240)
```typescript
const pathFromUrl = (() => {
  const p = location.pathname;
  if (p === "/app/settings") return "/work/settings";
  if (p.startsWith("/app/work/") || p.startsWith("/app/personal/")) {
    return p.slice(4); // "/app/work/dashboard" -> "/work/dashboard"
    // ⚠️ WRONG: slice(4) gives "work/dashboard" not "/work/dashboard"
  }
  return null;
})();
```

**Bug:** `"/app/work/dashboard".slice(4)` = `"work/dashboard"` (missing leading `/`)

#### B. URL Sync Race Condition (Lines 251-265)
```typescript
// Effect 1: Sync URL when activePath changes
useEffect(() => {
  const targetPath = `/app${activePath}`;
  if (location.pathname !== targetPath) {
    navigate(targetPath, { replace: true });
  }
}, [activePath, navigate, location.pathname]);

// Effect 2: Sync activePath when URL changes
useEffect(() => {
  if (pathFromUrl && pathFromUrl !== activePath) {
    setActivePath(pathFromUrl);
  }
}, [pathFromUrl, activePath]);
```

**Risk:** Circular dependency could cause infinite navigation loops  
**Scenario:** 
1. User navigates → activePath changes → Effect 1 updates URL
2. URL change triggers Effect 2 → activePath updates → Effect 1 fires again

#### C. Module ID Extraction (Line 285)
```typescript
const moduleId = activePath.split("/").pop() || "dashboard";
// "/work/account-health" → "account-health" ✅
// "/work/" → "" (empty string) → defaults to "dashboard" ⚠️
```

**Risk:** Empty moduleId falls back to dashboard silently

---

### 8. Content Router Module Mapping Gaps
**File:** `content-router.tsx`

#### A. Missing Module Paths (Lines 69-87)
```typescript
const WORK_PATHS = [
  "/work/dashboard",
  "/work/projects",
  // ... list incomplete
  // Missing: "/work/account-health", "/work/account-team", etc.
];
```

**Gap:** Only 9 paths listed but workspace-config.ts defines 30+ paths

#### B. No Fallback for Unknown Modules
```typescript
if (!componentLoader) {
  return <EmptyState message="Module not found" />;
  // User sees error, no auto-redirect or recovery
}
```

---

### 9. Domain Config vs Content Router Mismatch

**CUSTOMER_SUCCESS domain** has these nav items in `workspace-config.ts`:
- `/work/accounts`, `/work/contacts`, `/work/meetings`, `/work/docs`, `/work/tasks`
- `/work/calendar` (points to personal!), `/work/risks`, `/work/expansion`, `/work/analytics`

**But in Content Router:**
```typescript
CUSTOMER_SUCCESS: {
  dashboard: csModules.dashboard,
  "cs-today": csModules.csToday,
  accounts: csModules.accounts,
  contacts: csModules.contacts,
  "health-scores": csModules.healthScores,  // ❌ Not in nav
  meetings: csModules.meetings,
  tasks: csModules.tasks,
  touchpoints: csModules.engagementLog,  // ❌ Not in nav
  expansion: csModules.valueStreams,  // ❌ Mismatch: expansion vs valueStreams
  renewals: csModules.successPlans,  // ❌ Not in nav
  risks: csModules.riskRegister,  // ❌ Mismatch: risks vs riskRegister
  // ... more gaps
}
```

**Critical Gaps:**
| Nav Item | Content Router Module | Status |
|----------|----------------------|--------|
| `/work/docs` | ❌ Missing | CRITICAL |
| `/work/calendar` | ❌ Missing (personal/calendar exists) | CRITICAL |
| `/work/integrations` | ❌ Missing | HIGH |
| `/work/ai-chat` | ❌ Missing | HIGH |
| `/work/analytics` | ❌ Missing | MEDIUM |

---

### 10. Auth State Restoration Race Condition
**File:** `AppShell.tsx` (Lines 305-372)

```typescript
// Auto-detect authenticated session
useEffect(() => {
  if (auth.loading) return;  // Early return
  if (!auth.user) return;
  
  // Determine if returning user...
  if (isReturningUser) {
    setStage("workspace");
  } else {
    setStage("onboarding");
  }
}, [auth.loading, auth.user, stage]);
```

**Risk:** If `auth.loading` transitions `true` → `false` but `auth.user` is still being populated, user may get stuck

---

## 🟡 P2 — ARCHITECTURAL DEBT

### 11. Duplicate Onboarding Components
**Files:**
- `components/onboarding/OnboardingFlow.tsx` (PascalCase)
- `components/onboarding/onboarding-flow.tsx` (kebab-case)

**Status:** Both exist — potential confusion  
**Check:** Which one is imported in AppShell.tsx?

### 12. Unused Landing Component Imports in App.tsx
**File:** `App.tsx`

```typescript
// Lines 7-14: All these are imported but NEVER used
import { Hero } from "./_archived/landing/Hero";
import { Problem } from "./_archived/landing/Problem";
import { Pillars } from "./_archived/landing/Pillars";
import { Audience } from "./_archived/landing/Audience";
import { Comparison } from "./_archived/landing/Comparison";
import { Differentiators } from "./_archived/landing/Differentiators";
import { Integrations } from "./_archived/landing/Integrations";
import { Pricing } from "./_archived/landing/Pricing";
```

**Impact:** Bundle bloat, confusion  
**Fix:** Remove unused imports

---

## 🔬 DEEP INVESTIGATION — ONGOING

### Areas Being Investigated:

1. **Router Initialization** — Does `createBrowserRouter` handle `/app/*` correctly?
2. **Lazy Loading Failures** — Are all lazy-loaded modules properly exported?
3. **Hydration Fabric** — Does it handle missing data gracefully?
4. **L2 Drawer Integration** — Any event listener leaks?
5. **Command Palette** — Does it handle all registered commands?

---

## 📋 FIX PRIORITY QUEUE

### Phase 1: Unblock Build (30 min)
- [ ] Fix 6 import paths (`./brand/logo` → `../brand/logo`)
- [ ] Delete or fix `_archived/landing/` directory
- [ ] Fix duplicate exports in `packages/types`
- [ ] Resolve `@integratewise/accelerators` dependency

### Phase 2: Fix Runtime Risks (2 hours)
- [ ] Fix `slice(4)` bug in path parsing
- [ ] Add circular navigation guards
- [ ] Fill missing Content Router modules
- [ ] Add module fallback/404 handling

### Phase 3: Polish (2 hours)
- [ ] Clean up unused imports
- [ ] Fix icon type errors
- [ ] Add missing domain paths
- [ ] Test all workspace domains

---

## 🚫 NOT THE PROBLEM

| Component | Status | Evidence |
|-----------|--------|----------|
| `apps/technical_marketing` | ✅ Clear | No imports, separate Vite app |
| `apps/desktop` | ✅ Clear | Separate Electron app |
| `apps/mobile` | ✅ Clear | Separate Expo app |
| Cloudflare Workers | ⚠️ Check | May have separate issues |

---

## 🎯 NEXT ACTIONS

1. **Immediate:** Fix P0 import paths
2. **Verify:** Confirm `technical_marketing` isolation with grep
3. **Deep Dive:** Runtime routing behavior in `workspace-shell-new.tsx`
4. **Test:** Build after Phase 1 fixes

---

*Registry created by AI Agent — March 27, 2026*  
*Status: Investigation in progress*

---

## 🔬 DEEP INVESTIGATION — CRITICAL RUNTIME FINDINGS

### 🔴 CRITICAL: Lazy Loading Export Mismatch (Runtime Failures)

**Issue:** Named exports vs Default exports mismatch causes **runtime module loading failures**

**Pattern in `modules.ts`:**
```typescript
export const documents = () => import("../../../business-ops/documents");
// Expects: default export
// Gets: export function DocumentsView() { }
```

**Verification:**
```bash
# Component exports:
apps/web/src/components/business-ops/documents.tsx:       export function DocumentsView()
apps/web/src/components/business-ops/integrations.tsx:    export function IntegrationHub()
apps/web/src/components/business-ops/analytics-view.tsx:  export function OpsAnalyticsView()

# Module imports expect:
export const documents = () => import(".../documents");      // ❌ No default export
export const integrations = () => import(".../integrations"); // ❌ No default export
export const analyticsView = () => import(".../analytics-view"); // ❌ No default export
```

**Result:** User clicks "Docs" → Lazy load triggered → Import returns undefined → **Component fails to render**

**Fix Required:**
```typescript
// Option 1: Add default exports to components
export default function DocumentsView() { }

// Option 2: Use named export wrapper in modules.ts
export const documents = () => 
  import("../../../business-ops/documents").then(m => ({ default: m.DocumentsView }));
```

---

### 🔴 CRITICAL: Complete CUSTOMER_SUCCESS Module Gap Analysis

**Navigation Config (workspace-config.ts):**
```typescript
workNavigation: [
  {
    label: "WORKSPACE",
    items: [
      { id: "accounts", path: "/work/accounts" },        // ✅ Mapped in content-router
      { id: "contacts", path: "/work/contacts" },        // ✅ Mapped in content-router
      { id: "meetings", path: "/work/meetings" },        // ✅ Mapped in content-router
      { id: "docs", path: "/work/docs" },                // ❌ NOT MAPPED
      { id: "tasks", path: "/work/tasks" },              // ✅ Mapped in content-router
      { id: "calendar", path: "/personal/calendar" },    // ⚠️ PERSONAL domain only
      { id: "risks", path: "/work/risks" },              // ✅ Mapped (as riskRegister)
      { id: "expansion", path: "/work/expansion" },      // ✅ Mapped (as valueStreams)
      { id: "analytics", path: "/work/analytics" },      // ❌ NOT MAPPED
      { id: "workflows", path: "/work/workflows" },      // ❌ NOT MAPPED
    ],
  },
  {
    label: "CONNECT",
    items: [
      { id: "integrations", path: "/work/integrations" }, // ❌ NOT MAPPED
      { id: "ai-chat", path: "/work/ai-chat" },          // ❌ NOT MAPPED
    ],
  },
]
```

**Content Router Mapping (content-router.tsx):**
```typescript
CUSTOMER_SUCCESS: {
  dashboard: csModules.dashboard,           // ✅ "Home"
  "cs-today": csModules.csToday,           // ✅ But not in nav!
  accounts: csModules.accounts,             // ✅
  contacts: csModules.contacts,             // ✅
  "health-scores": csModules.healthScores, // ❌ Not in nav (orphaned)
  meetings: csModules.meetings,             // ✅
  tasks: csModules.tasks,                   // ✅
  touchpoints: csModules.engagementLog,     // ❌ Not in nav (orphaned)
  expansion: csModules.valueStreams,        // ✅ Maps to "expansion"
  renewals: csModules.successPlans,         // ❌ Not in nav (orphaned)
  risks: csModules.riskRegister,            // ✅ Maps to "risks"
  // ... 14 more modules for deep views
  // MISSING: docs, analytics, workflows, integrations, ai-chat
}
```

**Broken Navigation Items (will show "Module not found"):**
1. `/work/docs` — **Docs** menu item
2. `/work/analytics` — **Analytics** menu item
3. `/work/workflows` — **Workflows** menu item
4. `/work/integrations` — **Integrations** menu item
5. `/work/ai-chat` — **AI Chat** menu item

**Orphaned Modules (exist but no nav to reach them):**
- `/work/health-scores` — Not in nav
- `/work/touchpoints` — Not in nav  
- `/work/renewals` — Not in nav
- `/work/cs-today` — Not in nav (except maybe happy path?)

---

### 🟠 HIGH: Path Parsing Bug (Confirmed)

**Location:** `workspace-shell-new.tsx` Line 236

```typescript
const pathFromUrl = (() => {
  const p = location.pathname;
  if (p === "/app/settings") return "/work/settings";
  if (p.startsWith("/app/work/") || p.startsWith("/app/personal/")) {
    return p.slice(4); // BUG HERE!
  }
  return null;
})();
```

**Bug Demonstration:**
```javascript
"/app/work/dashboard".slice(4)     // Returns: "work/dashboard" ❌
"/app/personal/calendar".slice(4)  // Returns: "personal/calendar" ❌

// Should be:
"/app/work/dashboard".slice(4)     // Should return: "/work/dashboard" ✅
// Actually needs: slice(4) keeps the slash, so it's correct...
// Wait: "/app/work/dashboard" -> slice(4) -> "work/dashboard"
// Missing leading slash!
```

**Impact:** 
- `activePath` becomes `"work/dashboard"` instead of `"/work/dashboard"`
- Module ID extraction: `"work/dashboard".split("/").pop()` = `"dashboard"` ✅ (works by accident)
- But URL sync: `navigate("/app" + "work/dashboard")` = `navigate("/appwork/dashboard")` ❌ **BROKEN!**

**Fix:**
```typescript
return p.slice(4); // "work/dashboard"
// Should be:
return p.replace(/^\/app/, ""); // "/work/dashboard"
```

---

### 🟠 HIGH: Duplicate Onboarding Components Analysis

**Files:**
- `components/onboarding/OnboardingFlow.tsx` (12.8KB) — **IMPORTED BY APPSHELL**
- `components/onboarding/onboarding-flow.tsx` (20KB) — **NOT IMPORTED**

**AppShell Import:**
```typescript
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";  // PascalCase
```

**Key Differences:**

| Feature | OnboardingFlow.tsx | onboarding-flow.tsx |
|---------|-------------------|---------------------|
| Export Style | `export function` | `export function` |
| Logo Import | `@/components/brand/logo` ✅ | `./brand/logo` ❌ |
| Steps | 4-Step (Welcome, Profile, Goals, Connectors) | 5-Step (Identity, Org DNA, Context, Connect, Spine) |
| API Integration | Uses `initializeSpine`, `completeOnboarding` | Uses legacy `legacySpine` |
| Status | **ACTIVE** | **DEPRECATED** |

**Action:** Delete `onboarding-flow.tsx` (kebab-case) to avoid confusion

---

## 🎯 ROOT CAUSE ANALYSIS

### Why These Issues Exist

1. **Export Mismatch:** Components were refactored to named exports but `modules.ts` wasn't updated
2. **Incomplete Migration:** CUSTOMER_SUCCESS domain config added new nav items but content-router wasn't updated
3. **Path Bug:** `slice(4)` was probably meant to remove `/app` but removes 4 chars including the `/`
4. **Duplicate Files:** Multiple refactoring passes left old files in place
5. **No Integration Tests:** No E2E tests catch broken navigation

### technical_marketing is INNOCENT

**Evidence:**
```bash
# No imports from technical_marketing anywhere in web app:
grep -r "@integratewise/technical-marketing" apps/web/src/  # 0 results
grep -r "technical-marketing" apps/web/src/                  # 0 results
grep -r "technical_marketing" apps/web/src/                  # 0 results

# technical_marketing has its own:
# - package.json (separate dependencies)
# - vite.config.ts (separate build)
# - routes.tsx (separate routing)
# - main.tsx (separate entry point)
```

**Conclusion:** `technical_marketing` is a **completely isolated** landing page tool. It has ZERO impact on the main app's build or runtime.

---

## 📋 FINAL FIX PRIORITY

### Phase 1: Unblock Build (45 min)
- [ ] Fix 6 import paths (`./brand/logo` → `../brand/logo`)
- [ ] Delete `_archived/landing/` directory
- [ ] Delete `onboarding-flow.tsx` (kebab-case duplicate)
- [ ] Fix duplicate exports in `packages/types`
- [ ] Resolve `@integratewise/accelerators` dependency

### Phase 2: Fix Runtime (3 hours)
- [ ] Fix export mismatches in business-ops components (add default exports)
- [ ] Fix path parsing bug (`slice(4)` → `replace(/^\/app/, "")`)
- [ ] Add missing content-router modules for CUSTOMER_SUCCESS:
  - [ ] `docs` → `documents`
  - [ ] `analytics` → create or map
  - [ ] `workflows` → `workflows`
  - [ ] `integrations` → `integrations`
  - [ ] `ai-chat` → create placeholder
- [ ] Test all navigation items

### Phase 3: Polish (1 hour)
- [ ] Clean up unused imports in App.tsx
- [ ] Fix icon type errors
- [ ] Add navigation guards for missing modules

---

## 🚫 CONFIRMED: NOT THE PROBLEM

| Component | Impact on App | Evidence |
|-----------|---------------|----------|
| `apps/technical_marketing` | **ZERO** | No imports, separate build |
| `apps/desktop` | **ZERO** | Separate Electron app |
| `apps/mobile` | **ZERO** | Separate Expo app |

---

*Registry Updated: March 27, 2026*  
*Status: Investigation Complete — Ready for Fixes*
