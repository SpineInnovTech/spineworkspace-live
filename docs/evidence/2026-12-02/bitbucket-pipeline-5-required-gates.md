# Bitbucket Pipeline #5 (`main` @ `5a4579625`) — Required gates failure

**Scope:** Reproduced locally from `5a4579625` (matches Bitbucket `main` when Pipeline #5 ran). **No publish step** (by design).

## Root causes (order)

1. **No `turbo build` before `check-runtime-boundaries.sh`** — first hard fail is `@spineworkspace/continuity` typecheck (`Cannot find module '@spineworkspace/spine-schema'`). CircleCI/GitHub `gate` runs `pnpm exec turbo build` before the same script; the initial `bitbucket-pipelines.yml` did not.
2. **No disposable Postgres for storage proofs** — end of `check-runtime-boundaries.sh` runs `check-storage.mjs`, which requires `SPINE_LOCAL_STORAGE_TEST_OWNED=true` and PostgreSQL on `127.0.0.1:5432` (CircleCI `node-storage` / GitHub `gate` `services.postgres`).
3. **`@spineworkspace/gateway` typecheck** (after build) — `context-bundle-route.test.ts` still used legacy `interaction.placement`; `index.ts` referenced `authority.workspaceId` on `AuthorityOk`.

## Fix (this branch)

- `bitbucket-pipelines.yml`: `postgres` service, wait for port 5432, env vars, `pnpm exec turbo build`, estate `check:external-hosting` gates.
- Gateway typecheck repairs above.
- Local mirror: `docs/operations/bitbucket-ci.md`, `pnpm run ci:bitbucket`.

## Land note

Workspace **1 GB limit** on `iworg` blocked push of `9b4081df3` (`feat(platform): land the Pure Platform presence pass`). Land CI fixes via a **minimal cherry-pick** onto Bitbucket `main` when quota allows, or from GitHub PR branch `cursor/frontend-estate-p0-8555`.