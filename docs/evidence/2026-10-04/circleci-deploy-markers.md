# CircleCI — pnpm bootstrap fix (image corepack unusable) + deploy markers

> **Update:** Legacy v1.1 `record_deploy_marker()` curl was superseded by official Smart Deployments (`circleci run release`). See `circleci-smart-deployments.md`.

**Date:** 2026-10-04
**Trace:** SPINE-OPS
**Scope:** `.circleci/config.yml` only (build/CI config; no product code, no deploy).

## What happened

The first real runs of the static config (`.circleci/config.yml` @ `f19658da6` and its
merges) failed in the shared `setup_pnpm` command at **step 102**, twice over —
two independent defects in the image's bundled corepack:

**1. EACCES** (runs `85b303a1` setup, `95c0aeb2` dev, `bd689b28` main, `0d311738` fix branch):

```text
Internal Error: EACCES: permission denied, unlink '/usr/local/bin/pnpm'
  at async EnableCommand.generatePosixLink (corepack.cjs)
```

`cimg/node:22.11` ships root-owned `/usr/local/bin/pnpm` and `/usr/local/bin/pnpx`.
Plain `corepack enable` runs as the `circleci` user and dies trying to unlink them.

**2. Registry key rotation** (run `19a5b909`, after the `sudo corepack enable` fix):

```text
Error: Cannot find matching keyid: {"signatures":[…],"keys":[…]}
  at verifySignature (corepack.cjs)
  at fetchLatestStableVersion (corepack.cjs)
```

The image's corepack predates npm's registry signing-key rotation, so **any** corepack
fetch fails signature verification — `sudo` fixed the unlink but the shim still dies.

Because `setup_pnpm` is shared, both failures hit **every** job family: the `ci` gate,
plus the `release-validate` / `release-publish` jobs.

Runs observed (project slug `circleci/56de6307…/21501f76…`):

| Revision | Branch | Result | Note |
| --- | --- | --- | --- |
| `947dbd3` | circleci-project-setup | failed | legacy auto-gen npm config (`build-and-test/test-node`) — fixed by PR #297 |
| `f19658d` / `04d7570` | setup / chunk-fix | succeeded | legacy `setup-workflow` + `chunk-task` runs (dynamic-config=true), not the static gate |
| `2ba1676` | dev, staging, main | failed | static `ci` gate — EACCES (step 102) |
| `74059c6` | circleci-project-setup | failed | static `ci` gate — EACCES (step 102) |
| `ea1ee8b` | circleci-project-setup | failed | `sudo` corepack — keyid signature failure (step 102) |

## Fix — drop corepack, install the pin via npm

```bash
wanted="$(node -p "require('./package.json').packageManager.split('@')[1]")"
if ! pnpm --version 2>/dev/null | grep -qx "${wanted}"; then
  sudo rm -f /usr/local/bin/pnpm /usr/local/bin/pnpx
  sudo npm i -g --no-fund --no-audit "pnpm@${wanted}"
fi
pnpm --version
```

- **Single source of truth**: the version comes from `package.json#packageManager`
  (`pnpm@10.4.1`) — no second pin in the CI config.
- **No corepack in the path**: npm's registry fetch has no signature-rotation
  problem, and `sudo` clears the root-owned shims.
- The image's existing pnpm is reused only when its version already matches the pin.

## Deploy markers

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
- `bash -n` on the scripts extracted from the parsed YAML (`setup_pnpm` install
  step + `release-publish` publish step) — both clean.
- `node -p` pin extraction against the real `package.json` — `10.4.1`.

## Boundary / open items

- Verification pipeline run for this commit follows the push; not executed at
  commit time.
- Marker end-to-end path unproven (needs `CIRCLE_TOKEN` + a non-dry publish).
- Legacy duplicate runs (`setup-workflow` + `chunk-task`) persist because the
  project has `dynamic-config=true`; they are a separate project-settings
  cleanup, not part of this change.
