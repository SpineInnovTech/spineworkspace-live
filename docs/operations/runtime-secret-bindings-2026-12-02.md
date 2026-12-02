# Runtime secret bindings — 2026-12-02

Fourth source in the reconciliation: what the deployed Workers actually hold. Names only — the
Cloudflare API returns secret names and never values, and no value was read or recorded here.

## Method

1. `GET /accounts/{account_id}/workers/scripts` with the `CLOUDFLARE_API_TOKEN` held in Infisical
   `prod`. **57 Workers** are visible in the account.
2. For each service under reconciliation: `GET /accounts/{account_id}/workers/scripts/{name}/secrets`
   — Cloudflare returns `{name, type}` only.
3. Compare those names with `infra/secrets/registry.yaml` and the Infisical inventory.

## What is bound

| Worker                           | Secrets |
| -------------------------------- | ------- |
| `spineworkspace-mcp-connector`   | 8       |
| `spineworkspace-gateway`         | 10      |
| `spineworkspace-mcp-pool`        | 1       |
| `spineworkspace-govern`          | 1       |
| `spineworkspace-hermes`          | 1       |
| `spineworkspace-mcp-gateway`     | 0       |
| `spineworkspace-ai-provider-mcp` | 0       |
| `spineworkspace-one-access`      | 0       |

Union of names bound across those eight: **15** — `CLERK_JWT_KEY`, `CLERK_SECRET_KEY`,
`CONTEXT_FETCH_ASSERTION_SECRET`, `DESCOPE_MANAGEMENT_KEY`, `GATEWAY_CONNECTOR_AUTH_SECRET`,
`GOVERN_SERVICE_SECRET`, `INFISICAL_TOKEN`, `MCP_CONNECTOR_API_KEY`, `MCP_POOL_API_KEY`,
`OAUTH_HS256_SECRET`, `OAUTH_PRIVATE_KEY`, `REPLIT_AUTH_CLIENT_ID`, `SCHEMA_AI_INTERNAL_TOKEN`,
`SERVICE_SECRET`, `TENANTS_GATEWAY_ASSERTION_SECRET`.

## Findings

1. **Absence from Infisical does not mean absence at runtime.** `MCP_CONNECTOR_API_KEY` is one of the
   26 names Finding A of the reconciliation report listed as "declared but missing from the vault".
   It is bound on `spineworkspace-mcp-connector` right now. The vault is not the runtime inventory.
2. **Twelve runtime secrets have no vault entry at all** — including `OAUTH_HS256_SECRET`,
   `OAUTH_PRIVATE_KEY`, `MCP_POOL_API_KEY`, `SERVICE_SECRET` and
   `TENANTS_GATEWAY_ASSERTION_SECRET`. They are now registered as `runtime-managed`, sourced from
   `cloudflare-worker-secret`, with the binding recorded per Worker.
3. **The vault copy of the OAuth signing secret is not the deployed value.** A short-lived HS256
   token minted with the Infisical `OAUTH_HS256_SECRET` was rejected by
   `https://mcp.spineworkspace.com/mcp` with `401 invalid_token`, under both the vault's issuer
   (`auth.integratewise.ai`) and the deployment's (`auth.spineworkspace.com`). Either the deployed
   secret differs or the Worker verifies with a public JWK. Either way: **do not treat the vault as
   authoritative for deployed secrets**, and verify before any vault-to-runtime synchronisation.
4. **Four services hold zero secrets** — `mcp-gateway`, `ai-provider-mcp`, `one-access` among them.
   That is consistent with them reading configuration at runtime through a binding or a service,
   but it is also consistent with them not being functional. It cannot be distinguished from the
   API alone and must not be reported as either.
5. No value was read. No secret was written, synchronised or rotated. The temporary credential file
   used for the probe was deleted after use.

## What this does not establish

- Whether each Worker can actually use the secret it holds: that is an authenticated request, not an
  inventory.
- Whether `spineworkspace-mcp-gateway`, `-ai-provider-mcp` and `-one-access` are deployed correctly.
- Anything about Vercel or Neon bindings; those inventories were not read.
