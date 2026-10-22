# TAS Workbench — vendor-neutral Accounts Intelligence alignment

- **Date:** 2026-10-22
- **Branch:** `feat/tas-views-accounts-intelligence`
- **Base:** `origin/dev` (`66d1fac62`)
- **Worktree:** isolated, detached from `origin/dev`
- **Decision record:** `docs/canonical/adr/ADR-2026-10-22-01-technical-account-success-accounts-intelligence.md`
- **Pairs with:** the marketing-site PR from `feat/marketing-content-master-refined`, whose TAS tiles list this same 18-view set.

## What changed

The Technical Account Success (TAS) Workbench now presents the **vendor-neutral
Accounts Intelligence model** — the same account-hub view structure the
Customer Success / Account Success surface uses — instead of a MuleSoft-shaped
Technical Account view. The 15 Accounts Intelligence views reuse the
account-success L1 view components through the authorized projection path
(`useWorkspaceEntities`), applied with a Technical Account lens: not copied,
rendered with honest empty states, never fabricated or sample data. No
MuleSoft / Anypoint wording appears on any TAS surface.

"Integration health" is renamed to **Platform Health**; the legacy
`integration-health` route id is kept as an alias resolving to the Platform
Health view so old links keep working. The IA shared-shell Platform
sub-heading is corrected from "Capability & AI Infra" to the full
"Capability & AI Infrastructure".

## Mapping — Accounts Intelligence source table → generic view → component

| # | Source table (Accounts Intelligence) | TAS view (label / id) | Component (authorized projection path) | Status |
|---|---|---|---|---|
| 1 | Account hub summary | Dashboard / `dashboard` | `technical-account-success/tac-workbench` → `TechnicalAccountWorkbench` | existing (kept) |
| 2 | Account_Master (list) | Accounts / `accounts` | `technical-account-success/tac-views` → `TacAccountsView` | existing (kept) |
| 3 | Account_Master | Account Master / `account-master` | account-success `AccountMasterView` | reused |
| 4 | People_Team | Account Team / `account-team` | account-success `AccountTeamView` | reused |
| 5 | Business_Context | Business Context / `business-context` | account-success `BusinessContextView` | reused |
| 6 | Strategic_Objectives | Strategic Objectives / `strategic-objectives` | account-success `StrategicObjectivesView` | reused |
| 7 | MuleSoft_Capabilities (made generic) | Capability Assessment / `capability-assessment` | account-success `CapabilitiesView` | reused, vendor-neutral |
| 8 | Value_Streams | Value Streams / `value-streams` | account-success `ValueStreamsView` | reused |
| 9 | API_Portfolio | API Portfolio / `api-portfolio` | account-success `ApiPortfolioView` | reused |
| 10 | Platform_Health_Metrics | Platform Health / `platform-health` | account-success `PlatformHealthView` | reused; rename of "Integration health", old route aliased |
| 11 | Initiatives | Initiatives / `initiatives` | account-success `InitiativesView` | reused |
| 12 | Technical_Debt & Risk_Register | Technical Debt & Risk Register / `risk-register` | account-success `RiskRegisterView` | reused |
| 13 | (existing escalations) | Escalations / `escalations` | `technical-account-success/tac-views` → `TacEscalationsView` | existing (kept) |
| 14 | Stakeholder_Outcomes | Stakeholder Outcomes / `stakeholder-outcomes` | account-success `StakeholderOutcomesView` | reused |
| 15 | Engagement_Log | Engagement Log / `engagement-log` | account-success `EngagementLogView` | reused |
| 16 | Success_Plan_Tracker | Success Plans / `success-plans` | account-success `SuccessPlansView` | reused |
| 17 | Task_Manager | Tasks / `tasks` | account-success `TaskManagerView` | reused |
| 18 | Generated_Insights | Insights / `insights` | account-success `InsightsView` | reused |

"All Work" stays the shared Base-Work entry, as for other teams.

Sample data from the uploaded MuleSoft reference (Acme, Mercedes, Gard, named
people, numbers) was used for **view structure only** and never copied.

## Files changed

- `apps/web/lib/projection-registry/work/technical-account-success.ts` — 18-view manifest, vendor-neutral.
- `apps/web/components/l1/domain-route-manifest.ts` — 18 routes + `integration-health` legacy alias.
- `apps/web/components/l1/domain-view-runtime-registry.tsx` — bind 18 views to components (reuse account-success L1).
- `apps/web/components/l1/domain-view-runtime-index.ts` — TAS L1 view keys = 18; stale aliases replaced with `integration-health → platform-health`.
- `apps/web/components/l1/domain-view-registry.tsx` — TAS registry entries = 18 views, target labels/order.
- `apps/web/components/l1/technical-account-success/tac-views.tsx` — relabel the TAS view heading to "Platform Health".
- `apps/web/components/shell/ia-sidebar.tsx` — Platform sub-heading "Capability & AI Infrastructure".
- `apps/web/lib/projection-registry/view-bindings.ts` — TAS view dispositions: 15 `preserve` + 9 catalog `defer`.
- `apps/web/lib/projection-registry/donor-runtime.test.tsx` — update TAS disposition audit to the new reality.
- `apps/web/lib/__tests__/binding-coverage.test.ts` — register `capability-assessment` as bound.
- `packages/workbench-config/src/work-packages.ts` — TAS kept as relocation home for `platform-health` (stays in Work menu).

## Branch guard

`scripts/branch-guard.sh pre-branch` failed only on the conductor-accepted
reasons; re-run with `BRANCH_GUARD_FORCE=1` (user authorized parallel work):

- `dev is BEHIND main` — merge-only, `origin/main..origin/dev` = 0 commits, 0 file diff.
- open PRs — only dependabot `#644`.
- unmerged feature branch — only `feat/marketing-content-master-refined` (the paired website task).

No other reasons surfaced (confirmed by running the guard forced so every check completed).

## Tests — real results

| Check | Command | Result |
|---|---|---|
| workbench-config unit | `pnpm --filter ./packages/workbench-config exec vitest run` | 103/103 pass (9 files) |
| apps/web TAS suites | `pnpm --filter ./apps/web exec vitest run <donor-runtime, completion, binding-coverage, ia-sidebar-blueprint, relocation-redirect, domain-views-projection-bindings>` | 902/902 pass (6 files) |
| workbench-config typecheck | `pnpm --filter ./packages/workbench-config exec tsc --noEmit` | clean (after building `@spineworkspace/contracts` dist) |
| apps/web typecheck | `pnpm --filter ./apps/web exec tsc --noEmit` | 0 errors |
| architecture boundaries | `node scripts/check-architecture-boundaries.mjs` | 11/11 pass |
| whitespace / injected tokens | `git diff --check` + changed-file first-line scan | clean |

## Not run

- **Dev-server render screenshots (1440 / 390):** not captured. Host memory was
  tight (~2.7 GB free) with a parallel website build running; standing up
  `next dev` + mock gateway + onboarding cookie under that pressure was an OOM
  risk. The sidebar heading change is exercised by `ia-sidebar-blueprint.test.tsx`
  (jsdom render), and every view binding/route is exercised by the vitest
  suites above. Real-auth-only was respected — no demo or self-signed auth path
  was introduced or used.

## Boundary

No schema, migration, connector, auth, or deployment change. `workbook-view-catalog.ts`
and generated artifacts were not touched and no regeneration was run. No merge,
no deploy. Vercel/Netlify PR checks fail for outside-account reasons.

## Trace

SPINE-UI, SPINE-PROJ, SPINE-DOC.

## Pull request

- **PR #657 (non-draft, into `dev`):** https://github.com/SpineInnovTech/spineworkspace-live/pull/657
- Status: open. Not merged, not deployed. Pairs with the marketing-site PR from `feat/marketing-content-master-refined`.
- Vercel/Netlify PR checks fail for outside-account reasons.
