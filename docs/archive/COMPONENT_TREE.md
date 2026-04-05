# Component Hierarchy (apps/web/src/components)

## 🏗️ Top-Level Components

```
components/
├── auth/                    # Authentication
│   ├── auth-provider.tsx    # Auth context & logic
│   ├── login-page.tsx       # Login UI
│   └── signup-page.tsx      # Signup UI
│
├── brand/                   # Brand Assets
│   └── logo.tsx             # Logo components (Logo, LogoMark)
│
├── connectors/              # Integrations
│   └── oauth-callback.tsx   # OAuth callback handler
│
├── marketing/               # In-App Marketing
│   └── forms.tsx            # Lead gen forms (within app)
│
├── navigation/              # Navigation
│   ├── sidebar.tsx          # Main sidebar
│   └── ...
│
├── onboarding/              # Onboarding Flow
│   ├── OnboardingFlow.tsx   # Main flow container
│   ├── onboarding-flow.tsx  # Alternative/legacy
│   └── steps/
│       ├── WelcomeStep.tsx
│       └── ...
│
├── ui/                      # UI Components (shadcn)
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   └── ... (40+ components)
│
├── workspace/               # Workspace Shell
│   ├── workspace-shell-new.tsx
│   ├── WorkspaceShell.tsx
│   └── ...
│
├── DashboardShell.tsx       # Legacy dashboard
├── marketing/               # In-app marketing tools
└── ...
```

## 🔗 Import Patterns

```typescript
// ✅ Correct - Aliases
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/auth-provider";

// ✅ Correct - Relative (same dir)
import { SomeHelper } from "./utils";

// ❌ Avoid - Deep relative paths
import { Logo } from "../../../components/brand/logo";
```

## 📦 Module Boundaries

| Module | Purpose | Depends On |
|--------|---------|------------|
| `auth/` | Auth state & UI | `ui/`, `lib/` |
| `brand/` | Brand assets | `ui/` |
| `ui/` | Base components | None (leaf) |
| `workspace/` | App shell | `auth/`, `ui/`, `navigation/` |
| `onboarding/` | User onboarding | `auth/`, `ui/`, `brand/` |
