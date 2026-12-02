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
3. **The OAuth signing secret question is open, not proven.** An earlier draft of this note
   concluded the vault copy was stale. That conclusion was not supported by the evidence, and it is
   withdrawn. What is actually established:

   - Deployed configuration, read from `/workers/scripts/spineworkspace-mcp-connector/settings`
     (non-secret bindings only): `OAUTH_ISSUER=https://auth.spineworkspace.com`,
     `OAUTH_RESOURCE=https://mcp.spineworkspace.com`, `OAUTH_HS256_SECRET` present as
     `secret_text`, `OAUTH_PRIVATE_KEY` present as `secret_text`, and **no `OAUTH_PUBLIC_JWK`
     binding**.
   - The validator (`services/gateway/src/lib/jwt.ts`) accepts `HS256 | RS256 | EdDSA`, requires a
     numeric `exp`, requires `iss` to match, and accepts `aud` as either a string or an array. For
     HS256 it requires a non-empty environment secret and compares an HMAC-SHA256 signature.
   - The token presented carried a matching `iss`, an `aud` array containing both accepted resource
     values, a future `exp`, and non-empty `sub`, `tenant_id` and `scope`, with `alg: HS256`. It was
     rejected with `401 {"error":"invalid_token"}`.
   - That response does not name the failing check, and several layers can produce it: the HMAC
     signature, the claim allowlist in `mcpAccessTokenClaimsAllowed`, the granted-scope check, or a
     membership resolution failure. **Root cause is unresolved.** A signature mismatch remains the
     leading hypothesis given the claim set, but it is not established, and no further token will be
     minted to probe it.
   - Resolution requires the supported issuance path (One Auth consent) or confirmation from the
     owner of the deployed signing material.

4. **Four inspected services hold zero direct secrets** — `mcp-gateway`, `ai-provider-mcp`,
   `one-access` and (from the earlier probe) `spineworkspace-mcp-gateway`. Zero direct bindings is
   not evidence of missing credentials; finding 5 shows what each of them binds instead.

5. **The zero-binding Workers are architecturally different, not simply empty.**
   `/settings` shows why: `spineworkspace-mcp-gateway` holds **9 service bindings**, plus an AI
   binding, Vectorize, D1 and KV — it is wired to other Workers and needs no direct secrets.
   `spineworkspace-ai-provider-mcp` holds **only 2 plain-text bindings** and no service bindings,
   and `spineworkspace-one-access` holds **only a D1 binding**. Those two have neither secrets nor
   service wiring, which is consistent with an incomplete deployment and cannot be read as healthy.
6. No value was read. No secret was written, synchronised or rotated. The temporary credential file
   used for the probe was deleted after use.

## What this does not establish

- Whether each Worker can actually use the secret it holds: that is an authenticated request, not an
  inventory.
- Whether `spineworkspace-mcp-gateway`, `-ai-provider-mcp` and `-one-access` are deployed correctly.
- Anything about Vercel or Neon bindings; those inventories were not read.
