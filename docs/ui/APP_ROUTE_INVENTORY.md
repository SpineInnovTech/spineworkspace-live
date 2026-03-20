# App Route Inventory

This file is the human-readable route map for the `apps/web` UI audit. The exhaustive repo-backed matrix lives in [apps/web/src/lib/ui-audit-manifest.ts](/Users/nirmal/Github/integratewise-live/apps/web/src/lib/ui-audit-manifest.ts).

## Canonical UI Standard

- Target source of truth: enterprise brand system in [app.css](/Users/nirmal/Github/integratewise-live/apps/web/src/app.css), [components/site](/Users/nirmal/Github/integratewise-live/apps/web/src/components/site), and [components/ui](/Users/nirmal/Github/integratewise-live/apps/web/src/components/ui)
- Runtime workspace shell: [workspace-shell-new.tsx](/Users/nirmal/Github/integratewise-live/apps/web/src/components/workspace/workspace-shell-new.tsx)
- Runtime module registry: [content-router.tsx](/Users/nirmal/Github/integratewise-live/apps/web/src/components/workspace/content-router.tsx)
- Runtime nav ownership: [workspace-config.ts](/Users/nirmal/Github/integratewise-live/apps/web/src/components/workspace/workspace-config.ts)

## Public Routes

| Route | Current source | Status | Target |
| --- | --- | --- | --- |
| `/` | `components/site/pages/HomePage` | keep | canonical public home |
| `/product` | `components/landing/pages/ProductPage` | replace | site product template |
| `/platform` | `components/landing/pages/PlatformPage` | replace | site platform template |
| `/use-cases` | `components/landing/pages/UseCasesPage` | replace | site use-case template |
| `/workspace` | `components/landing/pages/WorkspacePage` | replace | site workspace template |
| `/demo` | `components/site/pages/DemoPage` | keep | canonical demo page |
| `/docs` | `components/site/pages/DocsPage` | keep | canonical docs hub |
| `/implementations` | `components/site/pages/ImplementationsPage` | keep | canonical implementation page |
| `/contact` | `components/site/pages/ContactPage` | keep | canonical contact page |
| `/who-its-for` | `components/landing/pages/WhoItsForPage` | replace | site audience template |
| `/pricing` | `components/landing/pages/PricingPage` | replace | site pricing template |
| `/integrations` | `components/landing/pages/IntegrationsPage` | replace | site integrations template |
| `/security` | `components/landing/pages/SecurityPage` | replace | site security template |
| `/story` | `components/landing/pages/StoryPage` | replace | site story template |
| `/problem` | `components/marketing-site/landing/ProblemPage` | replace | site problem template |
| `/architecture` | `components/landing/pages/ArchitecturePage` | replace | site architecture template |
| `/technical` | `components/landing/pages/ArchitecturePage` | replace | site technical template |
| `/signup` | `components/site/pages/SignupPage` | keep | canonical signup page |
| `/legal/:doc` | `components/site/pages/LegalPage` | keep | canonical legal page |
| `/:pageId` | `components/marketing-site/landing/GenericMarketingPage` | replace | typed site pages |
| `/login` | redirect to `/app` | keep | redirect |
| `/signin` | redirect to `/app` | keep | redirect |

## Authenticated App Stages

| Route family | Current source | Status | Target |
| --- | --- | --- | --- |
| `/app (login)` | `components/auth/login-page` | restyle | enterprise auth surface |
| `/app (signup)` | `components/auth/signup-page` | restyle | enterprise auth surface |
| `/app (onboarding)` | `components/onboarding/OnboardingFlow` | restyle | enterprise onboarding shell |
| `/app (loading)` | `components/workspace/loader-phase1` | restyle | enterprise loading system |
| `/app/*` | `AppShell -> workspace-shell-new` | restyle | canonical product shell |

## Workspace Route Families

The workspace route tree is domain-scoped. The same path like `/app/work/dashboard` renders different modules depending on the active domain. The exhaustive route list is in [ui-audit-manifest.ts](/Users/nirmal/Github/integratewise-live/apps/web/src/lib/ui-audit-manifest.ts).

| Domain | Runtime source registry | Route family | Status |
| --- | --- | --- | --- |
| `CUSTOMER_SUCCESS` | `components/onboarding/role-domain/account-success/modules` | `/app/work/*` | restyle |
| `SALES` | `components/onboarding/role-domain/salesops/modules` | `/app/work/*` | restyle |
| `REVOPS` | `components/onboarding/role-domain/revops/modules` | `/app/work/*` | restyle |
| `MARKETING` | `components/onboarding/role-domain/marketing/modules` | `/app/work/*` | restyle |
| `PRODUCT_ENGINEERING` | `components/onboarding/role-domain/product-engineering/modules` | `/app/work/*` | restyle |
| `FINANCE` | `components/onboarding/role-domain/finance/modules` | `/app/work/*` | restyle |
| `SERVICE` | `components/onboarding/role-domain/service/modules` | `/app/work/*` | restyle |
| `PROCUREMENT` | `components/onboarding/role-domain/procurement/modules` | `/app/work/*` | restyle |
| `IT_ADMIN` | `components/onboarding/role-domain/it-admin/modules` | `/app/work/*` | restyle |
| `STUDENT_TEACHER` | `components/onboarding/role-domain/student-teacher/modules` | `/app/work/*` | restyle |
| `BIZOPS` | `components/onboarding/role-domain/business-ops/modules` plus `components/onboarding/role-domain/bizops/modules` | `/app/work/*` | restyle |
| `PERSONAL` | `components/onboarding/role-domain/business-ops/modules` | `/app/personal/*` | restyle |

## Special Routes

| Route | Current source | Status | Notes |
| --- | --- | --- | --- |
| `/app/settings` | `workspace-shell-new` alias | keep | resolves to `/app/work/settings` |
| `/oauth/callback/:provider` | `components/connectors/oauth-callback` | restyle | feedback states should use canonical product shell tokens |

## Retirement Queue

| Entry | Status | Replacement |
| --- | --- | --- |
| `pages/landing/SignupPage.tsx` | retire | `components/site/pages/SignupPage.tsx` |
| `components/onboarding/onboarding-flow-new.tsx` | retire | `components/onboarding/OnboardingFlow.tsx` |
| `components/legacy-engine/*` | retire | none |
| `components/landing/v2/*` | retire | `components/site/*` |
| `components/landing/v3/*` | retire | `components/site/*` |
