# Bitbucket required gates — build order and current failures

Date: 2026-12-02
Status: In progress
Trace: SPINE-OPS

## What was measured

Ran the Bitbucket `required-gates` step locally on a clean `pnpm install --frozen-lockfile`
(pnpm 10.4.1, node 22), on branch `feat/verification-attestations`.

| Gate                              | Before the fix                                                                                           | After `pnpm -r --filter './packages/*' build`                  |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `test:repository-boundary`        | pass                                                                                                     | pass                                                           |
| `check:architecture`              | pass                                                                                                     | pass                                                           |
| `check-runtime-boundaries.sh`     | **fail** — `TS2307: Cannot find module '@spineworkspace/spine-schema'`, then `@spineworkspace/contracts` | fails on real type errors instead (see below)                  |
| `check-web-authority.sh`          | **fail** — `TS2307` for workspace packages                                                               | fails on real type errors and a missing `@clerk/nextjs` module |
| `check-deployment-policy`         | pass                                                                                                     | pass                                                           |
| `check-deployment-ownership`      | pass                                                                                                     | pass                                                           |
| `check-cloudflare-build-bindings` | pass                                                                                                     | pass                                                           |

## Root cause of the build-order failure

Workspace packages publish their types from `dist` (`packages/spine-schema` has
`main: ./dist/index.cjs`, `types: ./dist/index.d.ts`). `pnpm install` does not build them, so any
typecheck gate that imports a workspace package fails with `TS2307` on a clean clone, before reaching a
real assertion. The pipeline now builds `./packages/*` immediately after install.

## What still fails, and why it is not this change

Two gates fail on genuine type errors:

- `services/gateway`: `Property 'workspaceId' does not exist on type 'AuthorityOk'` and a test literal
  passing `placement` to a shape that does not declare it.
- `apps/web`: `Cannot find module '@clerk/nextjs'`, plus Clerk client-option type mismatches.

`git diff origin/main HEAD -- services/gateway apps/web packages/contracts packages/model-gateway`
is empty, and the failing lines (`authority.workspaceId`, the `@clerk/nextjs` import) exist verbatim
on `origin/main`. These are pre-existing on the branch's base, not introduced here.

## Gates added to the canonical pipeline

Four validations that existed as scripts but were not enforced by the Bitbucket `required-gates` step
are now part of it, each verified locally on this branch:

| Gate               | Command                                                     | Local result                         |
| ------------------ | ----------------------------------------------------------- | ------------------------------------ |
| Commit proof       | `node scripts/validate/check-commit-proof.mjs HEAD`         | ✓ 5 verification entries             |
| Evidence           | `node scripts/validate/check-evidence.mjs`                  | ✓ clean                              |
| External coverage  | `node scripts/validate/check-external-coverage.mjs --check` | ✓ External coverage OK (baseline 73) |
| Vault registration | `node scripts/vault-check.mjs`                              | ✓ 0 secret-like keys unregistered    |

`vault-check` is diff-scoped: it fails only when the branch introduces a secret-shaped name that is not
registered in Infisical, so it cannot block unrelated changes. It requires the `INFISICAL_TOKEN`
secured repository variable, and the step now declares `clone: depth: full` because it diffs against
`origin/main`.

Registering the runtime-only credentials also required shrinking
`config/providers/external-coverage.baseline.json` from 84 to 73 entries — the ratchet fails when a
declared name is still listed as undeclared. Note that this checker writes its violations to **stderr**;
capturing only stdout reports a false clean.

## CircleCI

`.circleci/` was **not** removed. Nineteen files still reference it, including two gates this pipeline
runs (`scripts/validate/check-deployment-ownership.mjs`, `check-cloudflare-build-bindings.mjs`) and the
release scripts under `scripts/release/`. Deleting the directory without migrating those references
would break the gates that currently pass. Retirement needs its own scoped change.
