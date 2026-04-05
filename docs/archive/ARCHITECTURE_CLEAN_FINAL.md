# IntegrateWise - Clean Architecture (Final)

**Date:** March 25, 2026

---

## 🌐 Domains

| Site | Domain | Purpose |
|------|--------|---------|
| **Marketing** | `integratewise.ai` | External marketing site (hook, waitlist, community) - SEPARATE REPO |
| **App** | `app.integratewise.ai` | The actual application (this repo) |

---

## 📁 App Structure (app.integratewise.ai)

```
app.integratewise.ai/
├── /              → Redirect to /app
├── /app           → LANDING PAGE (in-app home/dashboard)
│                    ├── Personal user: Personal landing
│                    ├── Work user: Department landing
│                    └── Business user: Multi-dept dashboard
├── /app/onboarding → Onboarding flow
├── /app/settings   → Settings pages
├── /app/admin      → Admin pages
├── /app/[dept]     → Department shells (/app/sales, /app/marketing, etc.)
└── /oauth/callback → OAuth handling
```

---

## 🏗️ Component Architecture

```
apps/web/src/components/
│
├── l0/                          # L0: Onboarding Layer
│   └── onboarding/
│       ├── OnboardingFlow.tsx   # useCase selection
│       └── steps/
│
├── l1/                          # L1: Workspace Layer
│   ├── shell/
│   │   ├── UnifiedShell.tsx     # Main shell - picks view by useCase
│   │   ├── MainSidebar.tsx
│   │   └── TopBar.tsx
│   │
│   ├── workspace/
│   │   └── workspace-shell-new.tsx
│   │
│   ├── landing/                 # IN-APP LANDING PAGE
│   │   ├── PersonalLanding.tsx  # For personal users
│   │   ├── WorkLanding.tsx      # For work users (single dept)
│   │   └── BusinessLanding.tsx  # For business users (multi-dept)
│   │
│   ├── personal/
│   │   └── PersonalDashboard.tsx
│   │
│   └── module-content.tsx
│
├── l2/                          # L2: Context Layer (Shared)
│   └── cognitive/
│       ├── CognitiveLayer.tsx
│       └── panels/
│
├── domains/                     # 12 Department Shells (TSX only)
│   ├── account-success.tsx      # /app/account-success
│   ├── sales.tsx                # /app/sales
│   ├── marketing.tsx            # /app/marketing
│   ├── bizops.tsx               # /app/bizops
│   ├── finance.tsx              # /app/finance
│   ├── product-engineering.tsx  # /app/product-engineering
│   ├── revops.tsx               # /app/revops
│   ├── service.tsx              # /app/service
│   ├── procurement.tsx          # /app/procurement
│   ├── it-admin.tsx             # /app/it-admin
│   ├── salesops.tsx             # /app/salesops
│   └── student-teacher.tsx      # /app/student-teacher
│
└── _archived/                   # Old folders to delete
    └── domains/*/               # Old domain subfolders
```

---

## 👤 User Flows

### Personal User (`useCase: "personal"`)
```
Login → /app (PersonalLanding) → Personal workspace
```

### Work User (`useCase: "work"`)
```
Login → /app (WorkLanding) → /app/[department] (single dept shell)
```

### Business User (`useCase: "business"`)
```
Login → /app (BusinessLanding) → Pick dept → /app/[department]
```

### Hybrid User (`useCase: "both"`)
```
Login → /app (BusinessLanding with Personal tab) → Switch between personal/depts
```

---

## 🔑 Key Separation

| External (Marketing) | Internal (App) |
|---------------------|----------------|
| `integratewise.ai` | `app.integratewise.ai` |
| Waitlist, community, SEO | Actual product workspace |
| Separate repo | This repo |
| No auth required | Auth required |

---

## 📦 Unaffected by Refactor

- `services/` - 25+ Cloudflare Workers (clean)
- `packages/` - Shared types, API, connectors (clean)
- `supabase/` - DB, edge functions (clean)
- `migrations/` - Database migrations (clean)

Only `apps/web/src/components/` is being reorganized.
