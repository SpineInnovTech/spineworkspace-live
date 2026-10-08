# Evidence — prod vault + compiled TEST authority (2026-10-08)

Redaction-first. No secret values.

## Scope

Close M0/M2 tree gaps on `fix/prod-vault-compiled-authority-context-fetch`: one Infisical folder (`prod`), one Descope project (`P3HJyxn…`), compiled EffectiveConfig as TEST serving authority, Twin Orient only through Gateway `context:fetch`, fail-closed tenant/principal on leftover live paths.

## What is proven

| Check | Result |
| --- | --- |
| `@spineworkspace/config` vitest | 37/37 pass |
| Gateway boot + Twin machine + context-fetch | 15/15 pass |
| Twin `buildTwinContext` | 3/3 pass |
| Projection KPI `default_current` guard | 4/4 pass |
| Architecture boundaries | pass |
| `SPINE_ENV=test` fabric equivalence | PASS |
| TEST compile SHA | `effectiveConfigSha=f32be684972d…` `envConfigSha=a6d9e8ace41e…` |
| Prod compile SHA (embedded, not deployed) | `effectiveConfigSha=739774b3fb81…` |
| Live TEST `/health` | 200 `{status:ok,service:gateway}` |
| Live TEST EffectiveConfig health | `status=loaded` `authority=compiled` `environment=test` `envConfigSha=a6d9e8ace41e…` `mismatch=null` |
| Live unauthenticated `/api/v1/auth/me` | 401 |
| Live Twin internal fetch without `x-iw-gateway-auth` | 401 `TWIN_GATEWAY_AUTH_REQUIRED` |
| TEST gateway deploy | `gateway-test` version `1cf71e01-3d02-44b0-a00b-8abfbb1d10d1` routes `gateway.test.spineworkspace.com`, `auth.test.spineworkspace.com` |

## Vault (names only)

Infisical MCP was unreachable; CLI listed the `iw-providers` **prod** folder. Values are not recorded here.

Present (among others): `DESCOPE_MANAGEMENT_KEY`, `GATEWAY_CONNECTOR_AUTH_SECRET`, `DATABASE_URL`, `NEXT_PUBLIC_DESCOPE_PROJECT_ID`.

Cloudflare Secrets Store on TEST gateway binds (names only): `DESCOPE_MANAGEMENT_KEY`, `GATEWAY_CONNECTOR_AUTH_SECRET`, `CONTEXT_FETCH_ASSERTION_SECRET`, `OAUTH_HS256_SECRET`.

Drift: Infisical key `DESCOPE_PROJECT_ID` still names the retired TEST Descope project. Worker `[env.test.vars]` / YAML use `P3HJyxn…`. Infisical keys `OAUTH_ISSUER` and `OAUTH_RESOURCE` still name the retired public domain. Do not treat those vault strings as compile authority.

## What is not proven

- T1 sign-up / session mint: live `GET /api/v1/descope/health` returned `Descope management API unreachable`.
- T2/T3 isolation journeys against a minted session.
- Twin-orchestrator TEST worker deploy (code only).
- context-fetch / mcp-connector TEST redeploy after secret-name alignment.
- Cloudflare **prod** deploy (not performed).
- Infisical `test` folder remains empty; Neon TEST branch is still the TEST relational overlay (`relational.branch: test`).

## Invariant

No authenticated membership → no tenant authority → no tenant-scoped read/write/execution. Customer Zero is membership only, never a missing-session fallback.
