# Claude as an AI host: readiness of the public MCP door (2026-11-25)

Read-only checks against production plus the repository's OAuth tests. Nothing was registered, no token was
issued, and no configuration changed.

## Live checks

| Check | Request | Result |
| --- | --- | --- |
| MCP endpoint requires a token | `POST https://mcp.spineworkspace.com/mcp` (initialize, no token) | 401, `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource/mcp"` |
| Protected-resource metadata | `GET /.well-known/oauth-protected-resource/mcp` | 200; resource `https://mcp.spineworkspace.com/mcp`; authorization server `https://auth.spineworkspace.com`; availability `enabled` |
| Authorization-server metadata | `GET https://auth.spineworkspace.com/.well-known/oauth-authorization-server` | 200; authorize, token and registration endpoints; PKCE `S256`; grants `authorization_code`, `refresh_token`, `client_credentials` |
| Dynamic client registration is enabled | `POST /oauth/register` with an unsupported auth method (rejected before any write) | 400 `invalid_client_metadata`, not 403 `private_alpha_only`: `MCP_EXTERNAL_OAUTH_ENABLED` is on |
| Authorize validates the client first | `GET /oauth/authorize` with an unknown client and Claude's callback | 400 `Unknown client_id` |
| Sign-in | `GET https://auth.spineworkspace.com/` | 302 to `https://app.spineworkspace.com/login` (One Auth) |

## Source

- `services/mcp-connector/src/lib/oauth-auth-server.ts`: consent requires a verified Neon Auth session and an active
  Neon membership; registered clients get read-only scopes (`mcp:tools mcp:resources continuity:read`, plus
  `continuity:observe` on request); writes, execution, approval and machine grants are never self-registered.
- `oauth-constants.ts`: `acceptedMcpResources` accepts both `https://mcp.spineworkspace.com` and `.../mcp` as the
  token audience, at issuance and at the tool handler (`handlers/tools.ts`), so Claude's RFC 8707 `resource` value
  works.
- `apps/web/lib/hosts/host-registry.ts`: Claude is registered (`claude`, aliases `claude-desktop`, `claude-code`) with
  the setup hint for custom connectors.

## Tests

`vitest` in `services/mcp-connector`: 6 OAuth test files, 114 passed (claim binding, client scope resolution, code
binding, email code, refresh client auth, scopes).

## Not proven here

- The interactive flow: a person adds the custom connector in Claude, signs in, and consents. That needs the owner's
  browser and a Neon Auth account with an active organization membership.
- A tool call through the connector after consent.
- `config/hosts/host-adapters.json` still describes Claude Desktop through Descope host keys on the local MCP pool;
  that path is separate from this OAuth path and conflicts with "No Descope".
