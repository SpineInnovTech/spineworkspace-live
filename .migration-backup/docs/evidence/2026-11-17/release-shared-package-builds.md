# Build shared packages before frontend Cloudflare builds

Date: 2026-11-17. Branch `fix/release-build-shared-packages`, based on `dev` at `aff3a51b`.

## Gap

The production executor (`scripts/release/circleci-production.sh`) and the dev and test frontend
publisher (`scripts/circleci/publish-frontend.mjs`) ran `build:cf:<env>` for `web`, `marketing` and
`platform` without building those apps' workspace dependencies. Backend services already build
theirs with `turbo run build --filter=./services/<service>...`.

Three shared packages publish compiled output only (`exports` point to `dist/`), `dist/` is
gitignored, and none builds on install:

| Package | Imported by |
| --- | --- |
| `@spineworkspace/contracts` | `platform` (66 imports); `web` maps it to source through `tsconfig` paths |
| `@spineworkspace/sdk` (`/browser-session`) | `web` (4) and `platform` (2) |
| `@spineworkspace/spine-schema` | `platform` (3) |

In a clean checkout, those imports cannot resolve until the packages are built. `marketing` uses
source-only packages, so it is unaffected today; it gets the same step so it stays safe.

## Change

- Production executor: `pnpm exec turbo run build --filter="@spineworkspace/$service^..."` runs
  before `build:cf:prod` for `web`, `marketing` and `platform`.
- Frontend publisher: the same dependency build runs before `build:cf:<environment>`.
- Tests: the existing build-order test now expects the dependency builds; new tests cover Platform
  and the publisher.

## Evidence

- `bash -n scripts/release/circleci-production.sh` passes.
- `node --test scripts/release/circleci-release-plan.test.mjs scripts/circleci/publish-frontend.test.mjs`:
  119 of 119 pass with wrangler 4.76.0, the pinned version.
- Not verified: a real CircleCI run. This environment has no CircleCI access, and GitHub check
  results return 403.

## Rollout

1. Merge to `dev` and let the dev and test pipelines build `web` and `platform`.
2. Production only through the governed release, with approval.
3. Rollback: revert the commit. Nothing is deployed by this change on its own.
