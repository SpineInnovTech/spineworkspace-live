# CircleCI — corepack EACCES fix + deploy markers

**Date:** 2026-10-04
**Trace:** SPINE-OPS
**Scope:** `.circleci/config.yml` only (build/CI config; no product code, no deploy).

## What happened

The first real runs of the static config (`.circleci/config.yml` @ `f19658da6` and its
merges) failed in the shared `setup_pnpm` command at **step 102 "Enable pnpm"**:

```text
Internal Error: EACCES: permission denied, unlink '/usr/local/bin/pnpm'
  at async EnableCommand.generatePosixLink (corepack.cjs)
```

`cimg/node:22.11` ships root-owned `/usr/local/bin/pnpm` and `/usr/local/bin/pnpx`.
Plain `corepack enable` runs as the `circleci` user and dies trying to unlink them.
Because `setup_pnpm` is shared, this red hit **every** job family: the `ci` gate
(run `85b303a1` on setup, `95c0aeb2` dev, `bd689b28` main) plus the
`release-validate` / `release-publish` jobs that have not run yet.

Runs observed before the fix (project slug `circleci/56de6307…/21501f76…`):

| Revision | Branch | Result | Note |
| --- | --- | --- | --- |
| `947dbd3` | circleci-project-setup | failed | legacy auto-gen npm config (`build-and-test/test-node`) — since fixed by PR #297 |
| `f19658d` / `04d7570` | setup / chunk-fix | succeeded | legacy `setup-workflow` + `chunk-task` runs (dynamic-config=true), not the static gate |
| `2ba1676` | dev, staging, main | failed | static `ci` gate — EACCES (step 102) |
| `74059c6` | circleci-project-setup | failed | static `ci` gate — EACCES (step 102) |

## Fix 1 — unblock `setup_pnpm`

```yaml
if command -v corepack >/dev/null 2>&1; then
  sudo corepack enable    # cimg images have passwordless sudo
fi
```

`sudo` can unlink the root-owned files; corepack then installs shims pinned by
`package.json#packageManager` (`pnpm@10.4.1`), keeping the frozen-install contract.

## Fix 2 — deploy markers

`record_deploy_marker()` in the `release-publish` "Publish selected surface"
script POSTs the CircleCI v1.1 deploy endpoint at each point where a **real**
publish succeeded:

- `services` dev profile — after `pnpm run deploy:<service>:dev`
- `services` non-dev — after `release:deploy`, only when `dry_run != true`
- `gateway` — after the smoke test passes (skipped on the hash-guard `SKIP DEPLOY` path)
- `pages` — after `wrangler pages deploy`

Behavior:

- **Non-fatal by design**: curl/marker failures never fail a release.
- **Skips without `CIRCLE_TOKEN`**: the token must be added as a CircleCI project
  env var (source: Infisical `iw-providers`) to enable Insights deployment
  frequency; until then every marker call prints a skip notice.
- **Dry runs and rollback paths do not mark**: `dry_run=true` (the default) and
  the gateway smoke-failure rollback both exit without a marker; rollbacks are
  visible as the job failure itself.

## Proof

- `circleci config validate .circleci/config.yml` — is valid.
- `bash -n` on the script extracted from the processed YAML (`release-publish`
  publish step) — clean.

## Boundary / open items

- Verification pipeline run for this commit follows the push; not executed at
  commit time.
- Marker end-to-end path unproven (needs `CIRCLE_TOKEN` + a non-dry publish).
- Legacy duplicate runs (`setup-workflow` + `chunk-task`) persist because the
  project has `dynamic-config=true`; they are a separate project-settings
  cleanup, not part of this change.
