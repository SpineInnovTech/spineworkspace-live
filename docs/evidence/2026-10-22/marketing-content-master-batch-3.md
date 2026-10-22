# Marketing content-master rebuild — Batch 3 (Solutions, Compare, Demo)

**Task:** Task 3 of 4 — Solution pages (with each domain's own Workbench view), Compare and Demo of the SpineWorkspace product site (`apps/marketing`).
**Date:** 2026-10-22
**Trace:** SPINE-UI
**Scope:** `apps/marketing` only, plus `docs/CHANGELOG.md` and `docs/evidence/` as the commit convention requires. No other package was modified. `apps/web` and `packages/*` were read only.
**Controlling copy source:** *SpineWorkspace Product Website Content Master — Refined (22 Oct 2026)* (`362682a208c94463882809494527c970_SpineWorkspace-Product-Website-Content-Master-Refined__1_.md`). Visitor copy is verbatim; section 26 is binding publishing guidance, not visitor copy. Brand **SpineWorkspace** (one word); company **Spine InnovTech**.
**Redaction:** No tokens, credentials, customer identifiers, host names or raw infra config appear below. Screenshots are of the fictional/illustrative product site only. No absolute machine paths beyond the worktree root the task fixed.

---

## 1. Branch and base

| Field | Value |
| --- | --- |
| Working branch | `feat/marketing-content-master-refined` |
| Base (built on task 2 head) | `f5667fd0b` (`feat(marketing): build product pages to refined content master (batch 2)`) |
| Worktree | `/Users/nirmal/Documents/GitHub/spineworkspace-live-wt-content-master` (separate from the main checkout, which was left untouched) |
| Commit SHA(s) | _recorded in this file in the same commit; see `git log` for `feat/marketing-content-master-refined`_ |

`git fetch` + `git status` at start: branch up to date with origin, working tree clean, head `f5667fd0b`. No branch created, no branch-guard pre-branch run (branch rule already settled by task 1).

## 2. Pages built (full bodies, copy verbatim)

Task 1/2's thin master-hero pages were replaced with full section bodies. Each page keeps its hero, CTAs and metadata from `ROUTE_HERO` (task 1) and renders through the shared `PageHero` + `ProductFrame`, with a trailing `ClaimNote`.

| Route | Master section | Notable structure |
| --- | --- | --- |
| `/solutions` | 10 | Initial-focus cards (Account Success, Technical Account Success) + evaluate cards (Sales, Finance, Operations) + closing CTA |
| `/solutions/account-success` | 11 | Prepare prose, **domain Workbench view**, 4 workflow cards, "what to establish" point grid, closing line |
| `/solutions/technical-account-success` | 12 | Boundaries prose, **domain Workbench view**, 4 workflow cards, explicit-scope prose |
| `/solutions/sales` | 13 | Questions, **domain Workbench view**, focused-evaluation prose, **visible availability note** (no badge) |
| `/solutions/finance` | 14 | Questions, **domain Workbench view**, focused-evaluation prose, **visible availability note** (no badge) |
| `/solutions/operations` | 15 | Questions, **domain Workbench view**, focused-evaluation prose, **visible availability note** (no badge) |
| `/compare` | 16 | "Ask what each layer contributes" 3-column matrix (styled grid) + evaluate-the-complete-work |
| `/demo` | 17 | Visible "Illustrative example · Fictional account scenario", 5 numbered scenes, the Account Success view (scene 02), the Twin example-response card with review state, closing line |

### New / changed source files

- `apps/marketing/components/solution-workbench-preview.tsx` — the shared, domain-aware Workbench preview (client component).
- `apps/marketing/lib/solution-domain-views.ts` — pure resolver mapping each solution domain to its real view labels (testable, no React).
- `apps/marketing/lib/solution-domain-views.test.ts` — guards that the preview view labels equal the repo descriptors.
- `apps/marketing/components/pages/solutions-overview-page.tsx`, `account-success-page.tsx`, `technical-account-success-page.tsx`, `evaluation-workflow-page.tsx` (Sales/Finance/Operations), `compare-page.tsx`, `demo-page.tsx` — the 8 full page bodies.
- `apps/marketing/app/**/page.tsx` — the 8 routes now render their full body component; metadata blocks unchanged.
- `apps/marketing/components/workspace-marketing.css` — preview view rail, neutral KPI strip, column-header record table, compare grid, availability note, demo Twin card, mobile stacking.

## 3. The domain Workbench view — source mapping and view lists

One shared preview is reused by all five solution pages (and `/demo`). It reproduces the homepage preview shape: the fixed **Sidebar IA v3** (Home · Recents · Personal · Communications · **My Work** [active, with My Team / Organization] · **My Twin** [full destination] · Platform · Admin · Profile) and the **eight fixed modes** (Workbench · Table · Canvas · Documents · Graph · Analytics · Automations · Twin). The domain-specific part is the **view list** and the **content shape**.

**View-list source rule:** only `shared`/`existing` views are shown; `proposed`/`planned`/`blocked` are excluded (`workbook-view-catalog.ts`). Labels and order are exactly as the source lists them.

| Solution page | Source | Projection / list | View labels surfaced (in order) |
| --- | --- | --- | --- |
| Account Success | `packages/workbench-config/src/workbook-view-catalog.ts` (`workbookViewsForProjection`, `WORKBOOK_DOMAIN_PROJECTIONS`) | `customer_success` → `account-success` | All Work, CS Today, CSM Accounts Hub, CS Accounts, Account 360, CS Account Detail, Account Master, Account Health, At Risk, Account Team, CS Contacts, CS Meetings, Engagement Log, CS Decision Log, Success Plans, Initiatives, Strategic Objectives, Stakeholder Outcomes, Value Streams, Risk Register, Business Context, Insights, Company Growth (23) |
| Technical Account Success | `apps/web/components/l1/technical-account-success/` (`tac-views.tsx`, `index.ts`) + `apps/web/components/l1/domain-route-manifest.ts` `LEGACY_DOMAIN_ROUTES["technical-account-success"]` | **not a Workbook catalog domain** | All Work, Dashboard, Accounts, Integration health, Escalations (5) |
| Sales | `workbook-view-catalog.ts` | `sales` → `sales` | All Work, Sales Today, Pipeline, Accounts, Contacts, Opportunities, Deals, Forecast, Meetings, Activities, Territory, Account Plans, Stakeholders, Risks, Business Context (15) |
| Finance | `workbook-view-catalog.ts` | `finance` → `finance` | All Work, Banking & Cash, Budgets, Compliance, Dashboard, Expenses, Forecasting, Investments, Invoice Approvals, Invoices, Payroll, Reports, Revenue, Subscriptions, Tax (15) |
| Operations | `workbook-view-catalog.ts` | `operations` → `operations` | All Work, Dashboard, BizOps Today, Business Intelligence, CEO, CIO / CTO, Cockpit, COO, Data Sources, Founder Ops, Governance, Human Resources, Integrations, IQ Hub, Knowledge Management, Legal Compliance, Metrics, Operations Center, Partnerships, Product Views, Strategic Hub, Strategy & Leadership, Command Center, Sales Hub, CRM, Accounts, Clients, Tasks, Calendar, Documents, Workflows, Analytics (32) |

**Technical Account Success note (per the brief — "it may not be a catalog domain").** Confirmed: `WORKBOOK_DOMAIN_PROJECTIONS` has no `technical_account_success` key, and `domain-workbenches.ts` maps the TAS surface to role `technology`. The authoritative view list is TAS's own L1 surface (`apps/web/components/l1/technical-account-success/tac-views.tsx` → `TacAccountsView`, `TacIntegrationHealthView`, `TacEscalationsView`) together with `domain-route-manifest.ts` `LEGACY_DOMAIN_ROUTES["technical-account-success"] = ["dashboard","accounts","integration-health","escalations"]`. Because `apps/marketing` must not import from `apps/web`, these labels are mirrored in `lib/solution-domain-views.ts` and cited here; a unit test asserts the mirror.

**Content shape (abstract only).** The content area mirrors each domain's L1 view shape following the repo's zero-fixture canon (`apps/web/components/l1/shared/domain-view-presets.ts`): a neutral KPI strip (four metric labels, value `—`) and a column-header record table with abstract placeholder rows ("Records populate from permitted context."). **No L1 fixture data is copied** — no company names, people, numbers or metrics (the `csm-data.ts` / `tac-data.ts` fixtures were read only to learn the layout shape, never reproduced). Each mode tab (Table, Canvas, Documents, Graph, Analytics, Automations, Twin) renders an abstract shape. The whole preview is labelled **"Illustrative view"** and "Illustrative interface · no live data".

The pre-existing `components/domain-workbench-preview.tsx` was deliberately NOT used: it carries fabricated company names, dollar figures and metrics and two-word "Spine Workspace" — a clean abstract preview was written instead.

## 4. Verification — real results

| Check | Command | Result |
| --- | --- | --- |
| Contracts build (prereq) | `pnpm --filter @spineworkspace/contracts build` | **Build success**, exit 0 (known build-order gap — `--frozen-lockfile` install does not run workspace library builds). |
| Typecheck | `pnpm --filter @spineworkspace/marketing typecheck` (`tsc --noEmit`) | **Clean, exit 0, 0 errors.** |
| Unit/middleware tests | `pnpm --filter @spineworkspace/marketing test` | **74/74 pass across 11 files** (prior 67 + new `lib/solution-domain-views.test.ts` 7). |
| Descriptor-match test | `lib/solution-domain-views.test.ts` | **7/7 pass** — each catalog domain's labels equal its shared/existing Workbook views in order; TAS equals its mirrored L1 list; no proposed/planned/blocked surfaced. |
| `next build` | — | **Deferred.** Host memory tight (~2.8 GB free, posture TIGHT, kernel memory-pressure WARN). Per the brief, build is deferred when memory does not allow; task 4 runs the full build / Cloudflare gate. Verification used the webpack dev server (same compiler path as `next build --webpack`). |
| Dev server | `next dev -p 5058 -H 127.0.0.1 --webpack` | Ready; `/` 200 under `Host: spineworkspace.com`. |
| 8 built routes | `curl -H 'Host: spineworkspace.com'` | **8/8 → 200.** |
| All 28 routes | `curl -H 'Host: spineworkspace.com'` each route | **28/28 → 200** (fail=0). |
| One H1 per page | count `<h1` on each of the 8 built pages | **1 each** (fail=0). |
| Domain view labels present | grep each page | Account Success "Account 360" ✓; TAS "Integration health" ✓; Sales "Pipeline" ✓; Finance "Invoice Approvals" ✓; Operations "Operations Center" ✓. |
| Availability notes | grep Sales/Finance/Operations | "Availability note" present **once each**, as visible body copy (no badge). |
| Demo label | grep `/demo` | "Illustrative example · Fictional account scenario" present (beside intro, before workflow); Twin example response verbatim present; "Illustrative view" preview label present. |
| Brand sanity | grep `Spine Workspace` on the 8 pages | **0 two-word occurrences** (one-word brand throughout). |
| No fabricated fixtures | grep `Acme\|Globex\|Starlight\|N / 100\|99.9x%\|$Nk/$Nm` on the 8 pages | **0 on every page.** |
| Homepage preview intact | grep `/` | hero H1 + storyboard/"Illustrative view" present, 200. |
| `git diff --check` | `git diff --check` | **Clean** (no whitespace/conflict markers). |
| First-line scan | head -1 of each changed `.ts`/`.tsx` | **No injected tokens** (external file-mutation guard); all first lines are ordinary imports or `"use client"`. |

### 4.1 The 28-route table (dev server, `Host: spineworkspace.com`)

All returned **200** (fail=0): `/`, `/how-it-works`, `/platform`, `/platform/fabric`, `/platform/workbench`, `/platform/twin`, `/platform/runtime`, `/platform/spine-network`, `/connections`, `/solutions`, `/solutions/account-success`, `/solutions/technical-account-success`, `/solutions/sales`, `/solutions/finance`, `/solutions/operations`, `/compare`, `/demo`, `/pricing`, `/security`, `/faq`, `/why`, `/insights`, `/insights/account-review`, `/insights/technical-escalation`, `/insights/continuity-handoff`, `/get-started`, `/contact`, `/thank-you`.

### 4.2 Playwright screenshots (installed Google Chrome, host-resolver-rules MAP)

`spineworkspace.com → 127.0.0.1` mapped so the real `Host` header is sent. All loads status 200, one `<h1>` each.

- `docs/evidence/2026-10-22/screenshots/solutions-desktop-1440.png`
- `docs/evidence/2026-10-22/screenshots/solutions-account-success-desktop-1440.png`
- `docs/evidence/2026-10-22/screenshots/solutions-account-success-mobile-390.png`
- `docs/evidence/2026-10-22/screenshots/solutions-technical-account-success-desktop-1440.png`
- `docs/evidence/2026-10-22/screenshots/solutions-sales-desktop-1440.png`
- `docs/evidence/2026-10-22/screenshots/solutions-finance-desktop-1440.png`
- `docs/evidence/2026-10-22/screenshots/solutions-finance-mobile-390.png`
- `docs/evidence/2026-10-22/screenshots/solutions-operations-desktop-1440.png`
- `docs/evidence/2026-10-22/screenshots/demo-desktop-1440.png`

Visual QA confirmed: light-blue/navy/white glass theme, Plus Jakarta Sans, official logo in header, one-word brand, the domain Workbench preview rendering the real view rail + abstract KPI/record shape + Twin "awaiting approval" card, the "Illustrative view" labels, the demo fictional-scenario label and Twin example-response card, mobile layouts stack cleanly.

## 5. Governance / no-fabrication adherence (section 26.F / 26.E)

- No fabricated metrics, logos, prices, certifications, availability or "single source of truth" wording introduced.
- Sales/Finance/Operations availability notes are visible body copy; **no general-availability badge** (§26.E).
- The domain previews show only shared/existing views; proposed/planned/blocked views are excluded. No L1 fixture data copied.
- `/demo` keeps "Illustrative example · Fictional account scenario" visible beside the intro before the workflow (§26.F), reuses the real Account Success view, and keeps Twin preparation + human-review state legible.
- Design system kept: light blue / navy / white glass, Plus Jakarta Sans, existing logo and homepage preview chrome.

## 6. Open risks / follow-ups

- **`next build` not run** (host memory ~2.8 GB, posture TIGHT). Task 4 must run `next build` / the Cloudflare build gate before the PR.
- **`/insights/*`** remain thin master-hero pages — their deeper bodies (sections 22A–22C) are task 4 if a fuller treatment is wanted; the three articles already carry their hero + intro.
- **Technical Account Success label mirror:** `lib/solution-domain-views.ts` mirrors the TAS L1 list from `apps/web` (which cannot be imported from `apps/marketing`). The `lib/solution-domain-views.test.ts` guards the catalog domains against drift automatically; the TAS mirror is asserted against its known labels but would not auto-detect a future rename in `apps/web`.
- **Pre-existing workspace build-order gap:** `@spineworkspace/contracts` must be built before typecheck resolves `packages/workbench-config`. Not a marketing change; built locally for this verification.
- **No PR, no deploy** in this batch (task 4 opens the PR).
