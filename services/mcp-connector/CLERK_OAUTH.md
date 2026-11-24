# Clerk OAuth on the Spine Network MCP resource server

Public MCP endpoint: `https://mcp.spineworkspace.com/mcp`
Clerk issuer: `https://clerk.spineworkspace.com`

Reference: https://clerk.com/docs/guides/ai/mcp/build-mcp-server
(the Hono worker uses the guide's custom `authenticateRequest({ acceptsToken: "oauth_token", audience: resourceUrl })` pattern).

## Boundaries

The MCP path is a protected **OAuth resource server**, not another identity
provider or a replacement for One Auth. Clerk owns authorization/sign-in;
the existing Spine D1 `tenant_users` membership, scope map, tenant MCP pool
registry, Hermes/Governance and tool handlers still decide whether an
authenticated actor may see/call a capability.

- Public `/mcp` requires a Clerk OAuth access token for every request,
  including `initialize` and `tools/list`. Public POST `/` is an
  authenticated compatibility alias with its own origin audience.
- Inbound `cf-worker`, `x-tenant-id`, `x-user-id`,
  `x-user-role` and `X-MCP-Key` cannot bypass Clerk. Only a Gateway
  service-binding request carrying the already configured private assertion
  retains the existing trusted internal path.
- A verified Clerk OAuth subject must match an existing active and
  unambiguous `tenant_users` membership. The `x-tenant-id` value is only
  a selector *among verified memberships*; it cannot create one. Re-link
  existing One Auth subjects to Clerk subjects explicitly through the
  identity binding workflow before allowing a Clerk principal to invoke tools.
- All capability scopes, per-tenant MCP registry/activations, quota and
  approval decisions continue to run as before. No automatic admin role,
  tenant creation, write grant, or secret exposure is added.
- Existing One Auth/Descope OAuth routes under `auth.spineworkspace.com`,
  trusted Gateway calls, SSE transport, and `/v1/` private application routes
  remain implemented; they are not redirected to Clerk.

## Discovery

| Exact resource URI | Public metadata route |
| --- | --- |
| `https://mcp.spineworkspace.com/mcp` | `https://mcp.spineworkspace.com/.well-known/oauth-protected-resource/mcp` |
| `https://mcp.spineworkspace.com` (legacy POST /) | `https://mcp.spineworkspace.com/.well-known/oauth-protected-resource` |

Both metadata documents advertise `authorization_servers:
["https://clerk.spineworkspace.com"]` and their own exact `resource`.
Clients then discover the Clerk authorization server from
`https://clerk.spineworkspace.com/.well-known/oauth-authorization-server`.
Never redirect or proxy the Clerk token endpoint from the MCP worker.

## Clerk / Cloudflare configuration required

1. In Clerk Dashboard → Agents → MCP servers, register the full
   `https://mcp.spineworkspace.com/mcp` URL as a protected resource.
   Verify **Include Audience** is enabled. Clients must authorize with
   `resource=https://mcp.spineworkspace.com/mcp`; a token with
   `aud=https://mcp.spineworkspace.com` alone is not valid for `/mcp`.
2. On the Clerk application using the custom issuer
   `https://clerk.spineworkspace.com`, configure delegated scopes
   needed by existing tools. Read-only starter scopes:
   `mcp:tools mcp:resources continuity:read`. Do NOT automatically
   grant write, approval, observation, internal or broad tenant scopes.
   Check Clerk supports each custom scope and consented token includes it.
3. Bind `CLERK_SECRET_KEY` and `CLERK_PUBLISHABLE_KEY` as Worker
   environment secrets (Cloudflare secret bindings) for each deployed
   environment. Do not put keys in Wrangler `vars`, source, HTTP headers
   forwarded to tools, browser bundles, or this document.
   `CLERK_OAUTH_ISSUER` and `MCP_RESOURCE_URL` are non-secret
   environment-specific Wrangler variables.
4. Keep the existing `GATEWAY_CONNECTOR_AUTH_SECRET` and One Auth
   environment configuration unchanged. Ensure Clerk user subjects
   have an active tenant membership in the D1 database used by the worker.
   Do not rotate secrets to set up this feature.
5. Update the workspace's **root pnpm lockfile** using
   `pnpm install --lockfile-only` (or `pnpm install`), and run:
   `pnpm --filter @spineworkspace/mcp-connector typecheck` and
   `pnpm --filter @spineworkspace/mcp-connector test`
   before merging. Package installs are not performed by adding
   `@clerk/backend` to a package manifest alone.

## Acceptance

Unit/integration tests:
`pnpm --dir services/mcp-connector exec vitest run src/clerk-oauth.test.ts`

Real Clerk sign-in: connect the MCP resource from a client supporting OAuth,
finish Clerk sign-in and consent, then provide the resulting delegated **OAuth
access token** to the server-side acceptance probe (never commit it):

```bash
export CLERK_TEST_OAUTH_ACCESS_TOKEN="<Clerk OAuth access token from a real sign-in>"
export CLERK_TEST_TENANT_ID="<verified tenant membership>"
node services/mcp-connector/scripts/verify-clerk-mcp-live.mjs
```

The live probe discovers both metadata documents and performs real
`initialize`, `tools/list` and `tools/call`, then eight concurrent
tool calls against the deployed host. It cannot run until Clerk tenant
membership, host registration, and credentials are configured.

A 401 must contain `WWW-Authenticate: Bearer resource_metadata="..."`
and, for bad tokens, `error="invalid_token"`. A token from another
issuer, with expired `exp`, lacking `aud`, or having a different
audience is rejected. Clerk **session** tokens are rejected even if
the session belongs to a permitted user. Opaque OAuth access tokens
are verified through Clerk's resource-aware introspection, not by decoding.
If Clerk verification is unavailable, do not fall back to legacy tokens.

Deployment and production promotion remain separate reviewed actions.
