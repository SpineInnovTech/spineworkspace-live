# Handover to Antigravity — 26 November 2026

From: Claude Code cloud session (branch `claude/lucid-ptolemy-lvuq11`).
To: Antigravity, working on the founder's machine.
Read this first, then `docs/plans/2026-11-26-repository-layout-and-capability-allocation.md` (the approved plan).

## 1. Where things stand

- **`main`** is at `512f2421` (#875). Recently merged:
  - #871: public packages, agent MCP configs, marketplace in the SDK.
  - #872: `validate:config` repaired.
  - #873: ADR-2026-11-26-03, inventories, Apache-2.0 public packages.
  - #874: dependency triage.
  - #875: external coverage gate.
- **This branch** holds **PR 1 of 3** of the approved repository layout plan, committed and pushed but **not merged**. It
  is open as a draft PR; see section 3.
- **No deploy, DNS, secret or production change** was made in this work.

## 2. The approved plan, in one screen

The founder approved `docs/plans/2026-11-26-repository-layout-and-capability-allocation.md`:

- **Six apps:** `web`, `platform`, `admin`, `monitor`, `marketing`, `docs`. There is **no `apps/ai-home`**, decided by
  capability.
  - The Twin home is the Workbench's AI layer.
  - `apps/platform` loses AI experiences and keeps AI controls.
- **Root:** one `infra/`, one `config/`; dead folders archived with their last commit recorded.
- **Three PRs, each merged before the next:**
  1. Root layout (this branch).
  2. Apps and services:
     - `apps/platform-console` → `apps/admin`;
     - `apps/mcp-servers` → `services/mcp-gateway`;
     - archive `vercel-connect`, `vercel-gateway`, `desktop` and `mobile`.
  3. Capability allocation out of `apps/platform`:
     - AI experiences and the Control Board are removed and recorded as source material;
     - architecture and estate pages move to a new `apps/monitor`;
     - ADR-2026-11-26-04 is written.
- **After the reorganization: `NirmalPrinceJ/Spineworkspace-ui-wire` supplies the screens (replaces UX Pilot).**
  Platform comes first, the Workbench last. Each app keeps UI apart from wiring, and `packages/design-system` is the one
  design system (`Spineworkspace-ui-wire` already carries the `--iw-*` token set).

## 3. PR 1 (this branch): done, verified, not merged

**Done:**

- `deploy/docker` → `infra/docker`.
- `infrastructure/{secrets,config,README.md}` → `infra/…`. All readers were updated, including the URL-P2-A
  config-fabric gates and their tests.
- `configs/` merged into `config/`:
  - `configs/root/tsconfig.base.json` → `config/tsconfig/legacy-base.json`;
  - five tsconfigs repointed; `tsc --showConfig` is byte-identical;
  - templates moved.
- Old migrations consolidated (`migrations/` and `supabase/migrations/` → `sql-migrations/legacy/…`), with provenance
  strings and scripts repointed.
- Moved to `docs/`:
  - `public/` → `docs/brand-assets/`;
  - `marketing-kit/`;
  - superseded content and handoff notes → `docs/archive/`;
  - loose root notes → `docs/archive/root-files/`;
  - one-off root scripts → `scripts/adhoc/`.
- Archived (recorded in `docs/operations/archived-folders.md`):
  - `mcp/`, `mcp-export/`, `docs-triage-agent/`;
  - the stale `configs/root` copies;
  - the empty agent dot-folders and scratch files.
- `packages/connectors` parity test now asserts that the deprecated `mcp/server.json` is gone.

**Deviation from the plan.** `.kiro/specs` and `.devin/` stay where they are, because Kiro and Devin read them.

**Verification (all identical to `main` unless stated):**

- **Pass:** `pnpm validate:config`, `check-deployment-ownership`, `check:deployment-policy`, `check-deployable-catalog`,
  `check-platform-contract`, `check-external-coverage --check` and `check:infrastructure-config-fabric` (+ its tests).
  Also `check-developer-entry-points-alignment` (+ its tests) and the `packages/connectors` parity test (10/10).
- **Identical to `main`:**
  - `check-worker-identity`: 9 failures;
  - `audit-component-value`: 2;
  - `check-architecture-boundaries`: 1 warning.
- **All 1,023 script tests** (`node --test` over `scripts/**/*.test.mjs`): 26 failures, the same 26 as `main`
  (listed in section 7), **0 new**.
- The root file `y` looks like scratch, but it is the fixture for `scripts/release/source-credentials.test.mjs`. It was
  restored, and it stays.

**Left to do for PR 1:**

1. Review the diff (595 renames, 45 deletions, about 32 edits).
2. Merge, if CI conditions are accepted: CircleCI is out of credits and Vercel is blocked, so those checks are red on
   every PR, and the local gates above are the gate.
3. Rewrite the stale "Repository structure" tree in `AGENTS.md`. It still lists `apps/auth` and `apps/workspace`.
   Planned for PR 3, once the app moves land.

## 4. PR 2 and PR 3: what to do and what will bite

The plan lists every file to change. Line numbers come from a full exploration of what hard-codes paths, so check them
before editing.

- **Lockfile.**
  - Never run a plain `pnpm install` or `--lockfile-only` to fix `pnpm-lock.yaml`. On pnpm 10.4.1 it re-resolved
    unrelated peer dependencies (hundreds of lines).
  - Rename or delete importer keys by text edit (`apps/platform-console:` → `apps/admin:`, `apps/mcp-servers:` →
    `services/mcp-gateway:` with relative `link:` paths fixed; remove archived apps).
  - Then prove the lockfile with `pnpm install --frozen-lockfile --offline`.
- **`git stash` drops staged moves.** `git stash` followed by `git stash pop` without `--index` unstages every
  `git mv`. Run `git add -A` again before committing, and check `git ls-files` for the old paths.
- **Tests rewrite evidence files.** The p0-6 script tests rewrite five JSON files under `docs/evidence/2026-10-03/`, and
  the infrastructure inventory and graph scripts rewrite two under `docs/evidence/2026-10-07/`. Restore them with
  `git checkout -- docs/evidence/` after test runs; never commit them.
- **Consumer searches.** Search before removing anything, and distrust one-letter or generic file names.
- **Boundary ledger** (`config/governance/repository-boundary-ledger.txt`).
  - Only `node scripts/repository-boundary.mjs --prune` removes lines.
  - New coupling is a founder decision, not a tool run.
  - Relocated coupling (same edge, new path) may be edited in by hand, and the commit must say so.
- **New apps** (`apps/admin`, `apps/monitor`) each need:
  - a `typecheck` script (`scripts/typecheck-apps.mjs`);
  - a `deployable-catalog.json` classification and a `deployment-ownership.json` entry;
  - `config/governance/repository-boundary.json` `productApps`;
  - `config/product-surfaces.json` plus `scripts/product-surfaces/ownership.mjs`, whose `expected` map is closed.
- **`apps/mobile` removal.** The `pnpm.patchedDependencies` entries `metro@0.81.5` and `query-string@7.1.3` (and their
  patch files) exist only for it. Remove them in the same PR, then run the frozen install.
- **Commits.** Every commit carries the repository's proof footer (`Proof:`, `Boundary:`, `Trace:`, `Evidence:`).
  Validate with `node scripts/validate/check-commit-proof.mjs HEAD`, and add a CHANGELOG entry per PR.
- **Formatting.** Format only new files with Prettier; most existing files on `main` are not Prettier-formatted.
- **Releases.** `apps/platform` stays release-frozen; the live `platform.spineworkspace.com` is the Lovable console.
  No deploys.

## 5. UX Pilot (Platform screens): superseded by `NirmalPrinceJ/Spineworkspace-ui-wire`

**Founder update (2026-11-26):** `NirmalPrinceJ/Spineworkspace-ui-wire` (Figma Make build, commit `0ec7bc9f5e`,
registered in `contracts/frontend-pairing/environments/ui-wire.figma-make.json` and `config/product-surfaces.json`)
replaces the blocked UX Pilot Phase 0 build. UX Pilot credits are no longer needed, and `Spineworkspace-ui-wire`
already ships `libraries/design-system` using `--iw-*` tokens matching `packages/design-system`.

Historical context preserved below:

The founder's master spec is now in the repository: `docs/product/spine-intelligence-platform-master-spec.md`. It covers
400 numbered screens over 21 modules and three applications, and begins with Phase 0: design system, components,
templates, shell, navigation and sitemap.

**Done in UX Pilot (free, no credits used):**

- **Theme** "Spine Intelligence Platform" (`themeId` `Tw0r9QrqhKiYlqhxZ2gx`): the spec's Part 6 tokens, 43 of them
  (primary `#2563EB`, slate neutrals, Inter, 6/8/12px radii, a 4px spacing scale).
- **Page** "Spine Intelligence Platform — Phase 0" (`pageId` `CxVpgDVtnyEf2mLEyWvS`):
  <https://uxpilot.ai/a/ui-design?page=CxVpgDVtnyEf2mLEyWvS>
- **Sitemap flowchart** (Mermaid, generated). It places M01–M18 in the Platform, M19 (AI Home and Twin) and M21 in the
  Workbench, and M20 in Admin, with the Platform's Twin entry linking to M19.

**Blocked: the Phase 0 design run.**

- The founder approved a **Pro**-tier run that builds:
  - the global shell (top bar, 9-group sidebar, header, inspector, status bar);
  - S026 Platform Home;
  - a component sheet.
- UX Pilot refused it: the account has **0 credits**, and Pro needs at least 6 to start. Nothing was charged.
- Next step: once credits are added, rerun the same brief on the same `pageId` and `themeId` (tier `pro`). The prompt
  is the Phase 0 brief above; spec Parts 6–8 and Module 02 have the details.
- UX Pilot's credit rule: every paid call needs the founder's explicit yes after its quote.

**Existing UX Pilot content.** The "Untitled File" page holds 12 department marketing pages, which belong to
`apps/marketing`. The "Design System" collection (`dsc_c0a2930528dc8ee060ad0c661e7878c8`) is empty: its earlier import
did not take.

**Two spec points that conflict with decisions:**

- **AI Home placement.** Spec Part 3 puts AI Home and the Twin Workbench (Module 19) in the Platform, and says to
  "expose AI Home and Twin as first-class destinations within Platform". The founder's later instruction (26 Nov) was
  to split AI features out of the Platform. The approved plan follows that: M19 belongs to the Workbench, and the
  Platform keeps a first-class Twin entry and launcher link to it. **Confirm with the founder.**
- **Two token sets.** The spec's tokens (`#2563EB`, Inter) differ from `packages/design-system`, which uses `#0176D3`,
  teal, orange, and Atkinson and IBM Plex fonts. One design system is the rule, so the repository package should move to
  the spec's tokens when the first UX Pilot screens are exported. That also restyles the live marketing site, so it is
  the founder's decision.

## 6. Waiting on the founder

- Merge PR 1 (draft PR on this branch).
- Confirm AI Home placement (`apps/web` vs `apps/ai` in `NirmalPrinceJ/Spineworkspace-ui-wire`, above).
- UI screen build switched from UX Pilot to `NirmalPrinceJ/Spineworkspace-ui-wire` (Figma Make; tokens already aligned on `--iw-*`).
- From earlier sessions:
  - create the `@spineworkspace` npm organization, then run `pnpm release:packages:publish` on the founder's machine;
  - Infisical token (expired);
  - Cloudflare Workers Builds token or the GitHub app;
  - keep or drop CircleCI;
  - the `hub-controller-api` repair (needs approval);
  - the `apps/web` → `context-contracts` boundary coupling (24 Nov);
  - add or retire the four connectors implemented but missing from the catalog (GST portal, IndiaFilings, Crisp,
    Drift).

## 7. Baseline: the 26 script-test failures already on `main`

Compare against this list; any other failure is new.

- Certificate, diagnostic, compression and temporary-file importers retain their APIs
- Gateway source graph has no frontend dependencies
- GitHub runs the CircleCI steps in the same order
- Vite6 preserves allowed local modules and denies sensitive fixture files with import queries
- Zod3 and existing patched BetterAuth peers retain their original dependency families
- accepts status and rejects execution_status as a Spine traversal-field substitute
- accepts the complete, deployable total end-state contract
- certification status reflects gap register CSV (G46 Partial, not Conflicting)
- database startup and readiness errors cannot yield a green gate
- every CircleCI gate step exists in GitHub with an identical command
- operator certification run --json output is valid JSON under size budget
- operator certification run reports not release-ready with phased output
- parseGapRegister loads G46 as Partial and blocking P0 gaps G21/G42
- parses a serialized contract before validating it
- preflight blockers aggregate exits 2 while freeze incomplete
- preflight field guide reports missing fields when freeze incomplete
- preflight validate points operators to field guide
- readiness census covers every current navigation destination exactly once
- release readiness audit exits 0 when Cap-First C01/C10/C14 proven
- repository inventory includes the deferred private gateway without claiming Cloudflare deployment
- root gate preserves every CircleCI hard gate and rejects drift
- scripts/p0-6-operator-checkpoint.test.mjs
- scripts/p0-6-refresh-d1-evidence.test.mjs
- source layouts retain distinct authority and legacy operator navigation has no customer groups
- this repository matches its boundary ledger, and the ledger is sorted and unique
- uses only pinned disposable loopback PostgreSQL and cleans it up on gate failure
