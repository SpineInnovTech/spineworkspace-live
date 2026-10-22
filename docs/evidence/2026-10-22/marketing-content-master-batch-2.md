# Marketing content-master rebuild — Batch 2 (product pages)

**Task:** Task 2 of 4 — Product pages of the SpineWorkspace product site (`apps/marketing`).
**Date:** 2026-10-22
**Trace:** SPINE-UI
**Scope:** `apps/marketing` only, plus `docs/CHANGELOG.md` and `docs/evidence/` as the commit convention requires. No other package touched.
**Controlling copy source:** *SpineWorkspace Product Website Content Master — Refined (22 Oct 2026)*. Section 26 is binding publishing guidance, not visitor copy.
**Redaction:** No tokens, credentials, customer identifiers, or raw infra config appear below. Screenshots are of the fictional/illustrative product site only.

---

## 1. Branch and base

| Field | Value |
| --- | --- |
| Working branch | `feat/marketing-content-master-refined` |
| Base (built on task 1 head) | `a3d93d709` (`feat(marketing): rebuild product-site frame + home to refined content master`) |
| Worktree | `/Users/nirmal/Documents/GitHub/spineworkspace-live-wt-content-master` (separate from the main checkout, which was left untouched) |
| Commit SHA(s) | _recorded in this file in the same commit; see `git log` for `feat/marketing-content-master-refined`_ |

`git fetch` + `git status` at start: branch up to date with origin, working tree clean, head `a3d93d709`. No branch created, no branch-guard pre-branch run (branch rule already settled by task 1).

## 2. Pages built (full bodies, copy verbatim)

Task 1's thin master-hero pages were replaced with full section bodies. Each page keeps its task-1 hero, CTAs and metadata from `ROUTE_HERO`.

| Route | Master section | Notable structure |
| --- | --- | --- |
| `/how-it-works` | 02 | 3 numbered phases (01–03), each a card grid of sub-steps |
| `/platform` | 03 | 6 component cards (incl. Human review, no CTA), consistent-context section |
| `/platform/fabric` | 04 | 4 headed prose sections |
| `/platform/workbench` | 05 | 4 headed sections + view/authorization note |
| `/platform/twin` | 06 | question bullet grid + 3 headed sections |
| `/platform/runtime` | 07 | **Allowed / Approval required / Blocked decision table** (boundary cards) + 3 sections |
| `/platform/spine-network` | 08 | 4 eyebrowed sections (MCP, Continuity Bridge, Discovery, Authority) |
| `/connections` | 09 | start-with-the-decision + **read / do / authorize scope table** (boundary cards) + review section |

### New / changed source files

- `apps/marketing/components/page-hero.tsx` — shared `PageHero`, extracted from task 1's `MasterHeroPage` so full pages and remaining thin pages render the identical hero.
- `apps/marketing/components/master-hero-page.tsx` — now reuses `PageHero` (thin pages unchanged visually).
- `apps/marketing/components/pages/*.tsx` — 8 full page bodies (`how-it-works-page`, `platform-overview-page`, `fabric-page`, `workbench-page`, `twin-page`, `runtime-page`, `spine-network-page`, `connections-page`).
- `apps/marketing/app/**/page.tsx` — the 8 routes now render their full body component; metadata blocks unchanged.

### Design and governance adherence (26.F)

Kept the task-1 system: light blue/navy/white glass, Plus Jakarta Sans, official logo, hero Workbench/flow illustration labelled **"Illustrative view"**. Reused homepage primitives (`ws-home-section`, `ws-card-grid`/`ws-content-card`, `ws-point-grid`, `ws-boundary-grid`) so pages share one rhythm — numbered steps, cards, styled tables, no word walls (26.H). No fabricated metrics, logos, prices, certifications, availability, provider lists or "single source of truth" wording introduced.

## 3. Verification — real results

| Check | Command | Result |
| --- | --- | --- |
| Contracts build (prereq) | `pnpm --filter @spineworkspace/contracts build` | **Build success** (DTS build, exit 0). Known build-order gap — `--frozen-lockfile` install does not run workspace library builds. |
| Typecheck | `pnpm --filter @spineworkspace/marketing typecheck` (`tsc --noEmit`) | **Clean, exit 0, 0 errors.** |
| Unit/middleware tests | `pnpm --filter @spineworkspace/marketing test` | **67/67 pass across 10 files** (middleware 15, canon-guard 12, positioning 8, solution-taxonomy 8, site-links 5, resolve-public-site-urls 5, workspace-lenses 5, workspace-entry 4, public-sites-config 3, edge-import-boundary 2). |
| `next build` | — | **Deferred.** Host memory tight (~2.9 GB free, posture TIGHT, kernel memory-pressure WARN). Per the brief, build is deferred when memory does not allow; task 4 runs the full build / Cloudflare gate. Verification used the webpack dev server (same compiler path). |
| Dev server | `next dev -p 5057 -H 127.0.0.1 --webpack` | Ready; `/` 200 under `Host: spineworkspace.com`. |
| 8 built routes | `curl -H 'Host: spineworkspace.com'` | **8/8 → 200.** |
| All 28 routes | `curl -H 'Host: spineworkspace.com'` each route | **28/28 → 200** (fail=0). |
| One H1 per page | grep `<h1` on each of the 8 built pages | **1 each** (fail=0). |
| Body sanity | grep verbatim strings | Present once each: "Enter your workspace" (hiw), "Govern execution and verify the result" (platform), "Bring the relationships into view" (fabric), "Canvas for the work behind the decision" (workbench), "What follow-up would move the work forward" (twin), "Approval required" + "Blocked" (runtime table), "Carry the permitted checkpoint forward" (spine-network), "What can be read" + "Who can authorize it" (connections scope table). |
| Brand sanity | grep `Spine Workspace` on the 8 pages | **0 two-word occurrences** (one-word brand throughout). |
| `git diff --check` | `git diff --cached --check` | **Clean** (no whitespace/conflict markers). |
| First-line scan | head -1 of each changed `.ts`/`.tsx` | **No injected tokens** (external file-mutation guard); all first lines are ordinary imports. |

### Playwright screenshots (installed Google Chrome, channel `chrome`)

Mapped `spineworkspace.com → 127.0.0.1` via `--host-resolver-rules` so the real `Host` header is sent. All loads status 200, one `<h1>` each.

- `docs/evidence/2026-10-22/screenshots/how-it-works-desktop-1440.png` — 1440 wide
- `docs/evidence/2026-10-22/screenshots/how-it-works-mobile-390.png` — 390 wide
- `docs/evidence/2026-10-22/screenshots/platform-desktop-1440.png` — 1440 wide
- `docs/evidence/2026-10-22/screenshots/platform-mobile-390.png` — 390 wide
- `docs/evidence/2026-10-22/screenshots/platform-runtime-desktop-1440.png` — 1440 wide (decision table renders as three `DECISION` boundary cards)
- `docs/evidence/2026-10-22/screenshots/platform-runtime-mobile-390.png` — 390 wide

Visual QA confirmed: light-blue/navy/white glass theme, Plus Jakarta Sans, official logo in header, "Illustrative view" label on the hero flow board, one-word brand, decision/scope tables render as cards (not word walls), mobile layout stacks cleanly.

## 4. Open risks / follow-ups

- **`next build` not run** (host memory). Task 4 must run `next build` / the Cloudflare build gate before the PR.
- **Thin pages remain** for `/solutions/*`, `/compare`, `/demo`, `/insights/*` — their full bodies are tasks 3–4.
- **Decision/scope tables** are rendered as `ws-boundary-grid` cards (term label → heading → meaning), not an HTML `<table>`, because the repo has no generic styled-table primitive and the homepage's own section-7 "table" is rendered the same way. Content is complete and verbatim; this is a presentation choice consistent with the existing design system.
- **Pre-existing workspace build-order gap:** `@spineworkspace/contracts` must be built before typecheck resolves. Not a marketing change; built locally for this verification.
- **No PR, no deploy** in this batch (task 4 opens the PR).
