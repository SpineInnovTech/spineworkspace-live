# Domain Architecture - Final

**Date:** March 25, 2026

---

## 🌐 Domain Structure

| Domain | Purpose | Repo | Auth Required |
|--------|---------|------|---------------|
| `integratewise.ai` | Marketing site (hook, waitlist, community) | **SEPARATE** | No |
| `landing.integratewise.ai` | Post-auth landing/dashboard | **SEPARATE** | Yes |
| `app.integratewise.ai` | Main workspace (departments, work) | **THIS REPO** | Yes |

---

## 🔄 User Flow

```
User visits integratewise.ai (marketing)
    ↓
Clicks "Sign In" or "Get Started"
    ↓
Auth (login/signup)
    ↓
Redirect to landing.integratewise.ai
    ↓ (User sees landing page - Personal/Work/Business dashboard)
Clicks into workspace
    ↓
Redirect to app.integratewise.ai/sales (or dept)
    ↓
Full workspace with L1/L2
```

---

## 📦 Repository Separation

### Repo 1: integratewise-marketing
**Domain:** `integratewise.ai`
- Marketing site
- Waitlist signup
- Community links
- Blog, changelog
- **No auth required**

### Repo 2: integratewise-landing  
**Domain:** `landing.integratewise.ai`
- Post-auth landing page
- Dashboard/home for each user type:
  - Personal: Personal dashboard
  - Work: Department overview
  - Business: Multi-department selector
- Light cognitive layer (L2 optional)
- **Auth required**

### Repo 3: integratewise-live (THIS)
**Domain:** `app.integratewise.ai`
- Full workspace
- 12 department shells
- L1 shell + L2 cognitive
- Deep work views
- **Auth required**

---

## 🔗 Cross-Origin Handling

```
integratewise.ai (marketing)
    └── Links to → landing.integratewise.ai (login CTA)

landing.integratewise.ai (landing)
    └── Links to → app.integratewise.ai/[dept] (workspace)
    └── Shared auth (SSO/token)

app.integratewise.ai (workspace)
    └── Can redirect back to → landing.integratewise.ai (home)
```

---

## 🎯 This Repo (integratewise-live) Structure

```
app.integratewise.ai/
├── /              → Redirect to /app
├── /app           → Workspace (L1 + L2)
│   ├── /sales
│   ├── /marketing
│   ├── /account-success
│   └── ... (other depts)
├── /settings      → Settings
├── /admin         → Admin
└── /oauth/callback

components/
├── l0/onboarding/    # Onboarding (if needed here)
├── l1/shell/         # L1 Shell
├── l1/workspace/     # L1 Workspace
├── l2/cognitive/     # L2 Context (shared)
└── domains/          # 12 dept shells (TSX only)
```

**No landing in this repo** - Landing is at `landing.integratewise.ai`

---

## ✅ What's in THIS Repo

| Layer | Components |
|-------|------------|
| L0 | Onboarding (minimal) |
| L1 | Shell, Workspace |
| L2 | Cognitive (shared panels) |
| Domains | 12 department shells |

**Landing removed from this repo** - Lives at `landing.integratewise.ai`
