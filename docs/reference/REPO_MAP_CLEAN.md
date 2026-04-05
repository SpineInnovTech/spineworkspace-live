# IntegrateWise Live - Repository Map (Clean)

**Last Updated:** March 25, 2026
**Domain:** app.integratewise.ai (App only - Marketing separated)

---

## 📁 Root Structure

```
integratewise-live/
├── apps/                    # Applications
│   ├── web/                 # Main web app (app.integratewise.ai)
│   ├── desktop/             # Desktop app (Electron)
│   └── mobile/              # Mobile app (React Native/Expo)
├── packages/                # Shared packages
├── services/                # Cloudflare Workers
├── docs/                    # Documentation
├── migrations/              # Database migrations
├── configs/                 # Shared configurations
└── supabase/                # Supabase functions & config
```

---

## 🖥️ Apps

### apps/web/ - Main Web Application
**Domain:** app.integratewise.ai
**Stack:** Vite + React 19 + TypeScript + Tailwind v4

```
apps/web/src/
├── _archived/               # Archived (landing components)
├── api/                     # API client functions
├── brand/                   # Brand assets (logo, etc.)
├── clients/                 # External API clients
├── components/              # React components
│   ├── auth/                # Auth pages (login, signup)
│   ├── brand/               # Logo, brand elements
│   ├── connectors/          # OAuth callbacks
│   ├── marketing/           # In-app marketing (forms, etc.)
│   ├── navigation/          # Sidebar, nav
│   ├── onboarding/          # Onboarding flow
│   ├── ui/                  # UI components (shadcn)
│   ├── workspace/           # Workspace shell
│   └── ...
├── config/                  # App configuration
├── contexts/                # React contexts
├── hooks/                   # Custom hooks
├── lib/                     # Utilities
├── pages/                   # Page components
├── styles/                  # Global styles
├── types/                   # TypeScript types
└── utils/                   # Utilities (supabase, etc.)

Key Files:
├── App.tsx                  # App root
├── AppShell.tsx             # App shell with routing
├── routes.tsx               # Route definitions
└── main.tsx                 # Entry point
```

### apps/desktop/ - Desktop Application
**Stack:** Electron

```
apps/desktop/src/
├── main/                    # Main process
├── preload/                 # Preload scripts
└── renderer/                # Renderer process
```

### apps/mobile/ - Mobile Application
**Stack:** React Native / Expo

```
apps/mobile/
├── app/                     # App routes
└── lib/                     # Utilities
```

---

## 📦 Packages

```
packages/
├── accelerators/            # Integration accelerators
├── analytics/               # Analytics providers
├── api/                     # Shared API types & clients
├── config/                  # Shared configs (Tailwind, TS)
├── connector-contracts/     # Connector type definitions
├── types/                   # Shared TypeScript types
└── ui/                      # Shared UI components
```

---

## ⚡ Services (Cloudflare Workers)

```
services/
├── gateway/                 # API Gateway
├── signal-queue/            # Signal processing
├── sector-dispatcher/       # Sector dispatch
└── ...
```

---

## 🗄️ Database & Backend

```
migrations/                  # Supabase migrations
supabase/
├── functions/               # Edge functions
└── config.toml              # Supabase config
```

---

## 📝 Documentation

```
docs/
├── architecture/            # Architecture docs
│   ├── Spine/               # Spine architecture
│   └── ...
├── archive/                 # Archived docs
├── assets/                  # Doc assets
├── playbooks/               # Runbooks
├── reference/               # Reference docs
├── runbooks/                # Operational runbooks
└── ui/                      # UI specs
```

---

## 🔧 Configuration

```
configs/
├── root/                    # Root config templates
├── scripts/                 # Config scripts
└── templates/               # Package/service templates
```

---

## 🌐 Routing Structure (app.integratewise.ai)

| Route | Purpose |
|-------|---------|
| `/` | Redirects to `/app` |
| `/app/*` | Main application shell |
| `/oauth/callback/:provider` | OAuth callbacks |
| `*` | 404 |

### Inside `/app/*` (Handled by AppShell)

| Route | Purpose |
|-------|---------|
| `/app` | Workspace (or auth if no session) |
| `/app/onboarding` | Onboarding flow |
| `/app/settings/*` | Settings pages |
| `/app/admin/*` | Admin pages |
| `/app/connectors` | Connector management |
| `/app/knowledge` | Knowledge base |
| ... | ... |

---

## 🔐 Auth Flow

```
/app (no session)
    ↓
Auth Check
    ↓
Login/Signup Page
    ↓
Onboarding (if first time)
    ↓
Workspace Shell
```

---

## 📌 Key Files

| File | Purpose |
|------|---------|
| `apps/web/src/routes.tsx` | Route definitions |
| `apps/web/src/AppShell.tsx` | Main app shell |
| `apps/web/src/components/auth/auth-provider.tsx` | Auth context |
| `AGENTS.md` | Agent instructions |
| `CLAUDE.md` | Project context for Claude |

---

## 🚫 What Was Removed

- **Landing pages** → Moved to separate marketing repo
- **Marketing routes** (`/`, `/pricing`, etc.) → Now redirect to `/app`
- **Landing components** → Archived in `src/_archived/landing/`

---

## ✅ Clean Architecture

- **Marketing site** = `integratewise.ai` (separate repo)
- **App site** = `app.integratewise.ai` (this repo, cleaned)
- **No cross-contamination** between marketing and app
