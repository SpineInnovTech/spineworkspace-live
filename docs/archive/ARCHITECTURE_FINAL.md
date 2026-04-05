# Final Architecture - Same Repo, Different Deploys

**Date:** March 25, 2026

---

## 🌐 Domains (Same Repo)

| Domain | App | Purpose |
|--------|-----|---------|
| `integratewise.ai` | **SEPARATE REPO** | Marketing (hook, waitlist) |
| `landing.integratewise.ai` | `apps/landing/` | Post-auth landing/dashboard |
| `app.integratewise.ai` | `apps/web/` | Main workspace |

---

## 📁 Repo Structure

```
integratewise-live/
│
├── apps/
│   ├── landing/                 # Deploys to: landing.integratewise.ai
│   │   ├── src/
│   │   │   ├── LandingApp.tsx   # Post-auth landing page
│   │   │   ├── PersonalLanding.tsx
│   │   │   ├── WorkLanding.tsx
│   │   │   └── BusinessLanding.tsx
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   ├── web/                     # Deploys to: app.integratewise.ai
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── l0/onboarding/
│   │   │   │   ├── l1/shell/
│   │   │   │   ├── l1/workspace/
│   │   │   │   ├── l2/cognitive/
│   │   │   │   └── domains/     # 12 dept shells
│   │   │   ├── App.tsx
│   │   │   └── routes.tsx
│   │   └── package.json
│   │
│   ├── desktop/
│   └── mobile/
│
├── packages/                    # Shared between apps
│   ├── types/
│   ├── api/
│   ├── ui/
│   └── ...
│
└── services/                    # Cloudflare Workers
```

---

## 🔄 User Flow

```
integratewise.ai (marketing - SEPARATE REPO)
    ↓ Click "Sign In"
Auth (Supabase/Clerk)
    ↓
landing.integratewise.ai (apps/landing/)
    ├── Personal user → Personal dashboard
    ├── Work user → Department preview
    └── Business user → Multi-dept selector
    ↓ Click into workspace
app.integratewise.ai (apps/web/)
    └── Full workspace (sales, marketing, etc.)
```

---

## 📦 Apps/landing/ Structure

```
apps/landing/
src/
├── components/
│   ├── PersonalLanding.tsx      # Personal user home
│   ├── WorkLanding.tsx          # Single dept preview
│   ├── BusinessLanding.tsx      # Multi-dept dashboard
│   └── shared/
│       ├── NavHeader.tsx
│       ├── DeptCard.tsx
│       └── ActivityFeed.tsx
├── hooks/
│   └── useUserContext.ts        # useCase, departments
├── lib/
│   └── api.ts                   # Fetch user data
├── App.tsx
├── main.tsx
└── index.css
```

**Lightweight** - No L1/L2, just dashboard cards and navigation.

---

## 📦 Apps/web/ Structure (Cleaned)

```
apps/web/src/
components/
├── l0/onboarding/               # Minimal onboarding
├── l1/
│   ├── shell/
│   ├── workspace/
│   └── module-content.tsx
├── l2/cognitive/                # Full cognitive layer
└── domains/                     # 12 dept shells
    ├── account-success.tsx
    ├── sales.tsx
    ├── marketing.tsx
    └── ... (9 more)
```

**Full workspace** - L1 + L2 + department shells.

---

## 🔗 Shared Packages

Both `apps/landing/` and `apps/web/` share:
- `packages/types/` - TypeScript types
- `packages/api/` - API clients
- `packages/ui/` - UI components
- `packages/supabase/` - Auth

---

## ✅ Benefits

| Landing (apps/landing/) | App (apps/web/) |
|------------------------|-----------------|
| Lightweight | Full-featured |
| Fast load | Rich workspace |
| Simple routing | Complex routing |
| No L1/L2 | Full L1 + L2 |
| Separate deploy | Separate deploy |

---

## 🎯 Next Steps

1. Create `apps/landing/` from scratch or from archived landing components
2. Clean `apps/web/` - remove landing, keep workspace
3. Share packages between both apps
4. Deploy:
   - `landing.integratewise.ai` → apps/landing/
   - `app.integratewise.ai` → apps/web/
