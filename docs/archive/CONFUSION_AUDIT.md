# Architecture Confusion Audit - Main App

**Date:** March 25, 2026  
**Scope:** apps/web/src/components/

---

## 🔴 Critical Issues

### 1. Duplicate Folder Structures (Parallel Universes)

There are **TWO** parallel structures for domain/department components:

```
❌ Confusing:
components/
├── marketing/              ← Top-level marketing
├── sales/                  ← Top-level sales  
├── website/                ← Top-level website
├── business-ops/           ← Top-level business-ops
│
└── domains/
    ├── marketing/          ← Also marketing
    ├── sales/              ← Also sales
    ├── bizops/             ← Also business-ops (different name!)
    └── ...
```

**Duplicates Found:**
| File | Top-level | Under domains/ | Lines |
|------|-----------|----------------|-------|
| marketing/dashboard.tsx | ✅ (265) | ✅ (247) | Similar but different |
| marketing/shell.tsx | ❌ | ✅ | Only in domains/ |
| sales/dashboard.tsx | ✅ (268) | ✅ (246) | Similar but different |
| sales/shell.tsx | ❌ | ✅ | Only in domains/ |

**Problem:** Which one is the "real" source of truth?

---

### 2. Mixed Concerns: Marketing Components in App

```
components/marketing/
├── dashboard.tsx           # In-app marketing dashboard
├── forms.tsx               # Has "landing-page" type ← Confusing!
├── campaigns.tsx           # Campaign management
├── email-studio.tsx        # Email builder
├── social.tsx              # Social media
└── attribution.tsx         # Attribution tracking
```

**Confusion:** `forms.tsx` has a `landing-page` form type:
```typescript
type: "lead-gen" | "contact" | "feedback" | "registration" | "landing-page";
// ...
{ name: "Integration Solutions Landing", type: "landing-page", ... }
```

This suggests **marketing site concerns bleeding into the app**.

---

### 3. Website Components in App

```
components/website/
├── pages.tsx               # Has "Landing" template references
├── dashboard.tsx
├── posts.tsx
├── analytics.tsx
└── seo.tsx
```

**Confusion:** Website management inside the main app? Should this be:
- Part of a separate CMS?
- In the marketing site repo?
- Or is this for in-app content management?

---

### 4. Business-Ops Ambiguity

```
components/business-ops/    ← Top-level
components/domains/bizops/  ← Under domains (different spelling!)
```

**Problem:** Inconsistent naming (`business-ops` vs `bizops`).

---

### 5. Sales Components Duplication

```
components/sales/           ← Top-level sales
components/domains/sales/   ← Under domains
```

Both have `dashboard.tsx` with similar but different implementations.

---

## 🟡 Naming Inconsistencies

| Folder | In domains/ | Notes |
|--------|-------------|-------|
| business-ops | bizops | Different spelling |
| sales | sales | ✅ Consistent |
| marketing | marketing | ✅ Consistent |
| — | account-success | Only in domains/ |
| — | finance | Only in domains/ |
| — | it-admin | Only in domains/ |
| — | personal | Only in domains/ |

---

## 🟢 Recommended Cleanup

### Option A: Consolidate to domains/

```
components/
├── domains/                # Single source of truth
│   ├── marketing/
│   ├── sales/
│   ├── bizops/            # Rename to business-ops
│   └── ...
│
# DELETE:
# - components/marketing/
# - components/sales/
# - components/business-ops/
```

### Option B: Delete domains/, keep top-level

```
components/
├── marketing/              # Keep top-level
├── sales/
├── business-ops/
│
# DELETE:
# - components/domains/
```

### Option C: Clear separation

```
components/
├── domains/                # Department-specific shells/dashboards
│   ├── marketing/
│   ├── sales/
│   └── ...
│
├── features/               # Feature-specific components
│   ├── marketing-tools/    # Rename from marketing/
│   ├── website-builder/    # Rename from website/
│   └── sales-tools/        # Rename from sales/
```

---

## 📋 Action Items

1. **Decide architecture**: domains/ vs top-level vs features/
2. **Merge/delete duplicates**: Choose one dashboard.tsx per domain
3. **Rename bizops**: Consistent with business-ops
4. **Clarify marketing forms**: Remove "landing-page" references or clarify purpose
5. **Clarify website components**: Are these for in-app CMS or misplaced?

---

## 🎯 Quick Wins

```bash
# 1. Check which marketing/dashboard.tsx is actually used
grep -r "from.*marketing/dashboard" --include="*.tsx" .

# 2. Check which sales/dashboard.tsx is actually used
grep -r "from.*sales/dashboard" --include="*.tsx" .

# 3. If one isn't imported, delete it
```
