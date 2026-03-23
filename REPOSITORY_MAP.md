# INTEGRATEWISE OS - COMPLETE REPOSITORY MAP
Generated: Sun Mar 22 04:29:28 IST 2026

==========================================
SECTION 1: ROOT LEVEL FILES & DIRECTORIES
==========================================

## Root Files:
  - .DS_Store
  - .editorconfig
  - .env
  - .env.example
  - .gitignore
  - .prettierignore
  - .prettierrc
  - AGENTS.md
  - ARCHITECTURE_OVERVIEW.md
  - ARCHITECTURE_OVERVIEW_CORRECTED.md
  - BUSINESS_OPS_SCHEMA_PLAN.md
  - CLAUDE.md
  - CONNECTOR_CS_SUPPORT_REPORT.md
  - CONNECTOR_IMPLEMENTATION_REPORT.md
  - IMPLEMENTATION_SUMMARY.md
  - README.md
  - REPOSITORY_MAP.md
  - WEBSITE_UPDATES.md
  - bitbucket-pipelines-production.yml
  - bitbucket-pipelines.yml
  - doppler.yaml
  - lefthook.yml
  - package.json
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - tsconfig.base.json
  - tsconfig.json
  - tsconfig.tsbuildinfo
  - turbo.json
  - wrangler.toml

## Root Directories:
  - .claude/
  - .cursor/
  - .github/
  - .turbo/
  - .venv/
  - .vscode/
  - .wrangler/
  - apps/
  - configs/
  - docs/
  - migrations/
  - packages/
  - public/
  - scripts/
  - services/
  - sql-migrations/
  - supabase/
  - vitest-stubs/

==========================================
SECTION 2: apps/ - FRONTEND APPLICATIONS
==========================================

### apps/desktop/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/@integratewise
	/node_modules/@supabase
	/node_modules/@types
	/src
	/src/main
	/src/preload
	/src/renderer

#### Files:
  - /.DS_Store
  - /electron.vite.config.ts
  - /node_modules/.bin/browserslist
  - /node_modules/.bin/electron
  - /node_modules/.bin/electron-builder
  - /node_modules/.bin/electron-vite
  - /node_modules/.bin/install-app-deps
  - /node_modules/.bin/jiti
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /package.json
  - /src/main/index.ts
  - /src/preload/index.ts
  - /src/renderer/index.html

### apps/mobile/
#### Directory Structure:
	
	/app
	/lib
	/node_modules
	/node_modules/.bin
	/node_modules/@babel
	/node_modules/@integratewise
	/node_modules/@supabase
	/node_modules/@types

#### Files:
  - /.DS_Store
  - /app.json
  - /app/_layout.tsx
  - /app/index.tsx
  - /lib/supabase-provider.tsx
  - /node_modules/.bin/browserslist
  - /node_modules/.bin/expo
  - /node_modules/.bin/expo-modules-autolinking
  - /node_modules/.bin/fingerprint
  - /node_modules/.bin/react-native
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json

### apps/web/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/dist
	/dist/assets
	/e2e
	/node_modules
	/node_modules/.bin
	/node_modules/.cache
	/node_modules/.cache/wrangler
	/node_modules/.vite
	/node_modules/.vite-temp
	/node_modules/.vite/deps
	/node_modules/@integratewise
	/node_modules/@playwright
	/node_modules/@radix-ui
	/node_modules/@supabase
	/node_modules/@swc
	/node_modules/@tailwindcss
	/node_modules/@tanstack
	/node_modules/@types
	/node_modules/@vitejs
	/public
	/src
	/src/api
	/src/clients
	/src/clients/analytics
	/src/clients/n8n
	/src/clients/realtime
	/src/components
	/src/components/accelerators
	/src/components/admin
	/src/components/admin/pages
	/src/components/analytics
	/src/components/approvals
	/src/components/auth
	/src/components/bridge
	/src/components/business-ops
	/src/components/cognitive
	/src/components/cognitive/domain-happy-path
	/src/components/cognitive/panels
	/src/components/command-palette
	/src/components/connectors
	/src/components/document-storage
	/src/components/domains
	/src/components/domains/account-success
	/src/components/domains/account-success/views
	/src/components/domains/bizops
	/src/components/domains/finance
	/src/components/domains/it-admin
	/src/components/domains/it-admin/views
	/src/components/domains/marketing
	/src/components/domains/personal
	/src/components/domains/procurement
	/src/components/domains/product-engineering
	/src/components/domains/revops
	/src/components/domains/sales
	/src/components/domains/salesops
	/src/components/domains/service
	/src/components/domains/student-teacher
	/src/components/error
	/src/components/evidence
	/src/components/goal-framework
	/src/components/hydration
	/src/components/hydration/providers
	/src/components/intelligence
	/src/components/knowledge
	/src/components/knowledge/icons
	/src/components/knowledge/services
	/src/components/landing
	/src/components/landing/figma
	/src/components/landing/motion
	/src/components/landing/pages
	/src/components/landing/ui
	/src/components/landing/v2
	/src/components/landing/v3
	/src/components/landing/workspace
	/src/components/layouts
	/src/components/legacy-engine
	/src/components/loader
	/src/components/marketing
	/src/components/marketing-site
	/src/components/marketing-site/landing
	/src/components/motion
	/src/components/navigation
	/src/components/notifications
	/src/components/onboarding
	/src/components/onboarding/role-domain
	/src/components/onboarding/role-domain/account-success
	/src/components/onboarding/role-domain/bizops
	/src/components/onboarding/role-domain/business-ops
	/src/components/onboarding/role-domain/finance
	/src/components/onboarding/role-domain/it-admin
	/src/components/onboarding/role-domain/marketing
	/src/components/onboarding/role-domain/procurement
	/src/components/onboarding/role-domain/product-engineering
	/src/components/onboarding/role-domain/revops
	/src/components/onboarding/role-domain/salesops
	/src/components/onboarding/role-domain/service
	/src/components/onboarding/role-domain/student-teacher
	/src/components/onboarding/steps
	/src/components/os
	/src/components/paywall
	/src/components/personal
	/src/components/personal/accounts
	/src/components/personal/analytics
	/src/components/personal/calendar
	/src/components/personal/contacts
	/src/components/personal/docs
	/src/components/personal/expansion
	/src/components/personal/home
	/src/components/personal/knowledge
	/src/components/personal/meetings
	/src/components/personal/notes
	/src/components/personal/pipeline
	/src/components/personal/projects
	/src/components/personal/risks
	/src/components/personal/team
	/src/components/providers
	/src/components/rbac
	/src/components/realtime
	/src/components/sales
	/src/components/sales/sales-views
	/src/components/sales/salesops-dashboard
	/src/components/shared
	/src/components/shell
	/src/components/signals
	/src/components/site
	/src/components/site/pages
	/src/components/spine
	/src/components/support
	/src/components/think
	/src/components/ui
	/src/components/utils
	/src/components/views
	/src/components/views/act
	/src/components/views/admin
	/src/components/views/cs
	/src/components/views/entity
	/src/components/views/finance
	/src/components/views/marketing
	/src/components/views/projects
	/src/components/views/sales
	/src/components/views/shared
	/src/components/views/stubs
	/src/components/website
	/src/components/workflow-builder
	/src/components/workspace
	/src/config
	/src/contexts
	/src/hooks
	/src/lib
	/src/lib/rbac
	/src/pages
	/src/shims
	/src/types
	/src/utils
	/src/utils/supabase
	/test-results
	/test-results/marketing-pages-Marketing--13490-tion-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--16371-ding-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--405bc-rity-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--4f051-gnup-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--57179-vacy-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--65af9-ures-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--6ff66-erms-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--ac1d0-e-controls-are-keyboardable-chromium
	/test-results/marketing-pages-Marketing--bc169-rces-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--bc3a9--stay-responsive-at-desktop-chromium
	/test-results/marketing-pages-Marketing--d1f49-s-stay-responsive-at-mobile-chromium
	/test-results/marketing-pages-Marketing--d521d-s-stay-responsive-at-tablet-chromium
	/test-results/marketing-pages-Marketing--d6303-bout-loads-without-redirect-chromium
	/test-results/marketing-pages-Marketing--fec3a-tact-loads-without-redirect-chromium
	/test-results/marketing-pages-Pricing-re-60192-pp-pricing-redirects-to-app-chromium

#### Files (apps/web):
  - /.DS_Store
  - /.env.example
  - /.env.local
  - /.turbo/turbo-lint.log
  - /.turbo/turbo-typecheck.log
  - /SHIM_MODULES_CREATED.md
  - /dist/assets/AnimateIn-CHNXk1O3.js
  - /dist/assets/ArchitecturePage-FPbAHRYh.js
  - /dist/assets/Area-DXaqwR3I.js
  - /dist/assets/AreaChart-C9hT_yhw.js
  - /dist/assets/BarChart-hgYIKHP_.js
  - /dist/assets/ContactPage-BM6JZ0ng.js
  - /dist/assets/CustomIllustrations-BIHeLSVR.js
  - /dist/assets/DemoPage-nYWohmKt.js
  - /dist/assets/DocsPage-2uSocG-h.js
  - /dist/assets/GenericMarketingPage-B3HrDscY.js
  - /dist/assets/HomePage-DCFEKCBR.js
  - /dist/assets/ImplementationsPage-p-TETEdm.js
  - /dist/assets/IntegrationsPage-CJqs9ehf.js
  - /dist/assets/LegalPage-S25wbzVr.js
  - /dist/assets/Line-HbUVbl5X.js
  - /dist/assets/PlatformPage-CrKJT5cb.js
  - /dist/assets/PricingPage-etacfzX6.js
  - /dist/assets/ProblemPage-Cuw3o-YG.js
  - /dist/assets/ProductPage-hl9nbP5j.js
  - /dist/assets/ProofPageScaffold-Dmlvw4T4.js
  - /dist/assets/SecurityPage-CbnadooX.js
  - /dist/assets/SignupPage-8tAeNE5S.js
  - /dist/assets/SitePrimitives-1AO5NZp1.js
  - /dist/assets/StoryPage-DLWonBZe.js
  - /dist/assets/UseCasesPage-CRIWEdEi.js
  - /dist/assets/WhoItsForPage-CF8gK4Fe.js
  - /dist/assets/WorkspacePage-L5vx29rr.js
  - /dist/assets/account-health-view-DRXJTURx.js
  - /dist/assets/account-master-view-CCBiu8hm.js
  - /dist/assets/account-team-view-CeR7ARqF.js
  - /dist/assets/accounts-CbuRh-R_.js
  - /dist/assets/accounts-view-3lgUpMiN.js
  - /dist/assets/activities-RTHqLTkM.js
  - /dist/assets/analytics-view-B-c_h6td.js
  - /dist/assets/analytics-view-BoV0HEHr.js
  - /dist/assets/api-portfolio-view-DDFFS8xW.js
  - /dist/assets/approval-modal-14hoCa3W.js
  - /dist/assets/arrow-down-DxkJcasw.js
  - /dist/assets/arrow-down-right-BGRILVBw.js
  - /dist/assets/arrow-right-left-C9ubrRIW.js
  - /dist/assets/arrow-up-right-BM-ynPV_.js
  - /dist/assets/at-risk-view-BJwdcJIc.js
  - /dist/assets/at-risk-view-Dm9mL8pr.js
  - /dist/assets/badge-B2z1btlC.js
  - /dist/assets/bookmarks-view-D4Ms30XE.js
  - /dist/assets/brain-circuit-BM-R3RZ0.js
  - /dist/assets/bugs-view-BUGMGT8x.js
  - /dist/assets/business-context-view-DkFbCXkr.js
  - /dist/assets/cable-BRwtomK-.js
  - /dist/assets/calendar-clock-Djcmb0iW.js
  - /dist/assets/calendar-view-E5RCj3oU.js
  - /dist/assets/capabilities-view-DIQEEUsS.js
  - /dist/assets/card-NiPywf_d.js
  - /dist/assets/circle-DtUCkrns.js
  - /dist/assets/company-growth-view-WOhwiaiu.js
  - /dist/assets/contacts-BH7010vc.js
  - /dist/assets/contacts-view-rWT8JN5B.js
  - /dist/assets/copy-aNTinTd7.js
  - /dist/assets/cs-decision-log-view-D4FiC1cN.js
  - /dist/assets/cs-today-view-FMNzg2Ef.js
  - /dist/assets/csm-data-Dk0vDB2i.js
  - /dist/assets/csm-intelligence-data-CoY7235d.js
  - /dist/assets/dashboard-4zmzaxOa.js
  - /dist/assets/dashboard-BfDYcNc6.js
  - /dist/assets/dashboard-BtUvu90m.js
  - /dist/assets/dashboard-C6CrlzaH.js
  - /dist/assets/dashboard-CHSzrn3G.js
  - /dist/assets/dashboard-CUKKuOXx.js
  - /dist/assets/dashboard-CYRqei9n.js
  - /dist/assets/dashboard-CeZm9piz.js
  - /dist/assets/dashboard-DYdKKSVc.js
  - /dist/assets/dashboard-WasFWgMK.js
  - /dist/assets/dashboard-hUyrd8C9.js
  - /dist/assets/dashboard-xEES7_bx.js
  - /dist/assets/deals-DC65wbDY.js
  - /dist/assets/decision-log-view-DYZTI0-9.js
  - /dist/assets/document-storage-DoV7j7iY.js
  - /dist/assets/documents-C8uJ9MM4.js
  - /dist/assets/domain-happy-path-views-CROr9jAd.js
  - /dist/assets/domain-types-DAwyq2Z0.js
  - /dist/assets/download-Bhowl4u4.js
  - /dist/assets/ellipsis-CdvEOpFg.js
  - /dist/assets/engagement-log-view-Dp6kAS7z.js
  - /dist/assets/expenses-view-BQ39oisP.js
  - /dist/assets/fabric-admin-panel-7FdHIftk.js
  - /dist/assets/fabric-admin-view-C3SnKyga.js
  - /dist/assets/fabric-admin-view-Dva_i44e.js
  - /dist/assets/features-view-BAuKsj1A.js
  - /dist/assets/feedback-view-85Xlnroq.js
  - /dist/assets/file-spreadsheet-D3Q2NsWE.js
  - /dist/assets/file-stack-DaJUyXnY.js
  - /dist/assets/folder-open-BHpGrXpZ.js
  - /dist/assets/forecasting-_M6yKVpp.js
  - /dist/assets/founder-decisions-view-C8R0lizl.js
  - /dist/assets/founder-projects-view-sj8yB3k4.js
  - /dist/assets/founder-today-view-6OqKNSsw.js
  - /dist/assets/funnel-B3DMYliK.js
  - /dist/assets/generateCategoricalChart-BmRzRORZ.js
  - /dist/assets/hub-home-view-ZqLNQGzo.js
  - /dist/assets/hub-today-view-D0HK2gls.js
  - /dist/assets/incident-queue-view-137Ac3o_.js
  - /dist/assets/index-BGf0ilrA.js
  - /dist/assets/index-Beaq9cuM.css
  - /dist/assets/initiatives-view-BxxhZTm9.js
  - /dist/assets/insights-view-C0Q1oE7f.js
  - /dist/assets/invoice-approvals-view-Bia13Kg3.js
  - /dist/assets/knowledge-hub-view-_SmBmF8T.js
  - /dist/assets/list-Ccm3mzbh.js
  - /dist/assets/map-pin-Q88Jr7Jj.js
  - /dist/assets/meetings-view-BBrhRR8T.js
  - /dist/assets/minus-BxCU5Haw.js
  - /dist/assets/network-CRhFqjUD.js
  - /dist/assets/oauth-callback-fdQj5xxm.js
  - /dist/assets/ops-command-center-view-BOjIJ5-P.js
  - /dist/assets/page-header-D8gzrFqw.js
  - /dist/assets/pending-review-view-BIoPdLXP.js
  - /dist/assets/people-team-view-CzJoy6VM.js
  - /dist/assets/pipeline-DMdlIDWo.js
  - /dist/assets/platform-health-view-CAwQ-4Hf.js
  - /dist/assets/product-client-view-3Su8PDER.js
  - /dist/assets/quotes-DK9Hnn9x.js
  - /dist/assets/readiness-bar-BMtL25ML.js
  - /dist/assets/releases-view-DArdv6BW.js
  - /dist/assets/renewals-view-BHomnli4.js
  - /dist/assets/revenue-view-CSroNaNr.js
  - /dist/assets/revops-views-DqUMV3Qo.js
  - /dist/assets/risk-register-view-D-xT_wIk.js
  - /dist/assets/roadmap-view-B7nwS5cM.js
  - /dist/assets/rocket-aRnVZ4qM.js
  - /dist/assets/sales-views-original-C7nGlzYW.js
  - /dist/assets/salesops-views-BTv-HNKt.js
  - /dist/assets/server-D5TYs3cW.js
  - /dist/assets/settings-view-CVh8JF5i.js
  - /dist/assets/settings-view-DAdxapI9.js
  - /dist/assets/shell-033Aq3nY.js
  - /dist/assets/shell-B8TlnvSd.js
  - /dist/assets/shell-BBbityFY.js
  - /dist/assets/shell-BeCWA7QF.js
  - /dist/assets/shell-DWY13xQZ.js
  - /dist/assets/shell-DwJ9wC8t.js
  - /dist/assets/shield-alert-CzcqAZE-.js
  - /dist/assets/sla-dashboard-view-DyDxnmDB.js
  - /dist/assets/smartphone-DEFZXtH4.js
  - /dist/assets/sprints-view-BUR1SOSY.js
  - /dist/assets/stakeholder-outcomes-view-CKHRbna5.js
  - /dist/assets/star-DHMlX34U.js
  - /dist/assets/strategic-objectives-view-CCXr5tdV.js
  - /dist/assets/success-plans-view-BNun1K3Q.js
  - /dist/assets/success-projection-utils-gxi6AUoi.js
  - /dist/assets/tag-032mbnLk.js
  - /dist/assets/task-manager-view-Cuw1mdWX.js
  - /dist/assets/tasks-CjicihIY.js
  - /dist/assets/tasks-cards-view-CgU_joc8.js
  - /dist/assets/tasks-view-BRDKfa9s.js
  - /dist/assets/tasks-view-WBlmCjNl.js
  - /dist/assets/thumbs-up-D6N9Hu0a.js
  - /dist/assets/trash-2-ZmkTdstL.js
  - /dist/assets/unified-page-template-Bd93GSXu.js
  - /dist/assets/upload-Btfowh05.js
  - /dist/assets/use-hydrate-projection-B_yLarFg.js
  - /dist/assets/use-l2-BPL4pJSP.js
  - /dist/assets/use-page-metadata-Bu6vhJiP.js
  - /dist/assets/useQuery-Cst6pkTE.js
  - /dist/assets/user-check-byZ9q0M2.js
  - /dist/assets/value-streams-view-Cr6klFy2.js
  - /dist/assets/video-sDkyND9F.js
  - /dist/assets/workflows-Cmo_4E_w.js
  - /dist/favicon.svg
  - /dist/index.html
  - /dist/logo-icon.svg
  - /dist/logo-primary.svg
  - /dist/logo.svg
  - /dist/section-background.svg
  - /doppler.yaml
  - /e2e/README.md
  - /e2e/app-routes.spec.ts
  - /e2e/marketing-pages.spec.ts
  - /e2e/navigation.spec.ts
  - /e2e/no-redirects.spec.ts
  - /index.html
  - /node_modules/.bin/acorn
  - /node_modules/.bin/jiti
  - /node_modules/.bin/playwright
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.cache/wrangler/pages.json
  - /node_modules/.cache/wrangler/wrangler-account.json
  - /node_modules/.vite/deps/_metadata.json
  - /node_modules/.vite/deps/package.json
  - /node_modules/.vite/deps/react_jsx-dev-runtime.js
  - /node_modules/.vite/deps/react_jsx-dev-runtime.js.map
  - /package.json
  - /playwright.config.ts
  - /public/favicon.svg
  - /public/logo-icon.svg
  - /public/logo-primary.svg
  - /public/logo.svg
  - /public/section-background.svg
  - /src/.DS_Store
  - /src/App.tsx
  - /src/AppShell.tsx
  - /src/api/workspace.ts
  - /src/app.css
  - /src/clients/analytics/predictive-analytics.ts
  - /src/clients/n8n/n8n-service.ts
  - /src/clients/realtime/realtime-service.ts
  - /src/components/ProtectedView.tsx
  - /src/components/accelerators/accelerator-card.tsx
  - /src/components/accelerators/accelerator-panel.tsx
  - /src/components/admin/admin-shell.tsx
  - /src/components/admin/approval-workflows.tsx
  - /src/components/admin/data-table.tsx
  - /src/components/admin/detail-drawer.tsx
  - /src/components/admin/diff-viewer.tsx
  - /src/components/admin/edit-flow.tsx
  - /src/components/admin/mock-data.ts
  - /src/components/admin/pages/actions-page.tsx
  - /src/components/admin/pages/admin-today-page.tsx
  - /src/components/admin/pages/audit-page.tsx
  - /src/components/admin/pages/billing-page.tsx
  - /src/components/admin/pages/connectors-page.tsx
  - /src/components/admin/pages/governance-page.tsx
  - /src/components/admin/pages/iam-page.tsx
  - /src/components/admin/pages/knowledge-governance-page.tsx
  - /src/components/admin/pages/observability-page.tsx
  - /src/components/admin/pages/provisioning-page.tsx
  - /src/components/admin/pages/registry-page.tsx
  - /src/components/admin/pages/roles-page.tsx
  - /src/components/admin/pages/schema-page.tsx
  - /src/components/admin/pages/tenancy-page.tsx
  - /src/components/admin/pages/tools-page.tsx
  - /src/components/admin/pages/usage-page.tsx
  - /src/components/admin/pages/users-page.tsx
  - /src/components/admin/rbac-manager.tsx
  - /src/components/admin/tenant-manager.tsx
  - /src/components/admin/types.ts
  - /src/components/admin/use-admin-api.ts
  - /src/components/admin/user-management.tsx
  - /src/components/analytics/custom-dashboard.tsx
  - /src/components/approvals/action-bar.tsx
  - /src/components/approvals/approval-modal.tsx
  - /src/components/approvals/approvals-api.ts
  - /src/components/approvals/evidence-drawer.tsx
  - /src/components/approvals/execution-status-card.tsx
  - /src/components/approvals/index.ts
  - /src/components/approvals/pending-approvals-card.tsx
  - /src/components/auth/auth-provider.tsx
  - /src/components/auth/login-page.tsx
  - /src/components/auth/signup-page.tsx
  - /src/components/bridge/BridgeControlPanel.tsx
  - /src/components/bridge/Got it.jl
  - /src/components/bridge/api.ts
  - /src/components/bridge/bridge.css
  - /src/components/bridge/flowchart TD
  - /src/components/bridge/index.ts
  - /src/components/bridge/🔍 Complete Branch Audit Results.md
  - /src/components/business-ops/accounts.tsx
  - /src/components/business-ops/analytics-view.tsx
  - /src/components/business-ops/calendar-view.tsx
  - /src/components/business-ops/dashboard.tsx
  - /src/components/business-ops/documents.tsx
  - /src/components/business-ops/integrations.tsx
  - /src/components/business-ops/tasks.tsx
  - /src/components/business-ops/workflow-canvas.tsx
  - /src/components/business-ops/workflows.tsx
  - /src/components/cognitive/CognitiveLayer.tsx
  - /src/components/cognitive/cognitive-panel-provider.tsx
  - /src/components/cognitive/cognitive-triggers.tsx
  - /src/components/cognitive/domain-happy-path/domain-happy-path-views.tsx
  - /src/components/cognitive/index.ts
  - /src/components/cognitive/l2-drawer-animated.tsx
  - /src/components/cognitive/l2-drawer.tsx
  - /src/components/cognitive/l2-redirect.tsx
  - /src/components/cognitive/panels/context-panel.tsx
  - /src/components/cognitive/panels/correct-redo-panel.tsx
  - /src/components/cognitive/panels/decision-memory-panel.tsx
  - /src/components/cognitive/panels/drift-detection-panel.tsx
  - /src/components/cognitive/panels/index.tsx
  - /src/components/cognitive/panels/policy-panel.tsx
  - /src/components/cognitive/panels/proactive-twin-panel.tsx
  - /src/components/cognitive/panels/simulation-panel.tsx
  - /src/components/cognitive/panels/spine-panel.tsx
  - /src/components/cognitive/panels/think-panel.tsx
  - /src/components/cognitive/panels/trust-dashboard-panel.tsx
  - /src/components/cognitive/panels/workflows-panel.tsx
  - /src/components/cognitive/sliding-panel.tsx
  - /src/components/command-palette/index.tsx
  - /src/components/connectors/connect-button.tsx
  - /src/components/connectors/oauth-callback.tsx
  - /src/components/document-storage/document-storage.tsx
  - /src/components/document-storage/mock-data.ts
  - /src/components/document-storage/types.ts
  - /src/components/domains/account-success/accounts-view.tsx
  - /src/components/domains/account-success/contacts-view.tsx
  - /src/components/domains/account-success/csm-calendar.tsx
  - /src/components/domains/account-success/csm-data.ts
  - /src/components/domains/account-success/csm-intelligence-data.ts
  - /src/components/domains/account-success/dashboard.tsx
  - /src/components/domains/account-success/documents-view.tsx
  - /src/components/domains/account-success/executive-dashboard-wired.tsx
  - /src/components/domains/account-success/executive-dashboard.tsx
  - /src/components/domains/account-success/fabric-admin-view.tsx
  - /src/components/domains/account-success/health-gauge.tsx
  - /src/components/domains/account-success/index.ts
  - /src/components/domains/account-success/intelligence-overlay.tsx
  - /src/components/domains/account-success/kanban-board.tsx
  - /src/components/domains/account-success/meetings-view.tsx
  - /src/components/domains/account-success/projects-view.tsx
  - /src/components/domains/account-success/renewals-view.tsx
  - /src/components/domains/account-success/risk-matrix-view.tsx
  - /src/components/domains/account-success/settings-view.tsx
  - /src/components/domains/account-success/shell.tsx
  - /src/components/domains/account-success/success-projection-utils.ts
  - /src/components/domains/account-success/tasks-view.tsx
  - /src/components/domains/account-success/views/account-health-view.tsx
  - /src/components/domains/account-success/views/account-master-view.tsx
  - /src/components/domains/account-success/views/account-team-view.tsx
  - /src/components/domains/account-success/views/api-portfolio-view.tsx
  - /src/components/domains/account-success/views/at-risk-view.tsx
  - /src/components/domains/account-success/views/business-context-view.tsx
  - /src/components/domains/account-success/views/capabilities-view.tsx
  - /src/components/domains/account-success/views/company-growth-view.tsx
  - /src/components/domains/account-success/views/cs-decision-log-view.tsx
  - /src/components/domains/account-success/views/cs-today-view.tsx
  - /src/components/domains/account-success/views/engagement-log-view.tsx
  - /src/components/domains/account-success/views/initiatives-view.tsx
  - /src/components/domains/account-success/views/insights-view.tsx
  - /src/components/domains/account-success/views/people-team-view.tsx
  - /src/components/domains/account-success/views/platform-health-view.tsx
  - /src/components/domains/account-success/views/product-client-view.tsx
  - /src/components/domains/account-success/views/risk-register-view.tsx
  - /src/components/domains/account-success/views/stakeholder-outcomes-view.tsx
  - /src/components/domains/account-success/views/strategic-objectives-view.tsx
  - /src/components/domains/account-success/views/success-plans-view.tsx
  - /src/components/domains/account-success/views/task-manager-view.tsx
  - /src/components/domains/account-success/views/tasks-cards-view.tsx
  - /src/components/domains/account-success/views/value-streams-view.tsx
  - /src/components/domains/bizops/bizops-views.tsx
  - /src/components/domains/bizops/dashboard.tsx
  - /src/components/domains/bizops/ops-command-center-view.tsx
  - /src/components/domains/bizops/shell.tsx
  - /src/components/domains/domain-sidebar.tsx
  - /src/components/domains/domain-types.ts
  - /src/components/domains/finance/accounting-view.tsx
  - /src/components/domains/finance/billing-view.tsx
  - /src/components/domains/finance/budget-view.tsx
  - /src/components/domains/finance/collections-view.tsx
  - /src/components/domains/finance/compliance-view.tsx
  - /src/components/domains/finance/dashboard.tsx
  - /src/components/domains/finance/data-governance-view.tsx
  - /src/components/domains/finance/expenses-view.tsx
  - /src/components/domains/finance/fabric-admin-view.tsx
  - /src/components/domains/finance/finance-views.tsx
  - /src/components/domains/finance/forecasting-view.tsx
  - /src/components/domains/finance/invoice-approvals-view.tsx
  - /src/components/domains/finance/invoices-view.tsx
  - /src/components/domains/finance/payment-portal-view.tsx
  - /src/components/domains/finance/payroll-view.tsx
  - /src/components/domains/finance/reports-view.tsx
  - /src/components/domains/finance/revenue-view.tsx
  - /src/components/domains/finance/settings-view.tsx
  - /src/components/domains/finance/shell.tsx
  - /src/components/domains/finance/tax-view.tsx
  - /src/components/domains/it-admin/audits-view.tsx
  - /src/components/domains/it-admin/automation-view.tsx
  - /src/components/domains/it-admin/backups-view.tsx
  - /src/components/domains/it-admin/capacity-view.tsx
  - /src/components/domains/it-admin/compliance-view.tsx
  - /src/components/domains/it-admin/dashboard.tsx
  - /src/components/domains/it-admin/devices-view.tsx
  - /src/components/domains/it-admin/fabric-admin-view.tsx
  - /src/components/domains/it-admin/incidents-view.tsx
  - /src/components/domains/it-admin/infrastructure-view.tsx
  - /src/components/domains/it-admin/integrations-view.tsx
  - /src/components/domains/it-admin/intelligence-overlay.tsx
  - /src/components/domains/it-admin/it-admin-views.tsx
  - /src/components/domains/it-admin/maintenance-view.tsx
  - /src/components/domains/it-admin/monitoring-view.tsx
  - /src/components/domains/it-admin/networks-view.tsx
  - /src/components/domains/it-admin/performance-view.tsx
  - /src/components/domains/it-admin/security-view.tsx
  - /src/components/domains/it-admin/settings-view.tsx
  - /src/components/domains/it-admin/shell.tsx
  - /src/components/domains/it-admin/systems-view.tsx
  - /src/components/domains/it-admin/users-view.tsx
  - /src/components/domains/it-admin/views/audit-logs-view.tsx
  - /src/components/domains/it-admin/views/change-management-view.tsx
  - /src/components/domains/it-admin/views/compliance-reports-view.tsx
  - /src/components/domains/it-admin/views/incident-response-view.tsx
  - /src/components/domains/it-admin/views/it-insights-view.tsx
  - /src/components/domains/it-admin/views/resource-utilization-view.tsx
  - /src/components/domains/it-admin/views/security-alerts-view.tsx
  - /src/components/domains/it-admin/views/system-health-view.tsx
  - /src/components/domains/marketing/attribution-view.tsx
  - /src/components/domains/marketing/blog-view.tsx
  - /src/components/domains/marketing/campaigns-view.tsx
  - /src/components/domains/marketing/dashboard.tsx
  - /src/components/domains/marketing/email-studio-view.tsx
  - /src/components/domains/marketing/fabric-admin-view.tsx
  - /src/components/domains/marketing/forms-view.tsx
  - /src/components/domains/marketing/marketing-views.tsx
  - /src/components/domains/marketing/media-view.tsx
  - /src/components/domains/marketing/pages-view.tsx
  - /src/components/domains/marketing/seo-view.tsx
  - /src/components/domains/marketing/settings-view.tsx
  - /src/components/domains/marketing/shell.tsx
  - /src/components/domains/marketing/social-view.tsx
  - /src/components/domains/marketing/theme-view.tsx
  - /src/components/domains/marketing/website-dashboard-view.tsx
  - /src/components/domains/personal/bookmarks-view.tsx
  - /src/components/domains/personal/dashboard.tsx
  - /src/components/domains/personal/founder-decisions-view.tsx
  - /src/components/domains/personal/founder-projects-view.tsx
  - /src/components/domains/personal/founder-today-view.tsx
  - /src/components/domains/personal/hub-home-view.tsx
  - /src/components/domains/personal/hub-today-view.tsx
  - /src/components/domains/personal/knowledge-hub-view.tsx
  - /src/components/domains/personal/personal-views.tsx
  - /src/components/domains/personal/shell.tsx
  - /src/components/domains/procurement/contracts-view.tsx
  - /src/components/domains/procurement/dashboard.tsx
  - /src/components/domains/procurement/fabric-admin-view.tsx
  - /src/components/domains/procurement/orders-view.tsx
  - /src/components/domains/procurement/procurement-views.tsx
  - /src/components/domains/procurement/renewals-view.tsx
  - /src/components/domains/procurement/savings-view.tsx
  - /src/components/domains/procurement/settings-view.tsx
  - /src/components/domains/procurement/shell.tsx
  - /src/components/domains/procurement/spend-view.tsx
  - /src/components/domains/procurement/vendors-view.tsx
  - /src/components/domains/product-engineering/analytics-view.tsx
  - /src/components/domains/product-engineering/bugs-view.tsx
  - /src/components/domains/product-engineering/dashboard.tsx
  - /src/components/domains/product-engineering/fabric-admin-view.tsx
  - /src/components/domains/product-engineering/features-view.tsx
  - /src/components/domains/product-engineering/feedback-view.tsx
  - /src/components/domains/product-engineering/incident-queue-view.tsx
  - /src/components/domains/product-engineering/product-views.tsx
  - /src/components/domains/product-engineering/releases-view.tsx
  - /src/components/domains/product-engineering/roadmap-view.tsx
  - /src/components/domains/product-engineering/settings-view.tsx
  - /src/components/domains/product-engineering/shell.tsx
  - /src/components/domains/product-engineering/sprints-view.tsx
  - /src/components/domains/product-engineering/tasks-view.tsx
  - /src/components/domains/revops/dashboard.tsx
  - /src/components/domains/revops/decision-log-view.tsx
  - /src/components/domains/revops/fabric-admin-view.tsx
  - /src/components/domains/revops/pending-review-view.tsx
  - /src/components/domains/revops/revops-views.tsx
  - /src/components/domains/revops/settings-view.tsx
  - /src/components/domains/revops/shell.tsx
  - /src/components/domains/sales/dashboard.tsx
  - /src/components/domains/sales/sales-views.tsx
  - /src/components/domains/sales/shell.tsx
  - /src/components/domains/salesops/dashboard.tsx
  - /src/components/domains/salesops/fabric-admin-view.tsx
  - /src/components/domains/salesops/salesops-views.tsx
  - /src/components/domains/salesops/settings-view.tsx
  - /src/components/domains/salesops/shell.tsx
  - /src/components/domains/service/analytics-view.tsx
  - /src/components/domains/service/customers-view.tsx
  - /src/components/domains/service/dashboard.tsx
  - /src/components/domains/service/fabric-admin-view.tsx
  - /src/components/domains/service/knowledge-view.tsx
  - /src/components/domains/service/satisfaction-view.tsx
  - /src/components/domains/service/service-views.tsx
  - /src/components/domains/service/settings-view.tsx
  - /src/components/domains/service/shell.tsx
  - /src/components/domains/service/sla-dashboard-view.tsx
  - /src/components/domains/service/tickets-view.tsx
  - /src/components/domains/spine-projection.ts
  - /src/components/domains/student-teacher/assignments-view.tsx
  - /src/components/domains/student-teacher/at-risk-view.tsx
  - /src/components/domains/student-teacher/courses-view.tsx
  - /src/components/domains/student-teacher/dashboard.tsx
  - /src/components/domains/student-teacher/discussions-view.tsx
  - /src/components/domains/student-teacher/fabric-admin-view.tsx
  - /src/components/domains/student-teacher/grades-view.tsx
  - /src/components/domains/student-teacher/projects-view.tsx
  - /src/components/domains/student-teacher/settings-view.tsx
  - /src/components/domains/student-teacher/shell.tsx
  - /src/components/error/l2-error-boundary.tsx
  - /src/components/evidence/enhanced-evidence-drawer.tsx
  - /src/components/goal-framework/goal-alignment-bar.tsx
  - /src/components/goal-framework/goal-context.tsx
  - /src/components/goal-framework/goal-schema.ts
  - /src/components/hydration/fabric-admin-panel.tsx
  - /src/components/hydration/fabric-engine.tsx
  - /src/components/hydration/hooks.ts
  - /src/components/hydration/index.ts
  - /src/components/hydration/provider-bus.ts
  - /src/components/hydration/providers/doppler-adapter.ts
  - /src/components/hydration/providers/kv-adapter.ts
  - /src/components/hydration/providers/rest-adapter.ts
  - /src/components/hydration/providers/spine-adapter.ts
  - /src/components/hydration/providers/static-adapter.ts
  - /src/components/hydration/types.ts
  - /src/components/hydration/use-hydrate-projection.ts
  - /src/components/integratewise-logo.tsx
  - /src/components/integrations-hub.tsx
  - /src/components/intelligence/intelligence-drawer.tsx
  - /src/components/intelligence/intelligence-overlay.tsx
  - /src/components/knowledge/DemoPage.tsx
  - /src/components/knowledge/Header.tsx
  - /src/components/knowledge/InboxPage.tsx
  - /src/components/knowledge/SearchPage.tsx
  - /src/components/knowledge/TopicsPage.tsx
  - /src/components/knowledge/demo-setup.tsx
  - /src/components/knowledge/icons/CloseIcon.tsx
  - /src/components/knowledge/icons/DownloadIcon.tsx
  - /src/components/knowledge/icons/LogoIcon.tsx
  - /src/components/knowledge/icons/PaperclipIcon.tsx
  - /src/components/knowledge/icons/ProviderIcons.tsx
  - /src/components/knowledge/inbox-view.tsx
  - /src/components/knowledge/metadata.json
  - /src/components/knowledge/search-view.tsx
  - /src/components/knowledge/services/api.ts
  - /src/components/knowledge/topics-view.tsx
  - /src/components/knowledge/types.ts
  - /src/components/landing/AnimatedInfographic.tsx
  - /src/components/landing/AntiGravityBackground.tsx
  - /src/components/landing/AudienceSection.tsx
  - /src/components/landing/BlindSpotExplainer.tsx
  - /src/components/landing/ChaosToClarity.tsx
  - /src/components/landing/CognitiveLoopCanvas.tsx
  - /src/components/landing/ComparisonCards.tsx
  - /src/components/landing/ContextCrisisHero.tsx
  - /src/components/landing/CustomIllustrations.tsx
  - /src/components/landing/DesignSystemComponents.tsx
  - /src/components/landing/Footer.tsx
  - /src/components/landing/GovernedLoopSection.tsx
  - /src/components/landing/Header.tsx
  - /src/components/landing/HowItWorksSection.tsx
  - /src/components/landing/IndustryBenefits.tsx
  - /src/components/landing/LandingLayout.tsx
  - /src/components/landing/Layout.tsx
  - /src/components/landing/LivingLoopAnimation.tsx
  - /src/components/landing/Logo.tsx
  - /src/components/landing/MarketingHero.tsx
  - /src/components/landing/NarrativeSection.tsx
  - /src/components/landing/PersonaCanvasScenes.tsx
  - /src/components/landing/PersonaCards.tsx
  - /src/components/landing/RoleBasedIntelligence.tsx
  - /src/components/landing/SolutionReveal.tsx
  - /src/components/landing/TheSpineSection.tsx
  - /src/components/landing/ThreePlaneArchitecture.tsx
  - /src/components/landing/ToolLogos.tsx
  - /src/components/landing/UseCasesSection.tsx
  - /src/components/landing/ValueDeliveryCTA.tsx
  - /src/components/landing/WorkspacePreview.tsx
  - /src/components/landing/figma/ImageWithFallback.tsx
  - /src/components/landing/index.ts
  - /src/components/landing/motion/AnimateIn.tsx
  - /src/components/landing/pages/ArchitecturePage.tsx
  - /src/components/landing/pages/DemoPage.tsx
  - /src/components/landing/pages/HomePage.tsx
  - /src/components/landing/pages/IntegrationsPage.tsx
  - /src/components/landing/pages/NotFound.tsx
  - /src/components/landing/pages/PlatformPage.tsx
  - /src/components/landing/pages/PricingPage.tsx
  - /src/components/landing/pages/ProductPage.tsx
  - /src/components/landing/pages/ProofPageScaffold.tsx
  - /src/components/landing/pages/SecurityPage.tsx
  - /src/components/landing/pages/StoryPage.tsx
  - /src/components/landing/pages/UseCasesPage.tsx
  - /src/components/landing/pages/WhoItsForPage.tsx
  - /src/components/landing/pages/WorkspacePage.tsx
  - /src/components/landing/ui/accordion.tsx
  - /src/components/landing/ui/alert-dialog.tsx
  - /src/components/landing/ui/alert.tsx
  - /src/components/landing/ui/aspect-ratio.tsx
  - /src/components/landing/ui/avatar.tsx
  - /src/components/landing/ui/badge.tsx
  - /src/components/landing/ui/breadcrumb.tsx
  - /src/components/landing/ui/button.tsx
  - /src/components/landing/ui/calendar.tsx
  - /src/components/landing/ui/card.tsx
  - /src/components/landing/ui/carousel.tsx
  - /src/components/landing/ui/chart.tsx
  - /src/components/landing/ui/checkbox.tsx
  - /src/components/landing/ui/collapsible.tsx
  - /src/components/landing/ui/command.tsx
  - /src/components/landing/ui/context-menu.tsx
  - /src/components/landing/ui/dialog.tsx
  - /src/components/landing/ui/drawer.tsx
  - /src/components/landing/ui/dropdown-menu.tsx
  - /src/components/landing/ui/form.tsx
  - /src/components/landing/ui/hover-card.tsx
  - /src/components/landing/ui/input-otp.tsx
  - /src/components/landing/ui/input.tsx
  - /src/components/landing/ui/label.tsx
  - /src/components/landing/ui/menubar.tsx
  - /src/components/landing/ui/navigation-menu.tsx
  - /src/components/landing/ui/pagination.tsx
  - /src/components/landing/ui/popover.tsx
  - /src/components/landing/ui/progress.tsx
  - /src/components/landing/ui/radio-group.tsx
  - /src/components/landing/ui/resizable.tsx
  - /src/components/landing/ui/scroll-area.tsx
  - /src/components/landing/ui/select.tsx
  - /src/components/landing/ui/separator.tsx
  - /src/components/landing/ui/sheet.tsx
  - /src/components/landing/ui/sidebar.tsx
  - /src/components/landing/ui/skeleton.tsx
  - /src/components/landing/ui/slider.tsx
  - /src/components/landing/ui/sonner.tsx
  - /src/components/landing/ui/switch.tsx
  - /src/components/landing/ui/table.tsx
  - /src/components/landing/ui/tabs.tsx
  - /src/components/landing/ui/textarea.tsx
  - /src/components/landing/ui/toggle-group.tsx
  - /src/components/landing/ui/toggle.tsx
  - /src/components/landing/ui/tooltip.tsx
  - /src/components/landing/ui/use-mobile.ts
  - /src/components/landing/ui/utils.ts
  - /src/components/landing/v2/ArchitectureSection.tsx
  - /src/components/landing/v2/CTASection.tsx
  - /src/components/landing/v2/HeaderV2.tsx
  - /src/components/landing/v2/HeroSection.tsx
  - /src/components/landing/v2/HomePageV2.tsx
  - /src/components/landing/v2/ProofSection.tsx
  - /src/components/landing/v2/SpineSection.tsx
  - /src/components/landing/v2/TrustSection.tsx
  - /src/components/landing/v2/index.ts
  - /src/components/landing/v3/Architecture.tsx
  - /src/components/landing/v3/CTA.tsx
  - /src/components/landing/v3/Hero.tsx
  - /src/components/landing/v3/LandingPage.tsx
  - /src/components/landing/v3/Proof.tsx
  - /src/components/landing/v3/Spine.tsx
  - /src/components/landing/v3/Trust.tsx
  - /src/components/landing/v3/index.ts
  - /src/components/landing/workspace/WorkspaceScreen.tsx
  - /src/components/layouts/app-shell.tsx
  - /src/components/layouts/ctx-sidebar.tsx
  - /src/components/layouts/kb-header.tsx
  - /src/components/layouts/os-shell.tsx
  - /src/components/layouts/page-layouts.tsx
  - /src/components/layouts/smart-sidebar.tsx
  - /src/components/layouts/top-bar.tsx
  - /src/components/layouts/unified-page-template.tsx
  - /src/components/layouts/unified-shell.tsx
  - /src/components/legacy-engine/AIChatInterface.tsx
  - /src/components/legacy-engine/AIInsightsReveal.tsx
  - /src/components/legacy-engine/AILoader.tsx
  - /src/components/legacy-engine/PersonaAssessment.tsx
  - /src/components/loader/file-upload-handler.tsx
  - /src/components/marketing-site/architecture-visualization.tsx
  - /src/components/marketing-site/landing/Audience.tsx
  - /src/components/marketing-site/landing/AudiencePage.tsx
  - /src/components/marketing-site/landing/Comparison.tsx
  - /src/components/marketing-site/landing/Differentiators.tsx
  - /src/components/marketing-site/landing/DifferentiatorsDetail.tsx
  - /src/components/marketing-site/landing/Footer.tsx
  - /src/components/marketing-site/landing/GenericMarketingPage.tsx
  - /src/components/marketing-site/landing/GenericPage.tsx
  - /src/components/marketing-site/landing/Hero.tsx
  - /src/components/marketing-site/landing/Integrations.tsx
  - /src/components/marketing-site/landing/Layout.tsx
  - /src/components/marketing-site/landing/Navbar.tsx
  - /src/components/marketing-site/landing/Pillars.tsx
  - /src/components/marketing-site/landing/Pricing.tsx
  - /src/components/marketing-site/landing/PricingPage.tsx
  - /src/components/marketing-site/landing/Problem.tsx
  - /src/components/marketing-site/landing/ProblemPage.tsx
  - /src/components/marketing-site/landing/TechnicalPage.tsx
  - /src/components/marketing-site/landing/logo.tsx
  - /src/components/marketing-site/landing/page-content.ts
  - /src/components/marketing-site/landing/product-catalog.ts
  - /src/components/marketing-site/landing/sections.tsx
  - /src/components/marketing/attribution.tsx
  - /src/components/marketing/campaigns.tsx
  - /src/components/marketing/dashboard.tsx
  - /src/components/marketing/email-studio.tsx
  - /src/components/marketing/forms.tsx
  - /src/components/marketing/social.tsx
  - /src/components/motion/AnimateIn.tsx
  - /src/components/motion/index.ts
  - /src/components/navigation/command-palette.tsx
  - /src/components/navigation/sidebar.tsx
  - /src/components/navigation/top-bar.tsx
  - /src/components/notifications/notification-center.tsx
  - /src/components/onboarding/AILoader.tsx
  - /src/components/onboarding/OnboardingFlow.tsx
  - /src/components/onboarding/SchemaSelector.tsx
  - /src/components/onboarding/WorkplaceLoading.tsx
  - /src/components/onboarding/role-domain/account-success/modules.ts
  - /src/components/onboarding/role-domain/bizops/modules.ts
  - /src/components/onboarding/role-domain/business-ops/modules.ts
  - /src/components/onboarding/role-domain/finance/modules.ts
  - /src/components/onboarding/role-domain/it-admin/modules.ts
  - /src/components/onboarding/role-domain/marketing/modules.ts
  - /src/components/onboarding/role-domain/procurement/modules.ts
  - /src/components/onboarding/role-domain/product-engineering/modules.ts
  - /src/components/onboarding/role-domain/revops/modules.ts
  - /src/components/onboarding/role-domain/salesops/modules.ts
  - /src/components/onboarding/role-domain/service/modules.ts
  - /src/components/onboarding/role-domain/student-teacher/modules.ts
  - /src/components/onboarding/steps/ConnectorStep.tsx
  - /src/components/onboarding/steps/DomainStep.tsx
  - /src/components/onboarding/steps/IdentityStep.tsx
  - /src/components/os/action-bar.tsx
  - /src/components/os/evidence-drawer.tsx
  - /src/components/os/knowledge-panel.tsx
  - /src/components/os/signal-strip.tsx
  - /src/components/os/situations-panel.tsx
  - /src/components/paywall/FeatureGate.tsx
  - /src/components/paywall/PlanBadge.tsx
  - /src/components/paywall/PlanComparisonTable.tsx
  - /src/components/paywall/UpgradePrompt.tsx
  - /src/components/paywall/UsageMeter.tsx
  - /src/components/paywall/index.ts
  - /src/components/personal/accounts/personal-accounts-view.tsx
  - /src/components/personal/analytics/personal-analytics-view.tsx
  - /src/components/personal/calendar/personal-calendar-view.tsx
  - /src/components/personal/contacts/personal-contacts-view.tsx
  - /src/components/personal/docs/personal-docs-view.tsx
  - /src/components/personal/expansion/personal-expansion-view.tsx
  - /src/components/personal/home/personal-home-view.tsx
  - /src/components/personal/knowledge/personal-knowledge-view.tsx
  - /src/components/personal/meetings/personal-meetings-view.tsx
  - /src/components/personal/notes/personal-notes-view.tsx
  - /src/components/personal/pipeline/personal-pipeline-view.tsx
  - /src/components/personal/projects/personal-projects-view.tsx
  - /src/components/personal/risks/personal-risks-view.tsx
  - /src/components/personal/team/personal-team-view.tsx
  - /src/components/providers/evidence-provider.tsx
  - /src/components/providers/spine-context-provider.tsx
  - /src/components/rbac/PermissionGate.tsx
  - /src/components/realtime/RealtimeProvider.tsx
  - /src/components/sales/activities.tsx
  - /src/components/sales/contacts.tsx
  - /src/components/sales/dashboard.tsx
  - /src/components/sales/deals.tsx
  - /src/components/sales/forecasting.tsx
  - /src/components/sales/pipeline.tsx
  - /src/components/sales/quotes.tsx
  - /src/components/sales/sales-views-original.tsx
  - /src/components/sales/sales-views/index.tsx
  - /src/components/sales/salesops-dashboard-original.tsx
  - /src/components/sales/salesops-dashboard/index.tsx
  - /src/components/shared/EvidenceDrawer.tsx
  - /src/components/shared/analytics-shell.tsx
  - /src/components/shell/IntelligencePanel.tsx
  - /src/components/shell/MainSidebar.tsx
  - /src/components/shell/TopBar.tsx
  - /src/components/shell/UnifiedShell.tsx
  - /src/components/signals/live-signals-strip-wired.tsx
  - /src/components/signals/live-signals-strip.tsx
  - /src/components/site/BrandLogo.tsx
  - /src/components/site/SiteFooter.tsx
  - /src/components/site/SiteHeader.tsx
  - /src/components/site/SitePrimitives.tsx
  - /src/components/site/pages/ContactPage.tsx
  - /src/components/site/pages/DemoPage.tsx
  - /src/components/site/pages/DocsPage.tsx
  - /src/components/site/pages/HomePage.tsx
  - /src/components/site/pages/ImplementationsPage.tsx
  - /src/components/site/pages/LegalPage.tsx
  - /src/components/site/pages/SignupPage.tsx
  - /src/components/spine/domain-data-registry.ts
  - /src/components/spine/metric-card.tsx
  - /src/components/spine/page-header.tsx
  - /src/components/spine/readiness-bar.tsx
  - /src/components/spine/spine-client.tsx
  - /src/components/spine/types.ts
  - /src/components/support/help-widget.tsx
  - /src/components/think/active-situations-wired.tsx
  - /src/components/think/active-situations.tsx
  - /src/components/ui/accordion.tsx
  - /src/components/ui/alert-dialog.tsx
  - /src/components/ui/alert.tsx
  - /src/components/ui/aspect-ratio.tsx
  - /src/components/ui/avatar.tsx
  - /src/components/ui/badge.tsx
  - /src/components/ui/breadcrumb.tsx
  - /src/components/ui/button-group.tsx
  - /src/components/ui/button.tsx
  - /src/components/ui/calendar.tsx
  - /src/components/ui/card.tsx
  - /src/components/ui/carousel.tsx
  - /src/components/ui/chart.tsx
  - /src/components/ui/checkbox.tsx
  - /src/components/ui/collapsible.tsx
  - /src/components/ui/command.tsx
  - /src/components/ui/context-menu.tsx
  - /src/components/ui/dialog.tsx
  - /src/components/ui/drawer.tsx
  - /src/components/ui/dropdown-menu.tsx
  - /src/components/ui/empty-state.tsx
  - /src/components/ui/empty.tsx
  - /src/components/ui/field.tsx
  - /src/components/ui/form.tsx
  - /src/components/ui/hover-card.tsx
  - /src/components/ui/input-group.tsx
  - /src/components/ui/input-otp.tsx
  - /src/components/ui/input.tsx
  - /src/components/ui/item.tsx
  - /src/components/ui/kbd.tsx
  - /src/components/ui/label.tsx
  - /src/components/ui/lazy-image.tsx
  - /src/components/ui/loading-states.tsx
  - /src/components/ui/menubar.tsx
  - /src/components/ui/navigation-menu.tsx
  - /src/components/ui/pagination.tsx
  - /src/components/ui/popover.tsx
  - /src/components/ui/progress.tsx
  - /src/components/ui/radio-group.tsx
  - /src/components/ui/resizable.tsx
  - /src/components/ui/scroll-area.tsx
  - /src/components/ui/select.tsx
  - /src/components/ui/separator.tsx
  - /src/components/ui/sheet.tsx
  - /src/components/ui/sidebar.tsx
  - /src/components/ui/skeleton.tsx
  - /src/components/ui/slider.tsx
  - /src/components/ui/sonner.tsx
  - /src/components/ui/spinner.tsx
  - /src/components/ui/switch.tsx
  - /src/components/ui/table.tsx
  - /src/components/ui/tabs.tsx
  - /src/components/ui/textarea.tsx
  - /src/components/ui/toggle-group.tsx
  - /src/components/ui/toggle.tsx
  - /src/components/ui/tooltip.tsx
  - /src/components/ui/use-mobile.ts
  - /src/components/ui/utils.ts
  - /src/components/utils/numerology.ts
  - /src/components/views/ActHistoryView.tsx
  - /src/components/views/AuditLogsView.tsx
  - /src/components/views/Entity360View.tsx
  - /src/components/views/ProtectedView.tsx
  - /src/components/views/TodayView.tsx
  - /src/components/views/ViewRenderer.tsx
  - /src/components/views/WebhookEventsView.tsx
  - /src/components/views/act-dashboard.tsx
  - /src/components/views/act/history-view.tsx
  - /src/components/views/act/run-details-view.tsx
  - /src/components/views/adjust-dashboard.tsx
  - /src/components/views/admin/index.tsx
  - /src/components/views/admin/release-dashboard.tsx
  - /src/components/views/ai-conversations-view.tsx
  - /src/components/views/architecture-view.tsx
  - /src/components/views/audit-dashboard.tsx
  - /src/components/views/bridge-dashboard.tsx
  - /src/components/views/business-dashboard.tsx
  - /src/components/views/campaigns-view.tsx
  - /src/components/views/client-detail-view.tsx
  - /src/components/views/clients-view.tsx
  - /src/components/views/content-library-view.tsx
  - /src/components/views/context-dashboard.tsx
  - /src/components/views/context-view.tsx
  - /src/components/views/cs/index.tsx
  - /src/components/views/customers-view.tsx
  - /src/components/views/data-flow-view.tsx
  - /src/components/views/data-sources-view.tsx
  - /src/components/views/deals-view.tsx
  - /src/components/views/entity/entity-360-view.tsx
  - /src/components/views/finance-view.tsx
  - /src/components/views/finance/index.tsx
  - /src/components/views/govern-dashboard.tsx
  - /src/components/views/home-view.tsx
  - /src/components/views/integrations-view.tsx
  - /src/components/views/knowledge-dashboard.tsx
  - /src/components/views/knowledge-view.tsx
  - /src/components/views/leads-view.tsx
  - /src/components/views/marketing/index.tsx
  - /src/components/views/n8n-dashboard.tsx
  - /src/components/views/os-home-view-wired.tsx
  - /src/components/views/os-home-view.tsx
  - /src/components/views/pipeline-view.tsx
  - /src/components/views/products-view.tsx
  - /src/components/views/profile-view.tsx
  - /src/components/views/projects-view.tsx
  - /src/components/views/projects/index.tsx
  - /src/components/views/sales-hub-view.tsx
  - /src/components/views/sales/accounts-view.tsx
  - /src/components/views/sales/contacts-view.tsx
  - /src/components/views/sales/deals-view.tsx
  - /src/components/views/sales/index.ts
  - /src/components/views/sales/insights-view.tsx
  - /src/components/views/sales/leads-view.tsx
  - /src/components/views/sales/pipeline-view.tsx
  - /src/components/views/sales/situations-view.tsx
  - /src/components/views/sales/tasks-view.tsx
  - /src/components/views/sales/today-view.tsx
  - /src/components/views/services-view.tsx
  - /src/components/views/sessions-view.tsx
  - /src/components/views/shared/cross-domain-views.tsx
  - /src/components/views/strategic-hub-view.tsx
  - /src/components/views/stubs/admin-stub.tsx
  - /src/components/views/stubs/view-stub.tsx
  - /src/components/views/think-dashboard.tsx
  - /src/components/views/today-dashboard.tsx
  - /src/components/views/view-components.tsx
  - /src/components/views/view-stub.tsx
  - /src/components/views/website-manager-view.tsx
  - /src/components/website/blog.tsx
  - /src/components/website/dashboard.tsx
  - /src/components/website/media.tsx
  - /src/components/website/pages.tsx
  - /src/components/website/seo.tsx
  - /src/components/website/theme.tsx
  - /src/components/workflow-builder/workflow-canvas.tsx
  - /src/components/workspace/animated-content-router.tsx
  - /src/components/workspace/content-router.tsx
  - /src/components/workspace/dashboard-view.tsx
  - /src/components/workspace/data-density-scorer.ts
  - /src/components/workspace/feature-bag-sidebar.tsx
  - /src/components/workspace/loader-phase1.tsx
  - /src/components/workspace/settings-view.tsx
  - /src/components/workspace/workspace-config.ts
  - /src/components/workspace/workspace-shell-new.tsx
  - /src/config/os-shell-registry.ts
  - /src/config/plan-tiers.ts
  - /src/contexts/ctx-context.tsx
  - /src/contexts/tenant-context.tsx
  - /src/contexts/workspace-bag-context.tsx
  - /src/contexts/world-scope.tsx
  - /src/hooks/use-accelerator.ts
  - /src/hooks/use-agent-colony.ts
  - /src/hooks/use-api.ts
  - /src/hooks/use-billing.ts
  - /src/hooks/use-cs-data.ts
  - /src/hooks/use-flow-b.ts
  - /src/hooks/use-flow-c.ts
  - /src/hooks/use-l2.ts
  - /src/hooks/use-rbac.ts
  - /src/hooks/use-reduced-motion.ts
  - /src/hooks/use-signals.ts
  - /src/hooks/use-situations.ts
  - /src/hooks/use-toast.ts
  - /src/hooks/useAdminRoles.ts
  - /src/hooks/useCognitiveData.ts
  - /src/hooks/useDeals.ts
  - /src/hooks/useRBAC.ts
  - /src/hooks/useViewAccess.ts
  - /src/lib/api-client.ts
  - /src/lib/api-cs.ts
  - /src/lib/api.ts
  - /src/lib/app-urls.ts
  - /src/lib/billing-client.ts
  - /src/lib/entitlements.ts
  - /src/lib/l2-client.ts
  - /src/lib/onboarding-api.ts
  - /src/lib/rbac/roles.ts
  - /src/lib/rbac/types.ts
  - /src/lib/spine-client.ts
  - /src/lib/spine.ts
  - /src/lib/stream-client.ts
  - /src/lib/ui-audit-manifest.ts
  - /src/lib/utils.ts
  - /src/main.tsx
  - /src/pages/Dashboard.tsx
  - /src/routes.tsx
  - /src/shims/next-image.tsx
  - /src/shims/next-link.tsx
  - /src/shims/next-navigation.ts
  - /src/types/admin.ts
  - /src/types/ctx.ts
  - /src/types/externals.d.ts
  - /src/types/uuid.ts
  - /src/utils/supabase/client.ts
  - /src/utils/supabase/info.tsx
  - /src/vite-env.d.ts
  - /test-results/.last-run.json
  - /test-results/marketing-pages-Marketing--13490-tion-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--13490-tion-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--16371-ding-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--16371-ding-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--405bc-rity-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--405bc-rity-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--4f051-gnup-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--4f051-gnup-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--57179-vacy-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--57179-vacy-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--65af9-ures-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--65af9-ures-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--6ff66-erms-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--6ff66-erms-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--ac1d0-e-controls-are-keyboardable-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--ac1d0-e-controls-are-keyboardable-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--bc169-rces-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--bc169-rces-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--bc3a9--stay-responsive-at-desktop-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--bc3a9--stay-responsive-at-desktop-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--d1f49-s-stay-responsive-at-mobile-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--d1f49-s-stay-responsive-at-mobile-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--d521d-s-stay-responsive-at-tablet-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--d521d-s-stay-responsive-at-tablet-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--d6303-bout-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--d6303-bout-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Marketing--fec3a-tact-loads-without-redirect-chromium/error-context.md
  - /test-results/marketing-pages-Marketing--fec3a-tact-loads-without-redirect-chromium/test-failed-1.png
  - /test-results/marketing-pages-Pricing-re-60192-pp-pricing-redirects-to-app-chromium/error-context.md
  - /test-results/marketing-pages-Pricing-re-60192-pp-pricing-redirects-to-app-chromium/test-failed-1.png
  - /tsconfig.json
  - /tsconfig.node.json
  - /tsconfig.tsbuildinfo
  - /vite-env.d.ts
  - /vite.config.d.ts
  - /vite.config.ts

==========================================
SECTION 3: services/ - MICROSERVICES
==========================================


### services/act/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/src
	/src/lib

#### Files:
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/act.test.ts
  - /src/index.ts
  - /src/lib/execution.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /wrangler.toml

### services/admin/
#### Directory Structure:
	
	/.turbo
	/dashboard
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@neondatabase
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /dashboard/page.tsx
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/admin.test.ts
  - /src/index.ts
  - /tsconfig.json
  - /wrangler.toml

### services/agents/
#### Directory Structure:
	
	/.turbo
	/migrations
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /migrations/0001_create_agent_colony_runs.sql
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/agents.test.ts
  - /src/index.ts
  - /tsconfig.json
  - /vitest.config.mts
  - /wrangler.toml

### services/billing/
#### Directory Structure:
	
	/.turbo
	/lib
	/lib/__tests__
	/lib/supabase
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@neondatabase
	/src
	/src/__tests__

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /lib/__tests__/entitlement-enforcement.test.ts
  - /lib/__tests__/webhook-idempotency.test.ts
  - /lib/admin.ts
  - /lib/enforcement.ts
  - /lib/hooks.ts
  - /lib/index.ts
  - /lib/service.ts
  - /lib/supabase/server.ts
  - /lib/types.ts
  - /lib/webhooks.ts
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/__tests__/webhook-signature.test.ts
  - /src/billing-service.ts
  - /src/index.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.ts
  - /wrangler.toml

### services/cognitive-brain/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/.ignored
	/node_modules/.ignored/@neondatabase
	/node_modules/.ignored/@neondatabase/serverless
	/node_modules/.ignored/hono
	/node_modules/.ignored/hono/dist
	/node_modules/.ignored/hono/dist/adapter
	/node_modules/.ignored/hono/dist/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/adapter/bun
	/node_modules/.ignored/hono/dist/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/adapter/deno
	/node_modules/.ignored/hono/dist/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/adapter/netlify
	/node_modules/.ignored/hono/dist/adapter/service-worker
	/node_modules/.ignored/hono/dist/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs
	/node_modules/.ignored/hono/dist/cjs/adapter
	/node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/cjs/adapter/bun
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/cjs/adapter/deno
	/node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/cjs/adapter/netlify
	/node_modules/.ignored/hono/dist/cjs/adapter/service-worker
	/node_modules/.ignored/hono/dist/cjs/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs/client
	/node_modules/.ignored/hono/dist/cjs/helper
	/node_modules/.ignored/hono/dist/cjs/helper/accepts
	/node_modules/.ignored/hono/dist/cjs/helper/adapter
	/node_modules/.ignored/hono/dist/cjs/helper/conninfo
	/node_modules/.ignored/hono/dist/cjs/helper/cookie
	/node_modules/.ignored/hono/dist/cjs/helper/css
	/node_modules/.ignored/hono/dist/cjs/helper/dev
	/node_modules/.ignored/hono/dist/cjs/helper/factory
	/node_modules/.ignored/hono/dist/cjs/helper/html
	/node_modules/.ignored/hono/dist/cjs/helper/proxy
	/node_modules/.ignored/hono/dist/cjs/helper/route
	/node_modules/.ignored/hono/dist/cjs/helper/ssg
	/node_modules/.ignored/hono/dist/cjs/helper/streaming
	/node_modules/.ignored/hono/dist/cjs/helper/testing
	/node_modules/.ignored/hono/dist/cjs/helper/websocket
	/node_modules/.ignored/hono/dist/cjs/jsx
	/node_modules/.ignored/hono/dist/cjs/jsx/dom
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/jsx/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/middleware
	/node_modules/.ignored/hono/dist/cjs/middleware/basic-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/body-limit
	/node_modules/.ignored/hono/dist/cjs/middleware/cache
	/node_modules/.ignored/hono/dist/cjs/middleware/combine
	/node_modules/.ignored/hono/dist/cjs/middleware/compress
	/node_modules/.ignored/hono/dist/cjs/middleware/context-storage
	/node_modules/.ignored/hono/dist/cjs/middleware/cors
	/node_modules/.ignored/hono/dist/cjs/middleware/csrf
	/node_modules/.ignored/hono/dist/cjs/middleware/etag
	/node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/cjs/middleware/jwk
	/node_modules/.ignored/hono/dist/cjs/middleware/jwt
	/node_modules/.ignored/hono/dist/cjs/middleware/language
	/node_modules/.ignored/hono/dist/cjs/middleware/logger
	/node_modules/.ignored/hono/dist/cjs/middleware/method-override
	/node_modules/.ignored/hono/dist/cjs/middleware/powered-by
	/node_modules/.ignored/hono/dist/cjs/middleware/pretty-json
	/node_modules/.ignored/hono/dist/cjs/middleware/request-id
	/node_modules/.ignored/hono/dist/cjs/middleware/secure-headers
	/node_modules/.ignored/hono/dist/cjs/middleware/serve-static
	/node_modules/.ignored/hono/dist/cjs/middleware/timeout
	/node_modules/.ignored/hono/dist/cjs/middleware/timing
	/node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/cjs/preset
	/node_modules/.ignored/hono/dist/cjs/request
	/node_modules/.ignored/hono/dist/cjs/router
	/node_modules/.ignored/hono/dist/cjs/router/linear-router
	/node_modules/.ignored/hono/dist/cjs/router/pattern-router
	/node_modules/.ignored/hono/dist/cjs/router/reg-exp-router
	/node_modules/.ignored/hono/dist/cjs/router/smart-router
	/node_modules/.ignored/hono/dist/cjs/router/trie-router
	/node_modules/.ignored/hono/dist/cjs/utils
	/node_modules/.ignored/hono/dist/cjs/utils/jwt
	/node_modules/.ignored/hono/dist/cjs/validator
	/node_modules/.ignored/hono/dist/client
	/node_modules/.ignored/hono/dist/helper
	/node_modules/.ignored/hono/dist/helper/accepts
	/node_modules/.ignored/hono/dist/helper/adapter
	/node_modules/.ignored/hono/dist/helper/conninfo
	/node_modules/.ignored/hono/dist/helper/cookie
	/node_modules/.ignored/hono/dist/helper/css
	/node_modules/.ignored/hono/dist/helper/dev
	/node_modules/.ignored/hono/dist/helper/factory
	/node_modules/.ignored/hono/dist/helper/html
	/node_modules/.ignored/hono/dist/helper/proxy
	/node_modules/.ignored/hono/dist/helper/route
	/node_modules/.ignored/hono/dist/helper/ssg
	/node_modules/.ignored/hono/dist/helper/streaming
	/node_modules/.ignored/hono/dist/helper/testing
	/node_modules/.ignored/hono/dist/helper/websocket
	/node_modules/.ignored/hono/dist/jsx
	/node_modules/.ignored/hono/dist/jsx/dom
	/node_modules/.ignored/hono/dist/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/jsx/hooks
	/node_modules/.ignored/hono/dist/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/middleware
	/node_modules/.ignored/hono/dist/middleware/basic-auth
	/node_modules/.ignored/hono/dist/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/middleware/body-limit
	/node_modules/.ignored/hono/dist/middleware/cache
	/node_modules/.ignored/hono/dist/middleware/combine
	/node_modules/.ignored/hono/dist/middleware/compress
	/node_modules/.ignored/hono/dist/middleware/context-storage
	/node_modules/.ignored/hono/dist/middleware/cors
	/node_modules/.ignored/hono/dist/middleware/csrf
	/node_modules/.ignored/hono/dist/middleware/etag
	/node_modules/.ignored/hono/dist/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/middleware/jwk
	/node_modules/.ignored/hono/dist/middleware/jwt
	/node_modules/.ignored/hono/dist/middleware/language
	/node_modules/.ignored/hono/dist/middleware/logger
	/node_modules/.ignored/hono/dist/middleware/method-override
	/node_modules/.ignored/hono/dist/middleware/powered-by
	/node_modules/.ignored/hono/dist/middleware/pretty-json
	/node_modules/.ignored/hono/dist/middleware/request-id
	/node_modules/.ignored/hono/dist/middleware/secure-headers
	/node_modules/.ignored/hono/dist/middleware/serve-static
	/node_modules/.ignored/hono/dist/middleware/timeout
	/node_modules/.ignored/hono/dist/middleware/timing
	/node_modules/.ignored/hono/dist/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/preset
	/node_modules/.ignored/hono/dist/request
	/node_modules/.ignored/hono/dist/router
	/node_modules/.ignored/hono/dist/router/linear-router
	/node_modules/.ignored/hono/dist/router/pattern-router
	/node_modules/.ignored/hono/dist/router/reg-exp-router
	/node_modules/.ignored/hono/dist/router/smart-router
	/node_modules/.ignored/hono/dist/router/trie-router
	/node_modules/.ignored/hono/dist/types
	/node_modules/.ignored/hono/dist/types/adapter
	/node_modules/.ignored/hono/dist/types/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/types/adapter/bun
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/types/adapter/deno
	/node_modules/.ignored/hono/dist/types/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/types/adapter/netlify
	/node_modules/.ignored/hono/dist/types/adapter/service-worker
	/node_modules/.ignored/hono/dist/types/adapter/vercel
	/node_modules/.ignored/hono/dist/types/client
	/node_modules/.ignored/hono/dist/types/helper
	/node_modules/.ignored/hono/dist/types/helper/accepts
	/node_modules/.ignored/hono/dist/types/helper/adapter
	/node_modules/.ignored/hono/dist/types/helper/conninfo
	/node_modules/.ignored/hono/dist/types/helper/cookie
	/node_modules/.ignored/hono/dist/types/helper/css
	/node_modules/.ignored/hono/dist/types/helper/dev
	/node_modules/.ignored/hono/dist/types/helper/factory
	/node_modules/.ignored/hono/dist/types/helper/html
	/node_modules/.ignored/hono/dist/types/helper/proxy
	/node_modules/.ignored/hono/dist/types/helper/route
	/node_modules/.ignored/hono/dist/types/helper/ssg
	/node_modules/.ignored/hono/dist/types/helper/streaming
	/node_modules/.ignored/hono/dist/types/helper/testing
	/node_modules/.ignored/hono/dist/types/helper/websocket
	/node_modules/.ignored/hono/dist/types/jsx
	/node_modules/.ignored/hono/dist/types/jsx/dom
	/node_modules/.ignored/hono/dist/types/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/types/jsx/hooks
	/node_modules/.ignored/hono/dist/types/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/types/middleware
	/node_modules/.ignored/hono/dist/types/middleware/basic-auth
	/node_modules/.ignored/hono/dist/types/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/types/middleware/body-limit
	/node_modules/.ignored/hono/dist/types/middleware/cache
	/node_modules/.ignored/hono/dist/types/middleware/combine
	/node_modules/.ignored/hono/dist/types/middleware/compress
	/node_modules/.ignored/hono/dist/types/middleware/context-storage
	/node_modules/.ignored/hono/dist/types/middleware/cors
	/node_modules/.ignored/hono/dist/types/middleware/csrf
	/node_modules/.ignored/hono/dist/types/middleware/etag
	/node_modules/.ignored/hono/dist/types/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/types/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/types/middleware/jwk
	/node_modules/.ignored/hono/dist/types/middleware/jwt
	/node_modules/.ignored/hono/dist/types/middleware/language
	/node_modules/.ignored/hono/dist/types/middleware/logger
	/node_modules/.ignored/hono/dist/types/middleware/method-override
	/node_modules/.ignored/hono/dist/types/middleware/powered-by
	/node_modules/.ignored/hono/dist/types/middleware/pretty-json
	/node_modules/.ignored/hono/dist/types/middleware/request-id
	/node_modules/.ignored/hono/dist/types/middleware/secure-headers
	/node_modules/.ignored/hono/dist/types/middleware/serve-static
	/node_modules/.ignored/hono/dist/types/middleware/timeout
	/node_modules/.ignored/hono/dist/types/middleware/timing
	/node_modules/.ignored/hono/dist/types/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/types/preset
	/node_modules/.ignored/hono/dist/types/request
	/node_modules/.ignored/hono/dist/types/router
	/node_modules/.ignored/hono/dist/types/router/linear-router
	/node_modules/.ignored/hono/dist/types/router/pattern-router
	/node_modules/.ignored/hono/dist/types/router/reg-exp-router
	/node_modules/.ignored/hono/dist/types/router/smart-router
	/node_modules/.ignored/hono/dist/types/router/trie-router
	/node_modules/.ignored/hono/dist/types/utils
	/node_modules/.ignored/hono/dist/types/utils/jwt
	/node_modules/.ignored/hono/dist/types/validator
	/node_modules/.ignored/hono/dist/utils
	/node_modules/.ignored/hono/dist/utils/jwt
	/node_modules/.ignored/hono/dist/validator
	/node_modules/.ignored/zod
	/node_modules/.ignored/zod/src
	/node_modules/.ignored/zod/src/v3
	/node_modules/.ignored/zod/src/v3/benchmarks
	/node_modules/.ignored/zod/src/v3/helpers
	/node_modules/.ignored/zod/src/v3/locales
	/node_modules/.ignored/zod/src/v3/tests
	/node_modules/.ignored/zod/src/v4
	/node_modules/.ignored/zod/src/v4-mini
	/node_modules/.ignored/zod/src/v4/classic
	/node_modules/.ignored/zod/src/v4/classic/tests
	/node_modules/.ignored/zod/src/v4/core
	/node_modules/.ignored/zod/src/v4/core/tests
	/node_modules/.ignored/zod/src/v4/core/tests/locales
	/node_modules/.ignored/zod/src/v4/locales
	/node_modules/.ignored/zod/src/v4/mini
	/node_modules/.ignored/zod/src/v4/mini/tests
	/node_modules/.ignored/zod/v3
	/node_modules/.ignored/zod/v3/helpers
	/node_modules/.ignored/zod/v3/locales
	/node_modules/.ignored/zod/v4
	/node_modules/.ignored/zod/v4-mini
	/node_modules/.ignored/zod/v4/classic
	/node_modules/.ignored/zod/v4/core
	/node_modules/.ignored/zod/v4/locales
	/node_modules/.ignored/zod/v4/mini
	/node_modules/@cloudflare
	/node_modules/@neondatabase

#### Files:
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.ignored/@neondatabase/serverless/CHANGELOG.md
  - /node_modules/.ignored/@neondatabase/serverless/CONFIG.md
  - /node_modules/.ignored/@neondatabase/serverless/DEPLOY.md
  - /node_modules/.ignored/@neondatabase/serverless/DEVELOP.md
  - /node_modules/.ignored/@neondatabase/serverless/LICENSE
  - /node_modules/.ignored/@neondatabase/serverless/README.md
  - /node_modules/.ignored/@neondatabase/serverless/index.d.mts
  - /node_modules/.ignored/@neondatabase/serverless/index.d.ts
  - /node_modules/.ignored/@neondatabase/serverless/index.js
  - /node_modules/.ignored/@neondatabase/serverless/index.mjs
  - /node_modules/.ignored/@neondatabase/serverless/package.json
  - /node_modules/.ignored/hono/LICENSE
  - /node_modules/.ignored/hono/README.md
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/client.js
  - /node_modules/.ignored/hono/dist/cjs/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/cjs/client/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/types.js
  - /node_modules/.ignored/hono/dist/cjs/client/utils.js
  - /node_modules/.ignored/hono/dist/cjs/compose.js
  - /node_modules/.ignored/hono/dist/cjs/context.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/cjs/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/common.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/html/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/route/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/cjs/hono-base.js
  - /node_modules/.ignored/hono/dist/cjs/hono.js
  - /node_modules/.ignored/hono/dist/cjs/http-exception.js
  - /node_modules/.ignored/hono/dist/cjs/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/base.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/children.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/constants.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/types.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/utils.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/cjs/package.json
  - /node_modules/.ignored/hono/dist/cjs/preset/quick.js
  - /node_modules/.ignored/hono/dist/cjs/preset/tiny.js
  - /node_modules/.ignored/hono/dist/cjs/request.js
  - /node_modules/.ignored/hono/dist/cjs/request/constants.js
  - /node_modules/.ignored/hono/dist/cjs/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/accept.js
  - /node_modules/.ignored/hono/dist/cjs/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/cjs/utils/body.js
  - /node_modules/.ignored/hono/dist/cjs/utils/buffer.js
  - /node_modules/.ignored/hono/dist/cjs/utils/color.js
  - /node_modules/.ignored/hono/dist/cjs/utils/compress.js
  - /node_modules/.ignored/hono/dist/cjs/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/cjs/utils/constants.js
  - /node_modules/.ignored/hono/dist/cjs/utils/cookie.js
  - /node_modules/.ignored/hono/dist/cjs/utils/crypto.js
  - /node_modules/.ignored/hono/dist/cjs/utils/encode.js
  - /node_modules/.ignored/hono/dist/cjs/utils/filepath.js
  - /node_modules/.ignored/hono/dist/cjs/utils/handler.js
  - /node_modules/.ignored/hono/dist/cjs/utils/headers.js
  - /node_modules/.ignored/hono/dist/cjs/utils/html.js
  - /node_modules/.ignored/hono/dist/cjs/utils/http-status.js
  - /node_modules/.ignored/hono/dist/cjs/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/cjs/utils/mime.js
  - /node_modules/.ignored/hono/dist/cjs/utils/stream.js
  - /node_modules/.ignored/hono/dist/cjs/utils/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/url.js
  - /node_modules/.ignored/hono/dist/cjs/validator/index.js
  - /node_modules/.ignored/hono/dist/cjs/validator/utils.js
  - /node_modules/.ignored/hono/dist/cjs/validator/validator.js
  - /node_modules/.ignored/hono/dist/client/client.js
  - /node_modules/.ignored/hono/dist/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/client/index.js
  - /node_modules/.ignored/hono/dist/client/types.js
  - /node_modules/.ignored/hono/dist/client/utils.js
  - /node_modules/.ignored/hono/dist/compose.js
  - /node_modules/.ignored/hono/dist/context.js
  - /node_modules/.ignored/hono/dist/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/helper/css/common.js
  - /node_modules/.ignored/hono/dist/helper/css/index.js
  - /node_modules/.ignored/hono/dist/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/helper/html/index.js
  - /node_modules/.ignored/hono/dist/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/helper/route/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/hono-base.js
  - /node_modules/.ignored/hono/dist/hono.js
  - /node_modules/.ignored/hono/dist/http-exception.js
  - /node_modules/.ignored/hono/dist/index.js
  - /node_modules/.ignored/hono/dist/jsx/base.js
  - /node_modules/.ignored/hono/dist/jsx/children.js
  - /node_modules/.ignored/hono/dist/jsx/components.js
  - /node_modules/.ignored/hono/dist/jsx/constants.js
  - /node_modules/.ignored/hono/dist/jsx/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/index.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/jsx/types.js
  - /node_modules/.ignored/hono/dist/jsx/utils.js
  - /node_modules/.ignored/hono/dist/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/preset/quick.js
  - /node_modules/.ignored/hono/dist/preset/tiny.js
  - /node_modules/.ignored/hono/dist/request.js
  - /node_modules/.ignored/hono/dist/request/constants.js
  - /node_modules/.ignored/hono/dist/router.js
  - /node_modules/.ignored/hono/dist/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/types.js
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/server.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static-module.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/mod.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/client.d.ts
  - /node_modules/.ignored/hono/dist/types/client/fetch-result-please.d.ts
  - /node_modules/.ignored/hono/dist/types/client/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/types.d.ts
  - /node_modules/.ignored/hono/dist/types/client/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/compose.d.ts
  - /node_modules/.ignored/hono/dist/types/context.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/accepts.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/adapter/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/types.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/cookie/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/common.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/dev/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/factory/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/html/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/proxy/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/route/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/middleware.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/sse.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/text.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/testing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/websocket/index.d.ts
  - /node_modules/.ignored/hono/dist/types/hono-base.d.ts
  - /node_modules/.ignored/hono/dist/types/hono.d.ts
  - /node_modules/.ignored/hono/dist/types/http-exception.d.ts
  - /node_modules/.ignored/hono/dist/types/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/base.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/children.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/client.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/css.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/render.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/server.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/common.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-elements.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/streaming.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/types.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/basic-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/bearer-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/body-limit/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cache/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/combine/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/compress/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/context-storage/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cors/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/csrf/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/digest.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/ip-restriction/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jsx-renderer/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/jwk.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/language.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/logger/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/method-override/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/powered-by/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/pretty-json/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/request-id.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/permissions-policy.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/secure-headers.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/path.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timeout/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/timing.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/trailing-slash/index.d.ts
  - /node_modules/.ignored/hono/dist/types/package.json
  - /node_modules/.ignored/hono/dist/types/preset/quick.d.ts
  - /node_modules/.ignored/hono/dist/types/preset/tiny.d.ts
  - /node_modules/.ignored/hono/dist/types/request.d.ts
  - /node_modules/.ignored/hono/dist/types/request/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/matcher.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/prepared-router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/trie.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/accept.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/basic-auth.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/body.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/buffer.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/color.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/compress.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/concurrent.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/cookie.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/crypto.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/encode.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/filepath.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/headers.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/html.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/http-status.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/ipaddr.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwa.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jws.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/utf8.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/mime.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/url.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/index.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/validator.d.ts
  - /node_modules/.ignored/hono/dist/utils/accept.js
  - /node_modules/.ignored/hono/dist/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/utils/body.js
  - /node_modules/.ignored/hono/dist/utils/buffer.js
  - /node_modules/.ignored/hono/dist/utils/color.js
  - /node_modules/.ignored/hono/dist/utils/compress.js
  - /node_modules/.ignored/hono/dist/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/utils/constants.js
  - /node_modules/.ignored/hono/dist/utils/cookie.js
  - /node_modules/.ignored/hono/dist/utils/crypto.js
  - /node_modules/.ignored/hono/dist/utils/encode.js
  - /node_modules/.ignored/hono/dist/utils/filepath.js
  - /node_modules/.ignored/hono/dist/utils/handler.js
  - /node_modules/.ignored/hono/dist/utils/headers.js
  - /node_modules/.ignored/hono/dist/utils/html.js
  - /node_modules/.ignored/hono/dist/utils/http-status.js
  - /node_modules/.ignored/hono/dist/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/utils/mime.js
  - /node_modules/.ignored/hono/dist/utils/stream.js
  - /node_modules/.ignored/hono/dist/utils/types.js
  - /node_modules/.ignored/hono/dist/utils/url.js
  - /node_modules/.ignored/hono/dist/validator/index.js
  - /node_modules/.ignored/hono/dist/validator/utils.js
  - /node_modules/.ignored/hono/dist/validator/validator.js
  - /node_modules/.ignored/hono/package.json
  - /node_modules/.ignored/zod/LICENSE
  - /node_modules/.ignored/zod/README.md
  - /node_modules/.ignored/zod/index.cjs
  - /node_modules/.ignored/zod/index.d.cts
  - /node_modules/.ignored/zod/index.d.ts
  - /node_modules/.ignored/zod/index.js
  - /node_modules/.ignored/zod/package.json
  - /node_modules/.ignored/zod/src/index.ts
  - /node_modules/.ignored/zod/src/v3/ZodError.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/datetime.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/discriminatedUnion.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/index.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/ipv4.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/object.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/primitives.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/realworld.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/string.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/union.ts
  - /node_modules/.ignored/zod/src/v3/errors.ts
  - /node_modules/.ignored/zod/src/v3/external.ts
  - /node_modules/.ignored/zod/src/v3/helpers/enumUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/errorUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/parseUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/partialUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/typeAliases.ts
  - /node_modules/.ignored/zod/src/v3/helpers/util.ts
  - /node_modules/.ignored/zod/src/v3/index.ts
  - /node_modules/.ignored/zod/src/v3/locales/en.ts
  - /node_modules/.ignored/zod/src/v3/standard-schema.ts
  - /node_modules/.ignored/zod/src/v3/tests/Mocker.ts
  - /node_modules/.ignored/zod/src/v3/tests/all-errors.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/anyunknown.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/array.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/async-parsing.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/async-refinements.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/base.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/bigint.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/branded.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/catch.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/coerce.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/complex.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/custom.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/date.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/deepmasking.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/default.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/description.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/discriminated-unions.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/enum.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/firstparty.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/firstpartyschematypes.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/function.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/generics.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/instanceof.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/intersection.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/language-server.source.ts
  - /node_modules/.ignored/zod/src/v3/tests/language-server.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/literal.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/map.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/masking.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/mocker.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nan.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nativeEnum.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nullable.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object-augmentation.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object-in-es5-env.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/optional.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/parseUtil.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/parser.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/partials.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/pickomit.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/pipeline.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/preprocess.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/primitive.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/promise.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/readonly.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/record.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/recursive.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/refine.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/safeparse.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/set.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/standard-schema.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/string.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/transformer.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/tuple.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/unions.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/validations.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/void.test.ts
  - /node_modules/.ignored/zod/src/v3/types.ts
  - /node_modules/.ignored/zod/src/v4-mini/index.ts
  - /node_modules/.ignored/zod/src/v4/classic/checks.ts
  - /node_modules/.ignored/zod/src/v4/classic/coerce.ts
  - /node_modules/.ignored/zod/src/v4/classic/compat.ts
  - /node_modules/.ignored/zod/src/v4/classic/errors.ts
  - /node_modules/.ignored/zod/src/v4/classic/external.ts
  - /node_modules/.ignored/zod/src/v4/classic/index.ts
  - /node_modules/.ignored/zod/src/v4/classic/iso.ts
  - /node_modules/.ignored/zod/src/v4/classic/parse.ts
  - /node_modules/.ignored/zod/src/v4/classic/schemas.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/anyunknown.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/array.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/assignability.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/async-parsing.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/async-refinements.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/base.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/bigint.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/brand.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/catch.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/coalesce.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/coerce.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/continuability.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/custom.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/date.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/datetime.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/default.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/description.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/discriminated-unions.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/enum.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/error-utils.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/file.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/firstparty.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/function.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/generics.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/instanceof.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/intersection.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/json.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/lazy.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/literal.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/map.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nan.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nested-refine.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nonoptional.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nullable.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/optional.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/partial.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/pickomit.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/pipe.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/prefault.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/preprocess.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/primitive.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/promise.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/prototypes.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/readonly.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/record.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/recursive-types.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/refine.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/registries.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/set.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/standard-schema.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/string-formats.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/string.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/stringbool.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/template-literal.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/to-json-schema.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/transform.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/tuple.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/union.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/validations.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/void.test.ts
  - /node_modules/.ignored/zod/src/v4/core/api.ts
  - /node_modules/.ignored/zod/src/v4/core/checks.ts
  - /node_modules/.ignored/zod/src/v4/core/config.ts
  - /node_modules/.ignored/zod/src/v4/core/core.ts
  - /node_modules/.ignored/zod/src/v4/core/doc.ts
  - /node_modules/.ignored/zod/src/v4/core/errors.ts
  - /node_modules/.ignored/zod/src/v4/core/function.ts
  - /node_modules/.ignored/zod/src/v4/core/index.ts
  - /node_modules/.ignored/zod/src/v4/core/json-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/parse.ts
  - /node_modules/.ignored/zod/src/v4/core/regexes.ts
  - /node_modules/.ignored/zod/src/v4/core/registries.ts
  - /node_modules/.ignored/zod/src/v4/core/schemas.ts
  - /node_modules/.ignored/zod/src/v4/core/standard-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/be.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/en.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/ru.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/tr.test.ts
  - /node_modules/.ignored/zod/src/v4/core/to-json-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/util.ts
  - /node_modules/.ignored/zod/src/v4/core/versions.ts
  - /node_modules/.ignored/zod/src/v4/core/zsf.ts
  - /node_modules/.ignored/zod/src/v4/index.ts
  - /node_modules/.ignored/zod/src/v4/locales/ar.ts
  - /node_modules/.ignored/zod/src/v4/locales/az.ts
  - /node_modules/.ignored/zod/src/v4/locales/be.ts
  - /node_modules/.ignored/zod/src/v4/locales/ca.ts
  - /node_modules/.ignored/zod/src/v4/locales/cs.ts
  - /node_modules/.ignored/zod/src/v4/locales/de.ts
  - /node_modules/.ignored/zod/src/v4/locales/en.ts
  - /node_modules/.ignored/zod/src/v4/locales/eo.ts
  - /node_modules/.ignored/zod/src/v4/locales/es.ts
  - /node_modules/.ignored/zod/src/v4/locales/fa.ts
  - /node_modules/.ignored/zod/src/v4/locales/fi.ts
  - /node_modules/.ignored/zod/src/v4/locales/fr-CA.ts
  - /node_modules/.ignored/zod/src/v4/locales/fr.ts
  - /node_modules/.ignored/zod/src/v4/locales/he.ts
  - /node_modules/.ignored/zod/src/v4/locales/hu.ts
  - /node_modules/.ignored/zod/src/v4/locales/id.ts
  - /node_modules/.ignored/zod/src/v4/locales/index.ts
  - /node_modules/.ignored/zod/src/v4/locales/it.ts
  - /node_modules/.ignored/zod/src/v4/locales/ja.ts
  - /node_modules/.ignored/zod/src/v4/locales/kh.ts
  - /node_modules/.ignored/zod/src/v4/locales/ko.ts
  - /node_modules/.ignored/zod/src/v4/locales/mk.ts
  - /node_modules/.ignored/zod/src/v4/locales/ms.ts
  - /node_modules/.ignored/zod/src/v4/locales/nl.ts
  - /node_modules/.ignored/zod/src/v4/locales/no.ts
  - /node_modules/.ignored/zod/src/v4/locales/ota.ts
  - /node_modules/.ignored/zod/src/v4/locales/pl.ts
  - /node_modules/.ignored/zod/src/v4/locales/ps.ts
  - /node_modules/.ignored/zod/src/v4/locales/pt.ts
  - /node_modules/.ignored/zod/src/v4/locales/ru.ts
  - /node_modules/.ignored/zod/src/v4/locales/sl.ts
  - /node_modules/.ignored/zod/src/v4/locales/sv.ts
  - /node_modules/.ignored/zod/src/v4/locales/ta.ts
  - /node_modules/.ignored/zod/src/v4/locales/th.ts
  - /node_modules/.ignored/zod/src/v4/locales/tr.ts
  - /node_modules/.ignored/zod/src/v4/locales/ua.ts
  - /node_modules/.ignored/zod/src/v4/locales/ur.ts
  - /node_modules/.ignored/zod/src/v4/locales/vi.ts
  - /node_modules/.ignored/zod/src/v4/locales/zh-CN.ts
  - /node_modules/.ignored/zod/src/v4/locales/zh-TW.ts
  - /node_modules/.ignored/zod/src/v4/mini/checks.ts
  - /node_modules/.ignored/zod/src/v4/mini/coerce.ts
  - /node_modules/.ignored/zod/src/v4/mini/external.ts
  - /node_modules/.ignored/zod/src/v4/mini/index.ts
  - /node_modules/.ignored/zod/src/v4/mini/iso.ts
  - /node_modules/.ignored/zod/src/v4/mini/parse.ts
  - /node_modules/.ignored/zod/src/v4/mini/schemas.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/assignability.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/brand.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/checks.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/computed.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/functions.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/prototypes.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/recursive-types.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/string.test.ts
  - /node_modules/.ignored/zod/v3/ZodError.cjs
  - /node_modules/.ignored/zod/v3/ZodError.d.cts
  - /node_modules/.ignored/zod/v3/ZodError.d.ts
  - /node_modules/.ignored/zod/v3/ZodError.js
  - /node_modules/.ignored/zod/v3/errors.cjs
  - /node_modules/.ignored/zod/v3/errors.d.cts
  - /node_modules/.ignored/zod/v3/errors.d.ts
  - /node_modules/.ignored/zod/v3/errors.js
  - /node_modules/.ignored/zod/v3/external.cjs
  - /node_modules/.ignored/zod/v3/external.d.cts
  - /node_modules/.ignored/zod/v3/external.d.ts
  - /node_modules/.ignored/zod/v3/external.js
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.js
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.js
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.js
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.js
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.cjs
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.d.cts
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.d.ts
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.js
  - /node_modules/.ignored/zod/v3/helpers/util.cjs
  - /node_modules/.ignored/zod/v3/helpers/util.d.cts
  - /node_modules/.ignored/zod/v3/helpers/util.d.ts
  - /node_modules/.ignored/zod/v3/helpers/util.js
  - /node_modules/.ignored/zod/v3/index.cjs
  - /node_modules/.ignored/zod/v3/index.d.cts
  - /node_modules/.ignored/zod/v3/index.d.ts
  - /node_modules/.ignored/zod/v3/index.js
  - /node_modules/.ignored/zod/v3/locales/en.cjs
  - /node_modules/.ignored/zod/v3/locales/en.d.cts
  - /node_modules/.ignored/zod/v3/locales/en.d.ts
  - /node_modules/.ignored/zod/v3/locales/en.js
  - /node_modules/.ignored/zod/v3/standard-schema.cjs
  - /node_modules/.ignored/zod/v3/standard-schema.d.cts
  - /node_modules/.ignored/zod/v3/standard-schema.d.ts
  - /node_modules/.ignored/zod/v3/standard-schema.js
  - /node_modules/.ignored/zod/v3/types.cjs
  - /node_modules/.ignored/zod/v3/types.d.cts
  - /node_modules/.ignored/zod/v3/types.d.ts
  - /node_modules/.ignored/zod/v3/types.js
  - /node_modules/.ignored/zod/v4-mini/index.cjs
  - /node_modules/.ignored/zod/v4-mini/index.d.cts
  - /node_modules/.ignored/zod/v4-mini/index.d.ts
  - /node_modules/.ignored/zod/v4-mini/index.js
  - /node_modules/.ignored/zod/v4/classic/checks.cjs
  - /node_modules/.ignored/zod/v4/classic/checks.d.cts
  - /node_modules/.ignored/zod/v4/classic/checks.d.ts
  - /node_modules/.ignored/zod/v4/classic/checks.js
  - /node_modules/.ignored/zod/v4/classic/coerce.cjs
  - /node_modules/.ignored/zod/v4/classic/coerce.d.cts
  - /node_modules/.ignored/zod/v4/classic/coerce.d.ts
  - /node_modules/.ignored/zod/v4/classic/coerce.js
  - /node_modules/.ignored/zod/v4/classic/compat.cjs
  - /node_modules/.ignored/zod/v4/classic/compat.d.cts
  - /node_modules/.ignored/zod/v4/classic/compat.d.ts
  - /node_modules/.ignored/zod/v4/classic/compat.js
  - /node_modules/.ignored/zod/v4/classic/errors.cjs
  - /node_modules/.ignored/zod/v4/classic/errors.d.cts
  - /node_modules/.ignored/zod/v4/classic/errors.d.ts
  - /node_modules/.ignored/zod/v4/classic/errors.js
  - /node_modules/.ignored/zod/v4/classic/external.cjs
  - /node_modules/.ignored/zod/v4/classic/external.d.cts
  - /node_modules/.ignored/zod/v4/classic/external.d.ts
  - /node_modules/.ignored/zod/v4/classic/external.js
  - /node_modules/.ignored/zod/v4/classic/index.cjs
  - /node_modules/.ignored/zod/v4/classic/index.d.cts
  - /node_modules/.ignored/zod/v4/classic/index.d.ts
  - /node_modules/.ignored/zod/v4/classic/index.js
  - /node_modules/.ignored/zod/v4/classic/iso.cjs
  - /node_modules/.ignored/zod/v4/classic/iso.d.cts
  - /node_modules/.ignored/zod/v4/classic/iso.d.ts
  - /node_modules/.ignored/zod/v4/classic/iso.js
  - /node_modules/.ignored/zod/v4/classic/parse.cjs
  - /node_modules/.ignored/zod/v4/classic/parse.d.cts
  - /node_modules/.ignored/zod/v4/classic/parse.d.ts
  - /node_modules/.ignored/zod/v4/classic/parse.js
  - /node_modules/.ignored/zod/v4/classic/schemas.cjs
  - /node_modules/.ignored/zod/v4/classic/schemas.d.cts
  - /node_modules/.ignored/zod/v4/classic/schemas.d.ts
  - /node_modules/.ignored/zod/v4/classic/schemas.js
  - /node_modules/.ignored/zod/v4/core/api.cjs
  - /node_modules/.ignored/zod/v4/core/api.d.cts
  - /node_modules/.ignored/zod/v4/core/api.d.ts
  - /node_modules/.ignored/zod/v4/core/api.js
  - /node_modules/.ignored/zod/v4/core/checks.cjs
  - /node_modules/.ignored/zod/v4/core/checks.d.cts
  - /node_modules/.ignored/zod/v4/core/checks.d.ts
  - /node_modules/.ignored/zod/v4/core/checks.js
  - /node_modules/.ignored/zod/v4/core/core.cjs
  - /node_modules/.ignored/zod/v4/core/core.d.cts
  - /node_modules/.ignored/zod/v4/core/core.d.ts
  - /node_modules/.ignored/zod/v4/core/core.js
  - /node_modules/.ignored/zod/v4/core/doc.cjs
  - /node_modules/.ignored/zod/v4/core/doc.d.cts
  - /node_modules/.ignored/zod/v4/core/doc.d.ts
  - /node_modules/.ignored/zod/v4/core/doc.js
  - /node_modules/.ignored/zod/v4/core/errors.cjs
  - /node_modules/.ignored/zod/v4/core/errors.d.cts
  - /node_modules/.ignored/zod/v4/core/errors.d.ts
  - /node_modules/.ignored/zod/v4/core/errors.js
  - /node_modules/.ignored/zod/v4/core/function.cjs
  - /node_modules/.ignored/zod/v4/core/function.d.cts
  - /node_modules/.ignored/zod/v4/core/function.d.ts
  - /node_modules/.ignored/zod/v4/core/function.js
  - /node_modules/.ignored/zod/v4/core/index.cjs
  - /node_modules/.ignored/zod/v4/core/index.d.cts
  - /node_modules/.ignored/zod/v4/core/index.d.ts
  - /node_modules/.ignored/zod/v4/core/index.js
  - /node_modules/.ignored/zod/v4/core/json-schema.cjs
  - /node_modules/.ignored/zod/v4/core/json-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/json-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/json-schema.js
  - /node_modules/.ignored/zod/v4/core/parse.cjs
  - /node_modules/.ignored/zod/v4/core/parse.d.cts
  - /node_modules/.ignored/zod/v4/core/parse.d.ts
  - /node_modules/.ignored/zod/v4/core/parse.js
  - /node_modules/.ignored/zod/v4/core/regexes.cjs
  - /node_modules/.ignored/zod/v4/core/regexes.d.cts
  - /node_modules/.ignored/zod/v4/core/regexes.d.ts
  - /node_modules/.ignored/zod/v4/core/regexes.js
  - /node_modules/.ignored/zod/v4/core/registries.cjs
  - /node_modules/.ignored/zod/v4/core/registries.d.cts
  - /node_modules/.ignored/zod/v4/core/registries.d.ts
  - /node_modules/.ignored/zod/v4/core/registries.js
  - /node_modules/.ignored/zod/v4/core/schemas.cjs
  - /node_modules/.ignored/zod/v4/core/schemas.d.cts
  - /node_modules/.ignored/zod/v4/core/schemas.d.ts
  - /node_modules/.ignored/zod/v4/core/schemas.js
  - /node_modules/.ignored/zod/v4/core/standard-schema.cjs
  - /node_modules/.ignored/zod/v4/core/standard-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/standard-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/standard-schema.js
  - /node_modules/.ignored/zod/v4/core/to-json-schema.cjs
  - /node_modules/.ignored/zod/v4/core/to-json-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/to-json-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/to-json-schema.js
  - /node_modules/.ignored/zod/v4/core/util.cjs
  - /node_modules/.ignored/zod/v4/core/util.d.cts
  - /node_modules/.ignored/zod/v4/core/util.d.ts
  - /node_modules/.ignored/zod/v4/core/util.js
  - /node_modules/.ignored/zod/v4/core/versions.cjs
  - /node_modules/.ignored/zod/v4/core/versions.d.cts
  - /node_modules/.ignored/zod/v4/core/versions.d.ts
  - /node_modules/.ignored/zod/v4/core/versions.js
  - /node_modules/.ignored/zod/v4/index.cjs
  - /node_modules/.ignored/zod/v4/index.d.cts
  - /node_modules/.ignored/zod/v4/index.d.ts
  - /node_modules/.ignored/zod/v4/index.js
  - /node_modules/.ignored/zod/v4/locales/ar.cjs
  - /node_modules/.ignored/zod/v4/locales/ar.d.cts
  - /node_modules/.ignored/zod/v4/locales/ar.d.ts
  - /node_modules/.ignored/zod/v4/locales/ar.js
  - /node_modules/.ignored/zod/v4/locales/az.cjs
  - /node_modules/.ignored/zod/v4/locales/az.d.cts
  - /node_modules/.ignored/zod/v4/locales/az.d.ts
  - /node_modules/.ignored/zod/v4/locales/az.js
  - /node_modules/.ignored/zod/v4/locales/be.cjs
  - /node_modules/.ignored/zod/v4/locales/be.d.cts
  - /node_modules/.ignored/zod/v4/locales/be.d.ts
  - /node_modules/.ignored/zod/v4/locales/be.js
  - /node_modules/.ignored/zod/v4/locales/ca.cjs
  - /node_modules/.ignored/zod/v4/locales/ca.d.cts
  - /node_modules/.ignored/zod/v4/locales/ca.d.ts
  - /node_modules/.ignored/zod/v4/locales/ca.js
  - /node_modules/.ignored/zod/v4/locales/cs.cjs
  - /node_modules/.ignored/zod/v4/locales/cs.d.cts
  - /node_modules/.ignored/zod/v4/locales/cs.d.ts
  - /node_modules/.ignored/zod/v4/locales/cs.js
  - /node_modules/.ignored/zod/v4/locales/de.cjs
  - /node_modules/.ignored/zod/v4/locales/de.d.cts
  - /node_modules/.ignored/zod/v4/locales/de.d.ts
  - /node_modules/.ignored/zod/v4/locales/de.js
  - /node_modules/.ignored/zod/v4/locales/en.cjs
  - /node_modules/.ignored/zod/v4/locales/en.d.cts
  - /node_modules/.ignored/zod/v4/locales/en.d.ts
  - /node_modules/.ignored/zod/v4/locales/en.js
  - /node_modules/.ignored/zod/v4/locales/eo.cjs
  - /node_modules/.ignored/zod/v4/locales/eo.d.cts
  - /node_modules/.ignored/zod/v4/locales/eo.d.ts
  - /node_modules/.ignored/zod/v4/locales/eo.js
  - /node_modules/.ignored/zod/v4/locales/es.cjs
  - /node_modules/.ignored/zod/v4/locales/es.d.cts
  - /node_modules/.ignored/zod/v4/locales/es.d.ts
  - /node_modules/.ignored/zod/v4/locales/es.js
  - /node_modules/.ignored/zod/v4/locales/fa.cjs
  - /node_modules/.ignored/zod/v4/locales/fa.d.cts
  - /node_modules/.ignored/zod/v4/locales/fa.d.ts
  - /node_modules/.ignored/zod/v4/locales/fa.js
  - /node_modules/.ignored/zod/v4/locales/fi.cjs
  - /node_modules/.ignored/zod/v4/locales/fi.d.cts
  - /node_modules/.ignored/zod/v4/locales/fi.d.ts
  - /node_modules/.ignored/zod/v4/locales/fi.js
  - /node_modules/.ignored/zod/v4/locales/fr-CA.cjs
  - /node_modules/.ignored/zod/v4/locales/fr-CA.d.cts
  - /node_modules/.ignored/zod/v4/locales/fr-CA.d.ts
  - /node_modules/.ignored/zod/v4/locales/fr-CA.js
  - /node_modules/.ignored/zod/v4/locales/fr.cjs
  - /node_modules/.ignored/zod/v4/locales/fr.d.cts
  - /node_modules/.ignored/zod/v4/locales/fr.d.ts
  - /node_modules/.ignored/zod/v4/locales/fr.js
  - /node_modules/.ignored/zod/v4/locales/he.cjs
  - /node_modules/.ignored/zod/v4/locales/he.d.cts
  - /node_modules/.ignored/zod/v4/locales/he.d.ts
  - /node_modules/.ignored/zod/v4/locales/he.js
  - /node_modules/.ignored/zod/v4/locales/hu.cjs
  - /node_modules/.ignored/zod/v4/locales/hu.d.cts
  - /node_modules/.ignored/zod/v4/locales/hu.d.ts
  - /node_modules/.ignored/zod/v4/locales/hu.js
  - /node_modules/.ignored/zod/v4/locales/id.cjs
  - /node_modules/.ignored/zod/v4/locales/id.d.cts
  - /node_modules/.ignored/zod/v4/locales/id.d.ts
  - /node_modules/.ignored/zod/v4/locales/id.js
  - /node_modules/.ignored/zod/v4/locales/index.cjs
  - /node_modules/.ignored/zod/v4/locales/index.d.cts
  - /node_modules/.ignored/zod/v4/locales/index.d.ts
  - /node_modules/.ignored/zod/v4/locales/index.js
  - /node_modules/.ignored/zod/v4/locales/it.cjs
  - /node_modules/.ignored/zod/v4/locales/it.d.cts
  - /node_modules/.ignored/zod/v4/locales/it.d.ts
  - /node_modules/.ignored/zod/v4/locales/it.js
  - /node_modules/.ignored/zod/v4/locales/ja.cjs
  - /node_modules/.ignored/zod/v4/locales/ja.d.cts
  - /node_modules/.ignored/zod/v4/locales/ja.d.ts
  - /node_modules/.ignored/zod/v4/locales/ja.js
  - /node_modules/.ignored/zod/v4/locales/kh.cjs
  - /node_modules/.ignored/zod/v4/locales/kh.d.cts
  - /node_modules/.ignored/zod/v4/locales/kh.d.ts
  - /node_modules/.ignored/zod/v4/locales/kh.js
  - /node_modules/.ignored/zod/v4/locales/ko.cjs
  - /node_modules/.ignored/zod/v4/locales/ko.d.cts
  - /node_modules/.ignored/zod/v4/locales/ko.d.ts
  - /node_modules/.ignored/zod/v4/locales/ko.js
  - /node_modules/.ignored/zod/v4/locales/mk.cjs
  - /node_modules/.ignored/zod/v4/locales/mk.d.cts
  - /node_modules/.ignored/zod/v4/locales/mk.d.ts
  - /node_modules/.ignored/zod/v4/locales/mk.js
  - /node_modules/.ignored/zod/v4/locales/ms.cjs
  - /node_modules/.ignored/zod/v4/locales/ms.d.cts
  - /node_modules/.ignored/zod/v4/locales/ms.d.ts
  - /node_modules/.ignored/zod/v4/locales/ms.js
  - /node_modules/.ignored/zod/v4/locales/nl.cjs
  - /node_modules/.ignored/zod/v4/locales/nl.d.cts
  - /node_modules/.ignored/zod/v4/locales/nl.d.ts
  - /node_modules/.ignored/zod/v4/locales/nl.js
  - /node_modules/.ignored/zod/v4/locales/no.cjs
  - /node_modules/.ignored/zod/v4/locales/no.d.cts
  - /node_modules/.ignored/zod/v4/locales/no.d.ts
  - /node_modules/.ignored/zod/v4/locales/no.js
  - /node_modules/.ignored/zod/v4/locales/ota.cjs
  - /node_modules/.ignored/zod/v4/locales/ota.d.cts
  - /node_modules/.ignored/zod/v4/locales/ota.d.ts
  - /node_modules/.ignored/zod/v4/locales/ota.js
  - /node_modules/.ignored/zod/v4/locales/pl.cjs
  - /node_modules/.ignored/zod/v4/locales/pl.d.cts
  - /node_modules/.ignored/zod/v4/locales/pl.d.ts
  - /node_modules/.ignored/zod/v4/locales/pl.js
  - /node_modules/.ignored/zod/v4/locales/ps.cjs
  - /node_modules/.ignored/zod/v4/locales/ps.d.cts
  - /node_modules/.ignored/zod/v4/locales/ps.d.ts
  - /node_modules/.ignored/zod/v4/locales/ps.js
  - /node_modules/.ignored/zod/v4/locales/pt.cjs
  - /node_modules/.ignored/zod/v4/locales/pt.d.cts
  - /node_modules/.ignored/zod/v4/locales/pt.d.ts
  - /node_modules/.ignored/zod/v4/locales/pt.js
  - /node_modules/.ignored/zod/v4/locales/ru.cjs
  - /node_modules/.ignored/zod/v4/locales/ru.d.cts
  - /node_modules/.ignored/zod/v4/locales/ru.d.ts
  - /node_modules/.ignored/zod/v4/locales/ru.js
  - /node_modules/.ignored/zod/v4/locales/sl.cjs
  - /node_modules/.ignored/zod/v4/locales/sl.d.cts
  - /node_modules/.ignored/zod/v4/locales/sl.d.ts
  - /node_modules/.ignored/zod/v4/locales/sl.js
  - /node_modules/.ignored/zod/v4/locales/sv.cjs
  - /node_modules/.ignored/zod/v4/locales/sv.d.cts
  - /node_modules/.ignored/zod/v4/locales/sv.d.ts
  - /node_modules/.ignored/zod/v4/locales/sv.js
  - /node_modules/.ignored/zod/v4/locales/ta.cjs
  - /node_modules/.ignored/zod/v4/locales/ta.d.cts
  - /node_modules/.ignored/zod/v4/locales/ta.d.ts
  - /node_modules/.ignored/zod/v4/locales/ta.js
  - /node_modules/.ignored/zod/v4/locales/th.cjs
  - /node_modules/.ignored/zod/v4/locales/th.d.cts
  - /node_modules/.ignored/zod/v4/locales/th.d.ts
  - /node_modules/.ignored/zod/v4/locales/th.js
  - /node_modules/.ignored/zod/v4/locales/tr.cjs
  - /node_modules/.ignored/zod/v4/locales/tr.d.cts
  - /node_modules/.ignored/zod/v4/locales/tr.d.ts
  - /node_modules/.ignored/zod/v4/locales/tr.js
  - /node_modules/.ignored/zod/v4/locales/ua.cjs
  - /node_modules/.ignored/zod/v4/locales/ua.d.cts
  - /node_modules/.ignored/zod/v4/locales/ua.d.ts
  - /node_modules/.ignored/zod/v4/locales/ua.js
  - /node_modules/.ignored/zod/v4/locales/ur.cjs
  - /node_modules/.ignored/zod/v4/locales/ur.d.cts
  - /node_modules/.ignored/zod/v4/locales/ur.d.ts
  - /node_modules/.ignored/zod/v4/locales/ur.js
  - /node_modules/.ignored/zod/v4/locales/vi.cjs
  - /node_modules/.ignored/zod/v4/locales/vi.d.cts
  - /node_modules/.ignored/zod/v4/locales/vi.d.ts
  - /node_modules/.ignored/zod/v4/locales/vi.js
  - /node_modules/.ignored/zod/v4/locales/zh-CN.cjs
  - /node_modules/.ignored/zod/v4/locales/zh-CN.d.cts
  - /node_modules/.ignored/zod/v4/locales/zh-CN.d.ts
  - /node_modules/.ignored/zod/v4/locales/zh-CN.js
  - /node_modules/.ignored/zod/v4/locales/zh-TW.cjs
  - /node_modules/.ignored/zod/v4/locales/zh-TW.d.cts
  - /node_modules/.ignored/zod/v4/locales/zh-TW.d.ts
  - /node_modules/.ignored/zod/v4/locales/zh-TW.js
  - /node_modules/.ignored/zod/v4/mini/checks.cjs
  - /node_modules/.ignored/zod/v4/mini/checks.d.cts
  - /node_modules/.ignored/zod/v4/mini/checks.d.ts
  - /node_modules/.ignored/zod/v4/mini/checks.js
  - /node_modules/.ignored/zod/v4/mini/coerce.cjs
  - /node_modules/.ignored/zod/v4/mini/coerce.d.cts
  - /node_modules/.ignored/zod/v4/mini/coerce.d.ts
  - /node_modules/.ignored/zod/v4/mini/coerce.js
  - /node_modules/.ignored/zod/v4/mini/external.cjs
  - /node_modules/.ignored/zod/v4/mini/external.d.cts
  - /node_modules/.ignored/zod/v4/mini/external.d.ts
  - /node_modules/.ignored/zod/v4/mini/external.js
  - /node_modules/.ignored/zod/v4/mini/index.cjs
  - /node_modules/.ignored/zod/v4/mini/index.d.cts
  - /node_modules/.ignored/zod/v4/mini/index.d.ts
  - /node_modules/.ignored/zod/v4/mini/index.js
  - /node_modules/.ignored/zod/v4/mini/iso.cjs
  - /node_modules/.ignored/zod/v4/mini/iso.d.cts
  - /node_modules/.ignored/zod/v4/mini/iso.d.ts
  - /node_modules/.ignored/zod/v4/mini/iso.js
  - /node_modules/.ignored/zod/v4/mini/parse.cjs
  - /node_modules/.ignored/zod/v4/mini/parse.d.cts
  - /node_modules/.ignored/zod/v4/mini/parse.d.ts
  - /node_modules/.ignored/zod/v4/mini/parse.js
  - /node_modules/.ignored/zod/v4/mini/schemas.cjs
  - /node_modules/.ignored/zod/v4/mini/schemas.d.cts
  - /node_modules/.ignored/zod/v4/mini/schemas.d.ts
  - /node_modules/.ignored/zod/v4/mini/schemas.js

### services/connector/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/dist
	/dist/connector
	/dist/services
	/dist/services/connector
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@neondatabase
	/node_modules/@supabase
	/src
	/src/routes

#### Files:
  - /.dev.vars.example
  - /.turbo/turbo-build.log
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /dist/connector/tsconfig.tsbuildinfo
  - /dist/services/connector/tsconfig.tsbuildinfo
  - /dist/tsconfig.tsbuildinfo
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/connector.test.ts
  - /src/index.ts
  - /src/routes/internal.ts
  - /src/types.ts
  - /tsconfig.json
  - /wrangler.toml

### services/connector-sync/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /package.json
  - /src/index.ts
  - /wrangler.toml

### services/gateway/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/node_modules
	/node_modules/.bin
	/node_modules/.cache
	/node_modules/.cache/wrangler
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/src

#### Files:
  - /.DS_Store
  - /.dev.vars
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.cache/wrangler/wrangler-account.json
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/gateway.test.ts
  - /src/index.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /wrangler.toml

### services/govern/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/node_modules/@vitest
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/audit.ts
  - /src/governance-engine.ts
  - /src/index.ts
  - /src/policies.test.ts
  - /src/policies.ts
  - /src/types.ts
  - /src/workflow.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.ts
  - /wrangler.toml

### services/intelligence/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/dist
	/dist/intelligence
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@neondatabase
	/src

#### Files:
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /dist/intelligence/tsconfig.tsbuildinfo
  - /dist/tsconfig.tsbuildinfo
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/index.ts
  - /src/intelligence.test.ts
  - /src/python-client.ts
  - /tsconfig.json
  - /wrangler.toml

### services/iq-hub/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/.ignored
	/node_modules/.ignored/@neondatabase
	/node_modules/.ignored/@neondatabase/serverless
	/node_modules/.ignored/@supabase
	/node_modules/.ignored/@supabase/supabase-js
	/node_modules/.ignored/@supabase/supabase-js/dist
	/node_modules/.ignored/@supabase/supabase-js/dist/umd
	/node_modules/.ignored/@supabase/supabase-js/src
	/node_modules/.ignored/@supabase/supabase-js/src/lib
	/node_modules/.ignored/@supabase/supabase-js/src/lib/rest
	/node_modules/.ignored/@supabase/supabase-js/src/lib/rest/types
	/node_modules/.ignored/@supabase/supabase-js/src/lib/rest/types/common
	/node_modules/.ignored/hono
	/node_modules/.ignored/hono/dist
	/node_modules/.ignored/hono/dist/adapter
	/node_modules/.ignored/hono/dist/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/adapter/bun
	/node_modules/.ignored/hono/dist/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/adapter/deno
	/node_modules/.ignored/hono/dist/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/adapter/netlify
	/node_modules/.ignored/hono/dist/adapter/service-worker
	/node_modules/.ignored/hono/dist/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs
	/node_modules/.ignored/hono/dist/cjs/adapter
	/node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/cjs/adapter/bun
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/cjs/adapter/deno
	/node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/cjs/adapter/netlify
	/node_modules/.ignored/hono/dist/cjs/adapter/service-worker
	/node_modules/.ignored/hono/dist/cjs/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs/client
	/node_modules/.ignored/hono/dist/cjs/helper
	/node_modules/.ignored/hono/dist/cjs/helper/accepts
	/node_modules/.ignored/hono/dist/cjs/helper/adapter
	/node_modules/.ignored/hono/dist/cjs/helper/conninfo
	/node_modules/.ignored/hono/dist/cjs/helper/cookie
	/node_modules/.ignored/hono/dist/cjs/helper/css
	/node_modules/.ignored/hono/dist/cjs/helper/dev
	/node_modules/.ignored/hono/dist/cjs/helper/factory
	/node_modules/.ignored/hono/dist/cjs/helper/html
	/node_modules/.ignored/hono/dist/cjs/helper/proxy
	/node_modules/.ignored/hono/dist/cjs/helper/route
	/node_modules/.ignored/hono/dist/cjs/helper/ssg
	/node_modules/.ignored/hono/dist/cjs/helper/streaming
	/node_modules/.ignored/hono/dist/cjs/helper/testing
	/node_modules/.ignored/hono/dist/cjs/helper/websocket
	/node_modules/.ignored/hono/dist/cjs/jsx
	/node_modules/.ignored/hono/dist/cjs/jsx/dom
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/jsx/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/middleware
	/node_modules/.ignored/hono/dist/cjs/middleware/basic-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/body-limit
	/node_modules/.ignored/hono/dist/cjs/middleware/cache
	/node_modules/.ignored/hono/dist/cjs/middleware/combine
	/node_modules/.ignored/hono/dist/cjs/middleware/compress
	/node_modules/.ignored/hono/dist/cjs/middleware/context-storage
	/node_modules/.ignored/hono/dist/cjs/middleware/cors
	/node_modules/.ignored/hono/dist/cjs/middleware/csrf
	/node_modules/.ignored/hono/dist/cjs/middleware/etag
	/node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/cjs/middleware/jwk
	/node_modules/.ignored/hono/dist/cjs/middleware/jwt
	/node_modules/.ignored/hono/dist/cjs/middleware/language
	/node_modules/.ignored/hono/dist/cjs/middleware/logger
	/node_modules/.ignored/hono/dist/cjs/middleware/method-override
	/node_modules/.ignored/hono/dist/cjs/middleware/powered-by
	/node_modules/.ignored/hono/dist/cjs/middleware/pretty-json
	/node_modules/.ignored/hono/dist/cjs/middleware/request-id
	/node_modules/.ignored/hono/dist/cjs/middleware/secure-headers
	/node_modules/.ignored/hono/dist/cjs/middleware/serve-static
	/node_modules/.ignored/hono/dist/cjs/middleware/timeout
	/node_modules/.ignored/hono/dist/cjs/middleware/timing
	/node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/cjs/preset
	/node_modules/.ignored/hono/dist/cjs/request
	/node_modules/.ignored/hono/dist/cjs/router
	/node_modules/.ignored/hono/dist/cjs/router/linear-router
	/node_modules/.ignored/hono/dist/cjs/router/pattern-router
	/node_modules/.ignored/hono/dist/cjs/router/reg-exp-router
	/node_modules/.ignored/hono/dist/cjs/router/smart-router
	/node_modules/.ignored/hono/dist/cjs/router/trie-router
	/node_modules/.ignored/hono/dist/cjs/utils
	/node_modules/.ignored/hono/dist/cjs/utils/jwt
	/node_modules/.ignored/hono/dist/cjs/validator
	/node_modules/.ignored/hono/dist/client
	/node_modules/.ignored/hono/dist/helper
	/node_modules/.ignored/hono/dist/helper/accepts
	/node_modules/.ignored/hono/dist/helper/adapter
	/node_modules/.ignored/hono/dist/helper/conninfo
	/node_modules/.ignored/hono/dist/helper/cookie
	/node_modules/.ignored/hono/dist/helper/css
	/node_modules/.ignored/hono/dist/helper/dev
	/node_modules/.ignored/hono/dist/helper/factory
	/node_modules/.ignored/hono/dist/helper/html
	/node_modules/.ignored/hono/dist/helper/proxy
	/node_modules/.ignored/hono/dist/helper/route
	/node_modules/.ignored/hono/dist/helper/ssg
	/node_modules/.ignored/hono/dist/helper/streaming
	/node_modules/.ignored/hono/dist/helper/testing
	/node_modules/.ignored/hono/dist/helper/websocket
	/node_modules/.ignored/hono/dist/jsx
	/node_modules/.ignored/hono/dist/jsx/dom
	/node_modules/.ignored/hono/dist/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/jsx/hooks
	/node_modules/.ignored/hono/dist/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/middleware
	/node_modules/.ignored/hono/dist/middleware/basic-auth
	/node_modules/.ignored/hono/dist/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/middleware/body-limit
	/node_modules/.ignored/hono/dist/middleware/cache
	/node_modules/.ignored/hono/dist/middleware/combine
	/node_modules/.ignored/hono/dist/middleware/compress
	/node_modules/.ignored/hono/dist/middleware/context-storage
	/node_modules/.ignored/hono/dist/middleware/cors
	/node_modules/.ignored/hono/dist/middleware/csrf
	/node_modules/.ignored/hono/dist/middleware/etag
	/node_modules/.ignored/hono/dist/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/middleware/jwk
	/node_modules/.ignored/hono/dist/middleware/jwt
	/node_modules/.ignored/hono/dist/middleware/language
	/node_modules/.ignored/hono/dist/middleware/logger
	/node_modules/.ignored/hono/dist/middleware/method-override
	/node_modules/.ignored/hono/dist/middleware/powered-by
	/node_modules/.ignored/hono/dist/middleware/pretty-json
	/node_modules/.ignored/hono/dist/middleware/request-id
	/node_modules/.ignored/hono/dist/middleware/secure-headers
	/node_modules/.ignored/hono/dist/middleware/serve-static
	/node_modules/.ignored/hono/dist/middleware/timeout
	/node_modules/.ignored/hono/dist/middleware/timing
	/node_modules/.ignored/hono/dist/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/preset
	/node_modules/.ignored/hono/dist/request
	/node_modules/.ignored/hono/dist/router
	/node_modules/.ignored/hono/dist/router/linear-router
	/node_modules/.ignored/hono/dist/router/pattern-router
	/node_modules/.ignored/hono/dist/router/reg-exp-router
	/node_modules/.ignored/hono/dist/router/smart-router
	/node_modules/.ignored/hono/dist/router/trie-router
	/node_modules/.ignored/hono/dist/types
	/node_modules/.ignored/hono/dist/types/adapter
	/node_modules/.ignored/hono/dist/types/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/types/adapter/bun
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/types/adapter/deno
	/node_modules/.ignored/hono/dist/types/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/types/adapter/netlify
	/node_modules/.ignored/hono/dist/types/adapter/service-worker
	/node_modules/.ignored/hono/dist/types/adapter/vercel
	/node_modules/.ignored/hono/dist/types/client
	/node_modules/.ignored/hono/dist/types/helper
	/node_modules/.ignored/hono/dist/types/helper/accepts
	/node_modules/.ignored/hono/dist/types/helper/adapter
	/node_modules/.ignored/hono/dist/types/helper/conninfo
	/node_modules/.ignored/hono/dist/types/helper/cookie
	/node_modules/.ignored/hono/dist/types/helper/css
	/node_modules/.ignored/hono/dist/types/helper/dev
	/node_modules/.ignored/hono/dist/types/helper/factory
	/node_modules/.ignored/hono/dist/types/helper/html
	/node_modules/.ignored/hono/dist/types/helper/proxy
	/node_modules/.ignored/hono/dist/types/helper/route
	/node_modules/.ignored/hono/dist/types/helper/ssg
	/node_modules/.ignored/hono/dist/types/helper/streaming
	/node_modules/.ignored/hono/dist/types/helper/testing
	/node_modules/.ignored/hono/dist/types/helper/websocket
	/node_modules/.ignored/hono/dist/types/jsx
	/node_modules/.ignored/hono/dist/types/jsx/dom
	/node_modules/.ignored/hono/dist/types/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/types/jsx/hooks
	/node_modules/.ignored/hono/dist/types/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/types/middleware
	/node_modules/.ignored/hono/dist/types/middleware/basic-auth
	/node_modules/.ignored/hono/dist/types/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/types/middleware/body-limit
	/node_modules/.ignored/hono/dist/types/middleware/cache
	/node_modules/.ignored/hono/dist/types/middleware/combine
	/node_modules/.ignored/hono/dist/types/middleware/compress
	/node_modules/.ignored/hono/dist/types/middleware/context-storage
	/node_modules/.ignored/hono/dist/types/middleware/cors
	/node_modules/.ignored/hono/dist/types/middleware/csrf
	/node_modules/.ignored/hono/dist/types/middleware/etag
	/node_modules/.ignored/hono/dist/types/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/types/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/types/middleware/jwk
	/node_modules/.ignored/hono/dist/types/middleware/jwt
	/node_modules/.ignored/hono/dist/types/middleware/language
	/node_modules/.ignored/hono/dist/types/middleware/logger
	/node_modules/.ignored/hono/dist/types/middleware/method-override
	/node_modules/.ignored/hono/dist/types/middleware/powered-by
	/node_modules/.ignored/hono/dist/types/middleware/pretty-json
	/node_modules/.ignored/hono/dist/types/middleware/request-id
	/node_modules/.ignored/hono/dist/types/middleware/secure-headers
	/node_modules/.ignored/hono/dist/types/middleware/serve-static
	/node_modules/.ignored/hono/dist/types/middleware/timeout
	/node_modules/.ignored/hono/dist/types/middleware/timing
	/node_modules/.ignored/hono/dist/types/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/types/preset
	/node_modules/.ignored/hono/dist/types/request
	/node_modules/.ignored/hono/dist/types/router
	/node_modules/.ignored/hono/dist/types/router/linear-router
	/node_modules/.ignored/hono/dist/types/router/pattern-router
	/node_modules/.ignored/hono/dist/types/router/reg-exp-router
	/node_modules/.ignored/hono/dist/types/router/smart-router
	/node_modules/.ignored/hono/dist/types/router/trie-router
	/node_modules/.ignored/hono/dist/types/utils
	/node_modules/.ignored/hono/dist/types/utils/jwt
	/node_modules/.ignored/hono/dist/types/validator
	/node_modules/.ignored/hono/dist/utils
	/node_modules/.ignored/hono/dist/utils/jwt
	/node_modules/.ignored/hono/dist/validator
	/node_modules/.ignored/zod
	/node_modules/.ignored/zod/src
	/node_modules/.ignored/zod/src/v3
	/node_modules/.ignored/zod/src/v3/benchmarks
	/node_modules/.ignored/zod/src/v3/helpers
	/node_modules/.ignored/zod/src/v3/locales
	/node_modules/.ignored/zod/src/v3/tests
	/node_modules/.ignored/zod/src/v4
	/node_modules/.ignored/zod/src/v4-mini
	/node_modules/.ignored/zod/src/v4/classic
	/node_modules/.ignored/zod/src/v4/classic/tests
	/node_modules/.ignored/zod/src/v4/core
	/node_modules/.ignored/zod/src/v4/core/tests
	/node_modules/.ignored/zod/src/v4/core/tests/locales
	/node_modules/.ignored/zod/src/v4/locales
	/node_modules/.ignored/zod/src/v4/mini
	/node_modules/.ignored/zod/src/v4/mini/tests
	/node_modules/.ignored/zod/v3
	/node_modules/.ignored/zod/v3/helpers
	/node_modules/.ignored/zod/v3/locales
	/node_modules/.ignored/zod/v4
	/node_modules/.ignored/zod/v4-mini
	/node_modules/.ignored/zod/v4/classic
	/node_modules/.ignored/zod/v4/core
	/node_modules/.ignored/zod/v4/locales
	/node_modules/.ignored/zod/v4/mini
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@integratewise/.ignored_lib
	/node_modules/@integratewise/.ignored_lib/node_modules
	/node_modules/@integratewise/.ignored_lib/node_modules/.bin
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/locales
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4-mini
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests/locales
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/locales
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4-mini
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini
	/node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/umd
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/rest
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/rest/types
	/node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/rest/types/common
	/node_modules/@integratewise/.ignored_lib/node_modules/@types
	/node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid
	/node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid/node_modules
	/node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid/node_modules/.bin
	/node_modules/@integratewise/.ignored_lib/node_modules/uuid
	/node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist
	/node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node
	/node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/bin
	/node_modules/@integratewise/.ignored_lib/node_modules/uuid/node_modules
	/node_modules/@integratewise/.ignored_lib/node_modules/uuid/node_modules/.bin
	/node_modules/@integratewise/.ignored_lib/src
	/node_modules/@integratewise/.ignored_types
	/node_modules/@integratewise/.ignored_types/node_modules
	/node_modules/@integratewise/.ignored_types/node_modules/zod
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/locales
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4-mini
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests/locales
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini
	/node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v3
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v3/locales
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v4
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v4-mini
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales
	/node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini
	/node_modules/@integratewise/.ignored_types/src
	/node_modules/@neondatabase
	/node_modules/@supabase

#### Files:
  - /.DS_Store
  - /node_modules/.DS_Store
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.ignored/@neondatabase/serverless/CHANGELOG.md
  - /node_modules/.ignored/@neondatabase/serverless/CONFIG.md
  - /node_modules/.ignored/@neondatabase/serverless/DEPLOY.md
  - /node_modules/.ignored/@neondatabase/serverless/LICENSE
  - /node_modules/.ignored/@neondatabase/serverless/README.md
  - /node_modules/.ignored/@neondatabase/serverless/index.d.mts
  - /node_modules/.ignored/@neondatabase/serverless/index.d.ts
  - /node_modules/.ignored/@neondatabase/serverless/index.js
  - /node_modules/.ignored/@neondatabase/serverless/index.mjs
  - /node_modules/.ignored/@neondatabase/serverless/package.json
  - /node_modules/.ignored/@supabase/supabase-js/README.md
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.cjs
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.cjs.map
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.d.cts
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.d.cts.map
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.d.mts
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.d.mts.map
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.mjs
  - /node_modules/.ignored/@supabase/supabase-js/dist/index.mjs.map
  - /node_modules/.ignored/@supabase/supabase-js/dist/umd/supabase.js
  - /node_modules/.ignored/@supabase/supabase-js/package.json
  - /node_modules/.ignored/@supabase/supabase-js/src/SupabaseClient.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/index.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/SupabaseAuthClient.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/constants.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/fetch.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/helpers.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/rest/types/common/common.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/rest/types/common/rpc.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/types.ts
  - /node_modules/.ignored/@supabase/supabase-js/src/lib/version.ts
  - /node_modules/.ignored/hono/LICENSE
  - /node_modules/.ignored/hono/README.md
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/client.js
  - /node_modules/.ignored/hono/dist/cjs/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/cjs/client/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/types.js
  - /node_modules/.ignored/hono/dist/cjs/client/utils.js
  - /node_modules/.ignored/hono/dist/cjs/compose.js
  - /node_modules/.ignored/hono/dist/cjs/context.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/cjs/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/common.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/html/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/route/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/cjs/hono-base.js
  - /node_modules/.ignored/hono/dist/cjs/hono.js
  - /node_modules/.ignored/hono/dist/cjs/http-exception.js
  - /node_modules/.ignored/hono/dist/cjs/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/base.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/children.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/constants.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/types.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/utils.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/cjs/package.json
  - /node_modules/.ignored/hono/dist/cjs/preset/quick.js
  - /node_modules/.ignored/hono/dist/cjs/preset/tiny.js
  - /node_modules/.ignored/hono/dist/cjs/request.js
  - /node_modules/.ignored/hono/dist/cjs/request/constants.js
  - /node_modules/.ignored/hono/dist/cjs/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/accept.js
  - /node_modules/.ignored/hono/dist/cjs/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/cjs/utils/body.js
  - /node_modules/.ignored/hono/dist/cjs/utils/buffer.js
  - /node_modules/.ignored/hono/dist/cjs/utils/color.js
  - /node_modules/.ignored/hono/dist/cjs/utils/compress.js
  - /node_modules/.ignored/hono/dist/cjs/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/cjs/utils/constants.js
  - /node_modules/.ignored/hono/dist/cjs/utils/cookie.js
  - /node_modules/.ignored/hono/dist/cjs/utils/crypto.js
  - /node_modules/.ignored/hono/dist/cjs/utils/encode.js
  - /node_modules/.ignored/hono/dist/cjs/utils/filepath.js
  - /node_modules/.ignored/hono/dist/cjs/utils/handler.js
  - /node_modules/.ignored/hono/dist/cjs/utils/headers.js
  - /node_modules/.ignored/hono/dist/cjs/utils/html.js
  - /node_modules/.ignored/hono/dist/cjs/utils/http-status.js
  - /node_modules/.ignored/hono/dist/cjs/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/cjs/utils/mime.js
  - /node_modules/.ignored/hono/dist/cjs/utils/stream.js
  - /node_modules/.ignored/hono/dist/cjs/utils/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/url.js
  - /node_modules/.ignored/hono/dist/cjs/validator/index.js
  - /node_modules/.ignored/hono/dist/cjs/validator/utils.js
  - /node_modules/.ignored/hono/dist/cjs/validator/validator.js
  - /node_modules/.ignored/hono/dist/client/client.js
  - /node_modules/.ignored/hono/dist/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/client/index.js
  - /node_modules/.ignored/hono/dist/client/types.js
  - /node_modules/.ignored/hono/dist/client/utils.js
  - /node_modules/.ignored/hono/dist/compose.js
  - /node_modules/.ignored/hono/dist/context.js
  - /node_modules/.ignored/hono/dist/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/helper/css/common.js
  - /node_modules/.ignored/hono/dist/helper/css/index.js
  - /node_modules/.ignored/hono/dist/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/helper/html/index.js
  - /node_modules/.ignored/hono/dist/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/helper/route/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/hono-base.js
  - /node_modules/.ignored/hono/dist/hono.js
  - /node_modules/.ignored/hono/dist/http-exception.js
  - /node_modules/.ignored/hono/dist/index.js
  - /node_modules/.ignored/hono/dist/jsx/base.js
  - /node_modules/.ignored/hono/dist/jsx/children.js
  - /node_modules/.ignored/hono/dist/jsx/components.js
  - /node_modules/.ignored/hono/dist/jsx/constants.js
  - /node_modules/.ignored/hono/dist/jsx/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/index.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/jsx/types.js
  - /node_modules/.ignored/hono/dist/jsx/utils.js
  - /node_modules/.ignored/hono/dist/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/preset/quick.js
  - /node_modules/.ignored/hono/dist/preset/tiny.js
  - /node_modules/.ignored/hono/dist/request.js
  - /node_modules/.ignored/hono/dist/request/constants.js
  - /node_modules/.ignored/hono/dist/router.js
  - /node_modules/.ignored/hono/dist/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/types.js
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/server.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static-module.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/mod.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/client.d.ts
  - /node_modules/.ignored/hono/dist/types/client/fetch-result-please.d.ts
  - /node_modules/.ignored/hono/dist/types/client/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/types.d.ts
  - /node_modules/.ignored/hono/dist/types/client/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/compose.d.ts
  - /node_modules/.ignored/hono/dist/types/context.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/accepts.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/adapter/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/types.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/cookie/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/common.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/dev/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/factory/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/html/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/proxy/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/route/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/middleware.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/sse.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/text.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/testing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/websocket/index.d.ts
  - /node_modules/.ignored/hono/dist/types/hono-base.d.ts
  - /node_modules/.ignored/hono/dist/types/hono.d.ts
  - /node_modules/.ignored/hono/dist/types/http-exception.d.ts
  - /node_modules/.ignored/hono/dist/types/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/base.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/children.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/client.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/css.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/render.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/server.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/common.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-elements.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/streaming.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/types.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/basic-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/bearer-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/body-limit/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cache/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/combine/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/compress/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/context-storage/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cors/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/csrf/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/digest.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/ip-restriction/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jsx-renderer/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/jwk.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/language.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/logger/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/method-override/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/powered-by/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/pretty-json/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/request-id.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/permissions-policy.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/secure-headers.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/path.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timeout/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/timing.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/trailing-slash/index.d.ts
  - /node_modules/.ignored/hono/dist/types/package.json
  - /node_modules/.ignored/hono/dist/types/preset/quick.d.ts
  - /node_modules/.ignored/hono/dist/types/preset/tiny.d.ts
  - /node_modules/.ignored/hono/dist/types/request.d.ts
  - /node_modules/.ignored/hono/dist/types/request/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/matcher.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/prepared-router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/trie.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/accept.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/basic-auth.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/body.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/buffer.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/color.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/compress.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/concurrent.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/cookie.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/crypto.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/encode.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/filepath.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/headers.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/html.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/http-status.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/ipaddr.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwa.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jws.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/utf8.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/mime.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/url.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/index.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/validator.d.ts
  - /node_modules/.ignored/hono/dist/utils/accept.js
  - /node_modules/.ignored/hono/dist/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/utils/body.js
  - /node_modules/.ignored/hono/dist/utils/buffer.js
  - /node_modules/.ignored/hono/dist/utils/color.js
  - /node_modules/.ignored/hono/dist/utils/compress.js
  - /node_modules/.ignored/hono/dist/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/utils/constants.js
  - /node_modules/.ignored/hono/dist/utils/cookie.js
  - /node_modules/.ignored/hono/dist/utils/crypto.js
  - /node_modules/.ignored/hono/dist/utils/encode.js
  - /node_modules/.ignored/hono/dist/utils/filepath.js
  - /node_modules/.ignored/hono/dist/utils/handler.js
  - /node_modules/.ignored/hono/dist/utils/headers.js
  - /node_modules/.ignored/hono/dist/utils/html.js
  - /node_modules/.ignored/hono/dist/utils/http-status.js
  - /node_modules/.ignored/hono/dist/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/utils/mime.js
  - /node_modules/.ignored/hono/dist/utils/stream.js
  - /node_modules/.ignored/hono/dist/utils/types.js
  - /node_modules/.ignored/hono/dist/utils/url.js
  - /node_modules/.ignored/hono/dist/validator/index.js
  - /node_modules/.ignored/hono/dist/validator/utils.js
  - /node_modules/.ignored/hono/dist/validator/validator.js
  - /node_modules/.ignored/hono/package.json
  - /node_modules/.ignored/zod/LICENSE
  - /node_modules/.ignored/zod/README.md
  - /node_modules/.ignored/zod/index.cjs
  - /node_modules/.ignored/zod/index.d.cts
  - /node_modules/.ignored/zod/index.d.ts
  - /node_modules/.ignored/zod/index.js
  - /node_modules/.ignored/zod/package.json
  - /node_modules/.ignored/zod/src/index.ts
  - /node_modules/.ignored/zod/src/v3/ZodError.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/datetime.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/discriminatedUnion.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/index.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/ipv4.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/object.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/primitives.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/realworld.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/string.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/union.ts
  - /node_modules/.ignored/zod/src/v3/errors.ts
  - /node_modules/.ignored/zod/src/v3/external.ts
  - /node_modules/.ignored/zod/src/v3/helpers/enumUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/errorUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/parseUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/partialUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/typeAliases.ts
  - /node_modules/.ignored/zod/src/v3/helpers/util.ts
  - /node_modules/.ignored/zod/src/v3/index.ts
  - /node_modules/.ignored/zod/src/v3/locales/en.ts
  - /node_modules/.ignored/zod/src/v3/standard-schema.ts
  - /node_modules/.ignored/zod/src/v3/tests/Mocker.ts
  - /node_modules/.ignored/zod/src/v3/tests/all-errors.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/anyunknown.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/array.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/async-parsing.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/async-refinements.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/base.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/bigint.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/branded.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/catch.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/coerce.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/complex.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/custom.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/date.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/deepmasking.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/default.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/description.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/discriminated-unions.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/enum.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/firstparty.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/firstpartyschematypes.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/function.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/generics.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/instanceof.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/intersection.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/language-server.source.ts
  - /node_modules/.ignored/zod/src/v3/tests/language-server.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/literal.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/map.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/masking.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/mocker.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nan.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nativeEnum.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nullable.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object-augmentation.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object-in-es5-env.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/optional.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/parseUtil.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/parser.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/partials.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/pickomit.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/pipeline.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/preprocess.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/primitive.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/promise.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/readonly.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/record.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/recursive.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/refine.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/safeparse.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/set.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/standard-schema.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/string.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/transformer.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/tuple.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/unions.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/validations.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/void.test.ts
  - /node_modules/.ignored/zod/src/v3/types.ts
  - /node_modules/.ignored/zod/src/v4-mini/index.ts
  - /node_modules/.ignored/zod/src/v4/classic/checks.ts
  - /node_modules/.ignored/zod/src/v4/classic/coerce.ts
  - /node_modules/.ignored/zod/src/v4/classic/compat.ts
  - /node_modules/.ignored/zod/src/v4/classic/errors.ts
  - /node_modules/.ignored/zod/src/v4/classic/external.ts
  - /node_modules/.ignored/zod/src/v4/classic/index.ts
  - /node_modules/.ignored/zod/src/v4/classic/iso.ts
  - /node_modules/.ignored/zod/src/v4/classic/parse.ts
  - /node_modules/.ignored/zod/src/v4/classic/schemas.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/anyunknown.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/array.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/assignability.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/async-parsing.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/async-refinements.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/base.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/bigint.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/brand.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/catch.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/coalesce.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/coerce.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/continuability.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/custom.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/date.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/datetime.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/default.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/description.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/discriminated-unions.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/enum.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/error-utils.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/file.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/firstparty.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/function.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/generics.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/instanceof.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/intersection.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/json.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/lazy.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/literal.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/map.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nan.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nested-refine.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nonoptional.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nullable.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/optional.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/partial.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/pickomit.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/pipe.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/prefault.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/preprocess.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/primitive.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/promise.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/prototypes.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/readonly.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/record.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/recursive-types.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/refine.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/registries.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/set.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/standard-schema.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/string-formats.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/string.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/stringbool.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/template-literal.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/to-json-schema.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/transform.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/tuple.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/union.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/validations.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/void.test.ts
  - /node_modules/.ignored/zod/src/v4/core/api.ts
  - /node_modules/.ignored/zod/src/v4/core/checks.ts
  - /node_modules/.ignored/zod/src/v4/core/config.ts
  - /node_modules/.ignored/zod/src/v4/core/core.ts
  - /node_modules/.ignored/zod/src/v4/core/doc.ts
  - /node_modules/.ignored/zod/src/v4/core/errors.ts
  - /node_modules/.ignored/zod/src/v4/core/function.ts
  - /node_modules/.ignored/zod/src/v4/core/index.ts
  - /node_modules/.ignored/zod/src/v4/core/json-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/parse.ts
  - /node_modules/.ignored/zod/src/v4/core/regexes.ts
  - /node_modules/.ignored/zod/src/v4/core/registries.ts
  - /node_modules/.ignored/zod/src/v4/core/schemas.ts
  - /node_modules/.ignored/zod/src/v4/core/standard-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/be.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/en.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/ru.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/tr.test.ts
  - /node_modules/.ignored/zod/src/v4/core/to-json-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/util.ts
  - /node_modules/.ignored/zod/src/v4/core/versions.ts
  - /node_modules/.ignored/zod/src/v4/core/zsf.ts
  - /node_modules/.ignored/zod/src/v4/index.ts
  - /node_modules/.ignored/zod/src/v4/locales/ar.ts
  - /node_modules/.ignored/zod/src/v4/locales/az.ts
  - /node_modules/.ignored/zod/src/v4/locales/be.ts
  - /node_modules/.ignored/zod/src/v4/locales/ca.ts
  - /node_modules/.ignored/zod/src/v4/locales/cs.ts
  - /node_modules/.ignored/zod/src/v4/locales/de.ts
  - /node_modules/.ignored/zod/src/v4/locales/en.ts
  - /node_modules/.ignored/zod/src/v4/locales/eo.ts
  - /node_modules/.ignored/zod/src/v4/locales/es.ts
  - /node_modules/.ignored/zod/src/v4/locales/fa.ts
  - /node_modules/.ignored/zod/src/v4/locales/fi.ts
  - /node_modules/.ignored/zod/src/v4/locales/fr-CA.ts
  - /node_modules/.ignored/zod/src/v4/locales/fr.ts
  - /node_modules/.ignored/zod/src/v4/locales/he.ts
  - /node_modules/.ignored/zod/src/v4/locales/hu.ts
  - /node_modules/.ignored/zod/src/v4/locales/id.ts
  - /node_modules/.ignored/zod/src/v4/locales/index.ts
  - /node_modules/.ignored/zod/src/v4/locales/it.ts
  - /node_modules/.ignored/zod/src/v4/locales/ja.ts
  - /node_modules/.ignored/zod/src/v4/locales/kh.ts
  - /node_modules/.ignored/zod/src/v4/locales/ko.ts
  - /node_modules/.ignored/zod/src/v4/locales/mk.ts
  - /node_modules/.ignored/zod/src/v4/locales/ms.ts
  - /node_modules/.ignored/zod/src/v4/locales/nl.ts
  - /node_modules/.ignored/zod/src/v4/locales/no.ts
  - /node_modules/.ignored/zod/src/v4/locales/ota.ts
  - /node_modules/.ignored/zod/src/v4/locales/pl.ts
  - /node_modules/.ignored/zod/src/v4/locales/ps.ts
  - /node_modules/.ignored/zod/src/v4/locales/pt.ts
  - /node_modules/.ignored/zod/src/v4/locales/ru.ts
  - /node_modules/.ignored/zod/src/v4/locales/sl.ts
  - /node_modules/.ignored/zod/src/v4/locales/sv.ts
  - /node_modules/.ignored/zod/src/v4/locales/ta.ts
  - /node_modules/.ignored/zod/src/v4/locales/th.ts
  - /node_modules/.ignored/zod/src/v4/locales/tr.ts
  - /node_modules/.ignored/zod/src/v4/locales/ua.ts
  - /node_modules/.ignored/zod/src/v4/locales/ur.ts
  - /node_modules/.ignored/zod/src/v4/locales/vi.ts
  - /node_modules/.ignored/zod/src/v4/locales/zh-CN.ts
  - /node_modules/.ignored/zod/src/v4/locales/zh-TW.ts
  - /node_modules/.ignored/zod/src/v4/mini/checks.ts
  - /node_modules/.ignored/zod/src/v4/mini/coerce.ts
  - /node_modules/.ignored/zod/src/v4/mini/external.ts
  - /node_modules/.ignored/zod/src/v4/mini/index.ts
  - /node_modules/.ignored/zod/src/v4/mini/iso.ts
  - /node_modules/.ignored/zod/src/v4/mini/parse.ts
  - /node_modules/.ignored/zod/src/v4/mini/schemas.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/assignability.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/brand.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/checks.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/computed.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/functions.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/prototypes.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/recursive-types.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/string.test.ts
  - /node_modules/.ignored/zod/v3/ZodError.cjs
  - /node_modules/.ignored/zod/v3/ZodError.d.cts
  - /node_modules/.ignored/zod/v3/ZodError.d.ts
  - /node_modules/.ignored/zod/v3/ZodError.js
  - /node_modules/.ignored/zod/v3/errors.cjs
  - /node_modules/.ignored/zod/v3/errors.d.cts
  - /node_modules/.ignored/zod/v3/errors.d.ts
  - /node_modules/.ignored/zod/v3/errors.js
  - /node_modules/.ignored/zod/v3/external.cjs
  - /node_modules/.ignored/zod/v3/external.d.cts
  - /node_modules/.ignored/zod/v3/external.d.ts
  - /node_modules/.ignored/zod/v3/external.js
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.js
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.js
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.js
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.js
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.cjs
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.d.cts
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.d.ts
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.js
  - /node_modules/.ignored/zod/v3/helpers/util.cjs
  - /node_modules/.ignored/zod/v3/helpers/util.d.cts
  - /node_modules/.ignored/zod/v3/helpers/util.d.ts
  - /node_modules/.ignored/zod/v3/helpers/util.js
  - /node_modules/.ignored/zod/v3/index.cjs
  - /node_modules/.ignored/zod/v3/index.d.cts
  - /node_modules/.ignored/zod/v3/index.d.ts
  - /node_modules/.ignored/zod/v3/index.js
  - /node_modules/.ignored/zod/v3/locales/en.cjs
  - /node_modules/.ignored/zod/v3/locales/en.d.cts
  - /node_modules/.ignored/zod/v3/locales/en.d.ts
  - /node_modules/.ignored/zod/v3/locales/en.js
  - /node_modules/.ignored/zod/v3/standard-schema.cjs
  - /node_modules/.ignored/zod/v3/standard-schema.d.cts
  - /node_modules/.ignored/zod/v3/standard-schema.d.ts
  - /node_modules/.ignored/zod/v3/standard-schema.js
  - /node_modules/.ignored/zod/v3/types.cjs
  - /node_modules/.ignored/zod/v3/types.d.cts
  - /node_modules/.ignored/zod/v3/types.d.ts
  - /node_modules/.ignored/zod/v3/types.js
  - /node_modules/.ignored/zod/v4-mini/index.cjs
  - /node_modules/.ignored/zod/v4-mini/index.d.cts
  - /node_modules/.ignored/zod/v4-mini/index.d.ts
  - /node_modules/.ignored/zod/v4-mini/index.js
  - /node_modules/.ignored/zod/v4/classic/checks.cjs
  - /node_modules/.ignored/zod/v4/classic/checks.d.cts
  - /node_modules/.ignored/zod/v4/classic/checks.d.ts
  - /node_modules/.ignored/zod/v4/classic/checks.js
  - /node_modules/.ignored/zod/v4/classic/coerce.cjs
  - /node_modules/.ignored/zod/v4/classic/coerce.d.cts
  - /node_modules/.ignored/zod/v4/classic/coerce.d.ts
  - /node_modules/.ignored/zod/v4/classic/coerce.js
  - /node_modules/.ignored/zod/v4/classic/compat.cjs
  - /node_modules/.ignored/zod/v4/classic/compat.d.cts
  - /node_modules/.ignored/zod/v4/classic/compat.d.ts
  - /node_modules/.ignored/zod/v4/classic/compat.js
  - /node_modules/.ignored/zod/v4/classic/errors.cjs
  - /node_modules/.ignored/zod/v4/classic/errors.d.cts
  - /node_modules/.ignored/zod/v4/classic/errors.d.ts
  - /node_modules/.ignored/zod/v4/classic/errors.js
  - /node_modules/.ignored/zod/v4/classic/external.cjs
  - /node_modules/.ignored/zod/v4/classic/external.d.cts
  - /node_modules/.ignored/zod/v4/classic/external.d.ts
  - /node_modules/.ignored/zod/v4/classic/external.js
  - /node_modules/.ignored/zod/v4/classic/index.cjs
  - /node_modules/.ignored/zod/v4/classic/index.d.cts
  - /node_modules/.ignored/zod/v4/classic/index.d.ts
  - /node_modules/.ignored/zod/v4/classic/index.js
  - /node_modules/.ignored/zod/v4/classic/iso.cjs
  - /node_modules/.ignored/zod/v4/classic/iso.d.cts
  - /node_modules/.ignored/zod/v4/classic/iso.d.ts
  - /node_modules/.ignored/zod/v4/classic/iso.js
  - /node_modules/.ignored/zod/v4/classic/parse.cjs
  - /node_modules/.ignored/zod/v4/classic/parse.d.cts
  - /node_modules/.ignored/zod/v4/classic/parse.d.ts
  - /node_modules/.ignored/zod/v4/classic/parse.js
  - /node_modules/.ignored/zod/v4/classic/schemas.cjs
  - /node_modules/.ignored/zod/v4/classic/schemas.d.cts
  - /node_modules/.ignored/zod/v4/classic/schemas.d.ts
  - /node_modules/.ignored/zod/v4/classic/schemas.js
  - /node_modules/.ignored/zod/v4/core/api.cjs
  - /node_modules/.ignored/zod/v4/core/api.d.cts
  - /node_modules/.ignored/zod/v4/core/api.d.ts
  - /node_modules/.ignored/zod/v4/core/api.js
  - /node_modules/.ignored/zod/v4/core/checks.cjs
  - /node_modules/.ignored/zod/v4/core/checks.d.cts
  - /node_modules/.ignored/zod/v4/core/checks.d.ts
  - /node_modules/.ignored/zod/v4/core/checks.js
  - /node_modules/.ignored/zod/v4/core/core.cjs
  - /node_modules/.ignored/zod/v4/core/core.d.cts
  - /node_modules/.ignored/zod/v4/core/core.d.ts
  - /node_modules/.ignored/zod/v4/core/core.js
  - /node_modules/.ignored/zod/v4/core/doc.cjs
  - /node_modules/.ignored/zod/v4/core/doc.d.cts
  - /node_modules/.ignored/zod/v4/core/doc.d.ts
  - /node_modules/.ignored/zod/v4/core/doc.js
  - /node_modules/.ignored/zod/v4/core/errors.cjs
  - /node_modules/.ignored/zod/v4/core/errors.d.cts
  - /node_modules/.ignored/zod/v4/core/errors.d.ts
  - /node_modules/.ignored/zod/v4/core/errors.js
  - /node_modules/.ignored/zod/v4/core/function.cjs
  - /node_modules/.ignored/zod/v4/core/function.d.cts
  - /node_modules/.ignored/zod/v4/core/function.d.ts
  - /node_modules/.ignored/zod/v4/core/function.js
  - /node_modules/.ignored/zod/v4/core/index.cjs
  - /node_modules/.ignored/zod/v4/core/index.d.cts
  - /node_modules/.ignored/zod/v4/core/index.d.ts
  - /node_modules/.ignored/zod/v4/core/index.js
  - /node_modules/.ignored/zod/v4/core/json-schema.cjs
  - /node_modules/.ignored/zod/v4/core/json-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/json-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/json-schema.js
  - /node_modules/.ignored/zod/v4/core/parse.cjs
  - /node_modules/.ignored/zod/v4/core/parse.d.cts
  - /node_modules/.ignored/zod/v4/core/parse.d.ts
  - /node_modules/.ignored/zod/v4/core/parse.js
  - /node_modules/.ignored/zod/v4/core/regexes.cjs
  - /node_modules/.ignored/zod/v4/core/regexes.d.cts
  - /node_modules/.ignored/zod/v4/core/regexes.d.ts
  - /node_modules/.ignored/zod/v4/core/regexes.js
  - /node_modules/.ignored/zod/v4/core/registries.cjs
  - /node_modules/.ignored/zod/v4/core/registries.d.cts
  - /node_modules/.ignored/zod/v4/core/registries.d.ts
  - /node_modules/.ignored/zod/v4/core/registries.js
  - /node_modules/.ignored/zod/v4/core/schemas.cjs
  - /node_modules/.ignored/zod/v4/core/schemas.d.cts
  - /node_modules/.ignored/zod/v4/core/schemas.d.ts
  - /node_modules/.ignored/zod/v4/core/schemas.js
  - /node_modules/.ignored/zod/v4/core/standard-schema.cjs
  - /node_modules/.ignored/zod/v4/core/standard-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/standard-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/standard-schema.js
  - /node_modules/.ignored/zod/v4/core/to-json-schema.cjs
  - /node_modules/.ignored/zod/v4/core/to-json-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/to-json-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/to-json-schema.js
  - /node_modules/.ignored/zod/v4/core/util.cjs
  - /node_modules/.ignored/zod/v4/core/util.d.cts
  - /node_modules/.ignored/zod/v4/core/util.d.ts
  - /node_modules/.ignored/zod/v4/core/util.js
  - /node_modules/.ignored/zod/v4/core/versions.cjs
  - /node_modules/.ignored/zod/v4/core/versions.d.cts
  - /node_modules/.ignored/zod/v4/core/versions.d.ts
  - /node_modules/.ignored/zod/v4/core/versions.js
  - /node_modules/.ignored/zod/v4/index.cjs
  - /node_modules/.ignored/zod/v4/index.d.cts
  - /node_modules/.ignored/zod/v4/index.d.ts
  - /node_modules/.ignored/zod/v4/index.js
  - /node_modules/.ignored/zod/v4/locales/ar.cjs
  - /node_modules/.ignored/zod/v4/locales/ar.d.cts
  - /node_modules/.ignored/zod/v4/locales/ar.d.ts
  - /node_modules/.ignored/zod/v4/locales/ar.js
  - /node_modules/.ignored/zod/v4/locales/az.cjs
  - /node_modules/.ignored/zod/v4/locales/az.d.cts
  - /node_modules/.ignored/zod/v4/locales/az.d.ts
  - /node_modules/.ignored/zod/v4/locales/az.js
  - /node_modules/.ignored/zod/v4/locales/be.cjs
  - /node_modules/.ignored/zod/v4/locales/be.d.cts
  - /node_modules/.ignored/zod/v4/locales/be.d.ts
  - /node_modules/.ignored/zod/v4/locales/be.js
  - /node_modules/.ignored/zod/v4/locales/ca.cjs
  - /node_modules/.ignored/zod/v4/locales/ca.d.cts
  - /node_modules/.ignored/zod/v4/locales/ca.d.ts
  - /node_modules/.ignored/zod/v4/locales/ca.js
  - /node_modules/.ignored/zod/v4/locales/cs.cjs
  - /node_modules/.ignored/zod/v4/locales/cs.d.cts
  - /node_modules/.ignored/zod/v4/locales/cs.d.ts
  - /node_modules/.ignored/zod/v4/locales/cs.js
  - /node_modules/.ignored/zod/v4/locales/de.cjs
  - /node_modules/.ignored/zod/v4/locales/de.d.cts
  - /node_modules/.ignored/zod/v4/locales/de.d.ts
  - /node_modules/.ignored/zod/v4/locales/de.js
  - /node_modules/.ignored/zod/v4/locales/en.cjs
  - /node_modules/.ignored/zod/v4/locales/en.d.cts
  - /node_modules/.ignored/zod/v4/locales/en.d.ts
  - /node_modules/.ignored/zod/v4/locales/en.js
  - /node_modules/.ignored/zod/v4/locales/eo.cjs
  - /node_modules/.ignored/zod/v4/locales/eo.d.cts
  - /node_modules/.ignored/zod/v4/locales/eo.d.ts
  - /node_modules/.ignored/zod/v4/locales/eo.js
  - /node_modules/.ignored/zod/v4/locales/es.cjs
  - /node_modules/.ignored/zod/v4/locales/es.d.cts
  - /node_modules/.ignored/zod/v4/locales/es.d.ts
  - /node_modules/.ignored/zod/v4/locales/es.js
  - /node_modules/.ignored/zod/v4/locales/fa.cjs
  - /node_modules/.ignored/zod/v4/locales/fa.d.cts
  - /node_modules/.ignored/zod/v4/locales/fa.d.ts
  - /node_modules/.ignored/zod/v4/locales/fa.js
  - /node_modules/.ignored/zod/v4/locales/fi.cjs
  - /node_modules/.ignored/zod/v4/locales/fi.d.cts
  - /node_modules/.ignored/zod/v4/locales/fi.d.ts
  - /node_modules/.ignored/zod/v4/locales/fi.js
  - /node_modules/.ignored/zod/v4/locales/fr-CA.cjs
  - /node_modules/.ignored/zod/v4/locales/fr-CA.d.cts
  - /node_modules/.ignored/zod/v4/locales/fr-CA.d.ts
  - /node_modules/.ignored/zod/v4/locales/fr-CA.js
  - /node_modules/.ignored/zod/v4/locales/fr.cjs
  - /node_modules/.ignored/zod/v4/locales/fr.d.cts
  - /node_modules/.ignored/zod/v4/locales/fr.d.ts
  - /node_modules/.ignored/zod/v4/locales/fr.js
  - /node_modules/.ignored/zod/v4/locales/he.cjs
  - /node_modules/.ignored/zod/v4/locales/he.d.cts
  - /node_modules/.ignored/zod/v4/locales/he.d.ts
  - /node_modules/.ignored/zod/v4/locales/he.js
  - /node_modules/.ignored/zod/v4/locales/hu.cjs
  - /node_modules/.ignored/zod/v4/locales/hu.d.cts
  - /node_modules/.ignored/zod/v4/locales/hu.d.ts
  - /node_modules/.ignored/zod/v4/locales/hu.js
  - /node_modules/.ignored/zod/v4/locales/id.cjs
  - /node_modules/.ignored/zod/v4/locales/id.d.cts
  - /node_modules/.ignored/zod/v4/locales/id.d.ts
  - /node_modules/.ignored/zod/v4/locales/id.js
  - /node_modules/.ignored/zod/v4/locales/index.cjs
  - /node_modules/.ignored/zod/v4/locales/index.d.cts
  - /node_modules/.ignored/zod/v4/locales/index.d.ts
  - /node_modules/.ignored/zod/v4/locales/index.js
  - /node_modules/.ignored/zod/v4/locales/it.cjs
  - /node_modules/.ignored/zod/v4/locales/it.d.cts
  - /node_modules/.ignored/zod/v4/locales/it.d.ts
  - /node_modules/.ignored/zod/v4/locales/it.js
  - /node_modules/.ignored/zod/v4/locales/ja.cjs
  - /node_modules/.ignored/zod/v4/locales/ja.d.cts
  - /node_modules/.ignored/zod/v4/locales/ja.d.ts
  - /node_modules/.ignored/zod/v4/locales/ja.js
  - /node_modules/.ignored/zod/v4/locales/kh.cjs
  - /node_modules/.ignored/zod/v4/locales/kh.d.cts
  - /node_modules/.ignored/zod/v4/locales/kh.d.ts
  - /node_modules/.ignored/zod/v4/locales/kh.js
  - /node_modules/.ignored/zod/v4/locales/ko.cjs
  - /node_modules/.ignored/zod/v4/locales/ko.d.cts
  - /node_modules/.ignored/zod/v4/locales/ko.d.ts
  - /node_modules/.ignored/zod/v4/locales/ko.js
  - /node_modules/.ignored/zod/v4/locales/mk.cjs
  - /node_modules/.ignored/zod/v4/locales/mk.d.cts
  - /node_modules/.ignored/zod/v4/locales/mk.d.ts
  - /node_modules/.ignored/zod/v4/locales/mk.js
  - /node_modules/.ignored/zod/v4/locales/ms.cjs
  - /node_modules/.ignored/zod/v4/locales/ms.d.cts
  - /node_modules/.ignored/zod/v4/locales/ms.d.ts
  - /node_modules/.ignored/zod/v4/locales/ms.js
  - /node_modules/.ignored/zod/v4/locales/nl.cjs
  - /node_modules/.ignored/zod/v4/locales/nl.d.cts
  - /node_modules/.ignored/zod/v4/locales/nl.d.ts
  - /node_modules/.ignored/zod/v4/locales/nl.js
  - /node_modules/.ignored/zod/v4/locales/no.cjs
  - /node_modules/.ignored/zod/v4/locales/no.d.cts
  - /node_modules/.ignored/zod/v4/locales/no.d.ts
  - /node_modules/.ignored/zod/v4/locales/no.js
  - /node_modules/.ignored/zod/v4/locales/ota.cjs
  - /node_modules/.ignored/zod/v4/locales/ota.d.cts
  - /node_modules/.ignored/zod/v4/locales/ota.d.ts
  - /node_modules/.ignored/zod/v4/locales/ota.js
  - /node_modules/.ignored/zod/v4/locales/pl.cjs
  - /node_modules/.ignored/zod/v4/locales/pl.d.cts
  - /node_modules/.ignored/zod/v4/locales/pl.d.ts
  - /node_modules/.ignored/zod/v4/locales/pl.js
  - /node_modules/.ignored/zod/v4/locales/ps.cjs
  - /node_modules/.ignored/zod/v4/locales/ps.d.cts
  - /node_modules/.ignored/zod/v4/locales/ps.d.ts
  - /node_modules/.ignored/zod/v4/locales/ps.js
  - /node_modules/.ignored/zod/v4/locales/pt.cjs
  - /node_modules/.ignored/zod/v4/locales/pt.d.cts
  - /node_modules/.ignored/zod/v4/locales/pt.d.ts
  - /node_modules/.ignored/zod/v4/locales/pt.js
  - /node_modules/.ignored/zod/v4/locales/ru.cjs
  - /node_modules/.ignored/zod/v4/locales/ru.d.cts
  - /node_modules/.ignored/zod/v4/locales/ru.d.ts
  - /node_modules/.ignored/zod/v4/locales/ru.js
  - /node_modules/.ignored/zod/v4/locales/sl.cjs
  - /node_modules/.ignored/zod/v4/locales/sl.d.cts
  - /node_modules/.ignored/zod/v4/locales/sl.d.ts
  - /node_modules/.ignored/zod/v4/locales/sl.js
  - /node_modules/.ignored/zod/v4/locales/sv.cjs
  - /node_modules/.ignored/zod/v4/locales/sv.d.cts
  - /node_modules/.ignored/zod/v4/locales/sv.d.ts
  - /node_modules/.ignored/zod/v4/locales/sv.js
  - /node_modules/.ignored/zod/v4/locales/ta.cjs
  - /node_modules/.ignored/zod/v4/locales/ta.d.cts
  - /node_modules/.ignored/zod/v4/locales/ta.d.ts
  - /node_modules/.ignored/zod/v4/locales/ta.js
  - /node_modules/.ignored/zod/v4/locales/th.cjs
  - /node_modules/.ignored/zod/v4/locales/th.d.cts
  - /node_modules/.ignored/zod/v4/locales/th.d.ts
  - /node_modules/.ignored/zod/v4/locales/th.js
  - /node_modules/.ignored/zod/v4/locales/tr.cjs
  - /node_modules/.ignored/zod/v4/locales/tr.d.cts
  - /node_modules/.ignored/zod/v4/locales/tr.d.ts
  - /node_modules/.ignored/zod/v4/locales/tr.js
  - /node_modules/.ignored/zod/v4/locales/ua.cjs
  - /node_modules/.ignored/zod/v4/locales/ua.d.cts
  - /node_modules/.ignored/zod/v4/locales/ua.d.ts
  - /node_modules/.ignored/zod/v4/locales/ua.js
  - /node_modules/.ignored/zod/v4/locales/ur.cjs
  - /node_modules/.ignored/zod/v4/locales/ur.d.cts
  - /node_modules/.ignored/zod/v4/locales/ur.d.ts
  - /node_modules/.ignored/zod/v4/locales/ur.js
  - /node_modules/.ignored/zod/v4/locales/vi.cjs
  - /node_modules/.ignored/zod/v4/locales/vi.d.cts
  - /node_modules/.ignored/zod/v4/locales/vi.d.ts
  - /node_modules/.ignored/zod/v4/locales/vi.js
  - /node_modules/.ignored/zod/v4/locales/zh-CN.cjs
  - /node_modules/.ignored/zod/v4/locales/zh-CN.d.cts
  - /node_modules/.ignored/zod/v4/locales/zh-CN.d.ts
  - /node_modules/.ignored/zod/v4/locales/zh-CN.js
  - /node_modules/.ignored/zod/v4/locales/zh-TW.cjs
  - /node_modules/.ignored/zod/v4/locales/zh-TW.d.cts
  - /node_modules/.ignored/zod/v4/locales/zh-TW.d.ts
  - /node_modules/.ignored/zod/v4/locales/zh-TW.js
  - /node_modules/.ignored/zod/v4/mini/checks.cjs
  - /node_modules/.ignored/zod/v4/mini/checks.d.cts
  - /node_modules/.ignored/zod/v4/mini/checks.d.ts
  - /node_modules/.ignored/zod/v4/mini/checks.js
  - /node_modules/.ignored/zod/v4/mini/coerce.cjs
  - /node_modules/.ignored/zod/v4/mini/coerce.d.cts
  - /node_modules/.ignored/zod/v4/mini/coerce.d.ts
  - /node_modules/.ignored/zod/v4/mini/coerce.js
  - /node_modules/.ignored/zod/v4/mini/external.cjs
  - /node_modules/.ignored/zod/v4/mini/external.d.cts
  - /node_modules/.ignored/zod/v4/mini/external.d.ts
  - /node_modules/.ignored/zod/v4/mini/external.js
  - /node_modules/.ignored/zod/v4/mini/index.cjs
  - /node_modules/.ignored/zod/v4/mini/index.d.cts
  - /node_modules/.ignored/zod/v4/mini/index.d.ts
  - /node_modules/.ignored/zod/v4/mini/index.js
  - /node_modules/.ignored/zod/v4/mini/iso.cjs
  - /node_modules/.ignored/zod/v4/mini/iso.d.cts
  - /node_modules/.ignored/zod/v4/mini/iso.d.ts
  - /node_modules/.ignored/zod/v4/mini/iso.js
  - /node_modules/.ignored/zod/v4/mini/parse.cjs
  - /node_modules/.ignored/zod/v4/mini/parse.d.cts
  - /node_modules/.ignored/zod/v4/mini/parse.d.ts
  - /node_modules/.ignored/zod/v4/mini/parse.js
  - /node_modules/.ignored/zod/v4/mini/schemas.cjs
  - /node_modules/.ignored/zod/v4/mini/schemas.d.cts
  - /node_modules/.ignored/zod/v4/mini/schemas.d.ts
  - /node_modules/.ignored/zod/v4/mini/schemas.js
  - /node_modules/@integratewise/.ignored_lib/eslint.config.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/.bin/uuid
  - /node_modules/@integratewise/.ignored_lib/node_modules/.bin/yaml
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/contracts.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/eslint.config.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/LICENSE
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/README.md
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/package.json
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/ZodError.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/datetime.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/discriminatedUnion.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/ipv4.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/object.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/primitives.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/realworld.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/string.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/benchmarks/union.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/errors.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/external.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers/enumUtil.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers/errorUtil.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers/parseUtil.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers/partialUtil.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers/typeAliases.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/helpers/util.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/locales/en.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/standard-schema.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/Mocker.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/all-errors.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/anyunknown.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/array.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/async-parsing.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/async-refinements.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/base.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/bigint.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/branded.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/catch.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/coerce.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/complex.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/custom.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/date.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/deepmasking.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/default.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/description.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/discriminated-unions.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/enum.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/error.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/firstparty.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/firstpartyschematypes.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/function.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/generics.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/instanceof.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/intersection.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/language-server.source.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/language-server.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/literal.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/map.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/masking.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/mocker.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/nan.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/nativeEnum.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/nullable.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/number.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/object-augmentation.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/object-in-es5-env.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/object.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/optional.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/parseUtil.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/parser.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/partials.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/pickomit.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/pipeline.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/preprocess.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/primitive.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/promise.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/readonly.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/record.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/recursive.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/refine.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/safeparse.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/set.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/standard-schema.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/string.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/transformer.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/tuple.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/unions.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/validations.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/tests/void.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v3/types.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4-mini/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/checks.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/coerce.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/compat.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/errors.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/external.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/iso.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/parse.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/schemas.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/anyunknown.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/array.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/assignability.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/async-parsing.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/async-refinements.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/base.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/bigint.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/brand.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/catch.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/coalesce.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/coerce.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/continuability.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/custom.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/date.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/datetime.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/default.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/description.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/discriminated-unions.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/enum.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/error-utils.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/error.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/file.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/firstparty.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/function.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/generics.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/index.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/instanceof.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/intersection.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/json.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/lazy.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/literal.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/map.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/nan.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/nested-refine.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/nonoptional.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/nullable.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/number.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/object.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/optional.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/partial.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/pickomit.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/pipe.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/prefault.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/preprocess.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/primitive.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/promise.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/prototypes.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/readonly.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/record.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/recursive-types.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/refine.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/registries.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/set.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/standard-schema.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/string-formats.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/string.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/stringbool.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/template-literal.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/to-json-schema.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/transform.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/tuple.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/union.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/validations.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/classic/tests/void.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/api.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/checks.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/config.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/core.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/doc.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/errors.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/function.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/json-schema.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/parse.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/regexes.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/registries.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/schemas.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/standard-schema.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests/index.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests/locales/be.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests/locales/en.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests/locales/ru.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/tests/locales/tr.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/to-json-schema.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/util.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/versions.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/core/zsf.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ar.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/az.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/be.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ca.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/cs.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/de.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/en.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/eo.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/es.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/fa.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/fi.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/fr-CA.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/fr.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/he.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/hu.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/id.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/it.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ja.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/kh.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ko.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/mk.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ms.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/nl.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/no.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ota.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/pl.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ps.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/pt.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ru.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/sl.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/sv.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ta.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/th.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/tr.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ua.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/ur.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/vi.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/zh-CN.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/locales/zh-TW.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/checks.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/coerce.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/external.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/iso.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/parse.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/schemas.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/assignability.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/brand.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/checks.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/computed.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/error.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/functions.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/index.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/number.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/object.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/prototypes.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/recursive-types.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/src/v4/mini/tests/string.test.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/ZodError.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/ZodError.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/ZodError.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/ZodError.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/errors.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/errors.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/errors.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/errors.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/external.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/external.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/external.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/external.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/enumUtil.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/enumUtil.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/enumUtil.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/enumUtil.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/errorUtil.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/errorUtil.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/errorUtil.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/errorUtil.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/parseUtil.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/parseUtil.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/parseUtil.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/parseUtil.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/partialUtil.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/partialUtil.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/partialUtil.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/partialUtil.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/typeAliases.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/typeAliases.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/typeAliases.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/typeAliases.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/util.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/util.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/util.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/helpers/util.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/locales/en.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/locales/en.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/locales/en.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/locales/en.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/standard-schema.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/standard-schema.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/standard-schema.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/standard-schema.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/types.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/types.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/types.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v3/types.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4-mini/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4-mini/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4-mini/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4-mini/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/checks.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/checks.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/checks.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/checks.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/coerce.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/coerce.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/coerce.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/coerce.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/compat.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/compat.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/compat.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/compat.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/errors.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/errors.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/errors.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/errors.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/external.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/external.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/external.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/external.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/iso.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/iso.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/iso.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/iso.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/parse.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/parse.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/parse.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/parse.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/schemas.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/schemas.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/schemas.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/classic/schemas.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/api.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/api.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/api.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/api.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/checks.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/checks.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/checks.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/checks.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/core.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/core.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/core.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/core.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/doc.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/doc.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/doc.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/doc.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/errors.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/errors.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/errors.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/errors.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/function.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/function.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/function.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/function.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/json-schema.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/json-schema.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/json-schema.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/json-schema.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/parse.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/parse.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/parse.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/parse.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/regexes.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/regexes.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/regexes.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/regexes.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/registries.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/registries.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/registries.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/registries.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/schemas.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/schemas.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/schemas.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/schemas.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/standard-schema.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/standard-schema.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/standard-schema.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/standard-schema.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/to-json-schema.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/to-json-schema.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/to-json-schema.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/to-json-schema.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/util.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/util.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/util.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/util.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/versions.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/versions.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/versions.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/core/versions.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ar.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ar.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ar.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ar.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/az.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/az.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/az.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/az.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/be.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/be.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/be.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/be.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ca.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ca.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ca.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ca.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/cs.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/cs.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/cs.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/cs.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/de.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/de.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/de.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/de.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/en.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/en.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/en.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/en.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/eo.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/eo.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/eo.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/eo.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/es.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/es.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/es.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/es.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fa.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fa.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fa.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fa.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fi.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fi.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fi.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fi.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr-CA.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr-CA.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr-CA.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr-CA.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/fr.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/he.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/he.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/he.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/he.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/hu.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/hu.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/hu.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/hu.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/id.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/id.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/id.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/id.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/it.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/it.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/it.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/it.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ja.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ja.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ja.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ja.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/kh.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/kh.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/kh.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/kh.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ko.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ko.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ko.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ko.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/mk.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/mk.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/mk.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/mk.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ms.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ms.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ms.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ms.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/nl.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/nl.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/nl.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/nl.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/no.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/no.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/no.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/no.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ota.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ota.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ota.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ota.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pl.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pl.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pl.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pl.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ps.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ps.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ps.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ps.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pt.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pt.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pt.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/pt.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ru.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ru.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ru.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ru.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sl.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sl.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sl.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sl.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sv.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sv.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sv.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/sv.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ta.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ta.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ta.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ta.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/th.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/th.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/th.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/th.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/tr.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/tr.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/tr.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/tr.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ua.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ua.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ua.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ua.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ur.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ur.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ur.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/ur.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/vi.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/vi.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/vi.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/vi.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-CN.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-CN.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-CN.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-CN.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-TW.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-TW.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-TW.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/locales/zh-TW.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/checks.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/checks.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/checks.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/checks.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/coerce.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/coerce.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/coerce.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/coerce.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/external.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/external.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/external.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/external.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/iso.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/iso.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/iso.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/iso.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/parse.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/parse.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/parse.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/parse.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/schemas.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/schemas.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/schemas.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/node_modules/zod/v4/mini/schemas.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/package.json
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/billing.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/common.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/spine.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/spine_contracts.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/uuid.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/src/webhooks.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/tsconfig.json
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/tsup.config.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@integratewise/types/types.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/README.md
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.cjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.cjs.map
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.d.cts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.d.cts.map
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.d.mts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.d.mts.map
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.mjs
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/index.mjs.map
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/dist/umd/supabase.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/package.json
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/SupabaseClient.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/index.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/SupabaseAuthClient.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/constants.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/fetch.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/helpers.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/rest/types/common/common.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/rest/types/common/rpc.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/types.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@supabase/supabase-js/src/lib/version.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid/LICENSE
  - /node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid/README.md
  - /node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid/node_modules/.bin/uuid
  - /node_modules/@integratewise/.ignored_lib/node_modules/@types/uuid/package.json
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/LICENSE.md
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/README.md
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/bin/uuid
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/max.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/md5.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/native.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/nil.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/parse.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/regex.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/rng.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/sha1.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/stringify.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/types.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/uuid-bin.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v1.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v1ToV6.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v3.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v35.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v4.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v5.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v6.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v6ToV1.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/v7.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/validate.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist-node/version.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/index.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/index.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/max.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/max.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/md5.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/md5.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/native.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/native.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/nil.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/nil.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/parse.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/parse.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/regex.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/regex.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/rng.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/rng.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/sha1.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/sha1.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/stringify.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/stringify.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/types.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/types.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/uuid-bin.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/uuid-bin.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v1.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v1.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v1ToV6.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v1ToV6.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v3.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v3.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v35.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v35.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v4.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v4.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v5.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v5.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v6.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v6.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v6ToV1.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v6ToV1.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v7.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/v7.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/validate.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/validate.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/version.d.ts
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/dist/version.js
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/node_modules/.bin/uuid
  - /node_modules/@integratewise/.ignored_lib/node_modules/uuid/package.json
  - /node_modules/@integratewise/.ignored_lib/package.json
  - /node_modules/@integratewise/.ignored_lib/src/api-client.ts
  - /node_modules/@integratewise/.ignored_lib/src/audit.ts
  - /node_modules/@integratewise/.ignored_lib/src/cache.ts
  - /node_modules/@integratewise/.ignored_lib/src/circuit-breaker.ts
  - /node_modules/@integratewise/.ignored_lib/src/correlation.ts
  - /node_modules/@integratewise/.ignored_lib/src/db-gate.ts
  - /node_modules/@integratewise/.ignored_lib/src/error-handling.ts
  - /node_modules/@integratewise/.ignored_lib/src/index.ts
  - /node_modules/@integratewise/.ignored_lib/src/neon.ts
  - /node_modules/@integratewise/.ignored_lib/src/normalizers.ts
  - /node_modules/@integratewise/.ignored_lib/src/openrouter.ts
  - /node_modules/@integratewise/.ignored_lib/src/outbox.ts
  - /node_modules/@integratewise/.ignored_lib/src/pagination.ts
  - /node_modules/@integratewise/.ignored_lib/src/utils.ts
  - /node_modules/@integratewise/.ignored_lib/src/webhook-processor.ts
  - /node_modules/@integratewise/.ignored_lib/tsconfig.json
  - /node_modules/@integratewise/.ignored_types/contracts.ts
  - /node_modules/@integratewise/.ignored_types/eslint.config.js
  - /node_modules/@integratewise/.ignored_types/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/LICENSE
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/README.md
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/package.json
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/ZodError.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/datetime.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/discriminatedUnion.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/ipv4.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/object.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/primitives.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/realworld.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/string.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/benchmarks/union.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/errors.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/external.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers/enumUtil.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers/errorUtil.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers/parseUtil.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers/partialUtil.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers/typeAliases.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/helpers/util.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/locales/en.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/standard-schema.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/Mocker.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/all-errors.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/anyunknown.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/array.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/async-parsing.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/async-refinements.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/base.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/bigint.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/branded.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/catch.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/coerce.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/complex.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/custom.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/date.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/deepmasking.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/default.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/description.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/discriminated-unions.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/enum.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/error.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/firstparty.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/firstpartyschematypes.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/function.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/generics.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/instanceof.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/intersection.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/language-server.source.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/language-server.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/literal.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/map.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/masking.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/mocker.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/nan.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/nativeEnum.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/nullable.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/number.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/object-augmentation.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/object-in-es5-env.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/object.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/optional.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/parseUtil.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/parser.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/partials.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/pickomit.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/pipeline.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/preprocess.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/primitive.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/promise.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/readonly.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/record.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/recursive.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/refine.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/safeparse.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/set.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/standard-schema.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/string.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/transformer.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/tuple.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/unions.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/validations.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/tests/void.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v3/types.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4-mini/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/checks.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/coerce.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/compat.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/errors.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/external.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/iso.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/parse.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/schemas.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/anyunknown.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/array.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/assignability.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/async-parsing.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/async-refinements.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/base.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/bigint.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/brand.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/catch.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/coalesce.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/coerce.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/continuability.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/custom.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/date.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/datetime.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/default.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/description.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/discriminated-unions.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/enum.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/error-utils.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/error.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/file.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/firstparty.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/function.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/generics.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/index.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/instanceof.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/intersection.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/json.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/lazy.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/literal.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/map.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/nan.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/nested-refine.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/nonoptional.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/nullable.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/number.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/object.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/optional.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/partial.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/pickomit.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/pipe.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/prefault.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/preprocess.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/primitive.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/promise.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/prototypes.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/readonly.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/record.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/recursive-types.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/refine.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/registries.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/set.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/standard-schema.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/string-formats.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/string.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/stringbool.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/template-literal.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/to-json-schema.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/transform.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/tuple.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/union.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/validations.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/classic/tests/void.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/api.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/checks.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/config.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/core.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/doc.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/errors.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/function.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/json-schema.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/parse.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/regexes.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/registries.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/schemas.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/standard-schema.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests/index.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests/locales/be.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests/locales/en.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests/locales/ru.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/tests/locales/tr.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/to-json-schema.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/util.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/versions.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/core/zsf.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ar.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/az.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/be.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ca.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/cs.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/de.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/en.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/eo.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/es.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/fa.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/fi.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/fr-CA.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/fr.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/he.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/hu.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/id.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/it.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ja.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/kh.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ko.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/mk.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ms.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/nl.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/no.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ota.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/pl.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ps.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/pt.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ru.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/sl.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/sv.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ta.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/th.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/tr.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ua.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/ur.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/vi.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/zh-CN.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/locales/zh-TW.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/checks.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/coerce.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/external.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/index.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/iso.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/parse.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/schemas.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/assignability.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/brand.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/checks.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/computed.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/error.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/functions.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/index.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/number.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/object.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/prototypes.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/recursive-types.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/src/v4/mini/tests/string.test.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/ZodError.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/ZodError.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/ZodError.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/ZodError.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/errors.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/errors.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/errors.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/errors.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/external.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/external.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/external.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/external.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/enumUtil.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/enumUtil.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/enumUtil.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/enumUtil.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/errorUtil.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/errorUtil.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/errorUtil.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/errorUtil.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/parseUtil.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/parseUtil.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/parseUtil.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/parseUtil.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/partialUtil.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/partialUtil.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/partialUtil.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/partialUtil.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/typeAliases.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/typeAliases.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/typeAliases.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/typeAliases.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/util.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/util.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/util.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/helpers/util.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/locales/en.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/locales/en.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/locales/en.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/locales/en.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/standard-schema.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/standard-schema.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/standard-schema.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/standard-schema.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/types.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/types.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/types.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v3/types.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4-mini/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4-mini/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4-mini/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4-mini/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/checks.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/checks.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/checks.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/checks.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/coerce.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/coerce.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/coerce.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/coerce.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/compat.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/compat.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/compat.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/compat.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/errors.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/errors.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/errors.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/errors.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/external.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/external.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/external.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/external.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/iso.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/iso.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/iso.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/iso.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/parse.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/parse.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/parse.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/parse.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/schemas.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/schemas.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/schemas.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/classic/schemas.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/api.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/api.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/api.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/api.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/checks.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/checks.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/checks.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/checks.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/core.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/core.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/core.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/core.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/doc.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/doc.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/doc.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/doc.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/errors.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/errors.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/errors.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/errors.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/function.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/function.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/function.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/function.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/json-schema.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/json-schema.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/json-schema.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/json-schema.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/parse.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/parse.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/parse.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/parse.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/regexes.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/regexes.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/regexes.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/regexes.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/registries.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/registries.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/registries.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/registries.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/schemas.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/schemas.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/schemas.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/schemas.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/standard-schema.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/standard-schema.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/standard-schema.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/standard-schema.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/to-json-schema.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/to-json-schema.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/to-json-schema.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/to-json-schema.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/util.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/util.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/util.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/util.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/versions.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/versions.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/versions.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/core/versions.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ar.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ar.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ar.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ar.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/az.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/az.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/az.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/az.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/be.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/be.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/be.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/be.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ca.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ca.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ca.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ca.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/cs.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/cs.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/cs.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/cs.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/de.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/de.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/de.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/de.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/en.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/en.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/en.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/en.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/eo.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/eo.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/eo.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/eo.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/es.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/es.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/es.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/es.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fa.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fa.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fa.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fa.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fi.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fi.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fi.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fi.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr-CA.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr-CA.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr-CA.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr-CA.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/fr.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/he.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/he.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/he.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/he.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/hu.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/hu.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/hu.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/hu.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/id.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/id.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/id.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/id.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/it.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/it.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/it.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/it.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ja.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ja.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ja.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ja.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/kh.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/kh.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/kh.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/kh.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ko.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ko.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ko.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ko.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/mk.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/mk.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/mk.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/mk.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ms.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ms.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ms.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ms.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/nl.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/nl.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/nl.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/nl.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/no.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/no.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/no.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/no.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ota.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ota.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ota.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ota.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pl.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pl.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pl.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pl.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ps.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ps.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ps.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ps.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pt.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pt.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pt.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/pt.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ru.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ru.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ru.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ru.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sl.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sl.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sl.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sl.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sv.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sv.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sv.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/sv.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ta.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ta.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ta.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ta.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/th.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/th.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/th.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/th.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/tr.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/tr.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/tr.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/tr.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ua.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ua.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ua.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ua.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ur.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ur.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ur.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/ur.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/vi.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/vi.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/vi.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/vi.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-CN.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-CN.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-CN.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-CN.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-TW.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-TW.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-TW.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/locales/zh-TW.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/checks.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/checks.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/checks.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/checks.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/coerce.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/coerce.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/coerce.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/coerce.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/external.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/external.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/external.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/external.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/index.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/index.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/index.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/index.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/iso.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/iso.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/iso.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/iso.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/parse.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/parse.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/parse.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/parse.js
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/schemas.cjs
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/schemas.d.cts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/schemas.d.ts
  - /node_modules/@integratewise/.ignored_types/node_modules/zod/v4/mini/schemas.js
  - /node_modules/@integratewise/.ignored_types/package.json
  - /node_modules/@integratewise/.ignored_types/src/billing.ts
  - /node_modules/@integratewise/.ignored_types/src/common.ts
  - /node_modules/@integratewise/.ignored_types/src/index.ts
  - /node_modules/@integratewise/.ignored_types/src/spine.ts
  - /node_modules/@integratewise/.ignored_types/src/spine_contracts.ts
  - /node_modules/@integratewise/.ignored_types/src/uuid.ts
  - /node_modules/@integratewise/.ignored_types/src/webhooks.ts
  - /node_modules/@integratewise/.ignored_types/tsconfig.json
  - /node_modules/@integratewise/.ignored_types/tsup.config.ts
  - /node_modules/@integratewise/.ignored_types/types.ts

### services/knowledge/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/server
	/server/src
	/server/src/jobs
	/server/src/middleware
	/server/src/routes
	/server/src/services
	/src
	/src/chunking
	/src/embedding
	/src/schema
	/src/search
	/src/services

#### Files:
  - /.dev.vars
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /server/Dockerfile
  - /server/package.json
  - /server/src/config.ts
  - /server/src/index.ts
  - /server/src/jobs/topic-sync.ts
  - /server/src/middleware/auth.ts
  - /server/src/routes/inbox.ts
  - /server/src/routes/ingest.ts
  - /server/src/routes/search.ts
  - /server/src/routes/topics.ts
  - /server/src/services/firestore.ts
  - /server/src/services/search.ts
  - /server/src/services/storage.ts
  - /server/src/types.ts
  - /server/tsconfig.json
  - /src/chunking/chunker.ts
  - /src/chunking/config.ts
  - /src/chunking/index.ts
  - /src/embedding/index.ts
  - /src/embedding/service.ts
  - /src/embedding/storage.ts
  - /src/embeddings.ts
  - /src/flow-b-endpoints.test.ts
  - /src/index.ts
  - /src/iq-hub.ts
  - /src/memory-consolidator.ts
  - /src/schema/ai-conversations.sql
  - /src/search/index.ts
  - /src/search/service.ts
  - /src/services/ai-conversation-service.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.ts
  - /wrangler.toml

### services/l2/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/src

#### Files:
  - /.turbo/turbo-test.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/index.ts
  - /src/l2.test.ts
  - /wrangler.toml

### services/loader/
#### Directory Structure:
	
	/dist
	/dist/services
	/dist/services/loader
	/node_modules
	/node_modules/.bin
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/node_modules/@opentelemetry
	/node_modules/@supabase
	/scripts
	/src
	/src/handlers
	/src/jobs
	/src/lib

#### Files:
  - /check-tables.js
  - /dist/services/loader/tsconfig.tsbuildinfo
  - /dist/tsconfig.tsbuildinfo
  - /eslint.config.js
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /package.json
  - /run-migrations.js
  - /schema.sql
  - /scripts/webflow-content-generator.ts
  - /scripts/webflow-enhance-site.ts
  - /scripts/webflow-quick-start.sh
  - /scripts/webflow-site-audit.ts
  - /src/handlers/ai-relay.ts
  - /src/handlers/api.ts
  - /src/handlers/cron.ts
  - /src/handlers/discord.ts
  - /src/handlers/enhanced-stripe.ts
  - /src/handlers/hubspot.ts
  - /src/handlers/integrations.ts
  - /src/handlers/loaders.ts
  - /src/handlers/nettools.ts
  - /src/handlers/notion.ts
  - /src/handlers/slack.ts
  - /src/handlers/stripe.ts
  - /src/handlers/telemetry.ts
  - /src/handlers/tools.ts
  - /src/handlers/webflow.ts
  - /src/handlers/webform.ts
  - /src/index.ts
  - /src/jobs/ai-session-sync.ts
  - /src/lib/firestore.ts
  - /src/lib/flowA.ts
  - /src/lib/generic-handler.ts
  - /src/lib/idempotency.ts
  - /src/lib/logging.ts
  - /src/lib/schema.ts
  - /src/lib/signature.ts
  - /src/lib/tool-registry.ts
  - /src/lib/webflow-client.ts
  - /src/pipeline-stages.ts
  - /src/pipeline.ts
  - /src/types.ts
  - /tsconfig.json
  - /wrangler.toml

### services/mcp-connector/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/state
	/.wrangler/state/v3
	/.wrangler/state/v3/cache
	/.wrangler/state/v3/cache/miniflare-CacheObject
	/.wrangler/state/v3/kv
	/.wrangler/state/v3/kv/miniflare-KVNamespaceObject
	/.wrangler/state/v3/secrets-store
	/.wrangler/state/v3/secrets-store/miniflare-secrets-store-KVNamespaceObject
	/.wrangler/state/v3/workflows
	/.wrangler/tmp
	/.wrangler/tmp/bundle-xe59fM
	/.wrangler/tmp/bundle-zfUmv8
	/.wrangler/tmp/dev-v1c1Vp
	/.wrangler/tmp/dev-wBwVQb
	/mcp-tools
	/node_modules
	/node_modules/.bin
	/node_modules/.mf
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/scripts
	/src
	/src/handlers
	/src/lib

#### Files:
  - /.DS_Store
  - /.dev.vars
  - /.dev.vars.example
  - /.gitignore
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /.wrangler/tmp/bundle-xe59fM/middleware-insertion-facade.js
  - /.wrangler/tmp/bundle-xe59fM/middleware-loader.entry.ts
  - /.wrangler/tmp/bundle-zfUmv8/middleware-insertion-facade.js
  - /.wrangler/tmp/bundle-zfUmv8/middleware-loader.entry.ts
  - /.wrangler/tmp/dev-v1c1Vp/index.js
  - /.wrangler/tmp/dev-v1c1Vp/index.js.map
  - /.wrangler/tmp/dev-wBwVQb/index.js
  - /.wrangler/tmp/dev-wBwVQb/index.js.map
  - /mcp-tools/mcp-tools.json
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.mf/cf.json
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /pnpm-lock.yaml
  - /scripts/test-figma-mcp.sh
  - /src/handlers/tools.ts
  - /src/index.test.ts
  - /src/index.ts
  - /src/lib/firestore.ts
  - /src/lib/logging.ts
  - /src/lib/schema.ts
  - /test-mcp-endpoint.ts
  - /tsconfig.json
  - /wrangler.toml

### services/memory-consolidator/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/.ignored
	/node_modules/.ignored/hono
	/node_modules/.ignored/hono/dist
	/node_modules/.ignored/hono/dist/adapter
	/node_modules/.ignored/hono/dist/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/adapter/bun
	/node_modules/.ignored/hono/dist/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/adapter/deno
	/node_modules/.ignored/hono/dist/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/adapter/netlify
	/node_modules/.ignored/hono/dist/adapter/service-worker
	/node_modules/.ignored/hono/dist/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs
	/node_modules/.ignored/hono/dist/cjs/adapter
	/node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/cjs/adapter/bun
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/cjs/adapter/deno
	/node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/cjs/adapter/netlify
	/node_modules/.ignored/hono/dist/cjs/adapter/service-worker
	/node_modules/.ignored/hono/dist/cjs/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs/client
	/node_modules/.ignored/hono/dist/cjs/helper
	/node_modules/.ignored/hono/dist/cjs/helper/accepts
	/node_modules/.ignored/hono/dist/cjs/helper/adapter
	/node_modules/.ignored/hono/dist/cjs/helper/conninfo
	/node_modules/.ignored/hono/dist/cjs/helper/cookie
	/node_modules/.ignored/hono/dist/cjs/helper/css
	/node_modules/.ignored/hono/dist/cjs/helper/dev
	/node_modules/.ignored/hono/dist/cjs/helper/factory
	/node_modules/.ignored/hono/dist/cjs/helper/html
	/node_modules/.ignored/hono/dist/cjs/helper/proxy
	/node_modules/.ignored/hono/dist/cjs/helper/route
	/node_modules/.ignored/hono/dist/cjs/helper/ssg
	/node_modules/.ignored/hono/dist/cjs/helper/streaming
	/node_modules/.ignored/hono/dist/cjs/helper/testing
	/node_modules/.ignored/hono/dist/cjs/helper/websocket
	/node_modules/.ignored/hono/dist/cjs/jsx
	/node_modules/.ignored/hono/dist/cjs/jsx/dom
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/jsx/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/middleware
	/node_modules/.ignored/hono/dist/cjs/middleware/basic-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/body-limit
	/node_modules/.ignored/hono/dist/cjs/middleware/cache
	/node_modules/.ignored/hono/dist/cjs/middleware/combine
	/node_modules/.ignored/hono/dist/cjs/middleware/compress
	/node_modules/.ignored/hono/dist/cjs/middleware/context-storage
	/node_modules/.ignored/hono/dist/cjs/middleware/cors
	/node_modules/.ignored/hono/dist/cjs/middleware/csrf
	/node_modules/.ignored/hono/dist/cjs/middleware/etag
	/node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/cjs/middleware/jwk
	/node_modules/.ignored/hono/dist/cjs/middleware/jwt
	/node_modules/.ignored/hono/dist/cjs/middleware/language
	/node_modules/.ignored/hono/dist/cjs/middleware/logger
	/node_modules/.ignored/hono/dist/cjs/middleware/method-override
	/node_modules/.ignored/hono/dist/cjs/middleware/powered-by
	/node_modules/.ignored/hono/dist/cjs/middleware/pretty-json
	/node_modules/.ignored/hono/dist/cjs/middleware/request-id
	/node_modules/.ignored/hono/dist/cjs/middleware/secure-headers
	/node_modules/.ignored/hono/dist/cjs/middleware/serve-static
	/node_modules/.ignored/hono/dist/cjs/middleware/timeout
	/node_modules/.ignored/hono/dist/cjs/middleware/timing
	/node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/cjs/preset
	/node_modules/.ignored/hono/dist/cjs/request
	/node_modules/.ignored/hono/dist/cjs/router
	/node_modules/.ignored/hono/dist/cjs/router/linear-router
	/node_modules/.ignored/hono/dist/cjs/router/pattern-router
	/node_modules/.ignored/hono/dist/cjs/router/reg-exp-router
	/node_modules/.ignored/hono/dist/cjs/router/smart-router
	/node_modules/.ignored/hono/dist/cjs/router/trie-router
	/node_modules/.ignored/hono/dist/cjs/utils
	/node_modules/.ignored/hono/dist/cjs/utils/jwt
	/node_modules/.ignored/hono/dist/cjs/validator
	/node_modules/.ignored/hono/dist/client
	/node_modules/.ignored/hono/dist/helper
	/node_modules/.ignored/hono/dist/helper/accepts
	/node_modules/.ignored/hono/dist/helper/adapter
	/node_modules/.ignored/hono/dist/helper/conninfo
	/node_modules/.ignored/hono/dist/helper/cookie
	/node_modules/.ignored/hono/dist/helper/css
	/node_modules/.ignored/hono/dist/helper/dev
	/node_modules/.ignored/hono/dist/helper/factory
	/node_modules/.ignored/hono/dist/helper/html
	/node_modules/.ignored/hono/dist/helper/proxy
	/node_modules/.ignored/hono/dist/helper/route
	/node_modules/.ignored/hono/dist/helper/ssg
	/node_modules/.ignored/hono/dist/helper/streaming
	/node_modules/.ignored/hono/dist/helper/testing
	/node_modules/.ignored/hono/dist/helper/websocket
	/node_modules/.ignored/hono/dist/jsx
	/node_modules/.ignored/hono/dist/jsx/dom
	/node_modules/.ignored/hono/dist/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/jsx/hooks
	/node_modules/.ignored/hono/dist/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/middleware
	/node_modules/.ignored/hono/dist/middleware/basic-auth
	/node_modules/.ignored/hono/dist/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/middleware/body-limit
	/node_modules/.ignored/hono/dist/middleware/cache
	/node_modules/.ignored/hono/dist/middleware/combine
	/node_modules/.ignored/hono/dist/middleware/compress
	/node_modules/.ignored/hono/dist/middleware/context-storage
	/node_modules/.ignored/hono/dist/middleware/cors
	/node_modules/.ignored/hono/dist/middleware/csrf
	/node_modules/.ignored/hono/dist/middleware/etag
	/node_modules/.ignored/hono/dist/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/middleware/jwk
	/node_modules/.ignored/hono/dist/middleware/jwt
	/node_modules/.ignored/hono/dist/middleware/language
	/node_modules/.ignored/hono/dist/middleware/logger
	/node_modules/.ignored/hono/dist/middleware/method-override
	/node_modules/.ignored/hono/dist/middleware/powered-by
	/node_modules/.ignored/hono/dist/middleware/pretty-json
	/node_modules/.ignored/hono/dist/middleware/request-id
	/node_modules/.ignored/hono/dist/middleware/secure-headers
	/node_modules/.ignored/hono/dist/middleware/serve-static
	/node_modules/.ignored/hono/dist/middleware/timeout
	/node_modules/.ignored/hono/dist/middleware/timing
	/node_modules/.ignored/hono/dist/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/preset
	/node_modules/.ignored/hono/dist/request
	/node_modules/.ignored/hono/dist/router
	/node_modules/.ignored/hono/dist/router/linear-router
	/node_modules/.ignored/hono/dist/router/pattern-router
	/node_modules/.ignored/hono/dist/router/reg-exp-router
	/node_modules/.ignored/hono/dist/router/smart-router
	/node_modules/.ignored/hono/dist/router/trie-router
	/node_modules/.ignored/hono/dist/types
	/node_modules/.ignored/hono/dist/types/adapter
	/node_modules/.ignored/hono/dist/types/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/types/adapter/bun
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/types/adapter/deno
	/node_modules/.ignored/hono/dist/types/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/types/adapter/netlify
	/node_modules/.ignored/hono/dist/types/adapter/service-worker
	/node_modules/.ignored/hono/dist/types/adapter/vercel
	/node_modules/.ignored/hono/dist/types/client
	/node_modules/.ignored/hono/dist/types/helper
	/node_modules/.ignored/hono/dist/types/helper/accepts
	/node_modules/.ignored/hono/dist/types/helper/adapter
	/node_modules/.ignored/hono/dist/types/helper/conninfo
	/node_modules/.ignored/hono/dist/types/helper/cookie
	/node_modules/.ignored/hono/dist/types/helper/css
	/node_modules/.ignored/hono/dist/types/helper/dev
	/node_modules/.ignored/hono/dist/types/helper/factory
	/node_modules/.ignored/hono/dist/types/helper/html
	/node_modules/.ignored/hono/dist/types/helper/proxy
	/node_modules/.ignored/hono/dist/types/helper/route
	/node_modules/.ignored/hono/dist/types/helper/ssg
	/node_modules/.ignored/hono/dist/types/helper/streaming
	/node_modules/.ignored/hono/dist/types/helper/testing
	/node_modules/.ignored/hono/dist/types/helper/websocket
	/node_modules/.ignored/hono/dist/types/jsx
	/node_modules/.ignored/hono/dist/types/jsx/dom
	/node_modules/.ignored/hono/dist/types/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/types/jsx/hooks
	/node_modules/.ignored/hono/dist/types/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/types/middleware
	/node_modules/.ignored/hono/dist/types/middleware/basic-auth
	/node_modules/.ignored/hono/dist/types/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/types/middleware/body-limit
	/node_modules/.ignored/hono/dist/types/middleware/cache
	/node_modules/.ignored/hono/dist/types/middleware/combine
	/node_modules/.ignored/hono/dist/types/middleware/compress
	/node_modules/.ignored/hono/dist/types/middleware/context-storage
	/node_modules/.ignored/hono/dist/types/middleware/cors
	/node_modules/.ignored/hono/dist/types/middleware/csrf
	/node_modules/.ignored/hono/dist/types/middleware/etag
	/node_modules/.ignored/hono/dist/types/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/types/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/types/middleware/jwk
	/node_modules/.ignored/hono/dist/types/middleware/jwt
	/node_modules/.ignored/hono/dist/types/middleware/language
	/node_modules/.ignored/hono/dist/types/middleware/logger
	/node_modules/.ignored/hono/dist/types/middleware/method-override
	/node_modules/.ignored/hono/dist/types/middleware/powered-by
	/node_modules/.ignored/hono/dist/types/middleware/pretty-json
	/node_modules/.ignored/hono/dist/types/middleware/request-id
	/node_modules/.ignored/hono/dist/types/middleware/secure-headers
	/node_modules/.ignored/hono/dist/types/middleware/serve-static
	/node_modules/.ignored/hono/dist/types/middleware/timeout
	/node_modules/.ignored/hono/dist/types/middleware/timing
	/node_modules/.ignored/hono/dist/types/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/types/preset
	/node_modules/.ignored/hono/dist/types/request
	/node_modules/.ignored/hono/dist/types/router
	/node_modules/.ignored/hono/dist/types/router/linear-router
	/node_modules/.ignored/hono/dist/types/router/pattern-router
	/node_modules/.ignored/hono/dist/types/router/reg-exp-router
	/node_modules/.ignored/hono/dist/types/router/smart-router
	/node_modules/.ignored/hono/dist/types/router/trie-router
	/node_modules/.ignored/hono/dist/types/utils
	/node_modules/.ignored/hono/dist/types/utils/jwt
	/node_modules/.ignored/hono/dist/types/validator
	/node_modules/.ignored/hono/dist/utils
	/node_modules/.ignored/hono/dist/utils/jwt
	/node_modules/.ignored/hono/dist/validator
	/node_modules/@cloudflare
	/node_modules/@integratewise

#### Files:
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.ignored/hono/LICENSE
  - /node_modules/.ignored/hono/README.md
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/client.js
  - /node_modules/.ignored/hono/dist/cjs/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/cjs/client/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/types.js
  - /node_modules/.ignored/hono/dist/cjs/client/utils.js
  - /node_modules/.ignored/hono/dist/cjs/compose.js
  - /node_modules/.ignored/hono/dist/cjs/context.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/cjs/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/common.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/html/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/route/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/cjs/hono-base.js
  - /node_modules/.ignored/hono/dist/cjs/hono.js
  - /node_modules/.ignored/hono/dist/cjs/http-exception.js
  - /node_modules/.ignored/hono/dist/cjs/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/base.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/children.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/constants.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/types.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/utils.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/cjs/package.json
  - /node_modules/.ignored/hono/dist/cjs/preset/quick.js
  - /node_modules/.ignored/hono/dist/cjs/preset/tiny.js
  - /node_modules/.ignored/hono/dist/cjs/request.js
  - /node_modules/.ignored/hono/dist/cjs/request/constants.js
  - /node_modules/.ignored/hono/dist/cjs/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/accept.js
  - /node_modules/.ignored/hono/dist/cjs/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/cjs/utils/body.js
  - /node_modules/.ignored/hono/dist/cjs/utils/buffer.js
  - /node_modules/.ignored/hono/dist/cjs/utils/color.js
  - /node_modules/.ignored/hono/dist/cjs/utils/compress.js
  - /node_modules/.ignored/hono/dist/cjs/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/cjs/utils/constants.js
  - /node_modules/.ignored/hono/dist/cjs/utils/cookie.js
  - /node_modules/.ignored/hono/dist/cjs/utils/crypto.js
  - /node_modules/.ignored/hono/dist/cjs/utils/encode.js
  - /node_modules/.ignored/hono/dist/cjs/utils/filepath.js
  - /node_modules/.ignored/hono/dist/cjs/utils/handler.js
  - /node_modules/.ignored/hono/dist/cjs/utils/headers.js
  - /node_modules/.ignored/hono/dist/cjs/utils/html.js
  - /node_modules/.ignored/hono/dist/cjs/utils/http-status.js
  - /node_modules/.ignored/hono/dist/cjs/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/cjs/utils/mime.js
  - /node_modules/.ignored/hono/dist/cjs/utils/stream.js
  - /node_modules/.ignored/hono/dist/cjs/utils/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/url.js
  - /node_modules/.ignored/hono/dist/cjs/validator/index.js
  - /node_modules/.ignored/hono/dist/cjs/validator/utils.js
  - /node_modules/.ignored/hono/dist/cjs/validator/validator.js
  - /node_modules/.ignored/hono/dist/client/client.js
  - /node_modules/.ignored/hono/dist/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/client/index.js
  - /node_modules/.ignored/hono/dist/client/types.js
  - /node_modules/.ignored/hono/dist/client/utils.js
  - /node_modules/.ignored/hono/dist/compose.js
  - /node_modules/.ignored/hono/dist/context.js
  - /node_modules/.ignored/hono/dist/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/helper/css/common.js
  - /node_modules/.ignored/hono/dist/helper/css/index.js
  - /node_modules/.ignored/hono/dist/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/helper/html/index.js
  - /node_modules/.ignored/hono/dist/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/helper/route/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/hono-base.js
  - /node_modules/.ignored/hono/dist/hono.js
  - /node_modules/.ignored/hono/dist/http-exception.js
  - /node_modules/.ignored/hono/dist/index.js
  - /node_modules/.ignored/hono/dist/jsx/base.js
  - /node_modules/.ignored/hono/dist/jsx/children.js
  - /node_modules/.ignored/hono/dist/jsx/components.js
  - /node_modules/.ignored/hono/dist/jsx/constants.js
  - /node_modules/.ignored/hono/dist/jsx/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/index.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/jsx/types.js
  - /node_modules/.ignored/hono/dist/jsx/utils.js
  - /node_modules/.ignored/hono/dist/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/preset/quick.js
  - /node_modules/.ignored/hono/dist/preset/tiny.js
  - /node_modules/.ignored/hono/dist/request.js
  - /node_modules/.ignored/hono/dist/request/constants.js
  - /node_modules/.ignored/hono/dist/router.js
  - /node_modules/.ignored/hono/dist/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/types.js
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/server.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static-module.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/mod.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/client.d.ts
  - /node_modules/.ignored/hono/dist/types/client/fetch-result-please.d.ts
  - /node_modules/.ignored/hono/dist/types/client/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/types.d.ts
  - /node_modules/.ignored/hono/dist/types/client/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/compose.d.ts
  - /node_modules/.ignored/hono/dist/types/context.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/accepts.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/adapter/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/types.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/cookie/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/common.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/dev/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/factory/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/html/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/proxy/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/route/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/middleware.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/sse.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/text.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/testing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/websocket/index.d.ts
  - /node_modules/.ignored/hono/dist/types/hono-base.d.ts
  - /node_modules/.ignored/hono/dist/types/hono.d.ts
  - /node_modules/.ignored/hono/dist/types/http-exception.d.ts
  - /node_modules/.ignored/hono/dist/types/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/base.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/children.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/client.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/css.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/render.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/server.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/common.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-elements.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/streaming.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/types.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/basic-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/bearer-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/body-limit/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cache/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/combine/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/compress/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/context-storage/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cors/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/csrf/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/digest.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/ip-restriction/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jsx-renderer/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/jwk.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/language.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/logger/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/method-override/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/powered-by/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/pretty-json/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/request-id.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/permissions-policy.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/secure-headers.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/path.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timeout/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/timing.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/trailing-slash/index.d.ts
  - /node_modules/.ignored/hono/dist/types/package.json
  - /node_modules/.ignored/hono/dist/types/preset/quick.d.ts
  - /node_modules/.ignored/hono/dist/types/preset/tiny.d.ts
  - /node_modules/.ignored/hono/dist/types/request.d.ts
  - /node_modules/.ignored/hono/dist/types/request/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/matcher.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/prepared-router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/trie.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/accept.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/basic-auth.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/body.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/buffer.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/color.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/compress.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/concurrent.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/cookie.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/crypto.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/encode.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/filepath.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/headers.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/html.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/http-status.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/ipaddr.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwa.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jws.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/utf8.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/mime.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/url.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/index.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/validator.d.ts
  - /node_modules/.ignored/hono/dist/utils/accept.js
  - /node_modules/.ignored/hono/dist/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/utils/body.js
  - /node_modules/.ignored/hono/dist/utils/buffer.js
  - /node_modules/.ignored/hono/dist/utils/color.js
  - /node_modules/.ignored/hono/dist/utils/compress.js
  - /node_modules/.ignored/hono/dist/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/utils/constants.js
  - /node_modules/.ignored/hono/dist/utils/cookie.js
  - /node_modules/.ignored/hono/dist/utils/crypto.js
  - /node_modules/.ignored/hono/dist/utils/encode.js
  - /node_modules/.ignored/hono/dist/utils/filepath.js
  - /node_modules/.ignored/hono/dist/utils/handler.js
  - /node_modules/.ignored/hono/dist/utils/headers.js
  - /node_modules/.ignored/hono/dist/utils/html.js
  - /node_modules/.ignored/hono/dist/utils/http-status.js
  - /node_modules/.ignored/hono/dist/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/utils/mime.js
  - /node_modules/.ignored/hono/dist/utils/stream.js
  - /node_modules/.ignored/hono/dist/utils/types.js
  - /node_modules/.ignored/hono/dist/utils/url.js
  - /node_modules/.ignored/hono/dist/validator/index.js
  - /node_modules/.ignored/hono/dist/validator/utils.js
  - /node_modules/.ignored/hono/dist/validator/validator.js
  - /node_modules/.ignored/hono/package.json

### services/normalizer/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@supabase
	/src
	/src/schemas

#### Files:
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/dlq.ts
  - /src/eslint.config.js
  - /src/idempotency.ts
  - /src/identity-mapper.ts
  - /src/index.ts
  - /src/normalize.test.ts
  - /src/normalize.ts
  - /src/normalizer-accelerator.ts
  - /src/schemas/account_master.schema.json
  - /src/schemas/architecture_state.schema.json
  - /src/schemas/client.schema.json
  - /src/schemas/commercial_intel.schema.json
  - /src/schemas/deal.schema.json
  - /src/schemas/event.schema.json
  - /src/schemas/index.ts
  - /src/schemas/insight.schema.json
  - /src/schemas/relationship_graph.schema.json
  - /src/schemas/strategic_objective.schema.json
  - /src/schemas/subscription.schema.json
  - /src/schemas/ticket.schema.json
  - /src/tsconfig.json
  - /src/types.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.mts
  - /wrangler.toml

### services/pipeline/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/dist
	/dist/pipeline
	/dist/services
	/dist/services/pipeline
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@neondatabase
	/node_modules/@supabase
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /dist/pipeline/tsconfig.tsbuildinfo
  - /dist/services/pipeline/tsconfig.tsbuildinfo
  - /dist/tsconfig.tsbuildinfo
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/index.ts
  - /src/pipeline.test.ts
  - /tsconfig.json
  - /wrangler.toml

### services/python-intelligence/
#### Directory Structure:
	

#### Files:
  - /Dockerfile
  - /fly.toml
  - /main.py
  - /requirements.txt

### services/spine-v2/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/node_modules/@supabase
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/index.ts
  - /src/spine-v2.test.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /wrangler.toml

### services/store/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@neondatabase
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/index.ts
  - /src/store.test.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /wrangler.toml

### services/stream-gateway/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/.ignored
	/node_modules/.ignored/hono
	/node_modules/.ignored/hono/dist
	/node_modules/.ignored/hono/dist/adapter
	/node_modules/.ignored/hono/dist/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/adapter/bun
	/node_modules/.ignored/hono/dist/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/adapter/deno
	/node_modules/.ignored/hono/dist/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/adapter/netlify
	/node_modules/.ignored/hono/dist/adapter/service-worker
	/node_modules/.ignored/hono/dist/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs
	/node_modules/.ignored/hono/dist/cjs/adapter
	/node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/cjs/adapter/bun
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/cjs/adapter/deno
	/node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/cjs/adapter/netlify
	/node_modules/.ignored/hono/dist/cjs/adapter/service-worker
	/node_modules/.ignored/hono/dist/cjs/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs/client
	/node_modules/.ignored/hono/dist/cjs/helper
	/node_modules/.ignored/hono/dist/cjs/helper/accepts
	/node_modules/.ignored/hono/dist/cjs/helper/adapter
	/node_modules/.ignored/hono/dist/cjs/helper/conninfo
	/node_modules/.ignored/hono/dist/cjs/helper/cookie
	/node_modules/.ignored/hono/dist/cjs/helper/css
	/node_modules/.ignored/hono/dist/cjs/helper/dev
	/node_modules/.ignored/hono/dist/cjs/helper/factory
	/node_modules/.ignored/hono/dist/cjs/helper/html
	/node_modules/.ignored/hono/dist/cjs/helper/proxy
	/node_modules/.ignored/hono/dist/cjs/helper/route
	/node_modules/.ignored/hono/dist/cjs/helper/ssg
	/node_modules/.ignored/hono/dist/cjs/helper/streaming
	/node_modules/.ignored/hono/dist/cjs/helper/testing
	/node_modules/.ignored/hono/dist/cjs/helper/websocket
	/node_modules/.ignored/hono/dist/cjs/jsx
	/node_modules/.ignored/hono/dist/cjs/jsx/dom
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/jsx/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/middleware
	/node_modules/.ignored/hono/dist/cjs/middleware/basic-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/body-limit
	/node_modules/.ignored/hono/dist/cjs/middleware/cache
	/node_modules/.ignored/hono/dist/cjs/middleware/combine
	/node_modules/.ignored/hono/dist/cjs/middleware/compress
	/node_modules/.ignored/hono/dist/cjs/middleware/context-storage
	/node_modules/.ignored/hono/dist/cjs/middleware/cors
	/node_modules/.ignored/hono/dist/cjs/middleware/csrf
	/node_modules/.ignored/hono/dist/cjs/middleware/etag
	/node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/cjs/middleware/jwk
	/node_modules/.ignored/hono/dist/cjs/middleware/jwt
	/node_modules/.ignored/hono/dist/cjs/middleware/language
	/node_modules/.ignored/hono/dist/cjs/middleware/logger
	/node_modules/.ignored/hono/dist/cjs/middleware/method-override
	/node_modules/.ignored/hono/dist/cjs/middleware/powered-by
	/node_modules/.ignored/hono/dist/cjs/middleware/pretty-json
	/node_modules/.ignored/hono/dist/cjs/middleware/request-id
	/node_modules/.ignored/hono/dist/cjs/middleware/secure-headers
	/node_modules/.ignored/hono/dist/cjs/middleware/serve-static
	/node_modules/.ignored/hono/dist/cjs/middleware/timeout
	/node_modules/.ignored/hono/dist/cjs/middleware/timing
	/node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/cjs/preset
	/node_modules/.ignored/hono/dist/cjs/request
	/node_modules/.ignored/hono/dist/cjs/router
	/node_modules/.ignored/hono/dist/cjs/router/linear-router
	/node_modules/.ignored/hono/dist/cjs/router/pattern-router
	/node_modules/.ignored/hono/dist/cjs/router/reg-exp-router
	/node_modules/.ignored/hono/dist/cjs/router/smart-router
	/node_modules/.ignored/hono/dist/cjs/router/trie-router
	/node_modules/.ignored/hono/dist/cjs/utils
	/node_modules/.ignored/hono/dist/cjs/utils/jwt
	/node_modules/.ignored/hono/dist/cjs/validator
	/node_modules/.ignored/hono/dist/client
	/node_modules/.ignored/hono/dist/helper
	/node_modules/.ignored/hono/dist/helper/accepts
	/node_modules/.ignored/hono/dist/helper/adapter
	/node_modules/.ignored/hono/dist/helper/conninfo
	/node_modules/.ignored/hono/dist/helper/cookie
	/node_modules/.ignored/hono/dist/helper/css
	/node_modules/.ignored/hono/dist/helper/dev
	/node_modules/.ignored/hono/dist/helper/factory
	/node_modules/.ignored/hono/dist/helper/html
	/node_modules/.ignored/hono/dist/helper/proxy
	/node_modules/.ignored/hono/dist/helper/route
	/node_modules/.ignored/hono/dist/helper/ssg
	/node_modules/.ignored/hono/dist/helper/streaming
	/node_modules/.ignored/hono/dist/helper/testing
	/node_modules/.ignored/hono/dist/helper/websocket
	/node_modules/.ignored/hono/dist/jsx
	/node_modules/.ignored/hono/dist/jsx/dom
	/node_modules/.ignored/hono/dist/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/jsx/hooks
	/node_modules/.ignored/hono/dist/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/middleware
	/node_modules/.ignored/hono/dist/middleware/basic-auth
	/node_modules/.ignored/hono/dist/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/middleware/body-limit
	/node_modules/.ignored/hono/dist/middleware/cache
	/node_modules/.ignored/hono/dist/middleware/combine
	/node_modules/.ignored/hono/dist/middleware/compress
	/node_modules/.ignored/hono/dist/middleware/context-storage
	/node_modules/.ignored/hono/dist/middleware/cors
	/node_modules/.ignored/hono/dist/middleware/csrf
	/node_modules/.ignored/hono/dist/middleware/etag
	/node_modules/.ignored/hono/dist/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/middleware/jwk
	/node_modules/.ignored/hono/dist/middleware/jwt
	/node_modules/.ignored/hono/dist/middleware/language
	/node_modules/.ignored/hono/dist/middleware/logger
	/node_modules/.ignored/hono/dist/middleware/method-override
	/node_modules/.ignored/hono/dist/middleware/powered-by
	/node_modules/.ignored/hono/dist/middleware/pretty-json
	/node_modules/.ignored/hono/dist/middleware/request-id
	/node_modules/.ignored/hono/dist/middleware/secure-headers
	/node_modules/.ignored/hono/dist/middleware/serve-static
	/node_modules/.ignored/hono/dist/middleware/timeout
	/node_modules/.ignored/hono/dist/middleware/timing
	/node_modules/.ignored/hono/dist/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/preset
	/node_modules/.ignored/hono/dist/request
	/node_modules/.ignored/hono/dist/router
	/node_modules/.ignored/hono/dist/router/linear-router
	/node_modules/.ignored/hono/dist/router/pattern-router
	/node_modules/.ignored/hono/dist/router/reg-exp-router
	/node_modules/.ignored/hono/dist/router/smart-router
	/node_modules/.ignored/hono/dist/router/trie-router
	/node_modules/.ignored/hono/dist/types
	/node_modules/.ignored/hono/dist/types/adapter
	/node_modules/.ignored/hono/dist/types/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/types/adapter/bun
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/types/adapter/deno
	/node_modules/.ignored/hono/dist/types/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/types/adapter/netlify
	/node_modules/.ignored/hono/dist/types/adapter/service-worker
	/node_modules/.ignored/hono/dist/types/adapter/vercel
	/node_modules/.ignored/hono/dist/types/client
	/node_modules/.ignored/hono/dist/types/helper
	/node_modules/.ignored/hono/dist/types/helper/accepts
	/node_modules/.ignored/hono/dist/types/helper/adapter
	/node_modules/.ignored/hono/dist/types/helper/conninfo
	/node_modules/.ignored/hono/dist/types/helper/cookie
	/node_modules/.ignored/hono/dist/types/helper/css
	/node_modules/.ignored/hono/dist/types/helper/dev
	/node_modules/.ignored/hono/dist/types/helper/factory
	/node_modules/.ignored/hono/dist/types/helper/html
	/node_modules/.ignored/hono/dist/types/helper/proxy
	/node_modules/.ignored/hono/dist/types/helper/route
	/node_modules/.ignored/hono/dist/types/helper/ssg
	/node_modules/.ignored/hono/dist/types/helper/streaming
	/node_modules/.ignored/hono/dist/types/helper/testing
	/node_modules/.ignored/hono/dist/types/helper/websocket
	/node_modules/.ignored/hono/dist/types/jsx
	/node_modules/.ignored/hono/dist/types/jsx/dom
	/node_modules/.ignored/hono/dist/types/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/types/jsx/hooks
	/node_modules/.ignored/hono/dist/types/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/types/middleware
	/node_modules/.ignored/hono/dist/types/middleware/basic-auth
	/node_modules/.ignored/hono/dist/types/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/types/middleware/body-limit
	/node_modules/.ignored/hono/dist/types/middleware/cache
	/node_modules/.ignored/hono/dist/types/middleware/combine
	/node_modules/.ignored/hono/dist/types/middleware/compress
	/node_modules/.ignored/hono/dist/types/middleware/context-storage
	/node_modules/.ignored/hono/dist/types/middleware/cors
	/node_modules/.ignored/hono/dist/types/middleware/csrf
	/node_modules/.ignored/hono/dist/types/middleware/etag
	/node_modules/.ignored/hono/dist/types/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/types/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/types/middleware/jwk
	/node_modules/.ignored/hono/dist/types/middleware/jwt
	/node_modules/.ignored/hono/dist/types/middleware/language
	/node_modules/.ignored/hono/dist/types/middleware/logger
	/node_modules/.ignored/hono/dist/types/middleware/method-override
	/node_modules/.ignored/hono/dist/types/middleware/powered-by
	/node_modules/.ignored/hono/dist/types/middleware/pretty-json
	/node_modules/.ignored/hono/dist/types/middleware/request-id
	/node_modules/.ignored/hono/dist/types/middleware/secure-headers
	/node_modules/.ignored/hono/dist/types/middleware/serve-static
	/node_modules/.ignored/hono/dist/types/middleware/timeout
	/node_modules/.ignored/hono/dist/types/middleware/timing
	/node_modules/.ignored/hono/dist/types/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/types/preset
	/node_modules/.ignored/hono/dist/types/request
	/node_modules/.ignored/hono/dist/types/router
	/node_modules/.ignored/hono/dist/types/router/linear-router
	/node_modules/.ignored/hono/dist/types/router/pattern-router
	/node_modules/.ignored/hono/dist/types/router/reg-exp-router
	/node_modules/.ignored/hono/dist/types/router/smart-router
	/node_modules/.ignored/hono/dist/types/router/trie-router
	/node_modules/.ignored/hono/dist/types/utils
	/node_modules/.ignored/hono/dist/types/utils/jwt
	/node_modules/.ignored/hono/dist/types/validator
	/node_modules/.ignored/hono/dist/utils
	/node_modules/.ignored/hono/dist/utils/jwt
	/node_modules/.ignored/hono/dist/validator
	/node_modules/@cloudflare
	/node_modules/@integratewise

#### Files:
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.ignored/hono/LICENSE
  - /node_modules/.ignored/hono/README.md
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/client.js
  - /node_modules/.ignored/hono/dist/cjs/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/cjs/client/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/types.js
  - /node_modules/.ignored/hono/dist/cjs/client/utils.js
  - /node_modules/.ignored/hono/dist/cjs/compose.js
  - /node_modules/.ignored/hono/dist/cjs/context.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/cjs/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/common.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/html/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/route/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/cjs/hono-base.js
  - /node_modules/.ignored/hono/dist/cjs/hono.js
  - /node_modules/.ignored/hono/dist/cjs/http-exception.js
  - /node_modules/.ignored/hono/dist/cjs/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/base.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/children.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/constants.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/types.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/utils.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/cjs/package.json
  - /node_modules/.ignored/hono/dist/cjs/preset/quick.js
  - /node_modules/.ignored/hono/dist/cjs/preset/tiny.js
  - /node_modules/.ignored/hono/dist/cjs/request.js
  - /node_modules/.ignored/hono/dist/cjs/request/constants.js
  - /node_modules/.ignored/hono/dist/cjs/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/accept.js
  - /node_modules/.ignored/hono/dist/cjs/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/cjs/utils/body.js
  - /node_modules/.ignored/hono/dist/cjs/utils/buffer.js
  - /node_modules/.ignored/hono/dist/cjs/utils/color.js
  - /node_modules/.ignored/hono/dist/cjs/utils/compress.js
  - /node_modules/.ignored/hono/dist/cjs/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/cjs/utils/constants.js
  - /node_modules/.ignored/hono/dist/cjs/utils/cookie.js
  - /node_modules/.ignored/hono/dist/cjs/utils/crypto.js
  - /node_modules/.ignored/hono/dist/cjs/utils/encode.js
  - /node_modules/.ignored/hono/dist/cjs/utils/filepath.js
  - /node_modules/.ignored/hono/dist/cjs/utils/handler.js
  - /node_modules/.ignored/hono/dist/cjs/utils/headers.js
  - /node_modules/.ignored/hono/dist/cjs/utils/html.js
  - /node_modules/.ignored/hono/dist/cjs/utils/http-status.js
  - /node_modules/.ignored/hono/dist/cjs/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/cjs/utils/mime.js
  - /node_modules/.ignored/hono/dist/cjs/utils/stream.js
  - /node_modules/.ignored/hono/dist/cjs/utils/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/url.js
  - /node_modules/.ignored/hono/dist/cjs/validator/index.js
  - /node_modules/.ignored/hono/dist/cjs/validator/utils.js
  - /node_modules/.ignored/hono/dist/cjs/validator/validator.js
  - /node_modules/.ignored/hono/dist/client/client.js
  - /node_modules/.ignored/hono/dist/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/client/index.js
  - /node_modules/.ignored/hono/dist/client/types.js
  - /node_modules/.ignored/hono/dist/client/utils.js
  - /node_modules/.ignored/hono/dist/compose.js
  - /node_modules/.ignored/hono/dist/context.js
  - /node_modules/.ignored/hono/dist/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/helper/css/common.js
  - /node_modules/.ignored/hono/dist/helper/css/index.js
  - /node_modules/.ignored/hono/dist/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/helper/html/index.js
  - /node_modules/.ignored/hono/dist/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/helper/route/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/hono-base.js
  - /node_modules/.ignored/hono/dist/hono.js
  - /node_modules/.ignored/hono/dist/http-exception.js
  - /node_modules/.ignored/hono/dist/index.js
  - /node_modules/.ignored/hono/dist/jsx/base.js
  - /node_modules/.ignored/hono/dist/jsx/children.js
  - /node_modules/.ignored/hono/dist/jsx/components.js
  - /node_modules/.ignored/hono/dist/jsx/constants.js
  - /node_modules/.ignored/hono/dist/jsx/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/index.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/jsx/types.js
  - /node_modules/.ignored/hono/dist/jsx/utils.js
  - /node_modules/.ignored/hono/dist/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/preset/quick.js
  - /node_modules/.ignored/hono/dist/preset/tiny.js
  - /node_modules/.ignored/hono/dist/request.js
  - /node_modules/.ignored/hono/dist/request/constants.js
  - /node_modules/.ignored/hono/dist/router.js
  - /node_modules/.ignored/hono/dist/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/types.js
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/server.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static-module.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/mod.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/client.d.ts
  - /node_modules/.ignored/hono/dist/types/client/fetch-result-please.d.ts
  - /node_modules/.ignored/hono/dist/types/client/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/types.d.ts
  - /node_modules/.ignored/hono/dist/types/client/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/compose.d.ts
  - /node_modules/.ignored/hono/dist/types/context.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/accepts.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/adapter/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/types.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/cookie/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/common.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/dev/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/factory/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/html/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/proxy/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/route/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/middleware.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/sse.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/text.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/testing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/websocket/index.d.ts
  - /node_modules/.ignored/hono/dist/types/hono-base.d.ts
  - /node_modules/.ignored/hono/dist/types/hono.d.ts
  - /node_modules/.ignored/hono/dist/types/http-exception.d.ts
  - /node_modules/.ignored/hono/dist/types/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/base.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/children.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/client.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/css.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/render.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/server.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/common.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-elements.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/streaming.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/types.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/basic-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/bearer-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/body-limit/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cache/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/combine/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/compress/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/context-storage/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cors/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/csrf/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/digest.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/ip-restriction/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jsx-renderer/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/jwk.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/language.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/logger/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/method-override/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/powered-by/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/pretty-json/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/request-id.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/permissions-policy.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/secure-headers.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/path.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timeout/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/timing.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/trailing-slash/index.d.ts
  - /node_modules/.ignored/hono/dist/types/package.json
  - /node_modules/.ignored/hono/dist/types/preset/quick.d.ts
  - /node_modules/.ignored/hono/dist/types/preset/tiny.d.ts
  - /node_modules/.ignored/hono/dist/types/request.d.ts
  - /node_modules/.ignored/hono/dist/types/request/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/matcher.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/prepared-router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/trie.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/accept.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/basic-auth.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/body.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/buffer.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/color.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/compress.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/concurrent.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/cookie.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/crypto.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/encode.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/filepath.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/headers.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/html.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/http-status.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/ipaddr.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwa.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jws.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/utf8.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/mime.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/url.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/index.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/validator.d.ts
  - /node_modules/.ignored/hono/dist/utils/accept.js
  - /node_modules/.ignored/hono/dist/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/utils/body.js
  - /node_modules/.ignored/hono/dist/utils/buffer.js
  - /node_modules/.ignored/hono/dist/utils/color.js
  - /node_modules/.ignored/hono/dist/utils/compress.js
  - /node_modules/.ignored/hono/dist/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/utils/constants.js
  - /node_modules/.ignored/hono/dist/utils/cookie.js
  - /node_modules/.ignored/hono/dist/utils/crypto.js
  - /node_modules/.ignored/hono/dist/utils/encode.js
  - /node_modules/.ignored/hono/dist/utils/filepath.js
  - /node_modules/.ignored/hono/dist/utils/handler.js
  - /node_modules/.ignored/hono/dist/utils/headers.js
  - /node_modules/.ignored/hono/dist/utils/html.js
  - /node_modules/.ignored/hono/dist/utils/http-status.js
  - /node_modules/.ignored/hono/dist/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/utils/mime.js
  - /node_modules/.ignored/hono/dist/utils/stream.js
  - /node_modules/.ignored/hono/dist/utils/types.js
  - /node_modules/.ignored/hono/dist/utils/url.js
  - /node_modules/.ignored/hono/dist/validator/index.js
  - /node_modules/.ignored/hono/dist/validator/utils.js
  - /node_modules/.ignored/hono/dist/validator/validator.js
  - /node_modules/.ignored/hono/package.json

### services/tenants/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /package.json
  - /src/context.ts
  - /src/index.ts
  - /src/oauth-configs.ts
  - /src/types.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.ts
  - /wrangler.toml

### services/think/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@neondatabase
	/src
	/src/cognitive-routes
	/src/use-cases

#### Files:
  - /.dev.vars
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/actions.ts
  - /src/ai-provider.ts
  - /src/cognitive-brain.ts
  - /src/cognitive-routes/decision-memory.ts
  - /src/cognitive-routes/drift-detection.ts
  - /src/cognitive-routes/simulation.ts
  - /src/cognitive-routes/trust-score.ts
  - /src/context-to-truth.test.ts
  - /src/context.ts
  - /src/engine.ts
  - /src/fusion.test.ts
  - /src/fusion.ts
  - /src/index.test.ts
  - /src/index.ts
  - /src/narrative.ts
  - /src/semantic-lookup.ts
  - /src/tenant-config.ts
  - /src/use-cases/billing.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.ts
  - /wrangler.toml

### services/views/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/.ignored
	/node_modules/.ignored/hono
	/node_modules/.ignored/hono/dist
	/node_modules/.ignored/hono/dist/adapter
	/node_modules/.ignored/hono/dist/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/adapter/bun
	/node_modules/.ignored/hono/dist/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/adapter/deno
	/node_modules/.ignored/hono/dist/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/adapter/netlify
	/node_modules/.ignored/hono/dist/adapter/service-worker
	/node_modules/.ignored/hono/dist/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs
	/node_modules/.ignored/hono/dist/cjs/adapter
	/node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/cjs/adapter/bun
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/cjs/adapter/deno
	/node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/cjs/adapter/netlify
	/node_modules/.ignored/hono/dist/cjs/adapter/service-worker
	/node_modules/.ignored/hono/dist/cjs/adapter/vercel
	/node_modules/.ignored/hono/dist/cjs/client
	/node_modules/.ignored/hono/dist/cjs/helper
	/node_modules/.ignored/hono/dist/cjs/helper/accepts
	/node_modules/.ignored/hono/dist/cjs/helper/adapter
	/node_modules/.ignored/hono/dist/cjs/helper/conninfo
	/node_modules/.ignored/hono/dist/cjs/helper/cookie
	/node_modules/.ignored/hono/dist/cjs/helper/css
	/node_modules/.ignored/hono/dist/cjs/helper/dev
	/node_modules/.ignored/hono/dist/cjs/helper/factory
	/node_modules/.ignored/hono/dist/cjs/helper/html
	/node_modules/.ignored/hono/dist/cjs/helper/proxy
	/node_modules/.ignored/hono/dist/cjs/helper/route
	/node_modules/.ignored/hono/dist/cjs/helper/ssg
	/node_modules/.ignored/hono/dist/cjs/helper/streaming
	/node_modules/.ignored/hono/dist/cjs/helper/testing
	/node_modules/.ignored/hono/dist/cjs/helper/websocket
	/node_modules/.ignored/hono/dist/cjs/jsx
	/node_modules/.ignored/hono/dist/cjs/jsx/dom
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/jsx/hooks
	/node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/cjs/middleware
	/node_modules/.ignored/hono/dist/cjs/middleware/basic-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/cjs/middleware/body-limit
	/node_modules/.ignored/hono/dist/cjs/middleware/cache
	/node_modules/.ignored/hono/dist/cjs/middleware/combine
	/node_modules/.ignored/hono/dist/cjs/middleware/compress
	/node_modules/.ignored/hono/dist/cjs/middleware/context-storage
	/node_modules/.ignored/hono/dist/cjs/middleware/cors
	/node_modules/.ignored/hono/dist/cjs/middleware/csrf
	/node_modules/.ignored/hono/dist/cjs/middleware/etag
	/node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/cjs/middleware/jwk
	/node_modules/.ignored/hono/dist/cjs/middleware/jwt
	/node_modules/.ignored/hono/dist/cjs/middleware/language
	/node_modules/.ignored/hono/dist/cjs/middleware/logger
	/node_modules/.ignored/hono/dist/cjs/middleware/method-override
	/node_modules/.ignored/hono/dist/cjs/middleware/powered-by
	/node_modules/.ignored/hono/dist/cjs/middleware/pretty-json
	/node_modules/.ignored/hono/dist/cjs/middleware/request-id
	/node_modules/.ignored/hono/dist/cjs/middleware/secure-headers
	/node_modules/.ignored/hono/dist/cjs/middleware/serve-static
	/node_modules/.ignored/hono/dist/cjs/middleware/timeout
	/node_modules/.ignored/hono/dist/cjs/middleware/timing
	/node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/cjs/preset
	/node_modules/.ignored/hono/dist/cjs/request
	/node_modules/.ignored/hono/dist/cjs/router
	/node_modules/.ignored/hono/dist/cjs/router/linear-router
	/node_modules/.ignored/hono/dist/cjs/router/pattern-router
	/node_modules/.ignored/hono/dist/cjs/router/reg-exp-router
	/node_modules/.ignored/hono/dist/cjs/router/smart-router
	/node_modules/.ignored/hono/dist/cjs/router/trie-router
	/node_modules/.ignored/hono/dist/cjs/utils
	/node_modules/.ignored/hono/dist/cjs/utils/jwt
	/node_modules/.ignored/hono/dist/cjs/validator
	/node_modules/.ignored/hono/dist/client
	/node_modules/.ignored/hono/dist/helper
	/node_modules/.ignored/hono/dist/helper/accepts
	/node_modules/.ignored/hono/dist/helper/adapter
	/node_modules/.ignored/hono/dist/helper/conninfo
	/node_modules/.ignored/hono/dist/helper/cookie
	/node_modules/.ignored/hono/dist/helper/css
	/node_modules/.ignored/hono/dist/helper/dev
	/node_modules/.ignored/hono/dist/helper/factory
	/node_modules/.ignored/hono/dist/helper/html
	/node_modules/.ignored/hono/dist/helper/proxy
	/node_modules/.ignored/hono/dist/helper/route
	/node_modules/.ignored/hono/dist/helper/ssg
	/node_modules/.ignored/hono/dist/helper/streaming
	/node_modules/.ignored/hono/dist/helper/testing
	/node_modules/.ignored/hono/dist/helper/websocket
	/node_modules/.ignored/hono/dist/jsx
	/node_modules/.ignored/hono/dist/jsx/dom
	/node_modules/.ignored/hono/dist/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/jsx/hooks
	/node_modules/.ignored/hono/dist/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/middleware
	/node_modules/.ignored/hono/dist/middleware/basic-auth
	/node_modules/.ignored/hono/dist/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/middleware/body-limit
	/node_modules/.ignored/hono/dist/middleware/cache
	/node_modules/.ignored/hono/dist/middleware/combine
	/node_modules/.ignored/hono/dist/middleware/compress
	/node_modules/.ignored/hono/dist/middleware/context-storage
	/node_modules/.ignored/hono/dist/middleware/cors
	/node_modules/.ignored/hono/dist/middleware/csrf
	/node_modules/.ignored/hono/dist/middleware/etag
	/node_modules/.ignored/hono/dist/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/middleware/jwk
	/node_modules/.ignored/hono/dist/middleware/jwt
	/node_modules/.ignored/hono/dist/middleware/language
	/node_modules/.ignored/hono/dist/middleware/logger
	/node_modules/.ignored/hono/dist/middleware/method-override
	/node_modules/.ignored/hono/dist/middleware/powered-by
	/node_modules/.ignored/hono/dist/middleware/pretty-json
	/node_modules/.ignored/hono/dist/middleware/request-id
	/node_modules/.ignored/hono/dist/middleware/secure-headers
	/node_modules/.ignored/hono/dist/middleware/serve-static
	/node_modules/.ignored/hono/dist/middleware/timeout
	/node_modules/.ignored/hono/dist/middleware/timing
	/node_modules/.ignored/hono/dist/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/preset
	/node_modules/.ignored/hono/dist/request
	/node_modules/.ignored/hono/dist/router
	/node_modules/.ignored/hono/dist/router/linear-router
	/node_modules/.ignored/hono/dist/router/pattern-router
	/node_modules/.ignored/hono/dist/router/reg-exp-router
	/node_modules/.ignored/hono/dist/router/smart-router
	/node_modules/.ignored/hono/dist/router/trie-router
	/node_modules/.ignored/hono/dist/types
	/node_modules/.ignored/hono/dist/types/adapter
	/node_modules/.ignored/hono/dist/types/adapter/aws-lambda
	/node_modules/.ignored/hono/dist/types/adapter/bun
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages
	/node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers
	/node_modules/.ignored/hono/dist/types/adapter/deno
	/node_modules/.ignored/hono/dist/types/adapter/lambda-edge
	/node_modules/.ignored/hono/dist/types/adapter/netlify
	/node_modules/.ignored/hono/dist/types/adapter/service-worker
	/node_modules/.ignored/hono/dist/types/adapter/vercel
	/node_modules/.ignored/hono/dist/types/client
	/node_modules/.ignored/hono/dist/types/helper
	/node_modules/.ignored/hono/dist/types/helper/accepts
	/node_modules/.ignored/hono/dist/types/helper/adapter
	/node_modules/.ignored/hono/dist/types/helper/conninfo
	/node_modules/.ignored/hono/dist/types/helper/cookie
	/node_modules/.ignored/hono/dist/types/helper/css
	/node_modules/.ignored/hono/dist/types/helper/dev
	/node_modules/.ignored/hono/dist/types/helper/factory
	/node_modules/.ignored/hono/dist/types/helper/html
	/node_modules/.ignored/hono/dist/types/helper/proxy
	/node_modules/.ignored/hono/dist/types/helper/route
	/node_modules/.ignored/hono/dist/types/helper/ssg
	/node_modules/.ignored/hono/dist/types/helper/streaming
	/node_modules/.ignored/hono/dist/types/helper/testing
	/node_modules/.ignored/hono/dist/types/helper/websocket
	/node_modules/.ignored/hono/dist/types/jsx
	/node_modules/.ignored/hono/dist/types/jsx/dom
	/node_modules/.ignored/hono/dist/types/jsx/dom/hooks
	/node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element
	/node_modules/.ignored/hono/dist/types/jsx/hooks
	/node_modules/.ignored/hono/dist/types/jsx/intrinsic-element
	/node_modules/.ignored/hono/dist/types/middleware
	/node_modules/.ignored/hono/dist/types/middleware/basic-auth
	/node_modules/.ignored/hono/dist/types/middleware/bearer-auth
	/node_modules/.ignored/hono/dist/types/middleware/body-limit
	/node_modules/.ignored/hono/dist/types/middleware/cache
	/node_modules/.ignored/hono/dist/types/middleware/combine
	/node_modules/.ignored/hono/dist/types/middleware/compress
	/node_modules/.ignored/hono/dist/types/middleware/context-storage
	/node_modules/.ignored/hono/dist/types/middleware/cors
	/node_modules/.ignored/hono/dist/types/middleware/csrf
	/node_modules/.ignored/hono/dist/types/middleware/etag
	/node_modules/.ignored/hono/dist/types/middleware/ip-restriction
	/node_modules/.ignored/hono/dist/types/middleware/jsx-renderer
	/node_modules/.ignored/hono/dist/types/middleware/jwk
	/node_modules/.ignored/hono/dist/types/middleware/jwt
	/node_modules/.ignored/hono/dist/types/middleware/language
	/node_modules/.ignored/hono/dist/types/middleware/logger
	/node_modules/.ignored/hono/dist/types/middleware/method-override
	/node_modules/.ignored/hono/dist/types/middleware/powered-by
	/node_modules/.ignored/hono/dist/types/middleware/pretty-json
	/node_modules/.ignored/hono/dist/types/middleware/request-id
	/node_modules/.ignored/hono/dist/types/middleware/secure-headers
	/node_modules/.ignored/hono/dist/types/middleware/serve-static
	/node_modules/.ignored/hono/dist/types/middleware/timeout
	/node_modules/.ignored/hono/dist/types/middleware/timing
	/node_modules/.ignored/hono/dist/types/middleware/trailing-slash
	/node_modules/.ignored/hono/dist/types/preset
	/node_modules/.ignored/hono/dist/types/request
	/node_modules/.ignored/hono/dist/types/router
	/node_modules/.ignored/hono/dist/types/router/linear-router
	/node_modules/.ignored/hono/dist/types/router/pattern-router
	/node_modules/.ignored/hono/dist/types/router/reg-exp-router
	/node_modules/.ignored/hono/dist/types/router/smart-router
	/node_modules/.ignored/hono/dist/types/router/trie-router
	/node_modules/.ignored/hono/dist/types/utils
	/node_modules/.ignored/hono/dist/types/utils/jwt
	/node_modules/.ignored/hono/dist/types/validator
	/node_modules/.ignored/hono/dist/utils
	/node_modules/.ignored/hono/dist/utils/jwt
	/node_modules/.ignored/hono/dist/validator
	/node_modules/.ignored/zod
	/node_modules/.ignored/zod/src
	/node_modules/.ignored/zod/src/v3
	/node_modules/.ignored/zod/src/v3/benchmarks
	/node_modules/.ignored/zod/src/v3/helpers
	/node_modules/.ignored/zod/src/v3/locales
	/node_modules/.ignored/zod/src/v3/tests
	/node_modules/.ignored/zod/src/v4
	/node_modules/.ignored/zod/src/v4-mini
	/node_modules/.ignored/zod/src/v4/classic
	/node_modules/.ignored/zod/src/v4/classic/tests
	/node_modules/.ignored/zod/src/v4/core
	/node_modules/.ignored/zod/src/v4/core/tests
	/node_modules/.ignored/zod/src/v4/core/tests/locales
	/node_modules/.ignored/zod/src/v4/locales
	/node_modules/.ignored/zod/src/v4/mini
	/node_modules/.ignored/zod/src/v4/mini/tests
	/node_modules/.ignored/zod/v3
	/node_modules/.ignored/zod/v3/helpers
	/node_modules/.ignored/zod/v3/locales
	/node_modules/.ignored/zod/v4
	/node_modules/.ignored/zod/v4-mini
	/node_modules/.ignored/zod/v4/classic
	/node_modules/.ignored/zod/v4/core
	/node_modules/.ignored/zod/v4/locales
	/node_modules/.ignored/zod/v4/mini
	/node_modules/@cloudflare

#### Files:
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.ignored/hono/LICENSE
  - /node_modules/.ignored/hono/README.md
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/aws-lambda/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/server.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/bun/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-pages/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static-module.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/utils.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/cloudflare-workers/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/deno.d.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/serve-static.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/deno/websocket.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/lambda-edge/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/netlify/mod.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/index.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/service-worker/types.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/conninfo.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/handler.js
  - /node_modules/.ignored/hono/dist/cjs/adapter/vercel/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/client.js
  - /node_modules/.ignored/hono/dist/cjs/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/cjs/client/index.js
  - /node_modules/.ignored/hono/dist/cjs/client/types.js
  - /node_modules/.ignored/hono/dist/cjs/client/utils.js
  - /node_modules/.ignored/hono/dist/cjs/compose.js
  - /node_modules/.ignored/hono/dist/cjs/context.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/cjs/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/cjs/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/common.js
  - /node_modules/.ignored/hono/dist/cjs/helper/css/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/html/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/route/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/cjs/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/cjs/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/cjs/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/cjs/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/cjs/hono-base.js
  - /node_modules/.ignored/hono/dist/cjs/hono.js
  - /node_modules/.ignored/hono/dist/cjs/http-exception.js
  - /node_modules/.ignored/hono/dist/cjs/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/base.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/children.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/constants.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/index.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/types.js
  - /node_modules/.ignored/hono/dist/cjs/jsx/utils.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/cjs/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/cjs/package.json
  - /node_modules/.ignored/hono/dist/cjs/preset/quick.js
  - /node_modules/.ignored/hono/dist/cjs/preset/tiny.js
  - /node_modules/.ignored/hono/dist/cjs/request.js
  - /node_modules/.ignored/hono/dist/cjs/request/constants.js
  - /node_modules/.ignored/hono/dist/cjs/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/cjs/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/cjs/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/accept.js
  - /node_modules/.ignored/hono/dist/cjs/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/cjs/utils/body.js
  - /node_modules/.ignored/hono/dist/cjs/utils/buffer.js
  - /node_modules/.ignored/hono/dist/cjs/utils/color.js
  - /node_modules/.ignored/hono/dist/cjs/utils/compress.js
  - /node_modules/.ignored/hono/dist/cjs/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/cjs/utils/constants.js
  - /node_modules/.ignored/hono/dist/cjs/utils/cookie.js
  - /node_modules/.ignored/hono/dist/cjs/utils/crypto.js
  - /node_modules/.ignored/hono/dist/cjs/utils/encode.js
  - /node_modules/.ignored/hono/dist/cjs/utils/filepath.js
  - /node_modules/.ignored/hono/dist/cjs/utils/handler.js
  - /node_modules/.ignored/hono/dist/cjs/utils/headers.js
  - /node_modules/.ignored/hono/dist/cjs/utils/html.js
  - /node_modules/.ignored/hono/dist/cjs/utils/http-status.js
  - /node_modules/.ignored/hono/dist/cjs/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/cjs/utils/mime.js
  - /node_modules/.ignored/hono/dist/cjs/utils/stream.js
  - /node_modules/.ignored/hono/dist/cjs/utils/types.js
  - /node_modules/.ignored/hono/dist/cjs/utils/url.js
  - /node_modules/.ignored/hono/dist/cjs/validator/index.js
  - /node_modules/.ignored/hono/dist/cjs/validator/utils.js
  - /node_modules/.ignored/hono/dist/cjs/validator/validator.js
  - /node_modules/.ignored/hono/dist/client/client.js
  - /node_modules/.ignored/hono/dist/client/fetch-result-please.js
  - /node_modules/.ignored/hono/dist/client/index.js
  - /node_modules/.ignored/hono/dist/client/types.js
  - /node_modules/.ignored/hono/dist/client/utils.js
  - /node_modules/.ignored/hono/dist/compose.js
  - /node_modules/.ignored/hono/dist/context.js
  - /node_modules/.ignored/hono/dist/helper/accepts/accepts.js
  - /node_modules/.ignored/hono/dist/helper/accepts/index.js
  - /node_modules/.ignored/hono/dist/helper/adapter/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/index.js
  - /node_modules/.ignored/hono/dist/helper/conninfo/types.js
  - /node_modules/.ignored/hono/dist/helper/cookie/index.js
  - /node_modules/.ignored/hono/dist/helper/css/common.js
  - /node_modules/.ignored/hono/dist/helper/css/index.js
  - /node_modules/.ignored/hono/dist/helper/dev/index.js
  - /node_modules/.ignored/hono/dist/helper/factory/index.js
  - /node_modules/.ignored/hono/dist/helper/html/index.js
  - /node_modules/.ignored/hono/dist/helper/proxy/index.js
  - /node_modules/.ignored/hono/dist/helper/route/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/index.js
  - /node_modules/.ignored/hono/dist/helper/ssg/middleware.js
  - /node_modules/.ignored/hono/dist/helper/ssg/ssg.js
  - /node_modules/.ignored/hono/dist/helper/ssg/utils.js
  - /node_modules/.ignored/hono/dist/helper/streaming/index.js
  - /node_modules/.ignored/hono/dist/helper/streaming/sse.js
  - /node_modules/.ignored/hono/dist/helper/streaming/stream.js
  - /node_modules/.ignored/hono/dist/helper/streaming/text.js
  - /node_modules/.ignored/hono/dist/helper/streaming/utils.js
  - /node_modules/.ignored/hono/dist/helper/testing/index.js
  - /node_modules/.ignored/hono/dist/helper/websocket/index.js
  - /node_modules/.ignored/hono/dist/hono-base.js
  - /node_modules/.ignored/hono/dist/hono.js
  - /node_modules/.ignored/hono/dist/http-exception.js
  - /node_modules/.ignored/hono/dist/index.js
  - /node_modules/.ignored/hono/dist/jsx/base.js
  - /node_modules/.ignored/hono/dist/jsx/children.js
  - /node_modules/.ignored/hono/dist/jsx/components.js
  - /node_modules/.ignored/hono/dist/jsx/constants.js
  - /node_modules/.ignored/hono/dist/jsx/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/client.js
  - /node_modules/.ignored/hono/dist/jsx/dom/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/context.js
  - /node_modules/.ignored/hono/dist/jsx/dom/css.js
  - /node_modules/.ignored/hono/dist/jsx/dom/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/index.js
  - /node_modules/.ignored/hono/dist/jsx/dom/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/dom/render.js
  - /node_modules/.ignored/hono/dist/jsx/dom/server.js
  - /node_modules/.ignored/hono/dist/jsx/dom/utils.js
  - /node_modules/.ignored/hono/dist/jsx/hooks/index.js
  - /node_modules/.ignored/hono/dist/jsx/index.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/common.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-element/components.js
  - /node_modules/.ignored/hono/dist/jsx/intrinsic-elements.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-dev-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/jsx-runtime.js
  - /node_modules/.ignored/hono/dist/jsx/streaming.js
  - /node_modules/.ignored/hono/dist/jsx/types.js
  - /node_modules/.ignored/hono/dist/jsx/utils.js
  - /node_modules/.ignored/hono/dist/middleware/basic-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/bearer-auth/index.js
  - /node_modules/.ignored/hono/dist/middleware/body-limit/index.js
  - /node_modules/.ignored/hono/dist/middleware/cache/index.js
  - /node_modules/.ignored/hono/dist/middleware/combine/index.js
  - /node_modules/.ignored/hono/dist/middleware/compress/index.js
  - /node_modules/.ignored/hono/dist/middleware/context-storage/index.js
  - /node_modules/.ignored/hono/dist/middleware/cors/index.js
  - /node_modules/.ignored/hono/dist/middleware/csrf/index.js
  - /node_modules/.ignored/hono/dist/middleware/etag/digest.js
  - /node_modules/.ignored/hono/dist/middleware/etag/index.js
  - /node_modules/.ignored/hono/dist/middleware/ip-restriction/index.js
  - /node_modules/.ignored/hono/dist/middleware/jsx-renderer/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwk/jwk.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/index.js
  - /node_modules/.ignored/hono/dist/middleware/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/middleware/language/index.js
  - /node_modules/.ignored/hono/dist/middleware/language/language.js
  - /node_modules/.ignored/hono/dist/middleware/logger/index.js
  - /node_modules/.ignored/hono/dist/middleware/method-override/index.js
  - /node_modules/.ignored/hono/dist/middleware/powered-by/index.js
  - /node_modules/.ignored/hono/dist/middleware/pretty-json/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/index.js
  - /node_modules/.ignored/hono/dist/middleware/request-id/request-id.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/index.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/permissions-policy.js
  - /node_modules/.ignored/hono/dist/middleware/secure-headers/secure-headers.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/index.js
  - /node_modules/.ignored/hono/dist/middleware/serve-static/path.js
  - /node_modules/.ignored/hono/dist/middleware/timeout/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/index.js
  - /node_modules/.ignored/hono/dist/middleware/timing/timing.js
  - /node_modules/.ignored/hono/dist/middleware/trailing-slash/index.js
  - /node_modules/.ignored/hono/dist/preset/quick.js
  - /node_modules/.ignored/hono/dist/preset/tiny.js
  - /node_modules/.ignored/hono/dist/request.js
  - /node_modules/.ignored/hono/dist/request/constants.js
  - /node_modules/.ignored/hono/dist/router.js
  - /node_modules/.ignored/hono/dist/router/linear-router/index.js
  - /node_modules/.ignored/hono/dist/router/linear-router/router.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/index.js
  - /node_modules/.ignored/hono/dist/router/pattern-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/index.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/matcher.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/node.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/prepared-router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/router.js
  - /node_modules/.ignored/hono/dist/router/reg-exp-router/trie.js
  - /node_modules/.ignored/hono/dist/router/smart-router/index.js
  - /node_modules/.ignored/hono/dist/router/smart-router/router.js
  - /node_modules/.ignored/hono/dist/router/trie-router/index.js
  - /node_modules/.ignored/hono/dist/router/trie-router/node.js
  - /node_modules/.ignored/hono/dist/router/trie-router/router.js
  - /node_modules/.ignored/hono/dist/types.js
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/aws-lambda/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/server.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/bun/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-pages/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static-module.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/cloudflare-workers/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/serve-static.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/deno/websocket.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/lambda-edge/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/netlify/mod.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/index.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/service-worker/types.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/conninfo.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/adapter/vercel/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/client.d.ts
  - /node_modules/.ignored/hono/dist/types/client/fetch-result-please.d.ts
  - /node_modules/.ignored/hono/dist/types/client/index.d.ts
  - /node_modules/.ignored/hono/dist/types/client/types.d.ts
  - /node_modules/.ignored/hono/dist/types/client/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/compose.d.ts
  - /node_modules/.ignored/hono/dist/types/context.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/accepts.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/accepts/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/adapter/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/conninfo/types.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/cookie/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/common.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/css/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/dev/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/factory/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/html/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/proxy/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/route/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/middleware.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/ssg.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/ssg/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/sse.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/text.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/streaming/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/testing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/helper/websocket/index.d.ts
  - /node_modules/.ignored/hono/dist/types/hono-base.d.ts
  - /node_modules/.ignored/hono/dist/types/hono.d.ts
  - /node_modules/.ignored/hono/dist/types/http-exception.d.ts
  - /node_modules/.ignored/hono/dist/types/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/base.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/children.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/client.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/context.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/css.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/render.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/server.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/dom/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/hooks/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/index.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/common.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-element/components.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/intrinsic-elements.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-dev-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/jsx-runtime.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/streaming.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/types.d.ts
  - /node_modules/.ignored/hono/dist/types/jsx/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/basic-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/bearer-auth/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/body-limit/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cache/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/combine/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/compress/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/context-storage/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/cors/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/csrf/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/digest.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/etag/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/ip-restriction/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jsx-renderer/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwk/jwk.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/language/language.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/logger/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/method-override/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/powered-by/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/pretty-json/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/request-id/request-id.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/permissions-policy.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/secure-headers/secure-headers.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/serve-static/path.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timeout/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/index.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/timing/timing.d.ts
  - /node_modules/.ignored/hono/dist/types/middleware/trailing-slash/index.d.ts
  - /node_modules/.ignored/hono/dist/types/package.json
  - /node_modules/.ignored/hono/dist/types/preset/quick.d.ts
  - /node_modules/.ignored/hono/dist/types/preset/tiny.d.ts
  - /node_modules/.ignored/hono/dist/types/request.d.ts
  - /node_modules/.ignored/hono/dist/types/request/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/linear-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/pattern-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/matcher.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/prepared-router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/reg-exp-router/trie.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/smart-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/index.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/node.d.ts
  - /node_modules/.ignored/hono/dist/types/router/trie-router/router.d.ts
  - /node_modules/.ignored/hono/dist/types/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/accept.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/basic-auth.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/body.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/buffer.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/color.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/compress.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/concurrent.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/constants.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/cookie.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/crypto.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/encode.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/filepath.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/handler.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/headers.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/html.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/http-status.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/ipaddr.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/index.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwa.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jws.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/jwt.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/jwt/utf8.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/mime.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/stream.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/types.d.ts
  - /node_modules/.ignored/hono/dist/types/utils/url.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/index.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/utils.d.ts
  - /node_modules/.ignored/hono/dist/types/validator/validator.d.ts
  - /node_modules/.ignored/hono/dist/utils/accept.js
  - /node_modules/.ignored/hono/dist/utils/basic-auth.js
  - /node_modules/.ignored/hono/dist/utils/body.js
  - /node_modules/.ignored/hono/dist/utils/buffer.js
  - /node_modules/.ignored/hono/dist/utils/color.js
  - /node_modules/.ignored/hono/dist/utils/compress.js
  - /node_modules/.ignored/hono/dist/utils/concurrent.js
  - /node_modules/.ignored/hono/dist/utils/constants.js
  - /node_modules/.ignored/hono/dist/utils/cookie.js
  - /node_modules/.ignored/hono/dist/utils/crypto.js
  - /node_modules/.ignored/hono/dist/utils/encode.js
  - /node_modules/.ignored/hono/dist/utils/filepath.js
  - /node_modules/.ignored/hono/dist/utils/handler.js
  - /node_modules/.ignored/hono/dist/utils/headers.js
  - /node_modules/.ignored/hono/dist/utils/html.js
  - /node_modules/.ignored/hono/dist/utils/http-status.js
  - /node_modules/.ignored/hono/dist/utils/ipaddr.js
  - /node_modules/.ignored/hono/dist/utils/jwt/index.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwa.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jws.js
  - /node_modules/.ignored/hono/dist/utils/jwt/jwt.js
  - /node_modules/.ignored/hono/dist/utils/jwt/types.js
  - /node_modules/.ignored/hono/dist/utils/jwt/utf8.js
  - /node_modules/.ignored/hono/dist/utils/mime.js
  - /node_modules/.ignored/hono/dist/utils/stream.js
  - /node_modules/.ignored/hono/dist/utils/types.js
  - /node_modules/.ignored/hono/dist/utils/url.js
  - /node_modules/.ignored/hono/dist/validator/index.js
  - /node_modules/.ignored/hono/dist/validator/utils.js
  - /node_modules/.ignored/hono/dist/validator/validator.js
  - /node_modules/.ignored/hono/package.json
  - /node_modules/.ignored/zod/LICENSE
  - /node_modules/.ignored/zod/README.md
  - /node_modules/.ignored/zod/index.cjs
  - /node_modules/.ignored/zod/index.d.cts
  - /node_modules/.ignored/zod/index.d.ts
  - /node_modules/.ignored/zod/index.js
  - /node_modules/.ignored/zod/package.json
  - /node_modules/.ignored/zod/src/index.ts
  - /node_modules/.ignored/zod/src/v3/ZodError.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/datetime.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/discriminatedUnion.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/index.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/ipv4.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/object.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/primitives.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/realworld.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/string.ts
  - /node_modules/.ignored/zod/src/v3/benchmarks/union.ts
  - /node_modules/.ignored/zod/src/v3/errors.ts
  - /node_modules/.ignored/zod/src/v3/external.ts
  - /node_modules/.ignored/zod/src/v3/helpers/enumUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/errorUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/parseUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/partialUtil.ts
  - /node_modules/.ignored/zod/src/v3/helpers/typeAliases.ts
  - /node_modules/.ignored/zod/src/v3/helpers/util.ts
  - /node_modules/.ignored/zod/src/v3/index.ts
  - /node_modules/.ignored/zod/src/v3/locales/en.ts
  - /node_modules/.ignored/zod/src/v3/standard-schema.ts
  - /node_modules/.ignored/zod/src/v3/tests/Mocker.ts
  - /node_modules/.ignored/zod/src/v3/tests/all-errors.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/anyunknown.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/array.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/async-parsing.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/async-refinements.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/base.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/bigint.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/branded.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/catch.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/coerce.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/complex.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/custom.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/date.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/deepmasking.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/default.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/description.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/discriminated-unions.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/enum.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/firstparty.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/firstpartyschematypes.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/function.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/generics.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/instanceof.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/intersection.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/language-server.source.ts
  - /node_modules/.ignored/zod/src/v3/tests/language-server.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/literal.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/map.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/masking.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/mocker.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nan.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nativeEnum.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/nullable.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object-augmentation.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object-in-es5-env.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/optional.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/parseUtil.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/parser.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/partials.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/pickomit.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/pipeline.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/preprocess.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/primitive.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/promise.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/readonly.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/record.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/recursive.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/refine.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/safeparse.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/set.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/standard-schema.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/string.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/transformer.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/tuple.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/unions.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/validations.test.ts
  - /node_modules/.ignored/zod/src/v3/tests/void.test.ts
  - /node_modules/.ignored/zod/src/v3/types.ts
  - /node_modules/.ignored/zod/src/v4-mini/index.ts
  - /node_modules/.ignored/zod/src/v4/classic/checks.ts
  - /node_modules/.ignored/zod/src/v4/classic/coerce.ts
  - /node_modules/.ignored/zod/src/v4/classic/compat.ts
  - /node_modules/.ignored/zod/src/v4/classic/errors.ts
  - /node_modules/.ignored/zod/src/v4/classic/external.ts
  - /node_modules/.ignored/zod/src/v4/classic/index.ts
  - /node_modules/.ignored/zod/src/v4/classic/iso.ts
  - /node_modules/.ignored/zod/src/v4/classic/parse.ts
  - /node_modules/.ignored/zod/src/v4/classic/schemas.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/anyunknown.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/array.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/assignability.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/async-parsing.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/async-refinements.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/base.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/bigint.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/brand.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/catch.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/coalesce.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/coerce.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/continuability.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/custom.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/date.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/datetime.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/default.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/description.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/discriminated-unions.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/enum.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/error-utils.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/file.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/firstparty.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/function.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/generics.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/instanceof.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/intersection.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/json.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/lazy.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/literal.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/map.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nan.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nested-refine.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nonoptional.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/nullable.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/optional.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/partial.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/pickomit.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/pipe.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/prefault.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/preprocess.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/primitive.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/promise.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/prototypes.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/readonly.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/record.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/recursive-types.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/refine.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/registries.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/set.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/standard-schema.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/string-formats.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/string.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/stringbool.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/template-literal.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/to-json-schema.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/transform.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/tuple.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/union.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/validations.test.ts
  - /node_modules/.ignored/zod/src/v4/classic/tests/void.test.ts
  - /node_modules/.ignored/zod/src/v4/core/api.ts
  - /node_modules/.ignored/zod/src/v4/core/checks.ts
  - /node_modules/.ignored/zod/src/v4/core/config.ts
  - /node_modules/.ignored/zod/src/v4/core/core.ts
  - /node_modules/.ignored/zod/src/v4/core/doc.ts
  - /node_modules/.ignored/zod/src/v4/core/errors.ts
  - /node_modules/.ignored/zod/src/v4/core/function.ts
  - /node_modules/.ignored/zod/src/v4/core/index.ts
  - /node_modules/.ignored/zod/src/v4/core/json-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/parse.ts
  - /node_modules/.ignored/zod/src/v4/core/regexes.ts
  - /node_modules/.ignored/zod/src/v4/core/registries.ts
  - /node_modules/.ignored/zod/src/v4/core/schemas.ts
  - /node_modules/.ignored/zod/src/v4/core/standard-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/be.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/en.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/ru.test.ts
  - /node_modules/.ignored/zod/src/v4/core/tests/locales/tr.test.ts
  - /node_modules/.ignored/zod/src/v4/core/to-json-schema.ts
  - /node_modules/.ignored/zod/src/v4/core/util.ts
  - /node_modules/.ignored/zod/src/v4/core/versions.ts
  - /node_modules/.ignored/zod/src/v4/core/zsf.ts
  - /node_modules/.ignored/zod/src/v4/index.ts
  - /node_modules/.ignored/zod/src/v4/locales/ar.ts
  - /node_modules/.ignored/zod/src/v4/locales/az.ts
  - /node_modules/.ignored/zod/src/v4/locales/be.ts
  - /node_modules/.ignored/zod/src/v4/locales/ca.ts
  - /node_modules/.ignored/zod/src/v4/locales/cs.ts
  - /node_modules/.ignored/zod/src/v4/locales/de.ts
  - /node_modules/.ignored/zod/src/v4/locales/en.ts
  - /node_modules/.ignored/zod/src/v4/locales/eo.ts
  - /node_modules/.ignored/zod/src/v4/locales/es.ts
  - /node_modules/.ignored/zod/src/v4/locales/fa.ts
  - /node_modules/.ignored/zod/src/v4/locales/fi.ts
  - /node_modules/.ignored/zod/src/v4/locales/fr-CA.ts
  - /node_modules/.ignored/zod/src/v4/locales/fr.ts
  - /node_modules/.ignored/zod/src/v4/locales/he.ts
  - /node_modules/.ignored/zod/src/v4/locales/hu.ts
  - /node_modules/.ignored/zod/src/v4/locales/id.ts
  - /node_modules/.ignored/zod/src/v4/locales/index.ts
  - /node_modules/.ignored/zod/src/v4/locales/it.ts
  - /node_modules/.ignored/zod/src/v4/locales/ja.ts
  - /node_modules/.ignored/zod/src/v4/locales/kh.ts
  - /node_modules/.ignored/zod/src/v4/locales/ko.ts
  - /node_modules/.ignored/zod/src/v4/locales/mk.ts
  - /node_modules/.ignored/zod/src/v4/locales/ms.ts
  - /node_modules/.ignored/zod/src/v4/locales/nl.ts
  - /node_modules/.ignored/zod/src/v4/locales/no.ts
  - /node_modules/.ignored/zod/src/v4/locales/ota.ts
  - /node_modules/.ignored/zod/src/v4/locales/pl.ts
  - /node_modules/.ignored/zod/src/v4/locales/ps.ts
  - /node_modules/.ignored/zod/src/v4/locales/pt.ts
  - /node_modules/.ignored/zod/src/v4/locales/ru.ts
  - /node_modules/.ignored/zod/src/v4/locales/sl.ts
  - /node_modules/.ignored/zod/src/v4/locales/sv.ts
  - /node_modules/.ignored/zod/src/v4/locales/ta.ts
  - /node_modules/.ignored/zod/src/v4/locales/th.ts
  - /node_modules/.ignored/zod/src/v4/locales/tr.ts
  - /node_modules/.ignored/zod/src/v4/locales/ua.ts
  - /node_modules/.ignored/zod/src/v4/locales/ur.ts
  - /node_modules/.ignored/zod/src/v4/locales/vi.ts
  - /node_modules/.ignored/zod/src/v4/locales/zh-CN.ts
  - /node_modules/.ignored/zod/src/v4/locales/zh-TW.ts
  - /node_modules/.ignored/zod/src/v4/mini/checks.ts
  - /node_modules/.ignored/zod/src/v4/mini/coerce.ts
  - /node_modules/.ignored/zod/src/v4/mini/external.ts
  - /node_modules/.ignored/zod/src/v4/mini/index.ts
  - /node_modules/.ignored/zod/src/v4/mini/iso.ts
  - /node_modules/.ignored/zod/src/v4/mini/parse.ts
  - /node_modules/.ignored/zod/src/v4/mini/schemas.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/assignability.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/brand.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/checks.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/computed.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/error.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/functions.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/index.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/number.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/object.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/prototypes.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/recursive-types.test.ts
  - /node_modules/.ignored/zod/src/v4/mini/tests/string.test.ts
  - /node_modules/.ignored/zod/v3/ZodError.cjs
  - /node_modules/.ignored/zod/v3/ZodError.d.cts
  - /node_modules/.ignored/zod/v3/ZodError.d.ts
  - /node_modules/.ignored/zod/v3/ZodError.js
  - /node_modules/.ignored/zod/v3/errors.cjs
  - /node_modules/.ignored/zod/v3/errors.d.cts
  - /node_modules/.ignored/zod/v3/errors.d.ts
  - /node_modules/.ignored/zod/v3/errors.js
  - /node_modules/.ignored/zod/v3/external.cjs
  - /node_modules/.ignored/zod/v3/external.d.cts
  - /node_modules/.ignored/zod/v3/external.d.ts
  - /node_modules/.ignored/zod/v3/external.js
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/enumUtil.js
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/errorUtil.js
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/parseUtil.js
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.cjs
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.d.cts
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.d.ts
  - /node_modules/.ignored/zod/v3/helpers/partialUtil.js
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.cjs
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.d.cts
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.d.ts
  - /node_modules/.ignored/zod/v3/helpers/typeAliases.js
  - /node_modules/.ignored/zod/v3/helpers/util.cjs
  - /node_modules/.ignored/zod/v3/helpers/util.d.cts
  - /node_modules/.ignored/zod/v3/helpers/util.d.ts
  - /node_modules/.ignored/zod/v3/helpers/util.js
  - /node_modules/.ignored/zod/v3/index.cjs
  - /node_modules/.ignored/zod/v3/index.d.cts
  - /node_modules/.ignored/zod/v3/index.d.ts
  - /node_modules/.ignored/zod/v3/index.js
  - /node_modules/.ignored/zod/v3/locales/en.cjs
  - /node_modules/.ignored/zod/v3/locales/en.d.cts
  - /node_modules/.ignored/zod/v3/locales/en.d.ts
  - /node_modules/.ignored/zod/v3/locales/en.js
  - /node_modules/.ignored/zod/v3/standard-schema.cjs
  - /node_modules/.ignored/zod/v3/standard-schema.d.cts
  - /node_modules/.ignored/zod/v3/standard-schema.d.ts
  - /node_modules/.ignored/zod/v3/standard-schema.js
  - /node_modules/.ignored/zod/v3/types.cjs
  - /node_modules/.ignored/zod/v3/types.d.cts
  - /node_modules/.ignored/zod/v3/types.d.ts
  - /node_modules/.ignored/zod/v3/types.js
  - /node_modules/.ignored/zod/v4-mini/index.cjs
  - /node_modules/.ignored/zod/v4-mini/index.d.cts
  - /node_modules/.ignored/zod/v4-mini/index.d.ts
  - /node_modules/.ignored/zod/v4-mini/index.js
  - /node_modules/.ignored/zod/v4/classic/checks.cjs
  - /node_modules/.ignored/zod/v4/classic/checks.d.cts
  - /node_modules/.ignored/zod/v4/classic/checks.d.ts
  - /node_modules/.ignored/zod/v4/classic/checks.js
  - /node_modules/.ignored/zod/v4/classic/coerce.cjs
  - /node_modules/.ignored/zod/v4/classic/coerce.d.cts
  - /node_modules/.ignored/zod/v4/classic/coerce.d.ts
  - /node_modules/.ignored/zod/v4/classic/coerce.js
  - /node_modules/.ignored/zod/v4/classic/compat.cjs
  - /node_modules/.ignored/zod/v4/classic/compat.d.cts
  - /node_modules/.ignored/zod/v4/classic/compat.d.ts
  - /node_modules/.ignored/zod/v4/classic/compat.js
  - /node_modules/.ignored/zod/v4/classic/errors.cjs
  - /node_modules/.ignored/zod/v4/classic/errors.d.cts
  - /node_modules/.ignored/zod/v4/classic/errors.d.ts
  - /node_modules/.ignored/zod/v4/classic/errors.js
  - /node_modules/.ignored/zod/v4/classic/external.cjs
  - /node_modules/.ignored/zod/v4/classic/external.d.cts
  - /node_modules/.ignored/zod/v4/classic/external.d.ts
  - /node_modules/.ignored/zod/v4/classic/external.js
  - /node_modules/.ignored/zod/v4/classic/index.cjs
  - /node_modules/.ignored/zod/v4/classic/index.d.cts
  - /node_modules/.ignored/zod/v4/classic/index.d.ts
  - /node_modules/.ignored/zod/v4/classic/index.js
  - /node_modules/.ignored/zod/v4/classic/iso.cjs
  - /node_modules/.ignored/zod/v4/classic/iso.d.cts
  - /node_modules/.ignored/zod/v4/classic/iso.d.ts
  - /node_modules/.ignored/zod/v4/classic/iso.js
  - /node_modules/.ignored/zod/v4/classic/parse.cjs
  - /node_modules/.ignored/zod/v4/classic/parse.d.cts
  - /node_modules/.ignored/zod/v4/classic/parse.d.ts
  - /node_modules/.ignored/zod/v4/classic/parse.js
  - /node_modules/.ignored/zod/v4/classic/schemas.cjs
  - /node_modules/.ignored/zod/v4/classic/schemas.d.cts
  - /node_modules/.ignored/zod/v4/classic/schemas.d.ts
  - /node_modules/.ignored/zod/v4/classic/schemas.js
  - /node_modules/.ignored/zod/v4/core/api.cjs
  - /node_modules/.ignored/zod/v4/core/api.d.cts
  - /node_modules/.ignored/zod/v4/core/api.d.ts
  - /node_modules/.ignored/zod/v4/core/api.js
  - /node_modules/.ignored/zod/v4/core/checks.cjs
  - /node_modules/.ignored/zod/v4/core/checks.d.cts
  - /node_modules/.ignored/zod/v4/core/checks.d.ts
  - /node_modules/.ignored/zod/v4/core/checks.js
  - /node_modules/.ignored/zod/v4/core/core.cjs
  - /node_modules/.ignored/zod/v4/core/core.d.cts
  - /node_modules/.ignored/zod/v4/core/core.d.ts
  - /node_modules/.ignored/zod/v4/core/core.js
  - /node_modules/.ignored/zod/v4/core/doc.cjs
  - /node_modules/.ignored/zod/v4/core/doc.d.cts
  - /node_modules/.ignored/zod/v4/core/doc.d.ts
  - /node_modules/.ignored/zod/v4/core/doc.js
  - /node_modules/.ignored/zod/v4/core/errors.cjs
  - /node_modules/.ignored/zod/v4/core/errors.d.cts
  - /node_modules/.ignored/zod/v4/core/errors.d.ts
  - /node_modules/.ignored/zod/v4/core/errors.js
  - /node_modules/.ignored/zod/v4/core/function.cjs
  - /node_modules/.ignored/zod/v4/core/function.d.cts
  - /node_modules/.ignored/zod/v4/core/function.d.ts
  - /node_modules/.ignored/zod/v4/core/function.js
  - /node_modules/.ignored/zod/v4/core/index.cjs
  - /node_modules/.ignored/zod/v4/core/index.d.cts
  - /node_modules/.ignored/zod/v4/core/index.d.ts
  - /node_modules/.ignored/zod/v4/core/index.js
  - /node_modules/.ignored/zod/v4/core/json-schema.cjs
  - /node_modules/.ignored/zod/v4/core/json-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/json-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/json-schema.js
  - /node_modules/.ignored/zod/v4/core/parse.cjs
  - /node_modules/.ignored/zod/v4/core/parse.d.cts
  - /node_modules/.ignored/zod/v4/core/parse.d.ts
  - /node_modules/.ignored/zod/v4/core/parse.js
  - /node_modules/.ignored/zod/v4/core/regexes.cjs
  - /node_modules/.ignored/zod/v4/core/regexes.d.cts
  - /node_modules/.ignored/zod/v4/core/regexes.d.ts
  - /node_modules/.ignored/zod/v4/core/regexes.js
  - /node_modules/.ignored/zod/v4/core/registries.cjs
  - /node_modules/.ignored/zod/v4/core/registries.d.cts
  - /node_modules/.ignored/zod/v4/core/registries.d.ts
  - /node_modules/.ignored/zod/v4/core/registries.js
  - /node_modules/.ignored/zod/v4/core/schemas.cjs
  - /node_modules/.ignored/zod/v4/core/schemas.d.cts
  - /node_modules/.ignored/zod/v4/core/schemas.d.ts
  - /node_modules/.ignored/zod/v4/core/schemas.js
  - /node_modules/.ignored/zod/v4/core/standard-schema.cjs
  - /node_modules/.ignored/zod/v4/core/standard-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/standard-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/standard-schema.js
  - /node_modules/.ignored/zod/v4/core/to-json-schema.cjs
  - /node_modules/.ignored/zod/v4/core/to-json-schema.d.cts
  - /node_modules/.ignored/zod/v4/core/to-json-schema.d.ts
  - /node_modules/.ignored/zod/v4/core/to-json-schema.js
  - /node_modules/.ignored/zod/v4/core/util.cjs
  - /node_modules/.ignored/zod/v4/core/util.d.cts
  - /node_modules/.ignored/zod/v4/core/util.d.ts
  - /node_modules/.ignored/zod/v4/core/util.js
  - /node_modules/.ignored/zod/v4/core/versions.cjs
  - /node_modules/.ignored/zod/v4/core/versions.d.cts
  - /node_modules/.ignored/zod/v4/core/versions.d.ts
  - /node_modules/.ignored/zod/v4/core/versions.js
  - /node_modules/.ignored/zod/v4/index.cjs
  - /node_modules/.ignored/zod/v4/index.d.cts
  - /node_modules/.ignored/zod/v4/index.d.ts
  - /node_modules/.ignored/zod/v4/index.js
  - /node_modules/.ignored/zod/v4/locales/ar.cjs
  - /node_modules/.ignored/zod/v4/locales/ar.d.cts
  - /node_modules/.ignored/zod/v4/locales/ar.d.ts
  - /node_modules/.ignored/zod/v4/locales/ar.js
  - /node_modules/.ignored/zod/v4/locales/az.cjs
  - /node_modules/.ignored/zod/v4/locales/az.d.cts
  - /node_modules/.ignored/zod/v4/locales/az.d.ts
  - /node_modules/.ignored/zod/v4/locales/az.js
  - /node_modules/.ignored/zod/v4/locales/be.cjs
  - /node_modules/.ignored/zod/v4/locales/be.d.cts
  - /node_modules/.ignored/zod/v4/locales/be.d.ts
  - /node_modules/.ignored/zod/v4/locales/be.js
  - /node_modules/.ignored/zod/v4/locales/ca.cjs
  - /node_modules/.ignored/zod/v4/locales/ca.d.cts
  - /node_modules/.ignored/zod/v4/locales/ca.d.ts
  - /node_modules/.ignored/zod/v4/locales/ca.js
  - /node_modules/.ignored/zod/v4/locales/cs.cjs
  - /node_modules/.ignored/zod/v4/locales/cs.d.cts
  - /node_modules/.ignored/zod/v4/locales/cs.d.ts
  - /node_modules/.ignored/zod/v4/locales/cs.js
  - /node_modules/.ignored/zod/v4/locales/de.cjs
  - /node_modules/.ignored/zod/v4/locales/de.d.cts
  - /node_modules/.ignored/zod/v4/locales/de.d.ts
  - /node_modules/.ignored/zod/v4/locales/de.js
  - /node_modules/.ignored/zod/v4/locales/en.cjs
  - /node_modules/.ignored/zod/v4/locales/en.d.cts
  - /node_modules/.ignored/zod/v4/locales/en.d.ts
  - /node_modules/.ignored/zod/v4/locales/en.js
  - /node_modules/.ignored/zod/v4/locales/eo.cjs
  - /node_modules/.ignored/zod/v4/locales/eo.d.cts
  - /node_modules/.ignored/zod/v4/locales/eo.d.ts
  - /node_modules/.ignored/zod/v4/locales/eo.js
  - /node_modules/.ignored/zod/v4/locales/es.cjs
  - /node_modules/.ignored/zod/v4/locales/es.d.cts
  - /node_modules/.ignored/zod/v4/locales/es.d.ts
  - /node_modules/.ignored/zod/v4/locales/es.js
  - /node_modules/.ignored/zod/v4/locales/fa.cjs
  - /node_modules/.ignored/zod/v4/locales/fa.d.cts
  - /node_modules/.ignored/zod/v4/locales/fa.d.ts
  - /node_modules/.ignored/zod/v4/locales/fa.js
  - /node_modules/.ignored/zod/v4/locales/fi.cjs
  - /node_modules/.ignored/zod/v4/locales/fi.d.cts
  - /node_modules/.ignored/zod/v4/locales/fi.d.ts
  - /node_modules/.ignored/zod/v4/locales/fi.js
  - /node_modules/.ignored/zod/v4/locales/fr-CA.cjs
  - /node_modules/.ignored/zod/v4/locales/fr-CA.d.cts
  - /node_modules/.ignored/zod/v4/locales/fr-CA.d.ts
  - /node_modules/.ignored/zod/v4/locales/fr-CA.js
  - /node_modules/.ignored/zod/v4/locales/fr.cjs
  - /node_modules/.ignored/zod/v4/locales/fr.d.cts
  - /node_modules/.ignored/zod/v4/locales/fr.d.ts
  - /node_modules/.ignored/zod/v4/locales/fr.js
  - /node_modules/.ignored/zod/v4/locales/he.cjs
  - /node_modules/.ignored/zod/v4/locales/he.d.cts
  - /node_modules/.ignored/zod/v4/locales/he.d.ts
  - /node_modules/.ignored/zod/v4/locales/he.js
  - /node_modules/.ignored/zod/v4/locales/hu.cjs
  - /node_modules/.ignored/zod/v4/locales/hu.d.cts
  - /node_modules/.ignored/zod/v4/locales/hu.d.ts
  - /node_modules/.ignored/zod/v4/locales/hu.js
  - /node_modules/.ignored/zod/v4/locales/id.cjs
  - /node_modules/.ignored/zod/v4/locales/id.d.cts
  - /node_modules/.ignored/zod/v4/locales/id.d.ts
  - /node_modules/.ignored/zod/v4/locales/id.js
  - /node_modules/.ignored/zod/v4/locales/index.cjs
  - /node_modules/.ignored/zod/v4/locales/index.d.cts
  - /node_modules/.ignored/zod/v4/locales/index.d.ts
  - /node_modules/.ignored/zod/v4/locales/index.js
  - /node_modules/.ignored/zod/v4/locales/it.cjs
  - /node_modules/.ignored/zod/v4/locales/it.d.cts
  - /node_modules/.ignored/zod/v4/locales/it.d.ts
  - /node_modules/.ignored/zod/v4/locales/it.js
  - /node_modules/.ignored/zod/v4/locales/ja.cjs
  - /node_modules/.ignored/zod/v4/locales/ja.d.cts
  - /node_modules/.ignored/zod/v4/locales/ja.d.ts
  - /node_modules/.ignored/zod/v4/locales/ja.js
  - /node_modules/.ignored/zod/v4/locales/kh.cjs
  - /node_modules/.ignored/zod/v4/locales/kh.d.cts
  - /node_modules/.ignored/zod/v4/locales/kh.d.ts
  - /node_modules/.ignored/zod/v4/locales/kh.js
  - /node_modules/.ignored/zod/v4/locales/ko.cjs
  - /node_modules/.ignored/zod/v4/locales/ko.d.cts
  - /node_modules/.ignored/zod/v4/locales/ko.d.ts
  - /node_modules/.ignored/zod/v4/locales/ko.js
  - /node_modules/.ignored/zod/v4/locales/mk.cjs
  - /node_modules/.ignored/zod/v4/locales/mk.d.cts
  - /node_modules/.ignored/zod/v4/locales/mk.d.ts
  - /node_modules/.ignored/zod/v4/locales/mk.js
  - /node_modules/.ignored/zod/v4/locales/ms.cjs
  - /node_modules/.ignored/zod/v4/locales/ms.d.cts
  - /node_modules/.ignored/zod/v4/locales/ms.d.ts
  - /node_modules/.ignored/zod/v4/locales/ms.js
  - /node_modules/.ignored/zod/v4/locales/nl.cjs
  - /node_modules/.ignored/zod/v4/locales/nl.d.cts
  - /node_modules/.ignored/zod/v4/locales/nl.d.ts
  - /node_modules/.ignored/zod/v4/locales/nl.js
  - /node_modules/.ignored/zod/v4/locales/no.cjs
  - /node_modules/.ignored/zod/v4/locales/no.d.cts
  - /node_modules/.ignored/zod/v4/locales/no.d.ts
  - /node_modules/.ignored/zod/v4/locales/no.js
  - /node_modules/.ignored/zod/v4/locales/ota.cjs
  - /node_modules/.ignored/zod/v4/locales/ota.d.cts
  - /node_modules/.ignored/zod/v4/locales/ota.d.ts
  - /node_modules/.ignored/zod/v4/locales/ota.js
  - /node_modules/.ignored/zod/v4/locales/pl.cjs
  - /node_modules/.ignored/zod/v4/locales/pl.d.cts
  - /node_modules/.ignored/zod/v4/locales/pl.d.ts
  - /node_modules/.ignored/zod/v4/locales/pl.js
  - /node_modules/.ignored/zod/v4/locales/ps.cjs
  - /node_modules/.ignored/zod/v4/locales/ps.d.cts
  - /node_modules/.ignored/zod/v4/locales/ps.d.ts
  - /node_modules/.ignored/zod/v4/locales/ps.js
  - /node_modules/.ignored/zod/v4/locales/pt.cjs
  - /node_modules/.ignored/zod/v4/locales/pt.d.cts
  - /node_modules/.ignored/zod/v4/locales/pt.d.ts
  - /node_modules/.ignored/zod/v4/locales/pt.js
  - /node_modules/.ignored/zod/v4/locales/ru.cjs
  - /node_modules/.ignored/zod/v4/locales/ru.d.cts
  - /node_modules/.ignored/zod/v4/locales/ru.d.ts
  - /node_modules/.ignored/zod/v4/locales/ru.js
  - /node_modules/.ignored/zod/v4/locales/sl.cjs
  - /node_modules/.ignored/zod/v4/locales/sl.d.cts
  - /node_modules/.ignored/zod/v4/locales/sl.d.ts
  - /node_modules/.ignored/zod/v4/locales/sl.js
  - /node_modules/.ignored/zod/v4/locales/sv.cjs
  - /node_modules/.ignored/zod/v4/locales/sv.d.cts
  - /node_modules/.ignored/zod/v4/locales/sv.d.ts
  - /node_modules/.ignored/zod/v4/locales/sv.js
  - /node_modules/.ignored/zod/v4/locales/ta.cjs
  - /node_modules/.ignored/zod/v4/locales/ta.d.cts
  - /node_modules/.ignored/zod/v4/locales/ta.d.ts
  - /node_modules/.ignored/zod/v4/locales/ta.js
  - /node_modules/.ignored/zod/v4/locales/th.cjs
  - /node_modules/.ignored/zod/v4/locales/th.d.cts
  - /node_modules/.ignored/zod/v4/locales/th.d.ts
  - /node_modules/.ignored/zod/v4/locales/th.js
  - /node_modules/.ignored/zod/v4/locales/tr.cjs
  - /node_modules/.ignored/zod/v4/locales/tr.d.cts
  - /node_modules/.ignored/zod/v4/locales/tr.d.ts
  - /node_modules/.ignored/zod/v4/locales/tr.js
  - /node_modules/.ignored/zod/v4/locales/ua.cjs
  - /node_modules/.ignored/zod/v4/locales/ua.d.cts
  - /node_modules/.ignored/zod/v4/locales/ua.d.ts
  - /node_modules/.ignored/zod/v4/locales/ua.js
  - /node_modules/.ignored/zod/v4/locales/ur.cjs
  - /node_modules/.ignored/zod/v4/locales/ur.d.cts
  - /node_modules/.ignored/zod/v4/locales/ur.d.ts
  - /node_modules/.ignored/zod/v4/locales/ur.js
  - /node_modules/.ignored/zod/v4/locales/vi.cjs
  - /node_modules/.ignored/zod/v4/locales/vi.d.cts
  - /node_modules/.ignored/zod/v4/locales/vi.d.ts
  - /node_modules/.ignored/zod/v4/locales/vi.js
  - /node_modules/.ignored/zod/v4/locales/zh-CN.cjs
  - /node_modules/.ignored/zod/v4/locales/zh-CN.d.cts
  - /node_modules/.ignored/zod/v4/locales/zh-CN.d.ts
  - /node_modules/.ignored/zod/v4/locales/zh-CN.js
  - /node_modules/.ignored/zod/v4/locales/zh-TW.cjs
  - /node_modules/.ignored/zod/v4/locales/zh-TW.d.cts
  - /node_modules/.ignored/zod/v4/locales/zh-TW.d.ts
  - /node_modules/.ignored/zod/v4/locales/zh-TW.js
  - /node_modules/.ignored/zod/v4/mini/checks.cjs
  - /node_modules/.ignored/zod/v4/mini/checks.d.cts
  - /node_modules/.ignored/zod/v4/mini/checks.d.ts
  - /node_modules/.ignored/zod/v4/mini/checks.js
  - /node_modules/.ignored/zod/v4/mini/coerce.cjs
  - /node_modules/.ignored/zod/v4/mini/coerce.d.cts
  - /node_modules/.ignored/zod/v4/mini/coerce.d.ts
  - /node_modules/.ignored/zod/v4/mini/coerce.js
  - /node_modules/.ignored/zod/v4/mini/external.cjs
  - /node_modules/.ignored/zod/v4/mini/external.d.cts
  - /node_modules/.ignored/zod/v4/mini/external.d.ts
  - /node_modules/.ignored/zod/v4/mini/external.js
  - /node_modules/.ignored/zod/v4/mini/index.cjs
  - /node_modules/.ignored/zod/v4/mini/index.d.cts
  - /node_modules/.ignored/zod/v4/mini/index.d.ts
  - /node_modules/.ignored/zod/v4/mini/index.js
  - /node_modules/.ignored/zod/v4/mini/iso.cjs
  - /node_modules/.ignored/zod/v4/mini/iso.d.cts
  - /node_modules/.ignored/zod/v4/mini/iso.d.ts
  - /node_modules/.ignored/zod/v4/mini/iso.js
  - /node_modules/.ignored/zod/v4/mini/parse.cjs
  - /node_modules/.ignored/zod/v4/mini/parse.d.cts
  - /node_modules/.ignored/zod/v4/mini/parse.d.ts
  - /node_modules/.ignored/zod/v4/mini/parse.js
  - /node_modules/.ignored/zod/v4/mini/schemas.cjs
  - /node_modules/.ignored/zod/v4/mini/schemas.d.cts
  - /node_modules/.ignored/zod/v4/mini/schemas.d.ts
  - /node_modules/.ignored/zod/v4/mini/schemas.js

### services/webhook-ingress/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/tmp
	/node_modules
	/node_modules/.bin
	/node_modules/.cache
	/node_modules/.cache/wrangler
	/node_modules/@cloudflare
	/src
	/src/handlers

#### Files:
  - /.DS_Store
  - /.turbo/turbo-typecheck.log
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.cache/wrangler/wrangler-account.json
  - /package.json
  - /src/handlers/slack-workflow.ts
  - /src/index.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /wrangler.toml

### services/workflow/
#### Directory Structure:
	
	/.turbo
	/.wrangler
	/.wrangler/state
	/.wrangler/state/v3
	/.wrangler/state/v3/d1
	/.wrangler/state/v3/d1/miniflare-D1DatabaseObject
	/.wrangler/tmp
	/d1_migrations
	/dist
	/migrations
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@cloudflare
	/node_modules/@supabase
	/src
	/src/durable-objects

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /.wrangler/state/v3/d1/miniflare-D1DatabaseObject/6081e674ea573363446c4ea4c6a5c8460efc2cf08d557a87bfa45be402eab6f6.sqlite
  - /.wrangler/state/v3/d1/miniflare-D1DatabaseObject/6081e674ea573363446c4ea4c6a5c8460efc2cf08d557a87bfa45be402eab6f6.sqlite-shm
  - /.wrangler/state/v3/d1/miniflare-D1DatabaseObject/6081e674ea573363446c4ea4c6a5c8460efc2cf08d557a87bfa45be402eab6f6.sqlite-wal
  - /d1_migrations/0000_analytics_tables.sql
  - /dist/README.md
  - /dist/index.js
  - /dist/index.js.map
  - /migrations/0001_create_workflow_recommendations.sql
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vite
  - /node_modules/.bin/vitest
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/analytics.test.ts
  - /src/analytics.ts
  - /src/durable-objects/hitl.ts
  - /src/index.ts
  - /src/stream-gateway.ts
  - /src/tenant-spine-config.ts
  - /src/views.ts
  - /src/workflow.test.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.mts
  - /wrangler.toml

==========================================
SECTION 4: packages/ - SHARED PACKAGES
==========================================


### packages/accelerators/
#### Directory Structure:
	
	/.turbo
	/dist
	/dist/packs
	/node_modules
	/node_modules/.bin
	/node_modules/@integratewise
	/src
	/src/packs

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /dist/index.d.ts
  - /dist/index.d.ts.map
  - /dist/index.js
  - /dist/packs/commercial-pack.d.ts
  - /dist/packs/commercial-pack.d.ts.map
  - /dist/packs/commercial-pack.js
  - /dist/packs/cs-growth-pack.d.ts
  - /dist/packs/cs-growth-pack.d.ts.map
  - /dist/packs/cs-growth-pack.js
  - /dist/packs/csm-role.d.ts
  - /dist/packs/csm-role.d.ts.map
  - /dist/packs/csm-role.js
  - /dist/packs/domain-intelligence.d.ts
  - /dist/packs/domain-intelligence.d.ts.map
  - /dist/packs/domain-intelligence.js
  - /dist/packs/enterprise-governance-pack.d.ts
  - /dist/packs/enterprise-governance-pack.d.ts.map
  - /dist/packs/enterprise-governance-pack.js
  - /dist/packs/exec-role.d.ts
  - /dist/packs/exec-role.d.ts.map
  - /dist/packs/exec-role.js
  - /dist/packs/foundation-pack.d.ts
  - /dist/packs/foundation-pack.d.ts.map
  - /dist/packs/foundation-pack.js
  - /dist/packs/revenue-pack.d.ts
  - /dist/packs/revenue-pack.d.ts.map
  - /dist/packs/revenue-pack.js
  - /dist/packs/saas-vertical.d.ts
  - /dist/packs/saas-vertical.d.ts.map
  - /dist/packs/saas-vertical.js
  - /dist/packs/universal-packs.d.ts
  - /dist/packs/universal-packs.d.ts.map
  - /dist/packs/universal-packs.js
  - /dist/registry.d.ts
  - /dist/registry.d.ts.map
  - /dist/registry.js
  - /dist/runner.d.ts
  - /dist/runner.d.ts.map
  - /dist/runner.js
  - /dist/types.d.ts
  - /dist/types.d.ts.map
  - /dist/types.js
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/index.ts
  - /src/packs/commercial-pack.ts
  - /src/packs/cs-growth-pack.ts
  - /src/packs/csm-role.ts
  - /src/packs/domain-intelligence.ts
  - /src/packs/enterprise-governance-pack.ts
  - /src/packs/exec-role.ts
  - /src/packs/foundation-pack.ts
  - /src/packs/revenue-pack.ts
  - /src/packs/saas-vertical.ts
  - /src/packs/universal-packs.ts
  - /src/registry.ts
  - /src/runner.ts
  - /src/types.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo

### packages/analytics/
#### Directory Structure:
	
	/.turbo
	/dist
	/dist/providers
	/node_modules
	/node_modules/.bin
	/node_modules/@amplitude
	/node_modules/@swc
	/node_modules/@types
	/src
	/src/providers

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-typecheck.log
  - /README.md
  - /dist/index.d.mts
  - /dist/index.d.ts
  - /dist/index.js
  - /dist/index.js.map
  - /dist/index.mjs
  - /dist/index.mjs.map
  - /dist/providers/amplitude.d.mts
  - /dist/providers/amplitude.d.ts
  - /dist/providers/amplitude.js
  - /dist/providers/amplitude.js.map
  - /dist/providers/amplitude.mjs
  - /dist/providers/amplitude.mjs.map
  - /dist/providers/console.d.mts
  - /dist/providers/console.d.ts
  - /dist/providers/console.js
  - /dist/providers/console.js.map
  - /dist/providers/console.mjs
  - /dist/providers/console.mjs.map
  - /dist/providers/mixpanel.d.mts
  - /dist/providers/mixpanel.d.ts
  - /dist/providers/mixpanel.js
  - /dist/providers/mixpanel.js.map
  - /dist/providers/mixpanel.mjs
  - /dist/providers/mixpanel.mjs.map
  - /dist/providers/posthog.d.mts
  - /dist/providers/posthog.d.ts
  - /dist/providers/posthog.js
  - /dist/providers/posthog.js.map
  - /dist/providers/posthog.mjs
  - /dist/providers/posthog.mjs.map
  - /dist/types-C-ShPAUF.d.mts
  - /dist/types-C-ShPAUF.d.ts
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/jiti
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/tsup
  - /node_modules/.bin/tsup-node
  - /package.json
  - /src/hooks.ts
  - /src/index.ts
  - /src/manager.ts
  - /src/providers/amplitude.ts
  - /src/providers/console.ts
  - /src/providers/mixpanel.ts
  - /src/providers/posthog.ts
  - /src/types.ts
  - /tsconfig.json
  - /tsup.config.ts

### packages/api/
#### Directory Structure:
	
	/migrations
	/node_modules
	/node_modules/.bin
	/node_modules/@anthropic-ai
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/src

#### Files:
  - /.DS_Store
  - /.gitignore
  - /migrations/003_webhooks.sql
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /package.json
  - /src/ai.ts
  - /src/db.ts
  - /src/index.ts
  - /src/types.ts
  - /tsconfig.json
  - /wrangler.toml

### packages/config/
#### Directory Structure:
	
	/.turbo
	/dist
	/node_modules
	/node_modules/.bin
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-lint.log
  - /.turbo/turbo-typecheck.log
  - /dist/env.d.ts
  - /dist/env.d.ts.map
  - /dist/env.js
  - /dist/features.d.ts
  - /dist/features.d.ts.map
  - /dist/features.js
  - /dist/index.d.ts
  - /dist/index.d.ts.map
  - /dist/index.js
  - /eslint.config.js
  - /eslint.config.mjs
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/env.ts
  - /src/features.ts
  - /src/index.ts
  - /test.txt
  - /tsconfig.json
  - /tsconfig.tsbuildinfo

### packages/connector-contracts/
#### Directory Structure:
	
	/.turbo
	/dist
	/node_modules
	/node_modules/.bin
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /dist/index.d.ts
  - /dist/index.js
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/index.ts
  - /tsconfig.json

### packages/connector-utils/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/node_modules/@neondatabase
	/node_modules/@supabase
	/src

#### Files:
  - /.DS_Store
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/index.ts
  - /tsconfig.json

### packages/connectors/
#### Directory Structure:
	
	/.turbo
	/dist
	/dist/accelerators
	/dist/accounting
	/dist/ai
	/dist/analytics
	/dist/billing
	/dist/communication
	/dist/compliance
	/dist/crm
	/dist/domain-master
	/dist/domain-master/domains
	/dist/ecommerce
	/dist/marketing
	/dist/productivity
	/dist/project-management
	/dist/support
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@integratewise
	/node_modules/@types
	/src
	/src/accelerators
	/src/accounting
	/src/ai
	/src/analytics
	/src/billing
	/src/communication
	/src/compliance
	/src/crm
	/src/domain-master
	/src/domain-master/domains
	/src/ecommerce
	/src/marketing
	/src/productivity
	/src/project-management
	/src/support

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-lint.log
  - /.turbo/turbo-test.log
  - /README.md
  - /dist/accelerators/engineering.d.ts
  - /dist/accelerators/engineering.d.ts.map
  - /dist/accelerators/engineering.js
  - /dist/accelerators/finance.d.ts
  - /dist/accelerators/finance.d.ts.map
  - /dist/accelerators/finance.js
  - /dist/accelerators/hr.d.ts
  - /dist/accelerators/hr.d.ts.map
  - /dist/accelerators/hr.js
  - /dist/accelerators/index.d.ts
  - /dist/accelerators/index.d.ts.map
  - /dist/accelerators/index.js
  - /dist/accelerators/india-accounting.d.ts
  - /dist/accelerators/india-accounting.d.ts.map
  - /dist/accelerators/india-accounting.js
  - /dist/accelerators/subscription.d.ts
  - /dist/accelerators/subscription.d.ts.map
  - /dist/accelerators/subscription.js
  - /dist/accelerators/support-marketing.d.ts
  - /dist/accelerators/support-marketing.d.ts.map
  - /dist/accelerators/support-marketing.js
  - /dist/accounting/chargebee.d.ts
  - /dist/accounting/chargebee.d.ts.map
  - /dist/accounting/chargebee.js
  - /dist/accounting/freshbooks.d.ts
  - /dist/accounting/freshbooks.d.ts.map
  - /dist/accounting/freshbooks.js
  - /dist/accounting/quickbooks.d.ts
  - /dist/accounting/quickbooks.d.ts.map
  - /dist/accounting/quickbooks.js
  - /dist/accounting/stripe.d.ts
  - /dist/accounting/stripe.d.ts.map
  - /dist/accounting/stripe.js
  - /dist/accounting/xero.d.ts
  - /dist/accounting/xero.d.ts.map
  - /dist/accounting/xero.js
  - /dist/accounting/zoho-books.d.ts
  - /dist/accounting/zoho-books.d.ts.map
  - /dist/accounting/zoho-books.js
  - /dist/ai/anthropic.d.ts
  - /dist/ai/anthropic.d.ts.map
  - /dist/ai/anthropic.js
  - /dist/ai/cohere.d.ts
  - /dist/ai/cohere.d.ts.map
  - /dist/ai/cohere.js
  - /dist/ai/openai.d.ts
  - /dist/ai/openai.d.ts.map
  - /dist/ai/openai.js
  - /dist/analytics/amplitude.d.ts
  - /dist/analytics/amplitude.d.ts.map
  - /dist/analytics/amplitude.js
  - /dist/analytics/google-analytics.d.ts
  - /dist/analytics/google-analytics.d.ts.map
  - /dist/analytics/google-analytics.js
  - /dist/analytics/heap.d.ts
  - /dist/analytics/heap.d.ts.map
  - /dist/analytics/heap.js
  - /dist/analytics/metabase.d.ts
  - /dist/analytics/metabase.d.ts.map
  - /dist/analytics/metabase.js
  - /dist/analytics/mixpanel.d.ts
  - /dist/analytics/mixpanel.d.ts.map
  - /dist/analytics/mixpanel.js
  - /dist/analytics/tableau.d.ts
  - /dist/analytics/tableau.d.ts.map
  - /dist/analytics/tableau.js
  - /dist/billing/paddle.d.ts
  - /dist/billing/paddle.d.ts.map
  - /dist/billing/paddle.js
  - /dist/catalog-types.d.ts
  - /dist/catalog-types.d.ts.map
  - /dist/catalog-types.js
  - /dist/catalog.d.ts
  - /dist/catalog.d.ts.map
  - /dist/catalog.js
  - /dist/communication/discord.d.ts
  - /dist/communication/discord.d.ts.map
  - /dist/communication/discord.js
  - /dist/communication/gmail.d.ts
  - /dist/communication/gmail.d.ts.map
  - /dist/communication/gmail.js
  - /dist/communication/intercom.d.ts
  - /dist/communication/intercom.d.ts.map
  - /dist/communication/intercom.js
  - /dist/communication/microsoft-teams.d.ts
  - /dist/communication/microsoft-teams.d.ts.map
  - /dist/communication/microsoft-teams.js
  - /dist/communication/outlook.d.ts
  - /dist/communication/outlook.d.ts.map
  - /dist/communication/outlook.js
  - /dist/communication/slack.d.ts
  - /dist/communication/slack.d.ts.map
  - /dist/communication/slack.js
  - /dist/communication/twilio.d.ts
  - /dist/communication/twilio.d.ts.map
  - /dist/communication/twilio.js
  - /dist/communication/zoom.d.ts
  - /dist/communication/zoom.d.ts.map
  - /dist/communication/zoom.js
  - /dist/compliance/gst-portal.d.ts
  - /dist/compliance/gst-portal.d.ts.map
  - /dist/compliance/gst-portal.js
  - /dist/compliance/index.d.ts
  - /dist/compliance/index.d.ts.map
  - /dist/compliance/index.js
  - /dist/compliance/indiafilings.d.ts
  - /dist/compliance/indiafilings.d.ts.map
  - /dist/compliance/indiafilings.js
  - /dist/crm/close.d.ts
  - /dist/crm/close.d.ts.map
  - /dist/crm/close.js
  - /dist/crm/freshsales.d.ts
  - /dist/crm/freshsales.d.ts.map
  - /dist/crm/freshsales.js
  - /dist/crm/hubspot.d.ts
  - /dist/crm/hubspot.d.ts.map
  - /dist/crm/hubspot.js
  - /dist/crm/pipedrive.d.ts
  - /dist/crm/pipedrive.d.ts.map
  - /dist/crm/pipedrive.js
  - /dist/crm/salesforce.d.ts
  - /dist/crm/salesforce.d.ts.map
  - /dist/crm/salesforce.js
  - /dist/crm/zoho-crm.d.ts
  - /dist/crm/zoho-crm.d.ts.map
  - /dist/crm/zoho-crm.js
  - /dist/domain-master/catalog-bridge.d.ts
  - /dist/domain-master/catalog-bridge.d.ts.map
  - /dist/domain-master/catalog-bridge.js
  - /dist/domain-master/connector-registry.d.ts
  - /dist/domain-master/connector-registry.d.ts.map
  - /dist/domain-master/connector-registry.js
  - /dist/domain-master/domain-master-connector.d.ts
  - /dist/domain-master/domain-master-connector.d.ts.map
  - /dist/domain-master/domain-master-connector.js
  - /dist/domain-master/domains/ai.d.ts
  - /dist/domain-master/domains/ai.d.ts.map
  - /dist/domain-master/domains/ai.js
  - /dist/domain-master/domains/analytics.d.ts
  - /dist/domain-master/domains/analytics.d.ts.map
  - /dist/domain-master/domains/analytics.js
  - /dist/domain-master/domains/commerce.d.ts
  - /dist/domain-master/domains/commerce.d.ts.map
  - /dist/domain-master/domains/commerce.js
  - /dist/domain-master/domains/communication.d.ts
  - /dist/domain-master/domains/communication.d.ts.map
  - /dist/domain-master/domains/communication.js
  - /dist/domain-master/domains/compliance.d.ts
  - /dist/domain-master/domains/compliance.d.ts.map
  - /dist/domain-master/domains/compliance.js
  - /dist/domain-master/domains/crm.d.ts
  - /dist/domain-master/domains/crm.d.ts.map
  - /dist/domain-master/domains/crm.js
  - /dist/domain-master/domains/engineering.d.ts
  - /dist/domain-master/domains/engineering.d.ts.map
  - /dist/domain-master/domains/engineering.js
  - /dist/domain-master/domains/finance.d.ts
  - /dist/domain-master/domains/finance.d.ts.map
  - /dist/domain-master/domains/finance.js
  - /dist/domain-master/domains/index.d.ts
  - /dist/domain-master/domains/index.d.ts.map
  - /dist/domain-master/domains/index.js
  - /dist/domain-master/domains/marketing.d.ts
  - /dist/domain-master/domains/marketing.d.ts.map
  - /dist/domain-master/domains/marketing.js
  - /dist/domain-master/domains/productivity.d.ts
  - /dist/domain-master/domains/productivity.d.ts.map
  - /dist/domain-master/domains/productivity.js
  - /dist/domain-master/domains/support.d.ts
  - /dist/domain-master/domains/support.d.ts.map
  - /dist/domain-master/domains/support.js
  - /dist/domain-master/index.d.ts
  - /dist/domain-master/index.d.ts.map
  - /dist/domain-master/index.js
  - /dist/domain-master/types.d.ts
  - /dist/domain-master/types.d.ts.map
  - /dist/domain-master/types.js
  - /dist/ecommerce/bigcommerce.d.ts
  - /dist/ecommerce/bigcommerce.d.ts.map
  - /dist/ecommerce/bigcommerce.js
  - /dist/ecommerce/shopify.d.ts
  - /dist/ecommerce/shopify.d.ts.map
  - /dist/ecommerce/shopify.js
  - /dist/ecommerce/woocommerce.d.ts
  - /dist/ecommerce/woocommerce.d.ts.map
  - /dist/ecommerce/woocommerce.js
  - /dist/index.d.ts
  - /dist/index.d.ts.map
  - /dist/index.js
  - /dist/intelligent-manager.d.ts
  - /dist/intelligent-manager.d.ts.map
  - /dist/intelligent-manager.js
  - /dist/marketing/braze.d.ts
  - /dist/marketing/braze.d.ts.map
  - /dist/marketing/braze.js
  - /dist/marketing/customer-io.d.ts
  - /dist/marketing/customer-io.d.ts.map
  - /dist/marketing/customer-io.js
  - /dist/marketing/hubspot-marketing.d.ts
  - /dist/marketing/hubspot-marketing.d.ts.map
  - /dist/marketing/hubspot-marketing.js
  - /dist/marketing/mailchimp.d.ts
  - /dist/marketing/mailchimp.d.ts.map
  - /dist/marketing/mailchimp.js
  - /dist/marketing/marketo.d.ts
  - /dist/marketing/marketo.d.ts.map
  - /dist/marketing/marketo.js
  - /dist/marketing/segment.d.ts
  - /dist/marketing/segment.d.ts.map
  - /dist/marketing/segment.js
  - /dist/marketing/sendgrid.d.ts
  - /dist/marketing/sendgrid.d.ts.map
  - /dist/marketing/sendgrid.js
  - /dist/orchestrator.d.ts
  - /dist/orchestrator.d.ts.map
  - /dist/orchestrator.js
  - /dist/placeholders.d.ts
  - /dist/placeholders.d.ts.map
  - /dist/placeholders.js
  - /dist/productivity/airtable.d.ts
  - /dist/productivity/airtable.d.ts.map
  - /dist/productivity/airtable.js
  - /dist/productivity/calendly.d.ts
  - /dist/productivity/calendly.d.ts.map
  - /dist/productivity/calendly.js
  - /dist/productivity/dropbox.d.ts
  - /dist/productivity/dropbox.d.ts.map
  - /dist/productivity/dropbox.js
  - /dist/productivity/google-calendar.d.ts
  - /dist/productivity/google-calendar.d.ts.map
  - /dist/productivity/google-calendar.js
  - /dist/productivity/google-drive.d.ts
  - /dist/productivity/google-drive.d.ts.map
  - /dist/productivity/google-drive.js
  - /dist/productivity/notion.d.ts
  - /dist/productivity/notion.d.ts.map
  - /dist/productivity/notion.js
  - /dist/productivity/onedrive.d.ts
  - /dist/productivity/onedrive.d.ts.map
  - /dist/productivity/onedrive.js
  - /dist/project-management/asana.d.ts
  - /dist/project-management/asana.d.ts.map
  - /dist/project-management/asana.js
  - /dist/project-management/bitbucket.d.ts
  - /dist/project-management/bitbucket.d.ts.map
  - /dist/project-management/bitbucket.js
  - /dist/project-management/github.d.ts
  - /dist/project-management/github.d.ts.map
  - /dist/project-management/github.js
  - /dist/project-management/gitlab.d.ts
  - /dist/project-management/gitlab.d.ts.map
  - /dist/project-management/gitlab.js
  - /dist/project-management/index.d.ts
  - /dist/project-management/index.d.ts.map
  - /dist/project-management/index.js
  - /dist/project-management/jira.d.ts
  - /dist/project-management/jira.d.ts.map
  - /dist/project-management/jira.js
  - /dist/project-management/linear.d.ts
  - /dist/project-management/linear.d.ts.map
  - /dist/project-management/linear.js
  - /dist/registry.d.ts
  - /dist/registry.d.ts.map
  - /dist/registry.js
  - /dist/resilience.d.ts
  - /dist/resilience.d.ts.map
  - /dist/resilience.js
  - /dist/spine-emitter.d.ts
  - /dist/spine-emitter.d.ts.map
  - /dist/spine-emitter.js
  - /dist/support/freshdesk.d.ts
  - /dist/support/freshdesk.d.ts.map
  - /dist/support/freshdesk.js
  - /dist/support/freshworks.d.ts
  - /dist/support/freshworks.d.ts.map
  - /dist/support/freshworks.js
  - /dist/support/front.d.ts
  - /dist/support/front.d.ts.map
  - /dist/support/front.js
  - /dist/support/helpscout.d.ts
  - /dist/support/helpscout.d.ts.map
  - /dist/support/helpscout.js
  - /dist/support/kustomer.d.ts
  - /dist/support/kustomer.d.ts.map
  - /dist/support/kustomer.js
  - /dist/support/whatsapp-business.d.ts
  - /dist/support/whatsapp-business.d.ts.map
  - /dist/support/whatsapp-business.js
  - /dist/support/zendesk.d.ts
  - /dist/support/zendesk.d.ts.map
  - /dist/support/zendesk.js
  - /dist/sync-adapters.d.ts
  - /dist/sync-adapters.d.ts.map
  - /dist/sync-adapters.js
  - /eslint.config.mjs
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vitest
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/accelerators/engineering.ts
  - /src/accelerators/finance.ts
  - /src/accelerators/hr.ts
  - /src/accelerators/index.ts
  - /src/accelerators/india-accounting.ts
  - /src/accelerators/subscription.ts
  - /src/accelerators/support-marketing.ts
  - /src/accounting/chargebee.ts
  - /src/accounting/freshbooks.ts
  - /src/accounting/quickbooks.ts
  - /src/accounting/stripe.ts
  - /src/accounting/xero.ts
  - /src/accounting/zoho-books.ts
  - /src/ai/anthropic.ts
  - /src/ai/cohere.ts
  - /src/ai/openai.ts
  - /src/analytics/amplitude.ts
  - /src/analytics/google-analytics.ts
  - /src/analytics/heap.ts
  - /src/analytics/metabase.ts
  - /src/analytics/mixpanel.ts
  - /src/analytics/tableau.ts
  - /src/billing/paddle.ts
  - /src/catalog-types.ts
  - /src/catalog.ts
  - /src/communication/discord.ts
  - /src/communication/gmail.ts
  - /src/communication/intercom.ts
  - /src/communication/microsoft-teams.ts
  - /src/communication/outlook.ts
  - /src/communication/slack.ts
  - /src/communication/twilio.ts
  - /src/communication/zoom.ts
  - /src/compliance/gst-portal.ts
  - /src/compliance/index.ts
  - /src/compliance/indiafilings.ts
  - /src/crm/close.ts
  - /src/crm/freshsales.ts
  - /src/crm/hubspot.ts
  - /src/crm/pipedrive.ts
  - /src/crm/salesforce.ts
  - /src/crm/zoho-crm.ts
  - /src/domain-master/catalog-bridge.ts
  - /src/domain-master/connector-registry.ts
  - /src/domain-master/domain-master-connector.ts
  - /src/domain-master/domains/ai.ts
  - /src/domain-master/domains/analytics.ts
  - /src/domain-master/domains/commerce.ts
  - /src/domain-master/domains/communication.ts
  - /src/domain-master/domains/compliance.ts
  - /src/domain-master/domains/crm.ts
  - /src/domain-master/domains/engineering.ts
  - /src/domain-master/domains/finance.ts
  - /src/domain-master/domains/index.ts
  - /src/domain-master/domains/marketing.ts
  - /src/domain-master/domains/productivity.ts
  - /src/domain-master/domains/support.ts
  - /src/domain-master/index.ts
  - /src/domain-master/types.ts
  - /src/ecommerce/bigcommerce.ts
  - /src/ecommerce/shopify.ts
  - /src/ecommerce/woocommerce.ts
  - /src/index.ts
  - /src/intelligent-manager.ts
  - /src/marketing/braze.ts
  - /src/marketing/customer-io.ts
  - /src/marketing/hubspot-marketing.ts
  - /src/marketing/mailchimp.ts
  - /src/marketing/marketo.ts
  - /src/marketing/segment.ts
  - /src/marketing/sendgrid.ts
  - /src/orchestrator.ts
  - /src/placeholders.ts
  - /src/productivity/airtable.ts
  - /src/productivity/calendly.ts
  - /src/productivity/dropbox.ts
  - /src/productivity/google-calendar.ts
  - /src/productivity/google-drive.ts
  - /src/productivity/notion.ts
  - /src/productivity/onedrive.ts
  - /src/project-management/asana.ts
  - /src/project-management/bitbucket.ts
  - /src/project-management/github.ts
  - /src/project-management/gitlab.ts
  - /src/project-management/index.ts
  - /src/project-management/jira.ts
  - /src/project-management/linear.ts
  - /src/registry.test.ts
  - /src/registry.ts
  - /src/resilience.ts
  - /src/revenue-connectors-additional.test.ts
  - /src/revenue-connectors.test.ts
  - /src/revenue-sync-adapters.test.ts
  - /src/spine-emitter.ts
  - /src/support/freshdesk.ts
  - /src/support/freshworks.ts
  - /src/support/front.ts
  - /src/support/helpscout.ts
  - /src/support/kustomer.ts
  - /src/support/whatsapp-business.ts
  - /src/support/zendesk.ts
  - /src/sync-adapters.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.mts

### packages/db/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/@supabase
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-typecheck.log
  - /README.md
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/index.ts
  - /src/supabase.ts
  - /tsconfig.json

### packages/hub/
#### Directory Structure:
	

#### Files:
  - /.eslintrc.json
  - /.gitignore
  - /.vercelignore

### packages/integratewise-mcp-tool-connector/
#### Directory Structure:
	
	/.turbo
	/dist
	/node_modules
	/node_modules/.bin
	/node_modules/@cloudflare
	/node_modules/@modelcontextprotocol
	/node_modules/@neondatabase
	/node_modules/@types
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /dist/index.js
  - /dist/worker.js
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /package.json
  - /src/index.ts
  - /src/worker.ts
  - /tsconfig.json
  - /wrangler.toml

### packages/integration-tests/
#### Directory Structure:
	
	/.turbo
	/node_modules
	/node_modules/.bin
	/node_modules/.vite
	/node_modules/.vite/vitest
	/node_modules/@integratewise
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-test.log
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/vitest
  - /node_modules/.vite/vitest/results.json
  - /package.json
  - /src/stripe.test.ts

### packages/knowledge-bank-ui/
#### Directory Structure:
	
	/.turbo
	/components
	/components/icons
	/node_modules
	/node_modules/.bin
	/node_modules/@types
	/services

#### Files:
  - /.DS_Store
  - /.turbo/turbo-typecheck.log
  - /App.tsx
  - /README.md
  - /components/DemoPage.tsx
  - /components/Header.tsx
  - /components/InboxPage.tsx
  - /components/SearchPage.tsx
  - /components/TopicsPage.tsx
  - /components/icons/CloseIcon.tsx
  - /components/icons/DownloadIcon.tsx
  - /components/icons/LogoIcon.tsx
  - /components/icons/PaperclipIcon.tsx
  - /components/icons/ProviderIcons.tsx
  - /index.html
  - /index.tsx
  - /metadata.json
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /services/api.ts
  - /tsconfig.json
  - /types.ts

### packages/lib/
#### Directory Structure:
	
	/.turbo
	/dist
	/node_modules
	/node_modules/.bin
	/node_modules/@integratewise
	/node_modules/@openrouter
	/node_modules/@supabase
	/node_modules/@swc
	/node_modules/@types
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-lint.log
  - /.turbo/turbo-typecheck.log
  - /dist/cache-45C5NWSG.js
  - /dist/cache-HSPEI7AK.js
  - /dist/cache-ZHLQIFSW.js
  - /dist/chunk-46DSLZRN.js
  - /dist/chunk-HIDOAN7G.js
  - /dist/chunk-XTVG4GGB.js
  - /dist/index.cjs
  - /dist/index.d.cts
  - /dist/index.d.ts
  - /dist/index.js
  - /dist/tsconfig.tsbuildinfo
  - /eslint.config.js
  - /node_modules/.bin/acorn
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/eslint
  - /node_modules/.bin/eslint-config-prettier
  - /node_modules/.bin/jiti
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/tsup
  - /node_modules/.bin/tsup-node
  - /node_modules/.bin/uuid
  - /package.json
  - /src/api-client.ts
  - /src/audit.ts
  - /src/cache.ts
  - /src/circuit-breaker.ts
  - /src/correlation.ts
  - /src/db-gate.ts
  - /src/error-handling.ts
  - /src/index.ts
  - /src/neon.ts
  - /src/normalizers.ts
  - /src/openrouter-sdk.ts
  - /src/openrouter.ts
  - /src/outbox.ts
  - /src/pagination.ts
  - /src/utils.ts
  - /src/webhook-processor.ts
  - /tsconfig.json

### packages/os-ui/
#### Directory Structure:
	
	/components
	/components/ai

#### Files:
  - /components/ai/ai-assistant.tsx
  - /components/ai/command-search.tsx

### packages/rbac/
#### Directory Structure:
	
	/.turbo
	/dist
	/node_modules
	/node_modules/.bin
	/node_modules/@supabase
	/node_modules/@swc
	/node_modules/@types
	/src

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-test.log
  - /.turbo/turbo-typecheck.log
  - /dist/engine.d.ts
  - /dist/engine.d.ts.map
  - /dist/engine.js
  - /dist/index.d.ts
  - /dist/index.d.ts.map
  - /dist/index.js
  - /dist/middleware.d.ts
  - /dist/middleware.d.ts.map
  - /dist/middleware.js
  - /dist/types.d.ts
  - /dist/types.d.ts.map
  - /dist/types.js
  - /dist/worker-middleware.d.ts
  - /dist/worker-middleware.d.ts.map
  - /dist/worker-middleware.js
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/jiti
  - /node_modules/.bin/terser
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/tsup
  - /node_modules/.bin/tsup-node
  - /node_modules/.bin/vitest
  - /package.json
  - /src/engine.ts
  - /src/index.ts
  - /src/middleware.ts
  - /src/types.ts
  - /src/worker-middleware.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /vitest.config.mts

### packages/supabase/
#### Directory Structure:
	
	/.turbo
	/dist
	/dist/hooks
	/migrations
	/node_modules
	/node_modules/.bin
	/node_modules/@supabase
	/node_modules/@swc
	/node_modules/@types
	/src
	/src/hooks

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-typecheck.log
  - /dist/client.d.mts
  - /dist/client.d.ts
  - /dist/client.js
  - /dist/client.js.map
  - /dist/client.mjs
  - /dist/client.mjs.map
  - /dist/hooks/index.d.mts
  - /dist/hooks/index.d.ts
  - /dist/hooks/index.js
  - /dist/hooks/index.js.map
  - /dist/hooks/index.mjs
  - /dist/hooks/index.mjs.map
  - /dist/index.d.mts
  - /dist/index.d.ts
  - /dist/index.js
  - /dist/index.js.map
  - /dist/index.mjs
  - /dist/index.mjs.map
  - /dist/native.d.mts
  - /dist/native.d.ts
  - /dist/native.js
  - /dist/native.js.map
  - /dist/native.mjs
  - /dist/native.mjs.map
  - /dist/server.d.mts
  - /dist/server.d.ts
  - /dist/server.js
  - /dist/server.js.map
  - /dist/server.mjs
  - /dist/server.mjs.map
  - /dist/types.d.mts
  - /dist/types.d.ts
  - /dist/types.js
  - /dist/types.js.map
  - /dist/types.mjs
  - /dist/types.mjs.map
  - /migrations/001_core_schema.sql
  - /node_modules/.bin/esbuild
  - /node_modules/.bin/jiti
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/tsup
  - /node_modules/.bin/tsup-node
  - /package.json
  - /src/client.ts
  - /src/hooks/index.ts
  - /src/index.ts
  - /src/native.ts
  - /src/server.ts
  - /src/types.ts
  - /tsconfig.json
  - /tsup.config.ts

### packages/tenancy/
#### Directory Structure:
	
	/node_modules
	/node_modules/.bin
	/src
	/src/billing
	/src/billing/providers

#### Files:
  - /.DS_Store
  - /README.md
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/billing/index.ts
  - /src/billing/manager.ts
  - /src/billing/provider.ts
  - /src/billing/providers/razorpay.ts
  - /src/billing/providers/stripe.ts
  - /src/billing/types.ts
  - /src/helpers.ts
  - /src/index.ts
  - /src/middleware.ts
  - /src/resolver.ts
  - /src/types.ts
  - /src/utils.ts
  - /src/worker.ts
  - /tsconfig.json

### packages/types/
#### Directory Structure:
	
	/.turbo
	/dist
	/dist/spine-entities
	/node_modules
	/node_modules/.bin
	/src
	/src/spine-entities

#### Files:
  - /.DS_Store
  - /.turbo/turbo-build.log
  - /.turbo/turbo-lint.log
  - /.turbo/turbo-typecheck.log
  - /contracts.ts
  - /dist/adaptive-schema.d.ts
  - /dist/adaptive-schema.d.ts.map
  - /dist/adaptive-schema.js
  - /dist/billing.d.ts
  - /dist/billing.d.ts.map
  - /dist/billing.js
  - /dist/common.d.ts
  - /dist/common.d.ts.map
  - /dist/common.js
  - /dist/event-bus.d.ts
  - /dist/event-bus.d.ts.map
  - /dist/event-bus.js
  - /dist/flow-classifier.d.ts
  - /dist/flow-classifier.d.ts.map
  - /dist/flow-classifier.js
  - /dist/index.d.ts
  - /dist/index.d.ts.map
  - /dist/index.js
  - /dist/schema-updater.d.ts
  - /dist/schema-updater.d.ts.map
  - /dist/schema-updater.js
  - /dist/spine-entities/conversation.d.ts
  - /dist/spine-entities/conversation.d.ts.map
  - /dist/spine-entities/conversation.js
  - /dist/spine-entities/entities.d.ts
  - /dist/spine-entities/entities.d.ts.map
  - /dist/spine-entities/entities.js
  - /dist/spine-entities/health-metric.d.ts
  - /dist/spine-entities/health-metric.d.ts.map
  - /dist/spine-entities/health-metric.js
  - /dist/spine-entities/index.d.ts
  - /dist/spine-entities/index.d.ts.map
  - /dist/spine-entities/index.js
  - /dist/spine-entities/note.d.ts
  - /dist/spine-entities/note.d.ts.map
  - /dist/spine-entities/note.js
  - /dist/spine-entities/plan.d.ts
  - /dist/spine-entities/plan.d.ts.map
  - /dist/spine-entities/plan.js
  - /dist/spine-entities/task.d.ts
  - /dist/spine-entities/task.d.ts.map
  - /dist/spine-entities/task.js
  - /dist/spine.d.ts
  - /dist/spine.d.ts.map
  - /dist/spine.js
  - /dist/spine_contracts.d.ts
  - /dist/spine_contracts.d.ts.map
  - /dist/spine_contracts.js
  - /dist/success-schema.d.ts
  - /dist/success-schema.d.ts.map
  - /dist/success-schema.js
  - /dist/unified-connector-registry.d.ts
  - /dist/unified-connector-registry.d.ts.map
  - /dist/unified-connector-registry.js
  - /dist/uuid.d.ts
  - /dist/uuid.d.ts.map
  - /dist/uuid.js
  - /dist/webhooks.d.ts
  - /dist/webhooks.d.ts.map
  - /dist/webhooks.js
  - /dist/wiring-constants.d.ts
  - /dist/wiring-constants.d.ts.map
  - /dist/wiring-constants.js
  - /dist/workspace-updater.d.ts
  - /dist/workspace-updater.d.ts.map
  - /dist/workspace-updater.js
  - /eslint.config.js
  - /index.ts
  - /node_modules/.bin/acorn
  - /node_modules/.bin/eslint
  - /node_modules/.bin/eslint-config-prettier
  - /node_modules/.bin/jiti
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /package.json
  - /src/adaptive-schema.ts
  - /src/billing.ts
  - /src/common.ts
  - /src/event-bus.ts
  - /src/flow-classifier.ts
  - /src/index.ts
  - /src/schema-updater.ts
  - /src/spine-entities/conversation.ts
  - /src/spine-entities/entities.ts
  - /src/spine-entities/health-metric.ts
  - /src/spine-entities/index.ts
  - /src/spine-entities/note.ts
  - /src/spine-entities/plan.ts
  - /src/spine-entities/task.ts
  - /src/spine.ts
  - /src/spine_contracts.ts
  - /src/success-schema.ts
  - /src/unified-connector-registry.ts
  - /src/uuid.ts
  - /src/webhooks.ts
  - /src/wiring-constants.ts
  - /src/workspace-updater.ts
  - /tsconfig.json
  - /tsconfig.tsbuildinfo
  - /tsup.config.ts
  - /types.ts

### packages/webhooks/
#### Directory Structure:
	
	/migrations
	/node_modules
	/node_modules/.bin
	/node_modules/@cloudflare
	/node_modules/@integratewise
	/node_modules/@supabase
	/src

#### Files:
  - /.DS_Store
  - /migrations/001_webhook_ingress.sql
  - /node_modules/.bin/tsc
  - /node_modules/.bin/tsserver
  - /node_modules/.bin/workerd
  - /node_modules/.bin/wrangler
  - /node_modules/.bin/wrangler2
  - /package.json
  - /src/worker.ts
  - /tsconfig.json
  - /wrangler.toml

### packages/website/
#### Directory Structure:
	

#### Files:
  - /.DS_Store

==========================================
SECTION 5: docs/ - DOCUMENTATION
==========================================

### docs/ Directory Structure:
	
	/New Folder With Items
	/architecture
	/architecture/Spine
	/architecture/Spine/drive-download-20260320T091258Z-3-001
	/archive
	/archive/legacy-workspace
	/assets
	/playbooks
	/reference
	/runbooks
	/ui

### docs/ Files:
  - /.DS_Store
  - /ADMIN_WEBHOOKS_SERVICES_CHECK.md
  - /AGENTS_AND_WORKFLOWS_EFFICIENT_BUSINESS_OPS.md
  - /AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md
  - /AGENT_WORKFLOWS_INDEX.md
  - /AGENT_WORK_CONSOLIDATED_TABLE.md
  - /AGENT_WORK_CONSOLIDATED_TODO.md
  - /AGENT_WORK_CONSOLIDATED_TODO_TABLE.md
  - /API_ROUTES.md
  - /ASSET_MIGRATION_PLAN.md
  - /BEST_PRACTICES_IMPLEMENTATION.md
  - /BEST_PRACTICES_MASTER_CHECKLIST.md
  - /BRAND_MESSAGING_SYSTEM.md
  - /BUSINESS_USER_NAV_AND_SCHEMA.md
  - /BYOM_AND_TEMPLATES.md
  - /CANONICAL_DOCS_EXTRACTION_REPORT.md
  - /CI_CD_DEPLOYMENT.md
  - /CLEAN_ARCHITECTURE.md
  - /CLOUDFLARE_ENV_AND_E2E_ALIGNMENT.md
  - /CODE_STANDARDS_COMPARISON_REPOS.md
  - /COMMIT_SCAN_RELATED_REPOS.md
  - /COMPLETE_USER_JOURNEY.md
  - /CONNECTOR_CATALOG_PLAN.md
  - /CONNECTOR_IMPLEMENTATION_TODO.md
  - /CONNECTOR_MARKETING_IMPLEMENTATION_REPORT.md
  - /CONSOLIDATED_IMPLEMENTATION_REFERENCE.md
  - /CONSOLIDATED_WORK_REVIEW.md
  - /CONTENT_ROUTING_AUDIT.md
  - /CUSTOM_DOMAINS_CLOUDFLARE.md
  - /DATA_FLOW_MERMAID.md
  - /DEPARTMENT_SPECIFIC_L1.md
  - /DEPLOYMENT_BEST_PRACTICES.md
  - /DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md
  - /DEV_PORTAL_AND_GLOWING_PANCAKE.md
  - /DONE_AND_PENDING_SUMMARY.md
  - /DUPLICATES_AUDIT.md
  - /END_TO_END_COMPLETENESS_AUDIT.md
  - /EVENT_DRIVEN_QUEUE_CHECKLIST.md
  - /EXPLORATION_AND_CONSOLIDATION_STATE.md
  - /EXPLORATION_EXCAVATION_AUDIT_GAPS.md
  - /FEATURE_LIST.md
  - /FINAL_ARCHITECTURE_SUMMARY.md
  - /FLAGSHIP_CUSTOMER_SUCCESS_PATH.md
  - /FLOW_B_UNSTRUCTURED_CONTEXT_INTEGRATION.md
  - /FLOW_CLASSIFIER.md
  - /FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md
  - /FLOW_WIRING_COMPLETE.md
  - /FLOW_WIRING_LEAKS_AUDIT.md
  - /FOUNDER_DECK_MASTER.md
  - /FRAMER_THEME_SYSTEM.md
  - /FRONTEND_WIRING.md
  - /FULL_DATA_FLOW_FROM_LANDING.md
  - /FULL_DATA_FLOW_SPEC.md
  - /FULL_DATA_FLOW_SPEC_MISSING_PIECES.md
  - /FULL_WIRING_VERIFICATION_CHECKLIST.md
  - /GETTING_STARTED.md
  - /GLOSSARY_INDEX.md
  - /GO_LIVE_CHECKLIST.md
  - /IMPLEMENTATION_CLEAN_ARCHITECTURE.md
  - /IMPLEMENTATION_COMPLETE_REFERENCE.md
  - /IMPLEMENTATION_FINAL.md
  - /IMPLEMENTATION_FINAL_VERIFIED.md
  - /IMPLEMENTATION_SUMMARY.md
  - /INFRASTRUCTURE_MAP.md
  - /INSTRUCTION_MANUAL.md
  - /INTEGRATEWISE_ONE_PAGER.md
  - /INTEGRATEWISE_OS_IMPLEMENTATION.md
  - /INTEGRATEWISE_PORTFOLIO.md
  - /INTEGRATEWISE_RIGHT_STORY.md
  - /INTEGRATEWISE_WEBHOOKS_EXPLORATION.md
  - /INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md
  - /INTEGRATIONS_SUPPORT.md
  - /INTEGRATION_OS_MASTER_STRATEGY.md
  - /KNOWLEDGE_UI_IMPLEMENTATION.md
  - /L1_L2_ARCHITECTURE.md
  - /LEGACY_NEON_AND_DB_EXPLORATION.md
  - /LEGACY_REPO_RETIREMENT.md
  - /LOCAL_DEVELOPMENT.md
  - /MARKETING_DECK_CONTENT.md
  - /MASTER_ARCHITECTURE_NARRATIVE.md
  - /MCP_ACTIVATION_AND_TESTING.md
  - /NEON_HUB_SCHEMA_REFERENCE.md
  - /NEON_TO_SUPABASE_MIGRATION.md
  - /New Folder With Items/AGENTS_AND_WORKFLOWS_EFFICIENT_BUSINESS_OPS.md
  - /New Folder With Items/AGENT_WORKFLOWS_INDEX.md
  - /New Folder With Items/BUSINESS_USER_NAV_AND_SCHEMA.md
  - /New Folder With Items/CONSOLIDATED_AGENT_TODO.md
  - /New Folder With Items/CONSOLIDATED_IMPLEMENTATION_REFERENCE.md
  - /New Folder With Items/CONSOLIDATED_WORK_REVIEW.md
  - /New Folder With Items/CURSOR_AND_ENVIRONMENTS.md
  - /New Folder With Items/CURSOR_DEVELOPMENT_BEST_PRACTICES.md
  - /New Folder With Items/CURSOR_WORKSPACE_SETUP.md
  - /New Folder With Items/FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md
  - /New Folder With Items/FULL_DATA_FLOW_FROM_LANDING.md
  - /New Folder With Items/FULL_DATA_FLOW_SPEC.md
  - /New Folder With Items/MCP_ACTIVATION_AND_TESTING.md
  - /New Folder With Items/README.md
  - /New Folder With Items/VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md
  - /New Folder With Items/WEBHOOKS_AND_SLACK_APP.md
  - /New Folder With Items/WORKSPACE_AUDIT_ORPHANS.md
  - /New Folder With Items/Work_2646f160-e5ac-43be-9c77-13c40eeb645c.md
  - /New Folder With Items/Work_7e4f5a2b-9c3d-4e1f-a0b1-2c3d4e5f6a7b.md
  - /New Folder With Items/Work_<Cursor_Request_ID>.md
  - /New Folder With Items/Work_Cursor_Request_ID.md
  - /New Folder With Items/Work_Pending items.md
  - /New Folder With Items/Work_glowingpancake-stitch.md
  - /ONBOARDING_DESIGN_ALIGNMENT.md
  - /ONBOARDING_FLOW.md
  - /ONBOARDING_QUESTIONS_CHECK.md
  - /POSITIONING_AND_GTM.md
  - /PRODUCTION_WIRING_BEST_PRACTICES.md
  - /PRODUCT_BLUEPRINT.md
  - /PRODUCT_BRAND_COLOR_GUIDE.md
  - /Presentation1.pdf
  - /README.md
  - /REAL_USER_FLOW.md
  - /RELATED_REPOS_AUDIT_AND_EXCAVATION.md
  - /REPLAN_TODO.md
  - /REPO_STRUCTURE.md
  - /SALES_DECK_CONTENT.md
  - /SECRETS_CHECKLIST.md
  - /SECRETS_STORE_SETUP.md
  - /SEQUENCE_AND_DATA_FLOW_DIAGRAM.md
  - /SERVICES_APPS_AND_GROUNDING_CHECK.md
  - /SINGLE_REPO_CONSOLIDATION.md
  - /SLACK_FLOW_C_IMPLEMENTATION.md
  - /SLACK_TENANT_MAPPING.md
  - /SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md
  - /SOLO_FOUNDER_BEST_PRACTICES.md
  - /SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md
  - /SYSTEM_ARCHITECTURE_INDEX.md
  - /TECHNICAL_DOCUMENT.md
  - /TEST_MCP_FIGMA.md
  - /THREE_LAYER_ARCHITECTURE.md
  - /TREASURE_EXCAVATION_MICRO.md
  - /TRIAGE_SERVICE.md
  - /TWO_VIEW_MODEL_VERIFICATION.md
  - /UNIFIED_SYSTEM_WITH_WORKSPACE.md
  - /VERIFICATION_PAYWALL_ADMIN_TENANT_USER.md
  - /WEBHOOKS_AND_SLACK_APP.md
  - /WIRING_CONSTANT_VARIABLE_ARCHITECTURE.md
  - /WORKERS_OBSERVABILITY_OTLP.md
  - /WORKSPACE_AUDIT_ORPHANS.md
  - /WORKSPACE_HARDENING_SPEC.md
  - /WORK_COMPLETE_SUMMARY.md
  - /WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md
  - /architecture/.DS_Store
  - /architecture/ARCHITECTURE.md
  - /architecture/BFF_WIRING.md
  - /architecture/COMPLETE_PRODUCT_ARCHITECTURE.md
  - /architecture/CONNECTOR_AGENT_BRIEFS.md
  - /architecture/CONNECTOR_CATALOG_PLAN.md
  - /architecture/CONSOLIDATED_HARDENING_PLAN.md
  - /architecture/CUSTOMER_SUPPORT_AND_FEEDBACK_ARCHITECTURE.md
  - /architecture/DATA_FLOW_LOADER_NORMALIZER_SPINE_AND_CONTEXT.md
  - /architecture/DATA_LEAK_AUDIT_LAYERS.md
  - /architecture/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md
  - /architecture/DESIGN_SOURCES_INTEGRATION.md
  - /architecture/ENTERPRISE_CONNECTOR_SPEC.md
  - /architecture/FIRST_HARDENING_SCOPE.md
  - /architecture/HAPPY_PATH_WIRING_12_DEPARTMENTS.md
  - /architecture/HARDENING_AND_WIRING.md
  - /architecture/INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md
  - /architecture/INPUT_SOURCE_TOUCH_MAP.md
  - /architecture/INTEGRATEWISE_BIZOPS_DATA_FLOW.md
  - /architecture/INTELLIGENCE_LAYER_SERVICES.md
  - /architecture/MARKETING_PRODUCT_AGNOSTIC_SCHEMA_PLAN.md
  - /architecture/MULESOFT_ACCOUNT_SUCCESS_SPINE.md
  - /architecture/MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md
  - /architecture/PRODUCTION_SERVICE_RUNTIME_MAP.md
  - /architecture/PRODUCT_ARCHITECTURE.md
  - /architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md
  - /architecture/README.md
  - /architecture/SCHEMA_DISCOVERY.md
  - /architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md
  - /architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md
  - /architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md
  - /architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md
  - /architecture/SYSTEM_ARCHITECTURE_INDEX.md
  - /architecture/Spine/.DS_Store
  - /architecture/Spine/drive-download-20260320T091258Z-3-001/.DS_Store
  - /architecture/WIRING_CHECK_SUMMARY.md
  - /architecture/WIRING_ROADMAP.md
  - /architecture/WORKSPACE_HARDENING_PLAN_WHAT_HOW.md
  - /archive/.DS_Store
  - /archive/CONNECTOR_CATALOG_PLAN_STUB.md
  - /archive/INTEGRATION_OS_MASTER_STRATEGY.md
  - /archive/README.md
  - /archive/SEQUENCE_AND_DATA_FLOW_STUB.md
  - /archive/SYSTEM_ARCHITECTURE_INDEX_STUB.md
  - /archive/legacy-workspace/ACTIVE_WEBHOOK_SYSTEM.md
  - /archive/legacy-workspace/ACTUAL_INFRASTRUCTURE_COSTS.md
  - /archive/legacy-workspace/ARCHITECTURE_PLAN.md
  - /archive/legacy-workspace/ATLAS_SPINE_EXTENDED_INTEGRATIONS.md
  - /archive/legacy-workspace/ATLAS_SPINE_TABLE_RELATIONSHIPS.md
  - /archive/legacy-workspace/BILLING_QUICK_REFERENCE.md
  - /archive/legacy-workspace/BILLING_SETUP.md
  - /archive/legacy-workspace/CLOUDFLARE_WORKERS_ARCHITECTURE.md
  - /archive/legacy-workspace/COMPLETE_IMPLEMENTATION_ROADMAP.md
  - /archive/legacy-workspace/CONSOLIDATION_MAP.json
  - /archive/legacy-workspace/DEPLOYMENT_ARCHITECTURE.md
  - /archive/legacy-workspace/README.md
  - /assets/spine-end-to-end-flow-canonical.png
  - /assets/workflow-cognitive-layer-entity360.png
  - /cursor_phase_2_analytics_and_ai_integra.md
  - /playbooks/README.md
  - /playbooks/connector-go-live.md
  - /playbooks/release-readiness.md
  - /playbooks/tenant-onboarding-and-initial-hydration.md
  - /reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md
  - /reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql
  - /runbooks/README.md
  - /runbooks/connector-oauth-troubleshooting.md
  - /runbooks/data-recovery.md
  - /runbooks/deployment-and-rollback.md
  - /runbooks/incident-response.md
  - /runbooks/sync-failure-and-dlq-redrive.md
  - /ui/APP_ROUTE_INVENTORY.md
  - /ui/APP_UI_AUDIT_MATRIX.md

==========================================
SECTION 6: sql-migrations/ - DATABASE MIGRATIONS
==========================================

### sql-migrations/ Directory Structure:
	
	/d1
	/flow-a
	/restore_usage

### sql-migrations/ Files:
  - /001_supabase_schema.sql
  - /002_accounts_intelligence_os.sql
  - /003_signal_model.sql
  - /004_canonical_artifacts.sql
  - /005_ai_session_memories.sql
  - /006_connector_robustness.sql
  - /007_entity360.sql
  - /007_idempotency.sql
  - /008_ai_robustness.sql
  - /008_d1_edge_cache.sql
  - /009_spine_ssot.sql
  - /010-buckets.sql
  - /010_knowledge_storage.sql
  - /011_signal_engine_rules.sql
  - /012_operational_hardening.sql
  - /013_ux_polish_logic.sql
  - /014_product_onboarding.sql
  - /015_os_review_heartbeat.sql
  - /016_os_self_monitoring.sql
  - /017_action_runs.sql
  - /018_governance.sql
  - /019_semantic_chunks.sql
  - /020_normalization.sql
  - /021_best_practice_guardrails.sql
  - /022_day2_semantic_knowledge.sql
  - /023_onboarding_integrations.sql
  - /024_enterprise_resilience.sql
  - /025_brainstorm_sessions.sql
  - /025_layer2_cognitive_complete.sql
  - /026_enhanced_audit_logging.sql
  - /026_universal_spine_schema.sql
  - /027_data_migration_to_spine.sql
  - /027_message_persistence_enhancements.sql
  - /028_webhook_events_metadata.sql
  - /029_view_registry_world_scope.sql
  - /030_uuid_compliance.sql
  - /031_rbac_system.sql
  - /032_spine_department_streams.sql
  - /033_spine_accounts_intelligence.sql
  - /034_spine_progressive_universal.sql
  - /035_spine_adaptive_registry.sql
  - /036_spine_seed_streams.sql
  - /037_spine_seed_expected_fields.sql
  - /040_decision_memory.sql
  - /041_trust_score_engine.sql
  - /042_extraction_feedback.sql
  - /042_simulation_engine.sql
  - /043_reality_drift_detection.sql
  - /044_connectors_tenant_id.sql
  - /045_spine_sales_revops_intelligence.sql
  - /046_spine_marketing_support_intelligence.sql
  - /047_spine_remaining_domains_intelligence.sql
  - /048_spine_universal_depth.sql
  - /050_adaptive_spine_12_domains.sql
  - /051_tenant_spine_config.sql
  - /052_pgvector_file_store_spine.sql
  - /053_adaptive_spine_tenant_id_text.sql
  - /054_tenant_spine_config_industry_columns.sql
  - /055_adaptive_spine_12x11_full.sql
  - /056_neon_hardening_actions_govern.sql
  - /057_neon_reference_data_seed.sql
  - /058_triage_approval_status.sql
  - /059_support_feedback_system.sql
  - /20240319_onboarding_schema.sql
  - /d1/0001_unified_schema.sql
  - /d1/001_initial_spine.sql
  - /d1/002_seed_demo.sql
  - /d1/003_comprehensive_ssot.sql
  - /d1/004_maximal_ssot.sql
  - /d1/005_master_ssot_v11_7.sql
  - /d1/006_universal_ssot_v11_8.sql
  - /d1/007_universal_seed_360.sql
  - /d1/010_analytics_tables.sql
  - /d1/011_support_feedback_system.sql
  - /flow-a/000_baseline_ssot.sql
  - /flow-a/001_create_profiles_workspaces.sql
  - /flow-a/001_enable_vector_extension.sql
  - /flow-a/002_create_interactions_table.sql
  - /flow-a/002_profile_trigger.sql
  - /flow-a/003_create_auth_tables.sql
  - /flow-a/003_create_documents_table.sql
  - /flow-a/004_create_tasks_table.sql
  - /flow-a/005-neon-neutron-tam-tables.sql
  - /flow-a/005_create_calendar_events_table.sql
  - /flow-a/006-spend-insights-tables.sql
  - /flow-a/006_create_emails_table.sql
  - /flow-a/007-complete-rls-policies.sql
  - /flow-a/007_create_drive_files_table.sql
  - /flow-a/008-ha-dr-tables.sql
  - /flow-a/008_create_activities_table.sql
  - /flow-a/009_create_metrics_table.sql
  - /flow-a/010_create_search_function.sql
  - /flow-a/011_seed_sample_data.sql
  - /flow-a/012_create_webhooks_table.sql
  - /flow-a/013_create_services_schema.sql
  - /flow-a/014_seed_integratewise_services.sql
  - /flow-a/015_create_products_table.sql
  - /flow-a/016_seed_products.sql
  - /flow-a/017_create_crm_schema.sql
  - /flow-a/018_seed_crm_data.sql
  - /flow-a/019_create_brainstorming_layer.sql
  - /flow-a/020_seed_brainstorming_sample.sql
  - /flow-a/021_create_strategic_layer.sql
  - /flow-a/022_seed_strategic_data.sql
  - /flow-a/023_create_website_manager.sql
  - /flow-a/024_seed_website_data.sql
  - /flow-a/025_create_slack_discord_tables.sql
  - /flow-a/026_create_webhook_notifications_view.sql
  - /flow-a/026_create_webhook_scheduler.sql
  - /flow-a/027_create_auth_schema.sql
  - /flow-a/027_create_connectors_table.sql
  - /flow-a/027_webhook_notifications_view_v2.sql
  - /flow-a/028_create_admin_schema.sql
  - /flow-a/028_seed_auth_data.sql
  - /flow-a/028_vector_indexes.sql
  - /flow-a/029_clerk_auth_schema.sql
  - /flow-a/029_rls_tenant.sql
  - /flow-a/030_create_billing_schema.sql
  - /flow-a/030_seed_auth_data.sql
  - /flow-a/031_seed_billing_plans.sql
  - /flow-a/032_run_billing_setup.sql
  - /flow-a/033_seed_billing_with_stripe_ids.sql
  - /flow-a/034_create_admin_dashboard_tables.sql
  - /flow-a/035_two_loop_architecture.sql
  - /flow-a/040_create_ssot_schema.sql
  - /flow-a/041_create_think_engine.sql
  - /flow-a/042_saas_tenant_schema.sql
  - /flow-a/043_fix_missing_indexes.sql
  - /flow-a/044_force_rls.sql
  - /flow-a/045_composite_indexes.sql
  - /flow-a/seed-demo-data.sql
  - /phase-5-8-runbook.sql
  - /restore_usage/050_enable_pgvector.sql
  - /restore_usage/051_triage_bot.sql

==========================================
SECTION 7: scripts/ - DEPLOYMENT SCRIPTS
==========================================

### scripts/ Directory Structure:
	

### scripts/ Files:
  - /README.md
  - /cloudflare-deploy-worker.sh
  - /cloudflare-deploy.sh
  - /data-check-neon.mjs
  - /deploy-all-workers.sh
  - /deploy-production.sh
  - /ensure-pnpm.sh
  - /export-neon-schema.sh
  - /integratewise-mcp-bridge.mjs
  - /package-release.sh
  - /rotate-secrets.sh
  - /run-adaptive-spine-migration.sh
  - /security-check.ts
  - /set-secrets-store-id.sh
  - /setup-secrets.sh
  - /setup-supabase.sh
  - /sync-doppler-to-workers.sh
  - /sync-local-env.sh
  - /test-mcp-figma.mjs
  - /test-mcp-figma.sh
  - /test-real-oauth.sh
  - /validate-cloudflare-config.sh
  - /verify-deployment.sh
  - /verify-l2-happy-path.sh

==========================================
SECTION 8: configs/ - SHARED CONFIGURATIONS
==========================================

### configs/ Directory Structure:
	
	/root
	/scripts
	/templates
	/templates/packages
	/templates/services

### configs/ Files:
  - /README.md
  - /root/firebase.json
  - /root/pnpm-workspace.yaml
  - /root/tsconfig.base.json
  - /root/turbo.json
  - /root/vercel.json
  - /scripts/validate-configs.sh
  - /templates/packages/tsconfig.json
  - /templates/packages/tsup.config.ts
  - /templates/services/tsconfig.json
  - /templates/services/wrangler.toml

==========================================
SECTION 9: public/ - STATIC ASSETS
==========================================

### public/ Directory Structure:
	
	/.well-known

### public/ Files:
  - /.well-known/ai-context.json
  - /NO_HALLUCINATION_LIBRARY.md
  - /context.json
  - /favicon-iw.svg
  - /favicon.svg
  - /icon.svg
  - /integratewise-logo-official.png
  - /integratewise-logo.png
  - /integratewise-logomark-woven.svg
  - /llm.txt
  - /logo-iw-navy.svg
  - /logo-iw-white.svg
  - /manifest.json
  - /webflow-sitemap.xml

==========================================
SECTION 10: .cursor/ - CURSOR IDE CONFIG
==========================================

### .cursor/ Directory Structure:
	
	/plans
	/rules

### .cursor/ Files:
  - /.DS_Store
  - /mcp.json
  - /plans/env
  - /plans/rebuild_landing_pages_(emerald_green_base_+_workspace_layers)_6d41927c.plan.md
  - /rules/ai-context-no-hallucination.mdc
  - /rules/cursor-development.mdc
  - /rules/deployment-cloudflare.mdc
  - /rules/docs-no-multi-file-references.mdc
  - /rules/docs-no-suggestions-except-summary-of-work.mdc
  - /rules/event-queue-dlq.mdc
  - /rules/execution-flows-and-modules.mdc
  - /rules/hard-rules-execution.mdc
  - /rules/product-clarity-spine-moat.mdc
  - /rules/project-context.mdc
  - /rules/spine-ssot-wiring.mdc
  - /rules/supabase-postgres-best-practices.mdc
  - /rules/user-journey-copilot.mdc
  - /rules/workspace-hardening.mdc
  - /rules/workspace-view-model.mdc
  - /settings.json

==========================================
SECTION 11: .vscode/ - VS CODE CONFIG
==========================================

### .vscode/ Files:
  - /extensions.json
  - /launch.json
  - /mcp.json
  - /settings.json
  - /tasks.json

==========================================
SECTION 12: .github/ - GITHUB CONFIG
==========================================

### .github/ Directory Structure:
	
	/agents
	/workflows

### .github/ Files:
  - /agent.md
  - /agents/my-agent.agent.md
  - /workflows/ci.yml
  - /workflows/deploy-cloudflare.yml
  - /workflows/deploy-frontend.yml
  - /workflows/deploy-landing.yml
  - /workflows/deploy-workers.yml

==========================================
SECTION 13: migrations/ - LEGACY MIGRATIONS
==========================================

### migrations/ Directory Structure:
	
	/supabase-export

### migrations/ Files:
  - /20250106_ai_conversations.sql
  - /20260301_product_skus_and_billing.sql
  - /supabase-export/supabase_public_schema_data.sql

==========================================
SECTION 14: supabase/ - SUPABASE CONFIG
==========================================

### supabase/ Directory Structure:
	
	/.temp
	/migrations

### supabase/ Files:
  - /.DS_Store
  - /.gitignore
  - /.temp/cli-latest
  - /config.toml
  - /migrations/20260312100000_tenant_spine_config.sql
  - /migrations/20260312200000_adaptive_spine_12x11_full.sql
  - /migrations/20260313100000_cs_mulesoft_account_success_spine.sql
  - /migrations/20260313150000_create_triage_bot_schema.sql
  - /migrations/20260313200000_spine_account_account_master_detail.sql
  - /migrations/20260313300000_seed_integratewise_workspaces.sql
  - /migrations/20260314000000_triage_approval_status.sql
  - /migrations/20260316000000_spine_schema_registry_tenant_text.sql
  - /migrations/20260316120000_connectors_multi_org_workspace_key.sql

==========================================
SECTION 15: vitest-stubs/ - TEST STUBS
==========================================

### vitest-stubs/ Files:
  - /cloudflare-workers.ts

==========================================
SECTION 16: STATISTICS SUMMARY
==========================================

## File Count by Extension:

### TypeScript/TSX Files:
  Total:  3948

### JavaScript/JSX Files:
  Total:  2655

### JSON Files:
  Total:  610

### Markdown Files:
  Total:  274

### SQL Files:
  Total:  155

### YAML/YML Files:
  Total:  14

### CSS/SCSS Files:
  Total:  3

### HTML Files:
  Total:  4

### TOML Files:
  Total:  28

## Directory Count:
  Total Directories:  2040

## Total Files (all types):
  Total Files:  10405

==========================================
END OF REPOSITORY MAP
==========================================
