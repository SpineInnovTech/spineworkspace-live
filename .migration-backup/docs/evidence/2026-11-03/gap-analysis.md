# Gap analysis — 2026-11-03

**Describes:** `main@696a650a` (merge of PR #778, 2026-11-02T15:02Z). Companion lanes at survey time: `dev@994c073d` (PR #775), `staging@9517f76c` (PR #773).
**Class:** evidence. This is ALIGNMENT input to [`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../../canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md); it describes the repository and never defines architecture.
**Method:** every claim was checked against the tree at `696a650a` or a live GitHub read (`gh`) on 2026-11-03. Repo-native checks were executed, not inferred (section 8). Items carried from 2026-11-02 documents that were not re-verified today are marked **recorded, not re-verified**. Nothing was deployed, migrated, rotated or rolled back.
**Status vocabulary:** PASS, FAIL, BLOCKED, UNVERIFIED (same rules as [`docs/operations/go-live-checklist.md`](../../operations/go-live-checklist.md)). A source merge, a passing fixture suite or a configured integration is not live acceptance.

---

**Consolidated with** the runtime-gate ledger on `v0/local-green@0b3f2ff` and reduced to a minimal YC proof in [`yc-minimal-proof.md`](./yc-minimal-proof.md).

## 1. Summary

Boundary conformance is healthy; delivery integrity is not. The strict architecture-boundary check, the deployment-policy check and the developer-entry-point alignment check all pass on `696a650a`, and both CircleCI and the GitHub Actions hard gates are green on `main` and on the open PR #779. The gaps that matter this week are upstream and downstream of the code: the release lanes have inverted (`main` is ahead of `dev` and `staging`), the newest P0 merge shipped with its own deploy preconditions unticked, the GitHub Actions unit-test signal has been silently dead since at least 2026-10-18, and the repository's continuity surfaces (handoff, brain, changelog, evidence, write-lock) stopped tracking reality around 2026-10-27. Underneath that, the canonical register's two oldest critical items — Personal Contextual Spine (G-02) and a persistent home for AI continuity (G-10) — have not moved since 2026-08-31.

### Ranked gaps

| #   | Gap                                                                                                                      | Class        | Status                    | Needs           |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ------------ | ------------------------- | --------------- |
| 1   | Release lanes inverted: `main` ≻ `dev` ≻ `staging`; PRs #777/#778/#779 target `main` directly                            | Release      | FAIL (policy)             | Decision + ops  |
| 2   | PR #778 merged with four pre-deploy items open; scope closure will refuse any OAuth client without registered scopes      | Release      | UNVERIFIED (blocking)     | Ops             |
| 3   | Release identity (gate 1): Vercel production is `9517f76c`; `main` is `696a650a`; Cloudflare gateway deployed out of band | Release      | FAIL by construction      | Ops             |
| 4   | Preview, Development and Production share one `SPINE_DATABASE_URL`                                                      | Runtime      | BLOCKED (recorded)        | Ops             |
| 5   | GitHub Actions "Unit Tests" job aborts before running a test (`--filter='!@spineworkspace/act'` names a missing package) | Verification | FAIL                      | Code (one line) |
| 6   | Typecheck and lint are non-blocking "signals"; the debt they cover is not quantified anywhere current                    | Verification | UNVERIFIED                | Code + decision |
| 7   | Credential rotation after the Cloudflare/R2 exposure is still partial; a plaintext Neon password was pasted into a chat   | Security     | OPEN (recorded)           | Ops             |
| 8   | Continuity surfaces stale: handoff 10-26, brain 10-27, write-lock 09-18, no changelog/evidence for #777 and #778           | Continuity   | FAIL (convention)         | Docs            |
| 9   | G-02 Personal Contextual Spine: zero code presence, unchanged for two months                                             | Canon        | OPEN · CRITICAL           | Code + ADR      |
| 10  | G-10 AI continuity substrate: `hermes-spine-memory` has no consumers; Twin working memory is still an in-memory `Map`    | Canon        | OPEN · HIGH               | Decision + code |
| 11  | Identity plane carries three IdP code paths (Clerk, Descope, Neon) with no ADR recording which is product login          | Canon        | OPEN (Q-1 widened)        | ADR             |
| 12  | Contract file named for the superseded "Twin Workbench" model (exports are live, used by 15 files — renamed in PR #780); 36 source files carry retired vocabulary | Canon | PARTIALLY CLOSED · LOW | Code      |
| 13  | G-05 / G-07: Spine Agents not first-class; Activation Bridge and Discovery Engine still have no named implementation      | Canon        | OPEN · HIGH               | Code + mapping  |
| 14  | G-21 residue: 33 non-doc source files still reference `integratewise`; register names the wrong final org                | Canon        | OPEN (partial)            | Code + docs     |

---

## 2. What passes today (verified on `696a650a`)

- `node scripts/check-architecture-boundaries.mjs --strict` → exit 0, every rule green (R23, R24 ×2, R27, R28, R29, R30, R31 and all earlier rules). The Capability → Govern → Hermes separation the register marks "do not redesign" was not re-audited and is not implicated by anything below.
- `node scripts/check-deployment-policy.mjs` → exit 0, "no publishing workflow runs on push".
- `node scripts/check-developer-entry-points-alignment.mjs` → exit 0 (G-23 phase-2 gate).
- GitHub Actions on `main@696a650a`: `Build` success. On PR #779: `Configuration Fabric bootstrap (hard gate)` pass, `Governed execution chain + architecture boundaries (hard gate)` pass, `Validate (build — hard gate)` pass, `gate` (CircleCI parity port) pass, `ci/circleci: gate` pass.
- [`ADR-2026-11-02-01-onboarding-schema-and-activation-stages.md`](../../canonical/adr/ADR-2026-11-02-01-onboarding-schema-and-activation-stages.md) exists and is cited by migration `services/tenants/migrations/0012_workspace_activations.sql` — the schema change that shipped in #778 is ADR-backed.
- `services/continuity/README.md` now states CouchDB is not a dependency (PR #770) — the stale-documentation sub-item of G-10 is closed.
- `dev` and `staging` are strict ancestors of `main` (`git log origin/main..origin/dev` and `origin/main..origin/staging` are empty). Re-aligning the lanes is a fast-forward with zero conflicts.

---

## 3. Release and lane integrity

### 3.1 Lanes inverted — FAIL (policy)

`AGENTS.md` defines `dev` → `staging` → `main` as the permanent promotion order and feature PRs target `dev`. Observed:

| Lane      | HEAD       | Relation to `main`           |
| --------- | ---------- | ---------------------------- |
| `main`    | `696a650a` | —                            |
| `dev`     | `994c073d` | 6 commits behind, 0 ahead    |
| `staging` | `9517f76c` | 11 commits behind, 0 ahead   |

The six commits on `main` that `dev` lacks: `696a650a` (#778), `77177dd8` (#777 merge), `99f2f8ac` (auth/onboarding rebuild), `247d7a40`, `b425bbc3`, `8b58b372` (go-live docs). Merged PRs #761–#775 all had base `dev`; #777 and #778 (both merged 2026-11-02 afternoon) and the open #779 have base `main`. Either the lane policy changed for the V1 window and `AGENTS.md` should say so, or `dev`/`staging` need to be fast-forwarded to `main` and PR bases restored. This document's own PR is opened against `main` for the same reason — a `dev`-targeted PR from a `main`-based branch would carry #777/#778 in its diff — and should be retargeted once the lanes are re-synced.

### 3.2 PR #778 shipped with its deploy checklist open — UNVERIFIED (blocking)

PR #778 (+2523/−362, 45 files) lists four items under "Before merging / deploying", all unticked at merge time:

1. Confirm every production OAuth client has its scopes registered explicitly. The PR closes the legacy `mcp:tools` / `mcp:resources` grants; clients with no registered scopes, or that request only `mcp:tools`, will receive `invalid_scope` or 403 once this reaches the Workers.
2. Apply tenants migration `0012_workspace_activations` to the D1 database.
3. Approve the `confirm_production` CircleCI hold.
4. After deploy, check the live version, exercise allowed and refused calls with real tokens, and test with a real AI host connection.

None of these is recorded as done in `docs/operations/go-live-checklist.md` (zero mentions of `778`, `696a650a` or `0012`), in `docs/CHANGELOG.md` (no entry), or under `docs/evidence/2026-11-02/` (seven files, none describing this change). Item 1 is the one that breaks users: it is a behaviour change for every existing connected host, and the connected-data proof (gate 13) depends on a working host token path.

### 3.3 Release identity regressed by construction — FAIL

The go-live checklist's 2026-11-02 promotion note records Vercel production at `main@9517f76c` (#773). `main` has since moved eleven commits (#774–#778). Gate 1 cannot be PASS until the exact SHA is re-read from the deployment. The checklist's "source baseline" paragraph still cites CI 433 for `eba9c636` / main `6eb74076` (PR #760), now eighteen PRs old.

**Recorded, not re-verified today:** the live gateway Worker omits the `continuity:observe` scope that source carries (`services/gateway/src/index.ts` has it 3×; it also exists in `services/mcp-connector/src/lib/oauth-constants.ts` and `oauth-scopes.ts`), and `gateway-deployment-record.json` is stale against several Nov-1 deploys, two of them pushed outside CI. The gateway keeps its own inline scope list rather than importing the connector's; the only cross-reference is `services/gateway/src/mcp-endpoint-metadata.test.ts`, so parity is test-guarded in source but not in what is deployed.

### 3.4 No environment isolation — BLOCKED (recorded, not re-verified)

The 2026-11-02 cross-chat review found Preview, Development and Production sharing one `SPINE_DATABASE_URL`. Until a branch or separate database backs non-production, any preview exercise touches real data and gate 3 stays blocked.

---

## 4. Verification coverage

### 4.1 The GitHub Actions unit-test job is dead — FAIL

`.github/workflows/ci.yml` step "Active-package tests (deprecated + integration excluded)" runs `pnpm exec turbo test --continue --filter='!@spineworkspace/act' …`. No workspace package has that name, so Turbo exits 1 (`x No package found with name '@spineworkspace/act' in workspace`) before any test runs — observed in run `41465440483`, job `125344947080` on PR #779. Two further exclusions (`spineworkspace-normalizer-service`, `@spineworkspace/think`) also name packages that no longer exist; the remaining three (`spineworkspace-store-service`, `spineworkspace-loader-service`, `@spineworkspace/integration-tests`) resolve. The workflow file last changed on 2026-10-18, so the job has produced no test signal for at least two weeks while reporting as a "non-blocking signal" failure that is easy to dismiss.

### 4.2 Typecheck and lint do not block — UNVERIFIED debt

The `Validate` job is explicitly "build — hard gate · typecheck/lint — signals". PR #775's changelog entry states that "existing broad lint/type/test debt is not suppressed" but no current document records how large that debt is. Without a baseline count, "0 new errors (N pre-existing)" proof footers cannot be checked.

### 4.3 G-13 is stale

The register still says GitHub Actions fails `startup_failure` on every run (2026-09-27). It now runs and passes hard gates; the residual gap is 4.1, not availability. PR #779 ports the CircleCI `gate` job 1:1 (265 added lines, 16 parity tests) and keeps `ci/circleci: gate` required until proven equivalent — correct sequencing.

---

## 5. Canonical register re-survey

Entries not listed were not re-audited today.

| Entry | Register status                 | 2026-11-03 finding                                                                                                                                                                                                                                             | Verdict                        |
| ----- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| G-02  | CRITICAL                        | `Personal Contextual Spine` / `PersonalContextualSpine` / `personal-contextual-spine`: zero matches across `apps`, `packages`, `services`, `contracts` (`*.ts,tsx,sql,json,toml`).                                                                            | OPEN · CRITICAL, no movement   |
| G-05  | HIGH                            | `services/agent-registry/src` is still exactly one file (`index.ts`).                                                                                                                                                                                         | OPEN · HIGH, no movement       |
| G-07  | HIGH                            | `ActivationBridge` / `DiscoveryEngine` match only UI identifiers in `packages/platform-mfe`. `packages/bootstrap` now holds a React platform provider (`index.ts`, `platform-provider.tsx`, `platform-context.tsx`, `types.ts`), not a boot compiler. PR #778 added versioned `workspace_activations` records and a server-side `agent-activation-policy` — a real step toward compiled activation state, but nothing is named or mapped as Activation Bridge or Discovery Engine. | OPEN · HIGH, partial progress  |
| G-10  | HIGH                            | `@spineworkspace/hermes-spine-memory` importers: its own `index.ts` and `services/conformance/src/ownership.ts` (ownership map) only. `apps/web/lib/core/twin-memory/store.ts` is still "In-memory implementation … Production: Replace with Supabase or database backend". The "memory" in #778 is activation *settings* in `config_json`, not a continuity store. README sub-item closed by #770. | OPEN · HIGH, docs sub-item closed |
| G-13  | HIGH                            | GitHub Actions runs and passes hard gates (section 2). Residual: unit-test job dead (4.1).                                                                                                                                                                    | SUPERSEDED → see G-27          |
| G-14  | HIGH (In progress)              | `.devin/memory/BRAIN.md` (2026-10-27) still lists the Cloudflare/R2 exposure as OPEN with manual, per-token rotation; the 2026-11-02 review adds a pasted Neon password (rotation requested, not confirmed). Not re-verified against providers today.          | OPEN (recorded)                |
| G-21  | OPEN (partial)                  | 33 files under `apps`, `packages`, `services`, `config`, `scripts` still contain `integratewise`. The entry's text names `SpineInnovLabs/spineworkspace-live` as the achieved final target; the live org is `SpineInnovTech` (ADR-2026-10-16-01).            | OPEN (partial), text stale     |
| G-23  | OPEN (phase 2 in progress)      | `check-developer-entry-points-alignment` passes. Phases 3–5 unchanged.                                                                                                                                                                                       | OPEN, gate green               |
| Q-1   | Open question                   | `services/gateway/src` carries `clerk-auth.ts`, `descope-auth.ts`, `descope-callback.ts` **and** Neon principal handling (`auth.ts`, `neon-auth-principal.test.ts`). The 2026-11-01/02 release decision was "retain Neon Auth; Descope in login code is a compatibility alias", and a `fix/clerk-replace-descope` branch produced three ERROR previews. No ADR records the decision or a retirement path for the other two.                                                        | WIDENED → see G-28             |
| Amendment 2026-10-08 | "remaining `tenantId === iw-customer-zero` branches are defects" | One remains: `apps/mcp-servers/src/gateway/request-context.ts:27` (`tenantId === "iw-customer-zero" \|\| tenantId === "customer-zero"`).                                                                                                      | OPEN, one defect               |
| Vocabulary rule (glossary §18) | banned in new text  | 36 source files match `Cognitive Twin\|IQ Hub\|DigitalTwin\|Twin Workbench`. Most are legacy view identifiers (`iq-hub-view.tsx`, `services/knowledge/src/iq-hub.ts`). One is structural: `packages/contracts/src/platform/twin-workbench.ts` (3.9 KB) is re-exported by `packages/contracts/src/platform/index.ts:8`. **Correction (same day):** the file has no direct importer but its exports are used by 15 files via the barrel — a naming gap, not dead code. Renamed to `ai-workbench.ts` in PR #780. | NEW → see G-29 (corrected)     |

The register header still reads "Describes commit `0ebc224c` · Surveyed 2026-08-31". The addendum appended today describes `696a650a`.

---

## 6. Continuity and documentation hygiene — FAIL (convention)

| Surface                                   | Last updated                         | Drift                                                                                                                                                  |
| ----------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/continuity/LATEST-HANDOFF.md`       | 2026-10-26 (antigravity, `26889a02`) | ~20 merged PRs, a Vercel production promotion and a lane inversion since. `pnpm continuity:handoff` was not run by any Nov-1/2 session.                 |
| `.devin/memory/BRAIN.md`                  | 2026-10-27                           | Still describes the pre-#761 release baseline. Latest daily note is `2026-10-21.md`.                                                                   |
| `.agent-lock/active-writer.json`          | 2026-09-18 (devin-cli)               | Claims `apps/web/lib/projection-registry/**` and account-success paths; 29 commits have touched those paths since. Dead letter — clear or renew.        |
| `docs/CHANGELOG.md`                       | #775                                 | #777 (auth/onboarding rebuild, product-visible) and #778 (P0, 45 files) have no entries.                                                               |
| `docs/evidence/2026-11-02/`               | 7 files                              | None for #777 or #778 despite both being well beyond L0-trivial; the `Evidence:` footer convention requires one.                                       |
| `docs/operations/go-live-checklist.md`    | 2026-11-02 snapshot                  | Baseline paragraph 18 PRs old; no mention of #778's deploy preconditions.                                                                              |
| `docs/canonical/17-…GAP-REGISTER.md`      | header 2026-08-31, addenda to 10-24  | G-13 stale, G-21 org name stale, no entry for the lane inversion or the dead CI job (added today).                                                     |

The 2026-11-02 review also counted eight or more concurrent v0 chats on this repository with an incomplete consolidation. Nothing in the tree designates a single owner for deploy or rollback.

---

## 7. Recommended sequence

Ordered by what unblocks the most, not by effort.

1. **Decide the lane policy, then fast-forward.** If `dev` → `staging` → `main` stands, `dev` and `staging` can be fast-forwarded to `main@696a650a` with zero conflicts and PR bases restored to `dev`; if `main`-first is intentional for V1, amend `AGENTS.md` so the next agent does not "fix" it. Either way, retarget #779 and this PR accordingly.
2. **Close #778's four preconditions before any Worker deploy**, in order: register scopes for every production OAuth client, apply `0012_workspace_activations` to the tenants D1, approve the CircleCI hold, then run the allowed/refused token calls and a real host connection. Record each in the go-live checklist with SHA, UTC time and receipt.
3. **Fix the dead CI test job** (`ci.yml` lines 126–128: drop the three missing package filters) and record the first real pass/fail count as the typecheck/lint/test debt baseline. One line of change; it restores a signal that has been absent for two weeks.
4. **Re-derive release identity live** (Vercel deployment SHA, Cloudflare gateway/connector version IDs) and redeploy gateway from current source through CI so the live scope set matches `index.ts`. Gate 13 cannot proceed until this is true.
5. **Isolate `SPINE_DATABASE_URL` per environment** (Neon branch for Preview/Development) before any further preview-based acceptance.
6. **Write the missing continuity records**: changelog and evidence entries for #777 and #778, a fresh `LATEST-HANDOFF.md`, clear the September write-lock, and add an ADR that names Neon Auth as product login with a retirement plan for `clerk-auth.ts` / `descope-auth.ts` (G-28).
7. **Then the canonical items**, in register order: a decision on the AI continuity store (G-10) unblocks G-05; G-02 needs its ADR-2026-08-31-03 turned into a schema and a service; rename `packages/contracts/src/platform/twin-workbench.ts` (G-29, done in PR #780 — exports are live, deletion was the wrong call); remove the last `iw-customer-zero` branch only after the proof, since it sets the Customer Zero access profile.

---

## 8. Commands run (proof)

All on `main@696a650a` in a fresh checkout, 2026-11-03.

| Command                                                                                                                                   | Result                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `git ls-remote --heads origin main dev staging`                                                                                           | `main 696a650a`, `dev 994c073d`, `staging 9517f76c`                                     |
| `git log --oneline origin/main..origin/dev`; `…origin/main..origin/staging`                                                               | both empty (strict ancestors)                                                           |
| `git log --oneline origin/dev..origin/main`; `git rev-list --count origin/staging..origin/main`                                           | 6 commits; 11                                                                           |
| `gh pr list --state merged --limit 40 --json number,baseRefName`                                                                          | #761–#775 base `dev`; #777, #778 base `main`                                            |
| `gh pr view 778 --json body,additions,deletions,changedFiles`                                                                             | +2523/−362, 45 files, 4 unticked pre-deploy items                                        |
| `gh pr checks 779`                                                                                                                        | all hard gates pass; "Unit Tests (active packages — non-blocking signal)" **fail**      |
| `gh run view 41465440483 --job 125344947080 --log`                                                                                        | `x No package found with name '@spineworkspace/act' in workspace` → exit 1              |
| `grep -rl --include=package.json '"name": "<each excluded name>"'`                                                                        | `@spineworkspace/act`, `spineworkspace-normalizer-service`, `@spineworkspace/think` missing |
| `node scripts/check-architecture-boundaries.mjs --strict`                                                                                 | exit 0, "All architecture boundaries pass."                                             |
| `node scripts/check-deployment-policy.mjs`                                                                                                | exit 0                                                                                  |
| `node scripts/check-developer-entry-points-alignment.mjs`                                                                                 | exit 0, OK                                                                              |
| rg `Personal Contextual Spine\|PersonalContextualSpine\|personal-contextual-spine` in `{apps,packages,services,contracts}`                | 0 matches                                                                               |
| rg `ActivationBridge\|Activation Bridge\|DiscoveryEngine\|Discovery Engine` in `{apps,packages,services}` `*.ts,tsx`                       | 5 files, all `packages/platform-mfe`                                                    |
| rg `@spineworkspace/hermes-spine-memory` importers                                                                                        | `packages/hermes-spine-memory/src/index.ts`, `services/conformance/src/ownership.ts`    |
| `grep -n 'In-memory\|Production: Replace' apps/web/lib/core/twin-memory/store.ts`                                                         | lines 3, 4, 20                                                                          |
| rg `tenantId\s*===?\s*["']iw-customer-zero["']`                                                                                           | 1: `apps/mcp-servers/src/gateway/request-context.ts:27`                                 |
| rg `Cognitive Twin\|IQ Hub\|DigitalTwin\|Twin Workbench` in source `*.ts,tsx`                                                             | 36 files                                                                                |
| rg `platform/twin-workbench\|./twin-workbench` importers                                                                                  | only `packages/contracts/src/platform/index.ts:8` (file-level). Follow-up grep for its exported identifiers: 15 importing files via `@spineworkspace/contracts` |
| `grep -rIl -i integratewise apps packages services config scripts` (excl. docs/node_modules/dist)                                         | 33 files                                                                                |
| `find services/agent-registry/src -type f`                                                                                                | 1 file                                                                                  |
| `ls services/gateway/src \| grep -Ei 'auth\|clerk\|descope\|neon'`                                                                        | `clerk-auth.ts`, `descope-auth.ts`, `descope-callback.ts`, `auth.ts`, `neon-auth-principal.test.ts`, … |
| `grep -ci couchdb services/continuity/README.md` and lines 70–80                                                                          | 4 mentions, all stating CouchDB is not a dependency                                     |
| `grep -c '778\|696a650a\|0012' docs/operations/go-live-checklist.md`; rg in `docs/CHANGELOG.md`                                           | 0; no matches                                                                           |
| `git log --oneline --since=2026-09-18 -- apps/web/lib/projection-registry apps/web/components/domain-views/account-success \| wc -l`     | 29                                                                                      |
| `cat .agent-lock/active-writer.json`                                                                                                      | owner `devin-cli`, started 2026-09-18                                                   |

## 9. Boundary

- No deployment, Worker version, D1/Neon state, Vercel environment variable or credential was read or changed. Sections 3.3, 3.4 and G-14 carry forward 2026-11-02 observations and are labelled as such.
- `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` were not run; the debt baseline in 4.2 remains to be measured.
- G-08, G-09, G-20, G-24 and G-25 were not re-audited.
- The Capability/Govern/Hermes authority chain was not re-traced; the strict boundary check passing is the only evidence offered for it today.
- This analysis was produced from a v0 session; no `pnpm continuity:handoff` write was made (v0 is not a registered continuity host).
