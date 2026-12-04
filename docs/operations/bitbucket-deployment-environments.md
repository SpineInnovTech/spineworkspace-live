# Bitbucket deployment environments

**Symptom:** no deployment environment exists in Bitbucket for `iworg/spineworkspace-live`.

**Cause, measured:** `bitbucket-pipelines.yml` declared **zero** `deployment:` keys. Bitbucket creates an environment
only when a step names one, so no environment was ever created, and environment-scoped variables had nowhere to live.
This was not a missing click in the UI — it was a missing declaration in the pipeline.

## What now declares them

Two **manual** custom pipelines, added without touching `default` or `pull-requests`:

| Custom pipeline | `deployment:` | Runs |
| --- | --- | --- |
| `deploy-test` | `test` | `deploy-platform.sh --environment test --service core` |
| `deploy-production` | `production` (manual trigger) | `deploy-platform.sh --environment prod --service core` |

Nothing deploys automatically. Gates still run on the default and PR paths exactly as before.

## Creating the environments and their variables

```bash
# 1. Dry run: prints the whole plan, creates nothing.
node scripts/release/setup-bitbucket-deployments.mjs

# 2. Apply, with a token that has workspace membership + pipeline scope, and the values exported in your shell.
BB_USER=you@example.com BB_TOKEN=… \
  CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_ZONE_ID=… \
  NEON_DATABASE_URL=… CLERK_SECRET_KEY=… INFISICAL_TOKEN=… MIRROR_GH_TOKEN=… \
  node scripts/release/setup-bitbucket-deployments.mjs --apply
```

The script is idempotent: it looks up existing environments and variables and updates rather than duplicating. Values
are read from the shell, never stored in the repository, and every credential is created with `secured: true`.

### Variables per environment

| Environment | Variable | Secured | Note |
| --- | --- | --- | --- |
| test | `CLOUDFLARE_API_TOKEN` | ✓ | test-scoped token from Infisical |
| test | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_ZONE_ID` | | |
| test | `NEON_DATABASE_URL`, `CLERK_SECRET_KEY` | ✓ | test branch / test instance |
| test | `GATEWAY_BASE_URL` | | `https://gateway-test.spineworkspace.com` |
| production | `CLOUDFLARE_API_TOKEN`, `NEON_DATABASE_URL`, `CLERK_SECRET_KEY` | ✓ | production values |
| production | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_ZONE_ID` | | |
| production | `CONFIRM_PRODUCTION=1` | | `deploy-platform.sh` refuses prod without it |
| production | `GATEWAY_BASE_URL` | | `https://gateway.spineworkspace.com` |
| repository | `INFISICAL_TOKEN` | ✓ | read by `scripts/vault-check.mjs` |
| repository | `MIRROR_GH_TOKEN` | ✓ | read by the `mirror-downstream` step |

## What this does not do

Creating an environment and storing a variable is configuration, not a deployment. No service is released by this
change, and the production step still requires a human to start it and `CONFIRM_PRODUCTION` to be present. Whether the
values are correct is proven only by a run whose result is read back.
