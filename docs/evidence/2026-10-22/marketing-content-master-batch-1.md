# Marketing content-master rebuild — Batch 1 (frame + home)

**Task:** Task 1 of 4 — Frame + home of the SpineWorkspace product site (`apps/marketing`).
**Date:** 2026-10-22
**Trace:** SPINE-UI
**Scope:** `apps/marketing` plus `docs/CHANGELOG.md` and `docs/evidence/` as the commit convention requires. No other package touched.
**Controlling copy source:** `SpineWorkspace Product Website Content Master — Refined (22 Oct 2026)`. It supersedes all earlier marketing copy, including the earlier "One workbench for people and AI" home idea. Section 26 is binding publishing guidance, not visitor copy.
**Redaction:** No tokens, credentials, customer identifiers, or raw infra config appear below. Screenshots are of the fictional/illustrative product site only.

---

## 1. Branch and base

| Field | Value |
| --- | --- |
| Base branch | `origin/dev` |
| Base SHA | `66d1fac62e9831f23900e4efce8bddebb6cbf1b0` |
| Working branch | `feat/marketing-content-master-refined` |
| Worktree | `/Users/nirmal/Documents/GitHub/spineworkspace-live-wt-content-master` (separate from the main checkout, which was left untouched — read-only git there only) |
| Commit SHA(s) | _recorded in the follow-up amendment after commit (this file is written and committed in the same commit; see git log for `feat/marketing-content-master-refined`)_ |

## 2. Dev sync and branch guard

Per the conductor decision, the `dev → main` sync was **skipped**. GitHub branch protection forbids direct pushes to `dev` ("Changes must be made through a pull request", GH013), and opening a sync PR was explicitly disallowed.

**Tree-identity proof** (safe to skip the sync — dev and main carry identical trees):

```
$ git diff --name-only origin/dev origin/main | wc -l
0
$ git log --oneline origin/dev..origin/main
8cba241d1 Merge pull request #655 from SpineInnovTech/staging
2a2d576de Merge pull request #654 from SpineInnovTech/dev
0c7d31be6 Merge pull request #652 from SpineInnovTech/staging
531344027 Merge pull request #651 from SpineInnovTech/dev
e22ae3183 Merge pull request #647 from SpineInnovTech/dev
```

main's 5 extra commits are all promotion merge commits (#647, #651, #652, #654, #655); no file content differs.

**Branch guard** (`BRANCH_GUARD_FORCE=1 scripts/branch-guard.sh pre-branch`), full output:

```
— pre-branch checks —
✗ dev is BEHIND main. Sync first:
    git checkout dev && git merge main && git push origin dev
BRANCH_GUARD_FORCE=1 set — continuing anyway
✓ dev contains main (8cba241d1)
✓ no promotion debt (dev matches main)
✗ open PRs must be merged/closed through their lane before new work:
    #644 dependabot/npm_and_yarn/npm_and_yarn-6218edea6b → main
BRANCH_GUARD_FORCE=1 set — continuing anyway
! merged branches not yet deleted: feat/marketing-magic-ui-redesign
✓ no unmerged feature-lane branches
✓ ready — create feature branches FROM dev:  git checkout -b <type>/<name> dev
```

Only the two acceptable failures were present: `dev is BEHIND main` (expected — sync skipped) and the open-PR check listing only dependabot `#644`. The merged-branch warning (`feat/marketing-magic-ui-redesign`) is a warning, not a failure. No other failure line appeared, so work continued per the decision.

## 3. Install

```
$ corepack pnpm install --frozen-lockfile   # in the worktree
Done in 1m 25.5s using pnpm v10.4.1
```

## 4. What changed

### Frame (section 00)
- **Brand** renders as one word **SpineWorkspace** everywhere (header, footer, metadata).
- **Header nav:** Product → `/`, How it works → `/how-it-works`, Platform → `/platform`, Solutions → `/solutions`, Pricing → `/pricing`, Insights → `/insights`, Company → `https://spineinnovtech.com`. Product / Platform / Solutions carry the master's menus; the Solutions menu carries its supporting text. Accessibility labels (Open/Close navigation, Skip to content) applied.
- **Header CTAs:** `Get started → /get-started`, secondary `Contact for evaluation → /contact`. **Sign in removed** (section 25 defers auth entry to a verified self-service release).
- **Footer:** five groups (Product, Platform, Solutions, Resources, Company) per section 00, brand statement "Humans govern the business. AI helps the work.", the governed-workspace sentence, closing line, and copyright `© 2026 Spine InnovTech. All rights reserved.` (verbatim). No Privacy/Terms/Cookies links.
- **Shared closing CTA** ("Start with one account and a decision that matters.") rendered site-wide in the footer callout.

### Homepage `/` (section 01)
All ten sections, copy verbatim: hero, The gap, The workspace, What that gives you, The product distinction, How it works, The foundation underneath, Where we begin, Your existing environment, Closing invitation. One `<h1>`. Workbench illustration labelled "Illustrative view" (section 26.F).

### Routes (section 26.H) — the 28-route map

`/`, `/how-it-works`, `/platform`, `/platform/fabric`, `/platform/workbench`, `/platform/twin`, `/platform/runtime`, `/platform/spine-network`, `/connections`, `/solutions`, `/solutions/account-success`, `/solutions/technical-account-success`, `/solutions/sales`, `/solutions/finance`, `/solutions/operations`, `/compare`, `/demo`, `/pricing`, `/security`, `/faq`, `/why`, `/insights`, `/insights/account-review`, `/insights/technical-escalation`, `/insights/continuity-handoff`, `/get-started`, `/contact`, `/thank-you`.

- `/platform` is now a **real product page** (middleware no longer redirects it to the corporate site).
- `/get-started` and `/contact` carry the master's evaluation and contact forms (sections 23/24). Forms open the visitor's mail client until a monitored destination + durable acceptance exist (section 26.G).
- `/thank-you` is `noindex` and excluded from the sitemap (section 26.H).
- Routes owned by tasks 2–4 (platform/*, solutions/*, compare, demo, connections, insights/*) are thin pages showing each page's master hero (eyebrow, one H1, intro, CTAs) so no link 404s; their full bodies are tasks 2–4.
- Non-apex lens/host handling in middleware preserved (lens doors on work subdomains, parent-marketing 404, auth/app shortcut redirects, common-control host redirects).

### Metadata (section 26.H)
Per-route `title` + `description`; OG site name `SpineWorkspace`; default social title/description; canonical origin `https://spineworkspace.com`; one H1 per page; `/thank-you` noindex + out of sitemap; `robots.ts` disallows `/thank-you`, `/get-started`, `/login`, `/signup`, `/workspace/`.

### Removed (superseded, dead)
`components/marketing-route.tsx`, `marketing-claim-banner.tsx`, `account-brief*.tsx/.css`, `account-brief-demo.tsx`, `workspace-homepage.tsx`, `workspace-landing.tsx`, `hero-section.tsx`, `final-cta.tsx`, `navigation.tsx`, `footer.tsx`, `spine-self-organizing-landing.tsx`, `orbital-hero-banner.tsx`, `continuity-home/continuity-home.tsx`; `lib/product-story.ts`, `lib/marketing-site-copy.ts` and the superseded tests (`homepage-story.test.ts`, `marketing-site-copy.test.ts`). The three locked tests (`middleware.test.ts`, `lib/marketing-canon-guard.test.ts`, `lib/marketing-positioning.test.ts`) were rewritten to the refined master.

## 5. Redirect map (retired → new, HTTP 308)

| Retired route(s) | New destination |
| --- | --- |
| `/product` | `/platform` |
| `/product/platform` | `/platform` |
| `/product/fabric` | `/platform/fabric` |
| `/product/workbench`, `/product/canvas`, `/product/mobile-desktop` | `/platform/workbench` |
| `/product/twin`, `/product/agents` | `/platform/twin` |
| `/product/runtime`, `/product/approvals` | `/platform/runtime` |
| `/product/network-mcp` | `/platform/spine-network` |
| `/product/how-it-works` | `/how-it-works` |
| `/product/one-access`, `/product/activation` | `/platform` |
| `/product/context-and-memory` | `/platform/fabric` |
| `/product/connector` | `/connections` |
| `/product/*` (any other) | `/platform` |
| `/connect/hosts`, `/connect/integrations`, `/connect/*` | `/connections` |
| `/marketplace`, `/developers` | `/platform/spine-network` |
| `/features` | `/platform` |
| `/use-cases` | `/solutions` |
| `/story` | `/why` |
| `/solutions/business-operations`, `/solutions/procurement`, `/solutions/it-administration` | `/solutions/operations` |
| `/solutions/revenue` | `/solutions/sales` |
| `/solutions/product-engineering`, `/solutions/service-support` | `/solutions/technical-account-success` |
| `/solutions/founders`, `/solutions/teams`, `/solutions/marketing`, `/solutions/personal-workspace`, `/solutions/knowledge-records`, `/solutions/people-legal` | `/solutions` |

Unknown paths return a real **404** (section 25 copy, `app/not-found.tsx`) — no redirect home. Genuinely corporate paths (`/company`, `/about`, `/technology`, `/blog`, `/corporate`, `/docs`, …) continue to redirect off-host (section 26.I).

## 6. Verification — real results

| Check | Command | Result |
| --- | --- | --- |
| Typecheck | `pnpm --filter @spineworkspace/marketing typecheck` | **Clean, exit 0.** Prerequisite: built `@spineworkspace/contracts` (`pnpm --filter @spineworkspace/contracts build`) because `--frozen-lockfile` install does not run the workspace library builds — a pre-existing build-order gap, not a marketing defect. Before that build, the only errors were 3 × `Cannot find module '@spineworkspace/contracts'` in `packages/workbench-config/src/*` (pre-existing). 0 new errors in `apps/marketing`. |
| Unit/middleware tests | `pnpm --filter @spineworkspace/marketing test` (`vitest run middleware.test.ts lib/*.test.ts`) | **67/67 pass across 10 files** (middleware 15, canon-guard 12, positioning 8, solution-taxonomy 8, site-links 5, resolve-public-site-urls 5, workspace-lenses 5, workspace-entry 4, public-sites-config 3, edge-import-boundary 2). |
| `next build` | — | **Deferred.** Host memory was tight (~2.6 GB free, posture TIGHT, kernel memory-pressure WARN). A full webpack build of a 28-route site risks OOM. Per the brief this is allowed when memory does not allow; verification instead used the webpack dev server (same compiler path as `next build --webpack`). |
| Dev server | `next dev -p 5055 -H 127.0.0.1 --webpack` | Ready; `/` 200 under `Host: spineworkspace.com`. |
| 28 routes | `curl -H 'Host: spineworkspace.com'` each route | **28/28 → 200** (fail=0). |
| Retired routes | `curl -H 'Host: spineworkspace.com'` sample retired paths | **308** to correct targets: `/product`→`/platform`, `/product/workbench`→`/platform/workbench`, `/product/network-mcp`→`/platform/spine-network`, `/connect/hosts`→`/connections`, `/marketplace`→`/platform/spine-network`, `/features`→`/platform`, `/use-cases`→`/solutions`, `/developers`→`/platform/spine-network`, `/story`→`/why`, `/solutions/revenue`→`/solutions/sales`. |
| Unknown paths | `curl -H 'Host: spineworkspace.com' /this-page-does-not-exist`, `/solutions/manufacturing`, `/random/deep/path` | **404** (real not-found). `/product/nope` → **308 → /platform** (intentional: `/product/*` is a retired prefix). |
| `/platform` real page | `curl -H 'Host: spineworkspace.com' /platform` | **200**, no redirect; title `<title>Platform — SpineWorkspace</title>`. |
| Content sanity (home) | grep rendered HTML | one-word brand present; no two-word "Spine Workspace"; no "Sign in"; hero headline + lead + body verbatim; copyright verbatim; exactly one `<h1>`. |
| Non-apex host | `curl -H 'Host: sales.spineworkspace.com' /` | **200** (lens door preserved). |
| `git diff --check` | `git diff --cached --check` | **Clean** (no whitespace/conflict markers). |
| First-line scan | head -1 of each changed `.ts`/`.tsx` | **No injected tokens** (external file-mutation guard). |

### Playwright screenshots (installed Google Chrome, channel `chrome`)

Mapped `spineworkspace.com → 127.0.0.1` via `--host-resolver-rules` so the real `Host` header is sent.

- `docs/evidence/2026-10-22/screenshots/home-desktop-1440.png` — 1440×900, status 200, H1 "Humans govern the business. AI helps the work.", header shows one-word SpineWorkspace.
- `docs/evidence/2026-10-22/screenshots/home-mobile-390.png` — 390×844, status 200, same H1.

## 7. Governance / no-fabrication adherence (section 26.F)

No fabricated metrics, logos, prices, certifications, availability, or "single source of truth" wording introduced. The homepage Workbench preview is labelled "Illustrative view". The `/demo` hero keeps the "Illustrative example · Fictional account scenario" line. Design system kept: light blue / navy / white glass, Plus Jakarta Sans, existing logo and Workbench preview.

## 8. Open risks / follow-ups

- **`next build` not run** (memory). Task 4 should run `next build` / the Cloudflare build gate before the PR.
- **Thin task-2–4 pages:** platform/*, solutions/*, compare, demo, connections, insights/* currently show only each page's master hero. Their full section bodies (sections 02–22C) are owned by tasks 2–4.
- **Pre-existing workspace build-order gap:** `@spineworkspace/contracts` must be built before a project-wide typecheck resolves `packages/workbench-config`. Not a marketing change; built locally for this verification.
- **Dropped `/pricing` calculator:** the old `PricingCalculator` component is no longer rendered; `/pricing` is a thin hero page per the master's "scope the work first" framing (no price table — section 26.D). If a full pricing body is wanted it belongs to a later task.
- **Forms** open a mail client until a monitored destination + durable acceptance exist (section 26.G); not wired to a backend in this batch.
- **No PR, no deploy** in this batch (task 4 opens the PR).
