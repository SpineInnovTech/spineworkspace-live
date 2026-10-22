# Marketing content-master rebuild — Batch 4 (trust + resource pages, forms, full-site QA, PR)

**Task:** Task 4 of 4 — Pricing, Security, FAQ, Why, Insights (+3 articles), forms review, full-site QA, and the single PR into `dev` for the SpineWorkspace product site (`apps/marketing`).
**Date:** 2026-10-22
**Trace:** SPINE-UI
**Scope:** `apps/marketing` only, plus `docs/CHANGELOG.md` and `docs/evidence/`. No other package modified. `apps/web` and `packages/*` were read-only.
**Controlling copy source:** *SpineWorkspace Product Website Content Master — Refined (22 Oct 2026)* (`362682a208c94463882809494527c970_…`). Visitor copy is verbatim; section 26 is binding publishing guidance, not visitor copy. Brand **SpineWorkspace** (one word); company **Spine InnovTech**.
**Redaction:** No tokens, credentials, customer identifiers, host names or raw infra config appear below. Screenshots are of the fictional/illustrative product site only. No absolute machine paths beyond the worktree root the task fixed.

---

## 1. Branch and base

| Field | Value |
| --- | --- |
| Working branch | `feat/marketing-content-master-refined` |
| Base (built on task 3 head) | `33bcdb54b` (`feat(marketing): build solutions, compare + demo to refined content master (batch 3)`) |
| `origin/dev` at start | `66d1fac62` — unchanged from the task-1 base; branch 3 ahead, 0 behind. No `origin/dev` merge needed. |
| Worktree | `/Users/nirmal/Documents/GitHub/spineworkspace-live-wt-content-master` (separate from the main checkout, which was left untouched — it sits on `main` with ~416 staged files from another agent that are not ours). |
| Commit SHA | _recorded in this file in the same commit; see `git log`._ |
| PR | https://github.com/SpineInnovTech/spineworkspace-live/pull/656 (#656, non-draft, into dev) |

`git fetch` + `git status` at start: branch up to date with origin, working tree clean, head `33bcdb54b`. No branch created; no branch-guard pre-branch run (branch rule settled by task 1).

## 2. Pages built (full bodies, copy verbatim)

Task 1–3's thin master-hero pages were replaced with full section bodies. Each page keeps its hero, CTAs and metadata from `ROUTE_HERO` (task 1), renders through the shared `PageHero` + `ProductFrame`, and closes with `ClaimNote`.

| Route | Master section | Notable structure |
| --- | --- | --- |
| `/pricing` | 18 | Scope-the-work cards (responsibility/people/environment/evidence) + commercial-terms section. **No price table / calculator** (§26.D); the old `PricingCalculator` is not rendered. |
| `/security` | 19 | Six boundary cards + "Evaluate the details that apply to you" (with the explicit limits sentence) + **"Reporting a concern"** (Security report via the contact form). |
| `/faq` | 20 | 16 Q&A in the existing `ws-faq` accessible `<details>` accordion. |
| `/why` | 21 | Founder experience ("the experience behind the idea") + "Built by Spine InnovTech". The **$8M story appears only here**, framed as founder experience, with a visible note that it is not a SpineWorkspace customer result (§26.B). |
| `/insights` | 22 | Three featured-perspective cards (category + CTA, no invented dates/authors/read times) + "The thinking behind the product" → corporate. |
| `/insights/account-review` | 22A | Shared `InsightArticle` renderer: category + byline SpineWorkspace, headed sections, closing line, CTA. |
| `/insights/technical-escalation` | 22B | Same renderer. |
| `/insights/continuity-handoff` | 22C | Same renderer. |

New source: `components/pages/{pricing-page,security-page,faq-page,why-page,insights-overview-page,insight-article,account-review-insight-page,technical-escalation-insight-page,continuity-handoff-insight-page}.tsx`; the eight routes render their full body.

## 3. Forms review (sections 23–26.G)

- **Query preselection (26.G).** Added `components/inquiry-form.tsx` (client), used by `/get-started` (evaluation) and `/contact` (contact), each wrapped in `<Suspense>` for `useSearchParams`. An incoming `?workflow=` / `?topic=` value **preselects** the matching option but the control stays **editable**; an **unsupported value falls back** to the ordinary form with nothing preselected and no scope change. Mapping per 26.G: `workflow=account-success|technical-account-success` → Account Success / Technical Account Success on Get started; `topic=demo→Product walkthrough`, `workflow→Workflow fit`, `sales|finance|operations→Workflow fit` with the domain indicated in the message, `architecture`, `connections→Connections & hosts`, `pricing`, `security→Security & governance`, `security-report→Security report`, `design-partner→Design partner`.
- **Forms never fake success + no invented address (26.G / 26.K).** The previous forms posted to `action="mailto:hello@spineworkspace.com"`. That address has **no independent source** in the repo or canon — the only occurrences were the two task-1 forms themselves (circular) and a legacy error-log transcript (`docs/web-legacy/internal/status/session-ses_185a.md`, not canon). Per "any mailto/contact address must already exist in the repo or canon or be removed; never invent one", the mailto was **removed**. The form now does not post to a fabricated endpoint and never shows `/thank-you` as proof; on submit it shows an honest, visible notice (`role="status"`, aria-live) that online submission is not active yet and points to the Spine InnovTech corporate contact channel. `/thank-you` stays `noindex` and is reachable only after a real accepted submission once one exists.
- **CTAs** already carry the master's `?topic=`/`?workflow=` query values (task 1), so preselection is exercised end to end.

## 4. robots + sitemap (26.H)

- **`app/robots.ts`:** `/get-started` is now **crawlable** — removed from `disallow`. Disallow is only `/thank-you` plus the app/auth paths `/login`, `/signup`, `/workspace/`.
- **`lib/product-paths.ts` `productSitemapPaths()`:** now excludes **only** `/thank-you`; `/get-started` is included (it is a crawlable product page). Verified live: `robots.txt` disallows `/thank-you` + app/auth only; `sitemap.xml` contains `get-started` and omits `thank-you`.

## 5. Solutions pages → BENTO GRID (added scope, 22 Oct 18:10 + 18:22)

The five solution-page Workbench previews were changed from the full sidebar + long view rail + record table to a **bento grid of each team's key Workbench views**.

- **Source integrity.** The IA workbook's `L1 Existing` sheet is identical (ids, labels, order) to `packages/workbench-config/src/workbook-view-catalog.ts`; the four catalog teams keep reading their shared/existing views from `@spineworkspace/workbench-config` through `lib/solution-domain-views.ts`. The `Experience Matrix` and `Coverage Summary` sheets were checked and mark **no per-view "primary" flag** (Experience Matrix lists Canvas/Context/Twin/OODA dimensions; Coverage Summary gives counts), so tiles were chosen to cover distinct jobs, in catalog order, never "All Work".
- **Grid rules met.** 6 tiles per team; one larger **main** tile; a trailing **"+N more views"** tile where N is the real remaining count (team views excluding the workspace-wide "All Work"). Each tile shows the exact view name + one abstract placeholder shape (no records, names, numbers or metrics). The grid keeps the **"Illustrative view"** label. Real bento at ≥960px (varied tile sizes; main spans 2×2), two columns from ~560px, single column below; motion is covered by the site's existing `prefers-reduced-motion` global cap (the art is static anyway).
- **Tile picks per team** (catalog order; main in **bold**):
  - **Account Success** (+16): CS Today, CSM Accounts Hub, **Account 360**, Account Health, CS Decision Log, Success Plans.
  - **Sales** (+8): Sales Today, **Pipeline**, Accounts, Forecast, Account Plans, Risks.
  - **Finance** (+8): Budgets, Compliance, Dashboard, **Invoice Approvals**, Reports, Revenue.
  - **Operations** (+25): BizOps Today, Governance, Metrics, **Operations Center**, Workflows, Analytics.
  - **Technical Account Success** (+12): **Dashboard**, Capability Assessment, API Portfolio, Platform Health, Technical Debt & Risk Register, Escalations.
- **Technical Account Success view source (22 Oct 18:22).** TAS is not a Workbook catalog domain. Its L1 list is now the **18-view, vendor-neutral** list from the user's Accounts Intelligence specification (`74ad9419b57646418c50fd0a99ddb352_Accounts_Intelligence_1_.md`), aligned with the repo's vendor-neutral model `packages/spine-schema/src/account-intelligence.ts`: Dashboard, Accounts, Account Master, Account Team, Business Context, Strategic Objectives, Capability Assessment, Value Streams, API Portfolio, Platform Health, Initiatives, Technical Debt & Risk Register, Escalations, Stakeholder Outcomes, Engagement Log, Success Plans, Tasks, Insights. **No MuleSoft wording and no sample data** (account/person names, numbers) from that file are reproduced. These TAS tiles pair with the parallel **app-side PR from `feat/tas-views-accounts-intelligence` (task 5)**, which adds the same views to `apps/web`; this change touches `apps/marketing` only.
- `/demo` keeps its scenes but its embedded Account Success view now shows the same **6-view** bento (+16), not the full 23.
- `components/domain-workbench-preview.tsx` (orphaned, 0 importers, carried fabricated company names/figures and two-word brand) was **deleted**.
- `lib/solution-domain-views.test.ts` updated: the TAS mirror equals the 18-view list; every bento tile is a real shared/existing catalog view (TAS: a real mirror view) in catalog order, never "All Work"; exactly one main tile per team; "+N more" equals the real remainder (Account Success +16, Sales +8, Finance +8, Operations +25, TAS +12).

## 6. Full-site QA — real results

| Check | Command | Result |
| --- | --- | --- |
| Contracts build (prereq) | `pnpm --filter @spineworkspace/contracts build` | **Build success**, exit 0 (known build-order gap — `--frozen-lockfile` install does not run workspace library builds). |
| Typecheck | `pnpm --filter @spineworkspace/marketing typecheck` | **Clean, exit 0, 0 errors.** |
| Unit/middleware tests | `pnpm --filter @spineworkspace/marketing test` | **82/82 pass across 11 files** (prior 74 + the enlarged `lib/solution-domain-views.test.ts` now 15 tests: full lists, bento tiles in catalog order, counts, main-tile, remainder). |
| **`next build`** | `next build --webpack` (`NODE_OPTIONS=--max-old-space-size=2048`) | **RAN and succeeded, exit 0**, despite tight host memory (~3.0 GB free, posture TIGHT, kernel memory-pressure WARN). All 33 route entries compiled (28 product routes + `_not-found`, `[...slug]`, `icon.svg`, `robots.txt`, `sitemap.xml`); the new pages and both forms prerender as static (`○`). The only warnings are pre-existing Next.js Edge-runtime warnings from Next internals (`dynamic-rendering.js` `process.cwd`), not from `apps/marketing` code. |
| Dev server | `next dev -p 5059 -H 127.0.0.1 --webpack` | Ready; `/` 200 under `Host: spineworkspace.com`. |
| All 28 routes | `curl -H 'Host: spineworkspace.com'` each | **28/28 → 200** (fail=0). |
| One H1 per page | count `<h1` on each of the 28 pages | **1 each** (fail=0). |
| Retired routes | `curl` sample retired paths | **308** to targets: `/product`→`/platform`, `/story`→`/why`, `/features`→`/platform`, `/use-cases`→`/solutions`, `/marketplace`→`/platform/spine-network`, `/solutions/revenue`→`/solutions/sales`. |
| Unknown path | `/this-does-not-exist`, `/solutions/manufacturing` | **404** (real not-found). |
| robots.txt | `curl /robots.txt` | Disallows `/thank-you`, `/login`, `/signup`, `/workspace/` only; `/get-started` crawlable. |
| sitemap.xml | `curl /sitemap.xml` | Contains `get-started`; omits `thank-you`. |
| Two-word brand | grep all 28 rendered pages | **0** "Spine Workspace" occurrences. |
| Forbidden phrases | grep all 28 pages (`single source of truth`, `99.9%`, `guaranteed uptime`, `SOC 2`, `ISO 27001`, `certified`) | **0**. |
| Fixture names | grep all 28 pages (`Acme`, `Globex`, `Starlight`) | **0** (see §7 — the homepage leak was fixed). |
| Fake $/% figures | strip tags, grep visible prose on the 8 new pages | **0** (the only `$` prose is the `$8 million` founder story on `/why`, which §26.B permits; the raw `$NNN` tokens a naive grep saw were CSS/dev-chunk artifacts, not visible text). |
| TAS bento | grep `/solutions/technical-account-success` | 6 tiles (Dashboard, Capability Assessment, API Portfolio, Platform Health, Technical Debt & Risk Register, Escalations) + "+12 more views"; no "All Work" tile; 0 MuleSoft/sample data. |
| `git diff --check` | `git diff --check` | **Clean** (no whitespace/conflict markers). |
| First-line scan | head -1 of each changed `.ts`/`.tsx` | **No injected tokens** (external file-mutation guard); all first lines are ordinary imports or `"use client"`. |

### 6.1 Homepage preview fix (fabricated data on a scored route)

The 28-route grep found fabricated data on the apex `/` homepage preview (`components/workbench/workbench-hero-preview.tsx`, imported by `product-home.tsx`): "Acme Corporation", "Acme Renewal Contract", `spine.account:acme`; a hardcoded provider catalog ("ChatGPT, Claude and Cursor" — forbidden by §26.C); and dead CTA links to retired routes (`/product/workbench#…`, `/connect/hosts`). Because the page is imported and live, it was fixed in place (not deleted): the anchor/record fixtures became abstract placeholders ("Account in context", "Renewal agreement record", `spine.account`), the provider names became "compatible AI hosts and the web shell", and the dead hrefs were repointed to `/platform/workbench` and `/platform/spine-network`. Re-grep: **0 Acme, 0 provider catalog, 0 two-word brand** across all 28 pages.

### 6.2 Playwright screenshots (installed Google Chrome, host-resolver-rules MAP)

`spineworkspace.com → 127.0.0.1` mapped so the real `Host` header is sent. All loads status 200, one `<h1>` each.

- Trust/resource pages at 1440 and 390: `pricing-*`, `security-*`, `why-*`, `insights-*`, `get-started-*`.
- Solution bentos at 1440 and 390: `solutions-account-success-bento-*`, `solutions-sales-bento-*`, `solutions-technical-account-success-bento-*` (the two the added scope asks for, plus TAS to show the Accounts-Intelligence list).

All under `docs/evidence/2026-10-22/screenshots/`.

## 7. Governance / no-fabrication adherence (section 26.F / 26.B / 26.C)

- No fabricated metrics, logos, prices, certifications, availability or "single source of truth" wording introduced; the homepage preview leak (§6.1) was removed.
- `/why` keeps the $8M story as founder experience only, with an explicit not-a-customer-result note.
- Forms never fake success and post to no invented destination (§3).
- Bento tiles show only real catalog/mirror views with abstract placeholder art; no L1 fixture data copied; "Illustrative view" kept.
- Design system kept: light blue / navy / white glass, Plus Jakarta Sans, official logo.

## 8. Branch guard, PR, CI

- `origin/dev` was still `66d1fac62` at PR time (no new promotion into dev), so no `origin/dev` merge into the branch was needed.
- `scripts/branch-guard.sh check-pr dev`: failed with exactly "dev is BEHIND main" (origin/dev 66d1fac62 is 5 promotion merge commits behind origin/main 8cba241d1, 0 file difference). Per the goal go-ahead, re-ran with BRANCH_GUARD_FORCE=1 -> passes ("dev contains main (8cba241d1)", "lane valid: feat/marketing-content-master-refined -> dev"). This single accepted failure is the only one; no other guard failure. Override recorded here and in the PR body.
- PR check status: Netlify "Header rules/Pages changed/Redirect rules - integratewiseai" FAIL (outside-account Netlify deploy, not ours); "ci/circleci: gate" pending; CodeRabbit pass (review skipped for this base).  The Vercel/Netlify PR checks fail for outside-account reasons and are not ours to fix.
- No merge. No deploy.

## 9. Open risks / follow-ups

- **Forms have no backend yet.** Online submission is intentionally inert and honest (no fabricated destination, no fake success). Wiring a monitored destination + durable acceptance, and confirming the security-report owner/channel, remain for when those operational facts exist (§26.G).
- **TAS app views** are added in parallel on `feat/tas-views-accounts-intelligence` (task 5); this PR carries only the marketing-side mirror. Keep the mirror in step if that list changes.
- **Pre-existing workspace build-order gap:** `@spineworkspace/contracts` must be built before typecheck resolves `packages/workbench-config`. Not a marketing change; built locally for this verification.
- **Pre-existing Next Edge-runtime warnings** at build are from Next internals, not `apps/marketing`.
