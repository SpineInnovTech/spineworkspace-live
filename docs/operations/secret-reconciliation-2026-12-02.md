# Secret reconciliation — 2026-12-02

Read-only, names only. No secret value was read into this document, printed to a log or
committed. Values stay in Infisical and in the Workers secrets store.

## Method

1. Declared names: every `KEY=` in `**/.env.example`, `**/.dev.vars.example`,
   `**/.dev.vars.template`, plus binding-ish keys in `wrangler.toml` / `wrangler.jsonc`.
2. Vault inventory: `GET /api/v3/secrets/raw` for project `6b21acb7-79c9-48bf-82e7-bf1a4dc9c031`,
   environments `prod`, `staging`, `dev`, `test` (read-scope service token). Key names only.
3. Registry: `infra/secrets/registry.yaml`.
4. Cross-compare the three sets.

## Counts

| Set                                         | Count                |
| ------------------------------------------- | -------------------- |
| Declared in repository configuration        | 147                  |
| Present in Infisical `prod`                 | 135                  |
| Registered in `infra/secrets/registry.yaml` | 23                   |
| Infisical `dev`                             | 74                   |
| Infisical `staging`                         | 0                    |
| Infisical `test`                            | 404 — path not found |

The declared count is inflated: the wrangler extraction also catches non-secret `vars`
keys and a few nested object names. Treat the lists below as the actionable subset.

## Finding A — credential-shaped names declared by services, absent from the `prod` vault

26 names. A service that reads one of these at runtime has no value in the vault.

```
AI_GATEWAY_API_KEY          AWS_ACCESS_KEY_ID           AWS_SECRET_ACCESS_KEY
DASHCOPE_API_KEY            DATABASE_URL_UNPOOLED      FIGMA_ACCESS_TOKEN
FIRECRAWL_API_KEY           GITHUB_MODELS_TOKEN         GROK_API_KEY
HF_TOKEN                    HUBSPOT_CLIENT_SECRET       JULES_API_KEY
JWT_SECRET                  MAIN_DATABASE_URL_UNPOOLED  MCP_CONNECTOR_API_KEY
NEON_AI_GATEWAY_TOKEN       OPENCODE_ZEN_API_KEY        PIPELINE_SERVICE_SECRET
SPINE_DATABASE_URL          SUPABASE_ACCESS_TOKEN       SUPABASE_SERVICE_ROLE_KEY
VERCEL_OIDC_TOKEN            ZAI_CODING_API_KEY          NEXT_PUBLIC_NANGO_PUBLIC_KEY
NEXT_PUBLIC_SENTRY_DSN      INFISICAL_SECRET_PATH
```

`INFISICAL_SECRET_PATH`, `NEXT_PUBLIC_*` and `VERCEL_OIDC_TOKEN` are not vault secrets in the
usual sense (path configuration, build-time public keys, CI-issued token). The remaining 22 are
credentials a runtime would need.

**Not a proven outage.** A Worker can hold these as Cloudflare Worker secrets, which Infisical
does not report. Absence here means "not in the vault", not "not set". Verifying each binding
requires reading the deployed Worker's secret list, which this environment has no credential for.

## Finding B — 112 vault keys never referenced by the repository

Mostly platform and identity credentials: `CLERK_*`, `COGNITO_*`, `DESCOPE_HOST_KEY_*`,
`CF_ACCESS_*`, `CIRCLECI_*`, `DATADOG_*`, `CLOUDFLARE_*`, `CONTEXT_*`. Either they are consumed by
infrastructure outside this repository, or they are stale. Neither can be decided from the
repository alone.

## Finding C — registry drift

38 credential-shaped names are declared by services but have no entry in
`infra/secrets/registry.yaml`:

```
AI_GATEWAY_API_KEY          APPROVAL_SIGNING_SECRET     AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY       BRAVE_API_KEY               CLOUDFLARE_WORKERS_AI_TOKEN
DASHCOPE_API_KEY            DATABASE_URL_UNPOOLED      FIGMA_ACCESS_TOKEN
FIRECRAWL_API_KEY           GITHUB_MODELS_TOKEN         GOVERN_SERVICE_SECRET
GRAFANA_SERVICE_ACCOUNT_TOKEN  GROK_API_KEY             HF_TOKEN
HUBSPOT_CLIENT_SECRET       INFISICAL_SECRET_PATH       IW_ONBOARDING_SECRET
JULES_API_KEY               JWT_SECRET                  MAIN_DATABASE_URL_UNPOOLED
MCP_CONNECTOR_API_KEY       NEON_AI_GATEWAY_TOKEN       NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
NEXT_PUBLIC_NANGO_PUBLIC_KEY  NEXT_PUBLIC_SENTRY_DSN    OMNIROUTE_API_KEY
OPENCODE_ZEN_API_KEY        OPENROUTER_API_KEY          PIPEDRIVE_API_TOKEN
PIPELINE_SERVICE_SECRET     SPINE_DATABASE_URL          SUPABASE_ACCESS_TOKEN
SUPABASE_SERVICE_ROLE_KEY   SUPERMEMORY_API_KEY         VERCEL_OIDC_TOKEN
WEBHOOK_REPLAY_TTL_SECONDS  ZAI_CODING_API_KEY
```

The registry describes 23 entries with provider, scope and `used_by`; the codebase declares 38
credential-shaped names it does not describe. The registry is therefore not the source of truth it
claims to be.

## What this does not establish

- No value was read, compared or recorded.
- No binding was verified at runtime.
- Environment parity is unproven: `staging` is empty and `test` has no `/` folder, so any service
  promoted through those environments has no vault backing at all.

## Status after this change

- **Done:** the 38 credential-shaped names from Finding C are registered in
  `infra/secrets/registry.yaml` with `classification`, `provider`, `scope`, `used_by`,
  `observed`, `verification` and `rotation`. Names and metadata only; no values.
- **Done:** `SPINE_VERIFICATION_PASSWORD`, read by the verification-account bootstrap and never
  present in `prod` by design, is registered as `conditional` so the coverage gate stops flagging
  it.
- **Done:** the external-coverage baseline ratchet shrank from 101 to 84 credentials, because a
  newly declared credential must be removed from the baseline. `check:external-coverage` is green:
  "External coverage OK. Baseline still to declare: 5 hosts, 84 credentials."
- **Already enforced, not newly wired:** `scripts/vault-check.mjs` runs in
  `.github/workflows/secrets-vault.yml` on pull requests that touch `.env*`, `*.dev.vars`,
  `wrangler.*` or `package.json`; `scripts/validate/check-external-coverage.mjs` runs as
  `check:external-coverage`. CircleCI has no equivalent, and adding a third checker would duplicate
  both.
- **Still open:** the 84 credentials and 5 hosts left in the baseline; Finding A's 26 names are
  registered but not verified in any runtime; nothing was synchronised into any environment.

## Recommended next actions

1. Register the 38 names above in `infra/secrets/registry.yaml` with provider, scope and `used_by`
   — declarations only, no values.
2. Run `scripts/vault-check.mjs` in CI on every change that adds a secret-shaped name. It already
   diffs the branch against the vault and exits non-zero on an unregistered key; it is not part of
   the default pipeline.
3. Decide per environment whether `staging` and `test` are intentionally unbacked. If they are not,
   the promotion path cannot work and that is a release blocker, not a cleanup task.
