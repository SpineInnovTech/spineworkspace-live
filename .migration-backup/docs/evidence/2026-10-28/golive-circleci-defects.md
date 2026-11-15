# CircleCI go-live defects

Date: 2026-10-28. Branch: `fix/golive-circleci-defects` from `origin/dev` `97fd7db1476981321939bc3e3256effacf30c6e4`. Status: **Proven locally** for the release-script checks below. Not deployed. No production pipeline was triggered from this change.

## What actually blocks a later production release

`origin/main` is `6f90d5f6e7bc62f1ce6f20d3e23a622fc8d8b7c4`. Its `ci/circleci: gate` is success. An on-demand release on that same commit already ran: `validate-production` succeeded, `approve-production` was approved, and `publish-production` failed (workflow `9b496ede-30c1-4035-be18-4badeb02eb22`, job `45d6b4a8-3f4c-4c31-926c-b3dbf559a132`, 2026-10-28T16:13:12Z). This environment could not read the CircleCI log (no CircleCI API token; the app page does not return the log).

Validation and publication run the same script. Validation stops before tags and Worker mutation. The first publication-only step is a dry-run push of `spine-release-<UTC>-<SHA>`. Commit `4ce906197` on main tried to authenticate that push by adding `git -c http.https://github.com/.extraheader=AUTHORIZATION: basic …` when `GITHUB_TOKEN` is set. That does not replace CircleCI's checkout header. `http.extraheader` is multi-valued: local git config still holds the checkout `Authorization` value, and `-c` adds a second one. GitHub rejects two `Authorization` headers, so the tag dry-run fails and the script exits before `wrangler` deploy. Re-running publication on `6f90d5f6` hits the same function.

The active-version helper also called `exit` on a bad read. Inside the rollback trap that aborts the rest of the trap, so a later Worker and the saved route snapshot are not restored.

The non-blocking active-package unit-test step (continue-on-error) is not this failure. It was not changed.

## Descope versus Neon Auth

Do not replace Descope. The live consent failure is Descope `403 E011016`: `https://auth.spineworkspace.com/oauth/callback` is not on the project's approved domain list. Discovery, S256, and the redirect to project `P3KImUawqbaEhUX8Ihoep2ojGTNt` already work. That is an allowlist gap, not a broken provider. A Neon Auth migration is a different project and was not started.

Exact setting: Descope console for project `P3KImUawqbaEhUX8Ihoep2ojGTNt`, project settings field `trustedDomains` (Approved / trusted domains). Management API: `GET` then `POST /v1/mgmt/project/settings`, same field. Add the hostname `auth.spineworkspace.com` to the existing list. Do not replace the list with only that host. `scripts/descope/bootstrap-project.ts` writes the whole `trustedDomains` string, so a partial `--trusted-domains` value would delete domains already stored.

`docs/operations/descope-project-p3kim-setup.md` records the domains applied for the test lane (`auth.test…`, `app.spineworkspace.com`, and others). `auth.spineworkspace.com` is not in that list. The product callback is `${OAUTH_ISSUER}/oauth/callback` on the auth host.

## Lane

PR #693 (`dev` → `staging`) and PR #698 (`staging` → `main`) are already merged. They were not merged again, and no `staging` → `main` PR was opened. `origin/dev` does not contain main's later CI commits (`check-runtime-boundaries.sh` cloudflare-adapters build, and the broken tag-header function). This branch does not copy that broken function.

## Checks actually run

- `node --test scripts/release/push-release-tag.test.mjs scripts/release/circleci-release-plan.test.mjs scripts/release/frontend-routes.test.mjs scripts/release/frontend-version.test.mjs` — 76 pass.
- `node --test scripts/release/production-prerequisites.test.mjs` — 12 pass. Missing candidate evidence still fails before any external command.
- `bash -n scripts/release/circleci-production.sh` and `bash -n scripts/release/push-release-tag.sh` — clean.
- `node scripts/check-evidence.mjs` — clean.
- `git diff --check` — clean.
- `GET https://app.spineworkspace.com/login` — 200. The login document still names the build chunk `page-3d9a81e387c97107.js` recorded before the failed publication, so that publication did not replace the live web bundle.
- `GET https://auth.spineworkspace.com/.well-known/oauth-authorization-server` — issuer `https://auth.spineworkspace.com`, `code_challenge_methods_supported` includes `S256`.

## Not proven

A fresh production publication, the exact CircleCI log line, a live Descope sign-in after the domain is added, consent, `spine.proof.echo`, or workspace resume. No Cloudflare route or Worker was changed from this session.
