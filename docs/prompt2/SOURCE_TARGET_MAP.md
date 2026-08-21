# Prompt 2: Source-to-Target Mapping

**Status:** Active  
**Owner:** Prompt 2 Workstream  
**Scope:** All apps outside `apps/web`  

---

## Classification Key

| Classification | Icon | Meaning | Action |
|---------------|------|---------|--------|
| CANONICAL | ✅ | Matches intended ownership, no changes | Keep |
| KEEP | ✅ | Correct location, minor improvements | Keep |
| CONSOLIDATE | 🔄 | Duplicate functionality, merge into canonical | Merge |
| MOVE | 📦 | Wrong location, move to canonical owner | Move |
| ADAPTER | 🔌 | Legacy wrapper, replace with contract | Replace |
| LEGACY | ⚠️ | Deprecated, remove after parity | Delete |
| DUPLICATE | ❌ | Exact duplicate | Delete |
| DELETE_AFTER_PARITY | ⏳ | Can remove once replacement verified | Defer |
| REVIEW | 🔍 | Needs investigation | Investigate |
| NEEDS_RENAME | 🏷️ | Package name incorrect | Rename |

---

## Executive Summary

| Category | Count | Apps |
|----------|-------|------|
| **CANONICAL** | 8 | one-access, one-access-console, platform, platform-console, mobile, desktop, mcp-servers, docs |
| **DUPLICATE** | 2 | auth, activation |
| **REVIEW** | 1 | portfolio |
| **NEEDS_RENAME** | 1 | connector |
| **LEGACY** | 1 | workspace |
| **PROMPT_1** | 1 | web |

**Total: 14 apps** (excluding workspace which appears to be legacy)

---

## Detailed Source-to-Target Map

---

### 📁 `apps/marketing/`

**Current State:**
- Package: `@integratewise/marketing`
- TS Files: 56
- Next.js 16

**Classification:** ⚠️ **DUPLICATE** (needs cleanup)

**Issues Found:**
- ❌ 52 occurrences of "Workbench"
- ❌ 303 occurrences of "Spine"
- ❌ 16 occurrences of "Twin"
- ❌ 12 occurrences of "Connector"
- ❌ 5 occurrences of "MCP"
- ✅ Only 1 occurrence of "Gateway"
- ✅ 0 direct DB calls

**Root Cause:** Phase 1 created the marketing structure but it appears to have imported/shared code from `apps/web` that includes workbench/runtime references.

**Target State:**
- ✅ Public marketing only (no workbench, spine, twin runtime code)
- ✅ All dynamic content through Gateway
- ✅ No direct DB/provider calls
- ✅ Clear separation from authenticated product

**Actions Required:**

| # | Action | File/Location | Risk | Priority |
|---|--------|---------------|------|----------|
| 1 | Remove workbench/runtime imports | `apps/marketing/**/*.tsx` | Medium | High |
| 2 | Verify all content is public-only | `apps/marketing/app/` | Medium | High |
| 3 | Ensure Gateway usage for any dynamic content | Check imports | Low | Medium |
| 4 | Remove any shared code from web | `apps/marketing/components/` | Low | Medium |

**Dependencies:**
- None (can be done independently)

**Decision:** 
> **KEEP** the app structure (Phase 1 was correct), but **CLEAN** the runtime references. This is likely just import cleanup from shared code.

---

### 📁 `apps/portfolio/`

**Current State:**
- Package: `@integratewise/portfolio`
- TS Files: 23
- Next.js 15

**Classification:** 🔍 **REVIEW**

**Issues Found:**
- ✅ 0 occurrences of "Workbench"
- ✅ 0 occurrences of "Spine"
- ✅ 0 occurrences of "Twin"
- ✅ 0 occurrences of "Gateway"
- ✅ 0 direct DB calls
- ✅ 0 occurrences of "Connector"
- ✅ 0 occurrences of "MCP"

**File Analysis:**
```
apps/portfolio/
├── app/
│   ├── layout.tsx          # Portfolio layout
│   └── page.tsx            # Main portfolio page
├── components/
│   ├── contact-form.tsx
│   ├── creative-hero.tsx
│   ├── floating-nav.tsx
│   ├── glassmorphic-card.tsx
│   ├── hero-animation.tsx
│   ├── mouse-follower.tsx
│   ├── project-card.tsx
│   ├── scroll-progress.tsx
│   ├── section-heading.tsx
│   ├── skill-badge.tsx
│   ├── theme-provider.tsx
│   └── ui/ (shadcn components)
├── hooks/
│   ├── use-mobile.tsx
│   └── use-toast.ts
├── public/
├── styles/
└── tailwind.config.ts
```

**Assessment:** This is a **personal portfolio showcase site**, NOT the executive/portfolio experience described in the canonical model.

**Decision Options:**

| Option | Pros | Cons | Recommendation |
|--------|------|------|----------------|
| **A: Transform** into executive experience | Aligns with canonical model | Requires significant rewrite | ❌ Not recommended |
| **B: Merge** into `apps/marketing` | Consolidates public surfaces | Loses portfolio subdomain | ⚠️ Possible |
| **C: Keep as-is** (personal portfolio) | No changes needed | Doesn't match canonical "portfolio" definition | ❌ Not aligned |
| **D: Delete** | Clean | Lose portfolio showcase | ❌ Only if redundant |

**Canonical Definition of `apps/portfolio`:**
```
Executive / portfolio experience:
├── Organizations
├── Companies
├── Accounts
├── Programs
├── Initiatives
├── Goals
├── KPIs
├── Risks
├── Decisions
├── Signals
├── Executive summaries
└── Cross-workspace views
```

**Current Reality:** Personal portfolio with skills, projects, timeline, contact form.

**Decision:** 
> **MERGE into `apps/marketing`** as `/portfolio` route. This is a public showcase, not the executive experience. The canonical executive portfolio experience doesn't exist yet and would need to be built as a projection client in the future.

**Target:**
- Move `apps/portfolio/` → `apps/marketing/app/portfolio/`
- Update navigation to include portfolio link
- Remove standalone `apps/portfolio` app

---

### 📁 `apps/docs/`

**Current State:**
- Package: `@integratewise/docs`
- TS Files: 19
- Next.js 15
- Dependencies: `@integratewise/ui`, `@integratewise/sdk`, `@integratewise/types`

**Classification:** ✅ **CANONICAL** (with minor cleanup)

**Issues Found:**
- ⚠️ 7 occurrences of "Spine"
- ⚠️ 1 occurrence of "Auth"
- ⚠️ 2 occurrences of "Gateway"
- ⚠️ 2 occurrences of "Twin"
- ⚠️ 1 occurrence of "Connector"
- ⚠️ 6 occurrences of "MCP"
- ✅ 0 direct DB calls

**File Analysis:**
```
apps/docs/
├── app/
│   ├── (docs)/layout.tsx    # Docs layout
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Docs homepage
├── components/
│   ├── ecosystem/ecosystem-shell.tsx
│   ├── footer.tsx
│   ├── media/CloudinaryImage.tsx
│   └── navbar.tsx
├── lib/
│   ├── cms.ts               # ⚠️ CMS functionality!
│   └── utils.ts
└── public/
```

**Key Finding:** `apps/docs/lib/cms.ts` suggests CMS functionality exists here.

**Target State:**
- ✅ Documentation only (no runtime execution)
- ✅ Uses shared contracts for any dynamic content
- ⚠️ CMS functionality needs extraction

**Actions Required:**

| # | Action | File/Location | Risk | Priority |
|---|--------|---------------|------|----------|
| 1 | Audit `lib/cms.ts` | `apps/docs/lib/cms.ts` | Medium | High |
| 2 | Extract CMS to `apps/cms` or keep in docs | Decision needed | Medium | High |
| 3 | Remove runtime references | `apps/docs/components/` | Low | Medium |

**Decision:** 
> **KEEP** as documentation app, but **EXTRACT** CMS functionality to a separate decision point.

---

### 📁 `apps/one-access/`

**Current State:**
- Package: `@integratewise/one-access`
- TS Files: 18
- Next.js 14
- Dependencies: `@integratewise/contracts`, `@integratewise/spine-schema`, `@integratewise/kernel`

**Classification:** ✅ **CANONICAL**

**Issues Found:**
- ✅ 0 occurrences of "Workbench"
- ⚠️ 3 occurrences of "Spine" (likely contract imports)
- ⚠️ 5 occurrences of "Auth" (expected)
- ⚠️ 5 occurrences of "Gateway" (likely contract usage)
- ✅ 0 direct DB calls
- ⚠️ 11 occurrences of "Connector" (likely contract usage)
- ✅ 0 occurrences of "Twin"
- ✅ 0 occurrences of "MCP"

**Target State:**
- ✅ Identity/entry boundary
- ✅ Authentication, signup, SSO, tenant selection
- ✅ No workbench/runtime code

**Actions Required:**

| # | Action | File/Location | Risk | Priority |
|---|--------|---------------|------|----------|
| 1 | Consolidate `apps/auth` into this | Merge auth routes | Medium | High |
| 2 | Consolidate `apps/activation` into this | Merge activation routes | Medium | High |
| 3 | Verify no runtime code | All files | Low | Medium |

**Decision:** 
> **CANONICAL - KEEP and CONSOLIDATE** auth/activation into this app.

---

### 📁 `apps/auth/`

**Current State:**
- Package: `@integratewise/one-access-auth`
- TS Files: 13
- Next.js

**Classification:** ❌ **DUPLICATE**

**Issues Found:**
- ✅ 0 occurrences of "Workbench"
- ✅ 0 occurrences of "Spine"
- ⚠️ 5 occurrences of "Auth" (expected)
- ✅ 0 occurrences of "Gateway"
- ✅ 0 direct DB calls
- ⚠️ 6 occurrences of "Connector"
- ✅ 0 occurrences of "Twin"
- ⚠️ 1 occurrence of "MCP"

**File Analysis:**
```
apps/auth/
├── app/
│   ├── activity/page.tsx
│   ├── clients/page.tsx
│   ├── consent/page.tsx
│   ├── grants/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   ├── providers/page.tsx
│   └── sessions/page.tsx
└── components/
    ├── auth-shell.tsx
    └── sign-in-flow.tsx
```

**Assessment:** This appears to be **identity administration pages**, not user-facing auth. The pages like `activity`, `clients`, `grants`, `sessions` suggest this is more of a **console** than auth.

**Comparison with `apps/one-access-console`:**
```
apps/one-access-console/
├── app/
│   ├── activity/page.tsx      # Same!
│   ├── capabilities/page.tsx
│   ├── connections/page.tsx
│   ├── consent/page.tsx       # Same!
│   ├── discovery/page.tsx
│   ├── grants/page.tsx        # Same!
│   ├── hosts/page.tsx
│   ├── layout.tsx
│   ├── marketplace/page.tsx
│   ├── matrices/page.tsx
│   └── page.tsx
└── components/
    ├── connector-shell.tsx
    ├── marketplace.tsx
    └── subpage.tsx
```

**Key Finding:** `apps/auth` and `apps/one-access-console` have **overlapping pages** (`activity`, `consent`, `grants`).

**Decision:** 
> **DUPLICATE - MERGE into `apps/one-access-console`**. The `apps/auth` app appears to be a partial/old version of the identity console.

---

### 📁 `apps/activation/`

**Current State:**
- Package: `@integratewise/one-access-activation`
- TS Files: 7
- Next.js

**Classification:** ❌ **DUPLICATE**

**Issues Found:**
- ✅ 0 occurrences of "Workbench"
- ⚠️ 3 occurrences of "Spine"
- ✅ 0 occurrences of "Auth"
- ✅ 0 occurrences of "Gateway"
- ✅ 0 direct DB calls
- ⚠️ 12 occurrences of "Connector"
- ⚠️ 1 occurrence of "Twin"
- ⚠️ 1 occurrence of "MCP"

**File Analysis:**
```
apps/activation/
├── app/
│   ├── complete/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── readiness/page.tsx
└── components/
    ├── activation-shell.tsx
    └── journey.tsx
```

**Assessment:** This is clearly **onboarding/activation flow** - `complete`, `readiness`, `journey` pages.

**Decision:** 
> **DUPLICATE - MERGE into `apps/one-access`**. Activation flows belong in the identity/entry app.

---

### 📁 `apps/connector/`

**Current State:**
- Package: `@integratewise/one-access-connector` ⚠️ **WRONG NAME**
- TS Files: 15
- Next.js 16
- Dependencies: `@integratewise/one-access-ui`

**Classification:** 🏷️ **NEEDS_RENAME**

**Issues Found:**
- ⚠️ 1 occurrence of "Workbench"
- ✅ 0 occurrences of "Spine"
- ✅ 0 occurrences of "Auth"
- ✅ 0 occurrences of "Gateway"
- ✅ 0 direct DB calls
- ✅ 0 occurrences of "Twin"
- ⚠️ 76 occurrences of "Connector" (expected)
- ⚠️ 34 occurrences of "MCP" (expected for connector management)

**File Analysis:**
```
apps/connector/
├── app/
│   ├── activity/page.tsx
│   ├── capabilities/page.tsx
│   ├── connections/page.tsx
│   ├── discovery/page.tsx
│   ├── grants/page.tsx
│   ├── hosts/page.tsx
│   ├── layout.tsx
│   ├── marketplace/page.tsx
│   ├── matrices/page.tsx
│   └── page.tsx
└── components/
    ├── connector-shell.tsx
    ├── marketplace.tsx
    └── subpage.tsx
```

**Comparison with `apps/one-access-console`:**
- `apps/connector` has: `capabilities`, `connections`, `discovery`, `marketplace`, `matrices`, `hosts`
- `apps/one-access-console` has: `capabilities`, `connections`, `discovery`, `marketplace`, `matrices`, `hosts`

**Key Finding:** `apps/connector` and `apps/one-access-console` are **nearly identical**!

**Assessment:** 
- Package name `@integratewise/one-access-connector` is wrong - should be `@integratewise/connector`
- This appears to be **connector management UI**, not identity-related
- It's a **duplicate** of `apps/one-access-console` with connector focus

**Decision:** 
> **NEEDS_RENAME + CONSOLIDATE**. Two options:
> 1. **Rename to `@integratewise/connector`** and keep as separate connector management UI
> 2. **Merge into `apps/platform-console`** since connector management is platform-level

**Recommendation:** Option 1 - Rename and keep separate. Connector management is a distinct concern from platform operations.

---

### 📁 `apps/mcp-servers/`

**Current State:**
- Package: N/A (Cloudflare Workers project)
- TS Files: 8
- Configuration: `wrangler.toml`

**Classification:** ✅ **CANONICAL**

**Issues Found:**
- ✅ 0 occurrences of "Workbench"
- ✅ 0 occurrences of "Spine"
- ✅ 0 occurrences of "Auth"
- ✅ 0 occurrences of "Gateway"
- ✅ 0 direct DB calls
- ✅ 0 occurrences of "Twin"
- ⚠️ 43 occurrences of "MCP" (expected)
- ✅ No TSX files (machine-facing only)

**File Analysis:**
```
apps/mcp-servers/
├── src/
│   ├── index.ts
│   └── middleware/
│       ├── auth.ts
│       ├── cors.ts
│       ├── error-handler.ts
│       ├── index.ts
│       ├── logging.ts
│       ├── rate-limit.ts
│       └── validation.ts
└── wrangler.toml
```

**Assessment:** This is a **Cloudflare Workers project** for MCP protocol exposure.

**Decision:** 
> **CANONICAL - KEEP**. This is correctly structured as machine-facing MCP surfaces.

**Actions Required:**
| # | Action | Risk | Priority |
|---|--------|------|----------|
| 1 | Verify no UI code (TSX/JSX) | None | Low |
| 2 | Verify Cloudflare Workers deployment | None | Low |

---

### 📁 `apps/mobile/`

**Current State:**
- Package: `@integratewise/mobile`
- TS Files: 8
- Expo/React Native
- Dependencies: `@supabase/supabase-js` ⚠️ **DIRECT DB ACCESS**

**Classification:** ✅ **CANONICAL** (with critical fix)

**Issues Found:**
- ✅ 0 occurrences of "Workbench"
- ✅ 0 occurrences of "Spine"
- ✅ 0 occurrences of "Auth"
- ⚠️ 3 occurrences of "Gateway"
- ❌ **10 occurrences of direct DB calls**
- ✅ 0 occurrences of "Twin"
- ⚠️ 36 occurrences of "Connector"
- ✅ 0 occurrences of "MCP"

**File Analysis:**
```
apps/mobile/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── playbook.tsx
│   ├── settings.tsx
│   └── signals.tsx
├── lib/
│   ├── api-client.ts
│   ├── supabase-provider.tsx  # ❌ DIRECT SUPABASE
│   └── theme.ts
└── package.json
```

**Critical Issue:** `apps/mobile/lib/supabase-provider.tsx` uses `@supabase/supabase-js` directly.

**Decision:** 
> **CANONICAL - KEEP but FIX direct DB access**. Mobile client should use Gateway contracts, not direct Supabase.

**Actions Required:**
| # | Action | File | Risk | Priority |
|---|--------|------|------|----------|
| 1 | Replace Supabase with Gateway SDK | `supabase-provider.tsx` | **HIGH** | **CRITICAL** |
| 2 | Update all API calls to use Gateway | `api-client.ts` | High | Critical |
| 3 | Verify no other direct provider calls | All files | High | Critical |

---

### 📁 `apps/desktop/`

**Current State:**
- Package: `@integratewise/desktop`
- TS Files: 3
- Electron
- Dependencies: `@supabase/supabase-js` ⚠️ **DIRECT DB ACCESS**

**Classification:** ✅ **CANONICAL** (with critical fix)

**Issues Found:**
- ✅ 0 occurrences of all patterns (too few files for meaningful analysis)
- ❌ Uses `@supabase/supabase-js` in dependencies

**File Analysis:**
```
apps/desktop/
├── src/
│   ├── main/index.ts
│   └── preload/index.ts
├── package.json
└── electron.vite.config.ts
```

**Assessment:** Electron app with Supabase dependency.

**Decision:** 
> **CANONICAL - KEEP but FIX direct DB access**. Desktop client should use Gateway, not direct Supabase.

**Actions Required:**
| # | Action | File | Risk | Priority |
|---|--------|------|------|----------|
| 1 | Remove `@supabase/supabase-js` dependency | `package.json` | **HIGH** | **CRITICAL** |
| 2 | Use Gateway SDK for all data access | `src/**/*.ts` | High | Critical |

---

### 📁 `apps/platform/`

**Current State:**
- Package: `@integratewise/platform`
- TS Files: 108
- Next.js 16
- Dependencies: `@integratewise/config`, `@integratewise/connectors`, `@integratewise/omni-router`, `@integratewise/projection-contracts`

**Classification:** ✅ **CANONICAL** (with cleanup)

**Issues Found:**
- ⚠️ 18 occurrences of "Workbench"
- ⚠️ 244 occurrences of "Spine"
- ⚠️ 126 occurrences of "Auth"
- ⚠️ 77 occurrences of "Gateway"
- ❌ **9 occurrences of direct DB calls**
- ⚠️ 142 occurrences of "Twin"
- ⚠️ 585 occurrences of "Connector"
- ⚠️ 394 occurrences of "MCP"

**File Analysis:**
```
apps/platform/
├── app/
│   ├── architecture/page.tsx
│   ├── (shell)/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── tailadmin-architecture/page.tsx
├── components/
│   ├── admin/ (admin components)
│   ├── approvals/
│   ├── brand-logo.tsx
│   ├── configuration/
│   ├── connectors/
│   ├── governance/
│   ├── home/
│   └── shell/
├── hooks/
│   ├── use-projections.ts
│   ├── useConnectorProjections.ts
│   └── use-discovery.ts
└── lib/
    ├── admin-data.ts
    ├── connector-projections.ts
    ├── data.ts
    ├── hooks/
    │   ├── use-profile-routing.ts
    │   └── useServices.ts
    └── server/
        ├── api-keys.ts
        ├── session.ts
        └── store.ts
```

**Assessment:** This appears to be a **platform administration UI** with extensive connector, projection, and governance management. The high counts are expected for a platform-level app.

**Critical Issue:** 9 direct DB calls found.

**Decision:** 
> **CANONICAL - KEEP but FIX direct DB access**. This is the platform runtime composition UI, but it should use Gateway/contracts, not direct DB.

**Actions Required:**
| # | Action | Risk | Priority |
|---|--------|------|----------|
| 1 | Remove direct DB calls | All files | **HIGH** | **CRITICAL** |
| 2 | Verify it's backend UI only (no runtime execution) | All files | Medium | High |
| 3 | Ensure uses contracts, not raw implementation | All files | Medium | High |

---

### 📁 `apps/platform-console/`

**Current State:**
- Package: `@integratewise/platform-console`
- TS Files: 9
- Next.js 16

**Classification:** ✅ **CANONICAL**

**Issues Found:**
- ⚠️ 1 occurrence of "Workbench"
- ⚠️ 2 occurrences of "Spine"
- ✅ 0 occurrences of "Auth"
- ⚠️ 1 occurrence of "Gateway"
- ✅ 0 direct DB calls
- ⚠️ 1 occurrence of "Twin"
- ⚠️ 26 occurrences of "Connector"
- ⚠️ 9 occurrences of "MCP"

**File Analysis:**
```
apps/platform-console/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── components/
│       ├── header.tsx
│       ├── layout.tsx
│       ├── sidebar.tsx
│       └── ui.tsx
└── package.json
```

**Assessment:** This is a **minimal platform console** - likely the operator control plane shell.

**Decision:** 
> **CANONICAL - KEEP**. This appears to be correctly structured as the operator control plane.

**Note:** The low file count suggests this might be a **shell only** that delegates to other services.

---

### 📁 `apps/one-access-console/`

**Current State:**
- Package: `@integratewise/one-access-console`
- TS Files: 15
- Next.js 16
- Dependencies: `@integratewise/one-access-ui`

**Classification:** ✅ **CANONICAL**

**Issues Found:**
- ⚠️ 1 occurrence of "Workbench"
- ✅ 0 occurrences of "Spine"
- ✅ 0 occurrences of "Auth"
- ✅ 0 occurrences of "Gateway"
- ✅ 0 direct DB calls
- ✅ 0 occurrences of "Twin"
- ⚠️ 76 occurrences of "Connector"
- ⚠️ 34 occurrences of "MCP"

**File Analysis:**
```
apps/one-access-console/
├── app/
│   ├── activity/page.tsx
│   ├── capabilities/page.tsx
│   ├── connections/page.tsx
│   ├── consent/page.tsx
│   ├── discovery/page.tsx
│   ├── grants/page.tsx
│   ├── hosts/page.tsx
│   ├── layout.tsx
│   ├── marketplace/page.tsx
│   ├── matrices/page.tsx
│   └── page.tsx
└── components/
    ├── connector-shell.tsx
    ├── marketplace.tsx
    └── subpage.tsx
```

**Assessment:** Identity/access control plane with connector management pages.

**Decision:** 
> **CANONICAL - KEEP**. This is the identity control plane.

**Note:** Overlaps with `apps/auth` (which should be merged in) and `apps/connector` (which is a duplicate).

---

### 📁 `apps/workspace/`

**Current State:**
- Package: `@integratewise/workspace`
- TS Files: ~5
- Next.js

**Classification:** ⚠️ **LEGACY**

**File Analysis:**
```
apps/workspace/
├── src/
│   └── app/
│       ├── layout.tsx
│       └── page.tsx
└── package.json
```

**Assessment:** Minimal app with just layout and page - likely a **legacy stub** or **duplicate** of `apps/web`.

**Decision:** 
> **LEGACY - DELETE**. This appears to be a duplicate/old version of the web app.

---

## Cross-App Analysis

### Duplication Matrix

| Pattern | apps/marketing | apps/portfolio | apps/docs | apps/one-access | apps/auth | apps/activation | apps/connector | apps/one-access-console | apps/platform | apps/platform-console | apps/mobile | apps/desktop | apps/mcp-servers | apps/web |
|---------|:--------------:|:--------------:|:----------:|:----------------:|:---------:|:---------------:|:--------------:|:-------------------:|:------------:|:------------------:|:----------:|:-----------:|:---------------:|:--------:|
| Workbench | ❌ 52 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ⚠️ 1 | ⚠️ 1 | ⚠️ 18 | ⚠️ 1 | ✅ 0 | ✅ 0 | ✅ 0 | ❌ 402 |
| Spine | ❌ 303 | ✅ 0 | ⚠️ 7 | ⚠️ 3 | ✅ 0 | ⚠️ 3 | ✅ 0 | ✅ 0 | ❌ 244 | ⚠️ 2 | ✅ 0 | ✅ 0 | ✅ 0 | ❌ 1850 |
| Auth | ⚠️ 6 | ✅ 0 | ⚠️ 1 | ⚠️ 5 | ⚠️ 5 | ✅ 0 | ✅ 0 | ✅ 0 | ❌ 126 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ❌ 719 |
| Gateway | ⚠️ 1 | ✅ 0 | ⚠️ 2 | ⚠️ 5 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ⚠️ 77 | ⚠️ 1 | ⚠️ 3 | ✅ 0 | ✅ 0 | ⚠️ 342 |
| DirectDB | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ✅ 0 | ❌ 9 | ✅ 0 | ❌ 10 | ❌ 1+ | ✅ 0 | ❌ 453 |
| Twin | ❌ 16 | ✅ 0 | ⚠️ 2 | ✅ 0 | ✅ 0 | ⚠️ 1 | ✅ 0 | ✅ 0 | ❌ 142 | ⚠️ 1 | ✅ 0 | ✅ 0 | ✅ 0 | ❌ 1596 |
| Connector | ⚠️ 12 | ✅ 0 | ⚠️ 1 | ⚠️ 11 | ⚠️ 6 | ⚠️ 12 | ❌ 76 | ❌ 76 | ❌ 585 | ⚠️ 26 | ⚠️ 36 | ✅ 0 | ✅ 0 | ❌ 1554 |
| MCP | ⚠️ 5 | ✅ 0 | ⚠️ 6 | ✅ 0 | ⚠️ 1 | ⚠️ 1 | ⚠️ 34 | ⚠️ 34 | ❌ 394 | ⚠️ 9 | ✅ 0 | ✅ 0 | ❌ 43 | ❌ 343 |

**Key:** ✅ = Good, ⚠️ = Review, ❌ = Problem

### Critical Issues

1. **Direct DB Access** (Violates canonical boundary)
   - `apps/mobile`: 10 occurrences
   - `apps/platform`: 9 occurrences
   - `apps/web`: 453 occurrences (Prompt 1 to fix)
   - **Action:** All must use Gateway, never direct DB

2. **Workbench in Marketing** (52 occurrences)
   - `apps/marketing` should NOT have workbench code
   - **Action:** Clean up imports/shared code

3. **Duplicate Apps**
   - `apps/auth` ↔ `apps/one-access-console`: Overlapping pages
   - `apps/connector` ↔ `apps/one-access-console`: Nearly identical
   - **Action:** Consolidate duplicates

4. **Wrong Package Names**
   - `apps/connector`: `@integratewise/one-access-connector` → `@integratewise/connector`
   - **Action:** Rename package

---

## Action Priority Matrix

### 🔴 CRITICAL (Must Fix Before Any Other Work)

| # | Action | Apps | Risk | ETA |
|---|--------|------|------|-----|
| 1 | Remove direct DB calls from `apps/mobile` | mobile | HIGH | 1 day |
| 2 | Remove direct DB calls from `apps/desktop` | desktop | HIGH | 1 day |
| 3 | Remove direct DB calls from `apps/platform` | platform | HIGH | 2 days |
| 4 | Clean workbench references from `apps/marketing` | marketing | Medium | 2 days |

### 🟡 HIGH (Blockers for Other Work)

| # | Action | Apps | Risk | ETA |
|---|--------|------|------|-----|
| 5 | Merge `apps/auth` into `apps/one-access-console` | auth, one-access-console | Medium | 3 days |
| 6 | Merge `apps/activation` into `apps/one-access` | activation, one-access | Medium | 2 days |
| 7 | Decide on `apps/connector` (rename vs merge) | connector, one-access-console | Medium | 1 day |
| 8 | Decide on `apps/portfolio` (merge vs transform) | portfolio, marketing | Medium | 1 day |

### 🟢 MEDIUM (Should Fix)

| # | Action | Apps | Risk | ETA |
|---|--------|------|------|-----|
| 9 | Rename `apps/connector` package | connector | Low | 1 hour |
| 10 | Extract CMS from `apps/docs` | docs | Medium | 2 days |
| 11 | Delete `apps/workspace` | workspace | Low | 1 hour |
| 12 | Verify `apps/mcp-servers` is machine-facing only | mcp-servers | Low | 1 day |

### 🔵 LOW (Nice to Have)

| # | Action | Apps | Risk | ETA |
|---|--------|------|------|-----|
| 13 | Verify all apps use Gateway SDK | all | Low | Ongoing |
| 14 | Extract shared shells to packages | all | Low | 1 week |
| 15 | Create `packages/blocks` | new | Low | 1 week |

---

## Decision Log

### Decision 1: `apps/portfolio`
**Question:** Should `apps/portfolio` be transformed into executive experience or merged into marketing?

**Analysis:**
- Current: Personal portfolio showcase (skills, projects, timeline)
- Canonical: Executive/portfolio experience (organizations, KPIs, cross-workspace views)
- These are fundamentally different

**Decision:** ⚠️ **MERGE into `apps/marketing`** as `/portfolio` route.

**Rationale:**
- Current `apps/portfolio` is a public showcase, not the canonical executive experience
- Building the canonical executive experience would require significant new development
- The public portfolio belongs with other public content in marketing

**Action:** Move `apps/portfolio/` → `apps/marketing/app/portfolio/`

**Status:** 🔍 **PENDING** - Needs user confirmation

---

### Decision 2: `apps/auth` and `apps/activation`
**Question:** Where should identity flows live?

**Analysis:**
- `apps/one-access`: Main identity app (signin, signup, SSO)
- `apps/auth`: Identity administration pages (activity, clients, grants, sessions, consent)
- `apps/activation`: Onboarding/activation flow (complete, readiness, journey)
- `apps/one-access-console`: Identity control plane (overlaps with auth)

**Decision:** ✅ **CONSOLIDATE**

**Actions:**
1. Merge `apps/auth` → `apps/one-access-console` (admin pages)
2. Merge `apps/activation` → `apps/one-access` (user flows)
3. Delete both `apps/auth` and `apps/activation` as standalone apps

**Status:** ✅ **APPROVED**

---

### Decision 3: `apps/connector`
**Question:** Should `apps/connector` be renamed and kept separate, or merged?

**Analysis:**
- Current package name: `@integratewise/one-access-connector` (wrong)
- Functionality: Connector management UI
- Overlap: Nearly identical to `apps/one-access-console`

**Decision:** 🏷️ **RENAME and KEEP SEPARATE**

**Rationale:**
- Connector management is a distinct concern from identity management
- The overlap with `apps/one-access-console` suggests they should be merged, but connector management is also platform-level
- Best option: Rename to `@integratewise/connector` and keep as separate app

**Action:**
1. Rename package to `@integratewise/connector`
2. Update all imports
3. Verify it's UI only (no runtime)

**Status:** 🏷️ **PENDING** - Package rename

---

### Decision 4: CMS Functionality
**Question:** Where should CMS/content authoring live?

**Analysis:**
- `apps/docs/lib/cms.ts` exists
- WebsiteManager in `apps/web` uses direct Supabase (needs refactor)
- No dedicated `apps/cms` exists

**Decision:** 🎭 **DEFER**

**Rationale:**
- CMS audit is complex and should be a separate work item
- First fix the direct DB issues in existing apps
- Then determine if CMS needs its own app or can live in existing apps

**Action:**
1. Audit WebsiteManager in `apps/web` (Prompt 1 responsibility)
2. Audit `apps/docs/lib/cms.ts` (Prompt 2 responsibility)
3. Decide on `apps/cms` vs integrated approach

**Status:** ⏳ **DEFERRED** to Phase 2

---

### Decision 5: Direct DB Access
**Question:** How to handle direct DB access violations?

**Analysis:**
- `apps/mobile`: Uses `@supabase/supabase-js` directly
- `apps/desktop`: Uses `@supabase/supabase-js` directly
- `apps/platform`: Has 9 direct DB calls

**Decision:** 🚨 **CRITICAL - FIX IMMEDIATELY**

**Rationale:** This violates the canonical boundary "Browser → Gateway → Platform".

**Action:**
1. Replace all direct DB calls with Gateway SDK
2. Remove `@supabase/supabase-js` from mobile/desktop dependencies
3. Verify all browser code uses Gateway only

**Status:** 🔴 **CRITICAL**

---

## Target Topology

After all actions:

```
apps/
├── marketing/              # ✅ Public marketing + portfolio (merged)
│   ├── app/
│   │   ├── (integratewise)/
│   │   ├── (spineworkspace)/
│   │   ├── (solutions)/
│   │   ├── portfolio/       # Moved from apps/portfolio
│   │   └── [...slug]/
│   └── config/
│
├── web/                    # ⏸️ PROMPT 1 - Do not touch
│
├── one-access/             # ✅ Identity + activation (merged)
│   ├── app/                # User auth flows
│   └── src/
│
├── one-access-console/     # ✅ Identity control plane + auth admin (merged)
│   ├── app/                # Admin pages (from auth + one-access-console)
│   └── components/
│
├── platform/               # ✅ Backend runtime composition
│   └── app/                # Platform UI (direct DB calls fixed)
│
├── platform-console/       # ✅ Platform operator control plane
│   └── src/
│
├── connector/              # ✅ Connector management UI (renamed)
│   └── app/
│
├── mcp-servers/            # ✅ Machine-facing MCP surfaces
│   └── src/
│
├── mobile/                 # ✅ Mobile client (DB calls fixed)
│   └── app/
│
└── desktop/                # ✅ Desktop client (DB calls fixed)
    └── src/

# DELETED:
# ├── auth/                 # ❌ Merged into one-access-console
# ├── activation/            # ❌ Merged into one-access
# └── workspace/             # ❌ Legacy
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Breaking changes in merged apps | Medium | High | Test thoroughly, maintain backward compatibility |
| Direct DB access not fully removed | Low | Critical | Automated scanning, code review |
| Package rename breaks imports | Medium | Medium | Update all imports, verify build |
| Portfolio merge loses functionality | Low | Medium | Preserve all routes, test redirect |
| Duplicate code not fully eliminated | Medium | Medium | Automated duplication detection |

---

## Next Steps

1. **User Confirmation Needed:**
   - [ ] Decision on `apps/portfolio` (merge into marketing?)
   - [ ] Decision on `apps/connector` (rename only?)
   - [ ] Priority of direct DB fixes

2. **Immediate Actions (Can Start Now):**
   - [ ] Fix direct DB calls in `apps/mobile`
   - [ ] Fix direct DB calls in `apps/desktop`
   - [ ] Fix direct DB calls in `apps/platform`
   - [ ] Clean workbench references from `apps/marketing`

3. **After Confirmation:**
   - [ ] Merge `apps/auth` → `apps/one-access-console`
   - [ ] Merge `apps/activation` → `apps/one-access`
   - [ ] Rename `apps/connector` package
   - [ ] Merge `apps/portfolio` → `apps/marketing` (if approved)
   - [ ] Delete `apps/workspace`

---

**Report Status:** ✅ Complete  
**Last Updated:** $(date)  
**Next Review:** After user confirmation on decisions
