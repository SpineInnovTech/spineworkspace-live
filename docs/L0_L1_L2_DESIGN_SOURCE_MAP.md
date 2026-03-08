# L0 / L1 / L2 Design Source Map

> Maps design sources (IntegrateWise Business Operations Design, Project Task Organizer, Modern SaaS Design) to the **live app** in `integratewise-live-main`.  
> Use this to choose a layer or department to implement next.

**Design source repos** (external; not in this repo):

- **IntegrateWise Business Operations Design** — `/Users/nirmal/Github/IntegrateWise Business Operations Design` — Workspace shell, content-router, workspace-config, role-domain modules, domains/account-success, domains/revops, sales, marketing, business-ops, spine, hydration
- **IntegrateWise Business Operations Design (Copy)** — `/Users/nirmal/Github/IntegrateWise Business Operations Design (Copy)` — Variant: workspace-shell, sidebar, top-bar, sales/*, business-ops/*, marketing/*, admin/*, revops/dashboard, document-storage, intelligence-drawer, onboarding-flow
- **Project Task Organizer** — `/Users/nirmal/Github/Project Task Organizer` — L0OnboardingView, domain views, IntelligenceDrawer, etc.
- **Modern SaaS Design (Copy)** — `/Users/nirmal/Github/Modern SaaS Design (Copy)` — **primary UI source** for: onboarding-flow, load-your-data, hub-views, strategic-hub, hub-sidebar, operational-intelligence, persona-insights, policy-gate-config
- **Modern SaaS Design (Copy) (Copy)** — `/Users/nirmal/Github/Modern SaaS Design (Copy) (Copy)` — **IntegrateWise-branded:** UNIVERSAL_HUB_SPEC, workspace/home, today, knowledge-hub, hub-topbar, hub-sidebar, workspace-entrance, load-your-data, PersonaResolution, landing/pages
- **Collections Management Platform** — `/Users/nirmal/Github/Collections Management Platform` — **L1 RevOps + Finance:** RevenueCommandCenter, PipelineForecasting, ComplianceCenter, PaymentPortal, RevOpsSettings, AttributionAnalytics, DataGovernance, PerformanceSLAs, LeadLifecycle
- **ERP System for SMEs** — `/Users/nirmal/Github/ERP System for SMEs` — **L1 BizOps + Finance:** Dashboard, Accounts, Analytics, KnowledgeSpace, PipelineView, Projects, QuickBilling, QuickInvoice, TaxCompliance, Inventory, Payroll, Accounting, Cognitive layer

---

## L0 — Onboarding

| Source | In design repo | In live app (integratewise-live-main) |
|--------|----------------|----------------------------------------|
| **IntegrateWise Business Operations Design** | Onboarding flow, domain schema | `apps/web/src/components/onboarding/onboarding-flow-new.tsx` |
| **IntegrateWise Business Operations Design** | Role-domain modules (CS, Sales, RevOps, Marketing, BizOps) | `apps/web/src/components/onboarding/role-domain/*/modules.ts`: `account-success/`, `salesops/`, `revops/`, `marketing/`, `business-ops/` |
| **Project Task Organizer** | `L0OnboardingView.tsx` | Not ported as a separate file; flow is in `onboarding-flow-new.tsx` |
| **Modern SaaS Design (Copy)** | `onboarding-flow.tsx`, `load-your-data.tsx` | Not ported; UI source: `/Users/nirmal/Github/Modern SaaS Design (Copy)` |

**Live app paths:**

- `apps/web/src/components/onboarding/onboarding-flow-new.tsx`
- `apps/web/src/components/onboarding/role-domain/account-success/modules.ts`
- `apps/web/src/components/onboarding/role-domain/salesops/modules.ts`
- `apps/web/src/components/onboarding/role-domain/revops/modules.ts`
- `apps/web/src/components/onboarding/role-domain/marketing/modules.ts`
- `apps/web/src/components/onboarding/role-domain/business-ops/modules.ts`

---

## L1 — Workspace modules

| Source | In design repo | In live app (integratewise-live-main) |
|--------|----------------|----------------------------------------|
| **IntegrateWise Business Operations Design** | Workspace shell, content router, config, loader | `workspace-shell-new.tsx`, `content-router.tsx`, `workspace-config.ts`, `loader-phase1.tsx` |
| **IntegrateWise Business Operations Design** | Domain shells | `apps/web/src/components/domains/` — account-success, product-engineering, bizops, sales, salesops, revops, marketing, finance, service, procurement, it-admin, personal (each has `shell.tsx` and/or views) |
| **Project Task Organizer** | AccountHealthView, AccountTeamView, ExecutiveSummaryView, TasksView, KanbanBoard, RenewalsView, SupportCasesView, MeetingsView, RiskMatrixView | **Ported:** `domains/account-success/views/account-health-view.tsx`, `account-team-view.tsx`, `tasks-cards-view.tsx`; `executive-dashboard.tsx`, `renewals-view.tsx`, `risk-matrix-view.tsx`; `tasks-view.tsx`, `kanban-board.tsx`, `meetings-view.tsx`. SupportCasesView — see service domain. |
| **Modern SaaS Design (Copy)** | `hub-views/hub-home.tsx` | **Ported:** `apps/web/src/components/domains/personal/hub-home-view.tsx` (Personal → Hub Home). |
| **Modern SaaS Design (Copy)** | `hub-views/` (hub-today, hub-knowledge, hub-goals-metrics, hub-connected-apps, hub-iq-hub), `strategic-hub.tsx`, `hub-sidebar.tsx` | Not ported; UI source: `/Users/nirmal/Github/Modern SaaS Design (Copy)` |
| **Modern SaaS Design (Copy) (Copy)** | `workspace/today.tsx` | **Ported:** `apps/web/src/components/domains/personal/hub-today-view.tsx` (Personal → Today). |
| **Modern SaaS Design (Copy) (Copy)** | `workspace/knowledge-hub.tsx` | **Ported:** `apps/web/src/components/domains/personal/knowledge-hub-view.tsx` (Personal → Knowledge Hub). |
| **IntegrateWise Business Operations Design** | workspace-config, content-router, role-domain/*/modules.ts | **Live app:** Same structure in `workspace-config.ts`, `content-router.tsx`, `role-domain/*/modules.ts`. Use as SSOT for domain nav and module IDs. |
| **IntegrateWise Business Operations Design (Copy)** | sales/*, business-ops/*, marketing/*, revops/dashboard | **Live app:** Sales and Marketing use salesops/ and marketing/ modules; RevOps uses revops/; BizOps uses business-ops/. Nav and paths aligned in workspace-config. |
| **Collections Management Platform** | RevenueCommandCenter, PipelineForecasting, ComplianceCenter, PaymentPortal, DataGovernance, PerformanceSLAs | **Live app:** L1 nav items added for REVOPS (revenue-command, pipeline-forecasting) and FINANCE (collections, payment-portal, compliance, data-governance). Components not yet ported; routes resolve to analytics/dashboard/docs. |
| **ERP System for SMEs** | QuickBilling, QuickInvoice, TaxCompliance, Payroll, Accounting, Inventory, KnowledgeSpace, PipelineView, Projects | **Live app:** L1 nav items added for FINANCE (billing, invoicing, tax, payroll, accounting) and BIZOPS (pipeline-view, knowledge-space, inventory). Routes resolve to existing bizops modules until ported. |

**Live app paths:**

- `apps/web/src/components/workspace/workspace-shell-new.tsx`
- `apps/web/src/components/workspace/content-router.tsx`
- `apps/web/src/components/workspace/workspace-config.ts`
- `apps/web/src/components/workspace/loader-phase1.tsx`
- `apps/web/src/components/domains/account-success/shell.tsx` (+ views)
- `apps/web/src/components/domains/product-engineering/shell.tsx`
- `apps/web/src/components/domains/bizops/shell.tsx`
- `apps/web/src/components/domains/sales/shell.tsx`
- `apps/web/src/components/domains/salesops/shell.tsx`
- `apps/web/src/components/domains/revops/shell.tsx`
- `apps/web/src/components/domains/marketing/shell.tsx`
- `apps/web/src/components/domains/finance/shell.tsx`
- `apps/web/src/components/domains/service/shell.tsx`
- `apps/web/src/components/domains/procurement/shell.tsx`
- `apps/web/src/components/domains/it-admin/shell.tsx`
- `apps/web/src/components/domains/personal/shell.tsx`

---

## L2 — Cognitive / intelligence layer

| Source | In design repo | In live app (integratewise-live-main) |
|--------|----------------|----------------------------------------|
| **IntegrateWise Business Operations Design** | `intelligence-drawer.tsx`, `intelligence-overlay-new.tsx` | `apps/web/src/components/intelligence/intelligence-drawer.tsx`; `intelligence-overlay-new` ported as `intelligence/intelligence-overlay.tsx` (comment: "Ported from Figma Design intelligence-overlay-new.tsx") |
| **IntegrateWise Business Operations Design** | (Account Success L2 overlay) | `apps/web/src/components/domains/account-success/intelligence-overlay.tsx` — tabs: Spine, Context, Knowledge, Signals, Evidence, IQ Hub |
| **Project Task Organizer** | `IntelligenceDrawer.tsx`, `AIIntelligenceView.tsx` | Aligned with account-success `intelligence-overlay.tsx` (see `DESIGN_SOURCES_INTEGRATION.md`) |
| **Modern SaaS Design (Copy)** | `operational-intelligence.tsx`, `persona-insights.tsx`, `persona-analysis.tsx`, `policy-gate-config.tsx` | Not ported; UI source: `/Users/nirmal/Github/Modern SaaS Design (Copy)` |
| **Live app L2 (cognitive)** | — | `apps/web/src/components/cognitive/` — `l2-drawer-animated.tsx`, `CognitiveLayer.tsx`, panels (spine, context, think, policy, etc.) — used by workspace shell (⌘J / cognitive layer) |

**Live app paths:**

- `apps/web/src/components/intelligence/intelligence-drawer.tsx`
- `apps/web/src/components/intelligence/intelligence-overlay.tsx`
- `apps/web/src/components/domains/account-success/intelligence-overlay.tsx`
- `apps/web/src/components/cognitive/l2-drawer-animated.tsx`
- `apps/web/src/components/cognitive/CognitiveLayer.tsx`
- `apps/web/src/components/cognitive/panels/` (spine, context, think, policy-gate, etc.)

---

## Quick reference: by layer or department

- **L0 (Onboarding)** → `onboarding-flow-new.tsx` + `role-domain/*/modules.ts`. To extend: add step in onboarding or new domain in `role-domain/`.
- **L1 (Workspace)** → `workspace-shell-new.tsx`, `content-router.tsx`, `workspace-config.ts`, `domains/<domain>/shell.tsx` and views. To extend: add module in `workspace-config` + ContentRouter + domain `modules.ts` and views.
- **L2 (Intelligence)** → `intelligence/intelligence-drawer.tsx`, `intelligence/intelligence-overlay.tsx`, `domains/account-success/intelligence-overlay.tsx`, `cognitive/l2-drawer-animated.tsx` and panels. To extend: add tab/panel or new L2 surface.

**By department:** Each department (CS, Sales, RevOps, Marketing, Product, BizOps, Finance, Service, etc.) is a **domain** in `workspace-config.ts` and has a folder under `domains/<domain>/` and (for the 5 wired role-domains) under `onboarding/role-domain/`.

---

## Workspace views: Personal and Work only

- **Personal** — Same for everyone; nav via `getPersonalNavigation()`; content in PERSONAL domain.
- **Work** — Domain-driven by L0 onboarding (and optionally `?domain=` on landing). Nav via `getWorkNavigation(domain)`; ContentRouter uses `(domain, moduleId)`. Each domain’s Work modules must be backed by domain-specific design or implementation; otherwise shared fallback until ported. See `DESIGN_SOURCES_INTEGRATION.md` for per-domain status.

---

*Last updated: March 2026*
