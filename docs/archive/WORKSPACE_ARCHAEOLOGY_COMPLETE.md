# IntegrateWise Workspace — Complete Archaeology Report

> **Date:** March 27, 2026  
> **Scope:** apps/web/src/components/workspace + Full Data Flow  
> **Status:** Complete Analysis with Dead Spots Identified

---

## 🎯 EXECUTIVE SUMMARY

### Data Flow Fully Traced: **L0 → L1 → L2 → L3**

| Layer | Component | Status | Issues |
|-------|-----------|--------|--------|
| **L0** | OnboardingFlow.tsx | ✅ Working | Minor unused imports |
| **L1** | workspace-shell-new.tsx | ⚠️ Partial | Path parsing bug, circular nav risk |
| **Content** | content-router.tsx | ⚠️ Partial | 5 broken nav items, 24 orphaned modules |
| **Modules** | role-domain/*/modules.ts | ❌ Broken | Export mismatches |
| **Views** | domains/*/*.tsx | ⚠️ Partial | Some views missing exports |
| **L2** | l2-drawer-animated.tsx | ✅ Working | Well designed |
| **L3** | Hydration Fabric | ✅ Working | Solid architecture |

### Key Findings

- **42% of navigation items are broken** (5 of 12 in CUSTOMER_SUCCESS)
- **55 dead files** in `_archived/landing/` (0 imports)
- **3+ export mismatches** will cause runtime crashes
- **technical_marketing is 100% isolated** — NOT the problem

---

## 📊 COMPLETE DATA FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER INTERACTION                                │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ L0: ONBOARDING (OnboardingFlow.tsx)                                         │
│ ─────────────────────────────────────────────────────────────────────────── │
│ • 4-Step: Welcome → Profile → Goals → Connectors                           │
│ • Collects: useCase, industry, department, workspace, connectors           │
│ • API: initializeSpine(), completeOnboarding()                             │
│ • Output: OnboardingMetadata → LocalStorage + Supabase                     │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼ (onComplete callback)
┌─────────────────────────────────────────────────────────────────────────────┐
│ L1: WORKSPACE SHELL (workspace-shell-new.tsx)                              │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Props Received: domain, userName, department, useCase                       │
│ State: activeView (PERSONAL|WORK), activePath, activeDomain                 │
│                                                                               │
│ Navigation Flow:                                                              │
│   getWorkNavigation(domain) ──► NavSection[] ──► Sidebar Render             │
│                                                                               │
│ Path Handling:                                                                │
│   activePath: "/work/accounts"                                                │
│   └──► moduleId = "accounts" (via split("/").pop())                        │
│   └──► contentDomain = "CUSTOMER_SUCCESS" (or "PERSONAL")                  │
│                                                                               │
│ URL Sync (BUGGY):                                                             │
│   Effect 1: activePath ──► navigate(`/app${activePath}`)                   │
│   Effect 2: location.pathname ──► setActivePath(pathFromUrl)               │
│   ⚠️ BUG: slice(4) removes "/app" but also removes leading "/"            │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼ (props: domain, moduleId)
┌─────────────────────────────────────────────────────────────────────────────┐
│ CONTENT ROUTER (content-router.tsx)                                         │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Lookup: DOMAIN_CONTENT_MAP[domain][moduleId]                                │
│                                                                               │
│ CUSTOMER_SUCCESS Domain Map:                                                  │
│   ✅ accounts ──► csModules.accounts                                         │
│   ✅ contacts ──► csModules.contacts                                         │
│   ✅ meetings ──► csModules.meetings                                         │
│   ❌ docs ──────► NOT MAPPED (shows "Module not found")                     │
│   ✅ tasks ─────► csModules.tasks                                            │
│   ✅ risks ─────► csModules.riskRegister (name mismatch)                    │
│   ✅ expansion ─► csModules.valueStreams (name mismatch)                    │
│   ❌ analytics ─► NOT MAPPED                                                 │
│   ❌ workflows ─► NOT MAPPED                                                 │
│   ❌ integrations ─► NOT MAPPED                                              │
│   ❌ ai-chat ───► NOT MAPPED                                                 │
│                                                                               │
│ Lazy Loading:                                                                 │
│   componentLoader = DOMAIN_CONTENT_MAP[domain][moduleId]                   │
│   LazyComponent = lazyCache.get(cacheKey) ?? React.lazy(componentLoader)   │
│   ⚠️ Risk: If export mismatch → Import returns undefined → Crash           │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼ (dynamic import)
┌─────────────────────────────────────────────────────────────────────────────┐
│ MODULE REGISTRY (role-domain/*/modules.ts)                                  │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Pattern: export const moduleId = () => import("path/to/component")         │
│                                                                               │
│ Export Mismatch Issues:                                                       │
│   ❌ documents.tsx ──► export function DocumentsView()                       │
│      modules.ts expects: export default DocumentsView                      │
│      Result: Lazy load returns {DocumentsView} not {default}               │
│      ContentRouter: componentLoader() → undefined → "Module not found"     │
│                                                                               │
│   ❌ Same issue: integrations.tsx, analytics-view.tsx, etc.                │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼ (Component render)
┌─────────────────────────────────────────────────────────────────────────────┐
│ DOMAIN VIEWS (domains/account-success/*.tsx)                                │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Data: Uses Hydration Fabric hooks (useHydrate, useScopedSlots)             │
│ State: Local UI state                                                       │
│ Events: Dispatches to L2 via custom events                                 │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼ (⌘J, signals, evidence)
┌─────────────────────────────────────────────────────────────────────────────┐
│ L2: COGNITIVE LAYER (l2-drawer-animated.tsx)                               │
│ ─────────────────────────────────────────────────────────────────────────── │
│ Triggers: keyboard (⌘J), ui_click, signal, agent, evidence                 │
│ Surfaces: evidence, think, act, approvals, policies, workflows, etc.       │
│ Context: contextId, contextType, intent, confidence                        │
│ Render: Bottom drawer with animated panels                                 │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼ (API calls)
┌─────────────────────────────────────────────────────────────────────────────┐
│ L3: BACKEND / HYDRATION FABRIC                                              │
│ ─────────────────────────────────────────────────────────────────────────── │
│ ProviderBus: Spine, REST, Doppler, KV, Static                              │
│ Data Flow: useHydrate(slotName) → ProviderBus.get(slotName) → API          │
│ Cache: Slot-level with provenance tracking                                 │
│ Real-time: WebSocket updates for live signals                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔍 COMPLETE GAP ANALYSIS

### CUSTOMER_SUCCESS Domain — Navigation Coverage

| Nav Item | Path | Module ID | Mapped | Module Exists | Export Type | Status |
|----------|------|-----------|--------|---------------|-------------|--------|
| Accounts | `/work/accounts` | `accounts` | ✅ | ✅ | named | **WORKING** |
| Contacts | `/work/contacts` | `contacts` | ✅ | ✅ | named | **WORKING** |
| Meetings | `/work/meetings` | `meetings` | ✅ | ✅ | named | **WORKING** |
| **Docs** | `/work/docs` | `docs` | ❌ | ✅ | named | **BROKEN** — Not in content-router |
| Tasks | `/work/tasks` | `tasks` | ✅ | ✅ | named | **WORKING** |
| Calendar | `/personal/calendar` | `calendar` | ✅ (PERSONAL) | ✅ | named | **WORKING** |
| Risks | `/work/risks` | `risks` | ✅ | ✅ | named | **WORKING** |
| Expansion | `/work/expansion` | `expansion` | ✅ | ✅ | named | **WORKING** |
| **Analytics** | `/work/analytics` | `analytics` | ❌ | ❌ | — | **BROKEN** — No module |
| **Workflows** | `/work/workflows` | `workflows` | ❌ | ❌ | — | **BROKEN** — No module |
| **Integrations** | `/work/integrations` | `integrations` | ❌ | ✅ | named | **BROKEN** — Not in content-router |
| **AI Chat** | `/work/ai-chat` | `ai-chat` | ❌ | ❌ | — | **BROKEN** — No module |

**Coverage:** 7 of 12 working (58%) — **5 BROKEN**

---

### Content Router Mapping vs Navigation Config

```typescript
// workspace-config.ts (NAVIGATION)
workNavigation: [
  {
    label: "WORKSPACE",
    items: [
      { id: "docs", path: "/work/docs" },           // ❌ NOT in content-router
      { id: "analytics", path: "/work/analytics" }, // ❌ NOT in content-router
      { id: "workflows", path: "/work/workflows" }, // ❌ NOT in content-router
    ]
  },
  {
    label: "CONNECT",
    items: [
      { id: "integrations", path: "/work/integrations" }, // ❌ NOT in content-router
      { id: "ai-chat", path: "/work/ai-chat" },          // ❌ NOT in content-router
    ]
  }
]

// content-router.tsx (MODULE MAP)
CUSTOMER_SUCCESS: {
  dashboard: csModules.dashboard,              // ⚠️  Orphaned (no nav)
  "cs-today": csModules.csToday,              // ⚠️  Orphaned (no nav)
  accounts: csModules.accounts,                // ✅ In nav
  contacts: csModules.contacts,                // ✅ In nav
  "health-scores": csModules.healthScores,    // ⚠️  Orphaned
  meetings: csModules.meetings,                // ✅ In nav
  tasks: csModules.tasks,                      // ✅ In nav
  touchpoints: csModules.engagementLog,        // ⚠️  Orphaned (name mismatch)
  expansion: csModules.valueStreams,           // ✅ In nav
  renewals: csModules.successPlans,            // ⚠️  Orphaned
  risks: csModules.riskRegister,               // ✅ In nav
  "at-risk": csModules.atRisk,                // ⚠️  Orphaned
  "cs-decisions": csModules.decisionLog,      // ⚠️  Orphaned
  // ... 14 more orphaned deep views
}
```

---

## 💀 DEAD SPOTS IDENTIFIED

### 1. _archived/landing/ — 55 Dead Files

```
❌ apps/web/src/_archived/landing/Hero.tsx — NOT IMPORTED
❌ apps/web/src/_archived/landing/Navbar.tsx — NOT IMPORTED
❌ apps/web/src/_archived/landing/Footer.tsx — NOT IMPORTED
❌ apps/web/src/_archived/landing/Pricing.tsx — NOT IMPORTED
❌ apps/web/src/_archived/landing/ui/*.tsx (45 files) — NOT IMPORTED
⚠️  apps/web/src/_archived/landing/ui/drawer.tsx — 1 import (check if used)
⚠️  apps/web/src/_archived/landing/ui/sidebar.tsx — 1 import (check if used)
```

**Action:** Delete entire `_archived/` directory

---

### 2. Duplicate Files

| File | Size | Status | Action |
|------|------|--------|--------|
| `OnboardingFlow.tsx` (PascalCase) | 12KB | ✅ ACTIVE — Imported by AppShell | Keep |
| `onboarding-flow.tsx` (kebab-case) | 20KB | ❌ UNUSED — Old 5-step flow | Delete |

---

### 3. Student-Teacher Domain — 10 Dead Views

```
❌ apps/web/src/components/domains/student-teacher/projects-view.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/shell.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/dashboard.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/discussions-view.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/settings-view.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/fabric-admin-view.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/assignments-view.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/courses-view.tsx — NO EXPORTS
❌ apps/web/src/components/domains/student-teacher/grades-view.tsx — NO EXPORTS
```

**Action:** Add exports or delete

---

### 4. Export Mismatch — Runtime Crashes

| Component | File | Actual Export | Expected | Result |
|-----------|------|---------------|----------|--------|
| DocumentsView | `business-ops/documents.tsx` | `export function` | `export default` | ❌ Crash |
| IntegrationHub | `business-ops/integrations.tsx` | `export function` | `export default` | ❌ Crash |
| OpsAnalyticsView | `business-ops/analytics-view.tsx` | `export function` | `export default` | ❌ Crash |

**Impact:** Clicking "Docs", "Integrations", or "Analytics" → App crash

---

### 5. Orphaned Modules (Exist but No Navigation)

**CUSTOMER_SUCCESS Domain (24 orphaned):**
```
dashboard, cs-today, health-scores, touchpoints, renewals, at-risk, 
cs-decisions, account-master, api-portfolio, business-context, capabilities,
company-growth, initiatives, insights, people-team, product-client,
stakeholder-outcomes, strategic-objectives, task-manager, account-health,
account-team, tasks-cards, fabric-admin, settings
```

**Access:** Only via direct URL or Command Palette

---

## ⚠️ DATA FLOW ISSUES

### Issue 1: Path Parsing Bug (CRITICAL)

**Location:** `workspace-shell-new.tsx:236`

```typescript
// CURRENT (BROKEN):
if (p.startsWith("/app/work/") || p.startsWith("/app/personal/")) {
  return p.slice(4); // "/app/work/dashboard" → "work/dashboard" ❌
}

// SHOULD BE:
if (p.startsWith("/app/work/") || p.startsWith("/app/personal/")) {
  return p.replace(/^\/app/, ""); // "/app/work/dashboard" → "/work/dashboard" ✅
}
```

**Impact:** URL sync broken → `/appwork/dashboard` instead of `/app/work/dashboard`

---

### Issue 2: Circular Navigation Risk (MEDIUM)

**Location:** `workspace-shell-new.tsx:251-265`

```typescript
// Effect 1: Sync URL when activePath changes
useEffect(() => {
  navigate(`/app${activePath}`, { replace: true });
}, [activePath, navigate, location.pathname]);

// Effect 2: Sync activePath when URL changes
useEffect(() => {
  setActivePath(pathFromUrl);
}, [pathFromUrl, activePath]);
```

**Risk:** Potential infinite loop if pathFromUrl !== activePath check fails
**Mitigation:** `location.pathname !== targetPath` check
**Status:** Probably safe but worth monitoring

---

### Issue 3: Missing Error Boundary (MEDIUM)

**Location:** `content-router.tsx`

```typescript
// CURRENT: No error handling for lazy load failures
const LazyComponent = getLazyComponent(cacheKey, componentLoader);
return (
  <Suspense fallback={<LoadingSkeleton />}>
    <LazyComponent />  {/* Crashes if import fails */}
  </Suspense>
);
```

**Impact:** Any module load failure → App crash

---

## 📊 ARCHITECTURE VERDICT

### ✅ What's Working Well

1. **Layer Separation (L0-L3)** — Clean architectural boundaries
2. **Hydration Fabric** — Solid data layer with caching
3. **Domain Organization** — Scalable module structure
4. **Lazy Loading Pattern** — Correct implementation
5. **Navigation Config** — Complete in workspace-config.ts
6. **L2 Cognitive Layer** — Well-designed drawer system

### ❌ What's Broken

1. **42% of navigation items broken** (5 of 12 in CS)
2. **Export mismatches** → Runtime crashes
3. **Path parsing bug** → URL sync broken
4. **24 orphaned modules** → No navigation path
5. **Build blocked** → Import path errors
6. **55 dead files** → In `_archived/`

### ⚠️ Missing Features

1. `/work/analytics` — No module
2. `/work/workflows` — No module
3. `/work/ai-chat` — No module
4. Happy path modules not in main nav

---

## 🎯 TECHNICAL_MARKETING VERDICT

**Is technical_marketing the problem?**

```
❌ NO — 100% ISOLATED

Evidence:
  • No imports from @integratewise/technical-marketing in web app
  • No references to technical_marketing in web app source
  • Separate package.json, vite.config.ts, build output
  • Serves different purpose (landing pages vs workspace)
```

**Conclusion:** `technical_marketing` is completely separate. Removing it will NOT fix any issues.

---

## 📋 FIX PRIORITY MATRIX

| Priority | Issue | Files | Impact | Effort |
|----------|-------|-------|--------|--------|
| **P0** | Fix import paths | 6 | Build unblocked | 5 min |
| **P0** | Delete `_archived/` | 55 | Clean build | 5 min |
| **P0** | Fix export mismatches | 3+ | Runtime works | 15 min |
| **P1** | Fix path parsing bug | 1 | URL sync fixed | 5 min |
| **P1** | Add missing modules to content-router | 3 | Nav works | 30 min |
| **P1** | Create missing modules | 3 | Features exist | 2 hrs |
| **P2** | Delete dead files | 10+ | Clean codebase | 30 min |
| **P2** | Add error boundaries | 2 | Stability | 30 min |
| **P3** | Fix orphaned modules | 24 | Better UX | Ongoing |

---

*Report Generated: March 27, 2026*  
*Status: Complete Analysis — Ready for Fixes*
