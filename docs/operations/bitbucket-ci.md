# Bitbucket Pipelines — required gates

**Source of truth remote:** `git@ssh.bitbucket.org:iworg/spineworkspace-live.git` (see [REPO_GUARDIAN.md](../../.github/REPO_GUARDIAN.md)).

**Config:** `bitbucket-pipelines.yml` at repository root — runs on every branch and pull request. **Does not publish** (no `wrangler`, deploy scripts, or tag push).

## GitHub vs Bitbucket

| Host | Role |
|------|------|
| **Bitbucket** | Canonical git + **required CI** (Pipelines) |
| **GitHub** | Mirror / Cloud Agent work; **ignore** failing Vercel and legacy Netlify checks (see [DECOMMISSION_VERCEL_NETLIFY.md](./DECOMMISSION_VERCEL_NETLIFY.md)) |

Open pull requests and merges on **Bitbucket**. A green Bitbucket **Required gates** step is authoritative for policy changes in this repo.

## Local mirror (before push)

```bash
pnpm run test:bitbucket          # YAML contract only (fast)
```

Full gates (same commands as Pipelines; needs disposable Postgres):

```bash
docker run --rm -d --name spine-storage-ci -p 5432:5432 \
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16
export SPINE_LOCAL_STORAGE_TEST_OWNED=true SPINE_STORAGE_TEST_PORT=5432
pnpm run ci:bitbucket
# docker rm -f spine-storage-ci
```

Bitbucket attaches a **postgres** service to the step; Pipelines sets `SPINE_LOCAL_STORAGE_TEST_OWNED` and waits for `127.0.0.1:5432` before `check-runtime-boundaries.sh` (storage proofs).

## Custom pipeline

Bitbucket UI → **Run pipeline** → custom: **required-gates** (same step as default/PR).