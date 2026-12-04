# Platform PR consolidation — 2026-12-02

Seven pull requests are open against `main` in this repository at once. This is a read-only inventory
of their footprint and overlap, with a proposed order. It is not a review of their intent: file
overlap was measured from the GitHub API, mergeability from each PR's reported state, and no CI
result was available for most of them.

## Inventory

| PR   | Branch                           | Files | +/−           | State    | Top-level areas                                                             |
| ---- | -------------------------------- | ----- | ------------- | -------- | --------------------------------------------------------------------------- |
| #887 | `claude/great-ptolemy-0lp047`    | 25    | +1919/−0      | dirty    | `.claude-plugin`, `config`, `docs`, `plugins`                               |
| #893 | `cursor/platform-live-plan-8555` | 16    | +1119/−56     | unknown  | `apps`, `docs`, `packages`, `scripts`, `services`, lockfile                 |
| #894 | `cursor/frontend-estate-p0-8555` | 42    | +1073/−313    | unknown  | `apps`, `bitbucket-pipelines.yml`, `package.json`, `scripts`, `vercel.json` |
| #895 | `claude/host-onboarding-handoff` | 34    | +1339/−100    | dirty    | `apps`, `docs`, `packages`, `services`                                      |
| #896 | `cursor/fix-required-gates-1035` | 46    | +9454/−16879  | unknown  | `apps`, pipeline, `config`, lockfile, `services`                            |
| #897 | `claude/pure-platform`           | 288   | +63363/−22741 | dirty    | `apps` only                                                                 |
| #898 | `feat/verification-attestations` | 4     | +381/−1       | unstable | `docs`, `package.json`, `scripts/verification`                              |

## Shared-file conflict map

| File                      | PRs                          |
| ------------------------- | ---------------------------- |
| `apps/**`                 | #893, #894, #895, #896, #897 |
| `pnpm-lock.yaml`          | #893, #896                   |
| `package.json`            | #894, #896, #898             |
| `bitbucket-pipelines.yml` | #894, #896                   |
| `docs/CHANGELOG.md`       | #887, #893                   |
| `config/deployments/*`    | #887, #896                   |
| `vercel.json`             | #894 (alone)                 |

Three PRs are reported `dirty` (#887, #895, #897) — they conflict with `main` today and need a rebase
before any merge. `unknown` means GitHub had not computed mergeability when this was collected.

## Proposed order

Least entangled first, so each rebase stays small and the lockfile is touched as few times as
possible.

1. **#887** — isolated to `.claude-plugin`, `config`, `docs`, `plugins`; nothing else touches those.
   Rebase first; it conflicts with `main`, not with another open PR.
2. **#898** (this PR) — four files, no application code; only `package.json` is shared, and only to
   add one npm script.
3. **#893** — smaller `apps` footprint than #896/#897; touches the lockfile, so it must land before
   the two PRs that also rewrite `pnpm-lock.yaml`, or be rebased after them.
4. **#894** — infrastructure config (`bitbucket-pipelines.yml`, `vercel.json`, `package.json`,
   `apps/docs`). Must precede #896, which rewrites the pipeline it edits.
5. **#896** — 26k changed lines including the lockfile and pipeline. Rebase onto #893 and #894
   rather than the reverse; it is the one that will absorb the others' lockfile changes.
6. **#895** — auth hand-off across `apps`, `packages`, `services`; currently dirty. Sequence after
   the pipeline/lockfile work so its rebase is against a stable base.
7. **#897** — 288 files, 86k changed lines, all under `apps/`. Landing it earlier would force
   #893–#896 to rebase a second time. It should be last, and only after its own conflicts clear.

## What this analysis does not cover

- No semantic dependency review: it does not say whether #896's gate fixes are required before
  #897's console work can pass, or whether #895 depends on #893's capability client.
- No CI verdict: most PRs report no conclusion on their checks, so "mergeable" here means "no
  textual conflict", not "passing".
- No deployment risk assessment: several PRs change `vercel.json`, `netlify.toml` and the Bitbucket
  pipeline, and this environment cannot exercise those deploys.

Each PR still needs its owner's review, and the order above should be re-derived from live GitHub
state at merge time rather than applied from this document.
