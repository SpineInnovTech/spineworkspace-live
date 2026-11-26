# Tools, MCP servers and public packages: live check, 26 November 2026

Run from a Claude Code cloud session on the `claude/lucid-ptolemy-lvuq11` branch.

## Spine Network MCP (what every AI host connects to)

| Step                                                                         | Result                                                                                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `POST https://mcp.spineworkspace.com/mcp` (initialize, no token)             | `401` with `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource/mcp"`       |
| `GET .../.well-known/oauth-protected-resource/mcp`                           | `200`, resource `https://mcp.spineworkspace.com/mcp`, authorization server `https://auth.spineworkspace.com` |
| `GET https://auth.spineworkspace.com/.well-known/oauth-authorization-server` | `200`, dynamic client registration endpoint, S256 PKCE                                                       |
| `GET https://gateway.spineworkspace.com/health`                              | `200`, build commit `0fea2a5087c8…`                                                                          |
| `GET https://gateway.spineworkspace.com/api/v1/connectors/catalog` (public)  | `200`, marketplace counts: 191 apps (128 available), 9 AI hosts, 15 MCP servers, 5 accelerators, 6 MCP tools |

Any host that supports MCP OAuth (Claude, ChatGPT, Cursor, VS Code, opencode) can discover the sign-in. A full
sign-in from each host needs a person in a browser and was not run here.

## Coding-agent MCP servers (`pnpm mcp:agents:probe`)

These 27 servers are loaded by at least one client after rendering:

- Claude Code: 11
- Cursor: 26
- VS Code: 14
- opencode: 11

| Result                                           | Servers                                                                                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Reachable, sign-in required (OAuth discoverable) | iw-spine, github, devin, cloudflare-api, cloudflare-bindings, cloudflare-builds, cloudflare-observability, cloudflare-browser, cloudflare-containers, mcp-server-neon, lovable, vercel, mintlify |
| Reachable, open                                  | deepwiki, cloudflare-docs, spineworkspace-docs, openaiDeveloperDocs, exa-code, google-drive, supermemory-docs                                                                                    |
| npm package exists                               | context7 (pinned 1.0.31; latest 4.8.0), filesystem, infisical, playwright                                                                                                                        |
| Developer machine only                           | terraform (binary), iw-mcppool-http (localhost broker)                                                                                                                                           |
| Failing                                          | Perplexity: the tunnel `perplexity-mcp.spineworkspace.com` answers Cloudflare 530, because its local origin is not running                                                                       |

Removed from the configs:

- `mintlify-index`: `index.mintlify.com` does not resolve. The registry now marks it `unreachable`.

Found while rendering:

- `.mcp.json` used the VS Code format (`servers`, `${input:…}`), so Claude Code loaded none of its 11 servers. It is now
  `mcpServers` with `${VAR}` references.
- `.vscode/mcp.json` named a path on one developer's laptop (`/Users/…/.perplexity-mcp/start.mjs`) and a legacy stdio
  bridge that duplicated `iw-spine`.
- `iw-spine` was configured with Descope host-key headers in three clients. Coding agents now sign in with One Auth
  OAuth (ADR-2026-11-26-01). The broker and discovery paths that read the host-key template in `mcp-global.json` are
  unchanged.

## Tool integrations used by the codebase

| Tool       | How this session reaches it            | Result                                                                                                                             |
| ---------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare | API through the session proxy          | Accounts readable (`200`). `/user/tokens/verify` answers `401` because the token is account-scoped                                 |
| GitHub     | MCP                                    | Authenticated as the founder's account                                                                                             |
| Neon       | MCP                                    | 5 projects readable, including SpineWorkspace (`long-lake-80169625`)                                                               |
| CircleCI   | API through the session proxy          | Authenticated. The project slug `gh/SpineInnovTech/spineworkspace-live` answers `404`; the org is out of credits (earlier finding) |
| Infisical  | API through the session proxy, and MCP | `403`: "Your token has expired"                                                                                                    |
| OpenRouter | API through the session proxy          | Key valid, about 250 credits remaining                                                                                             |
| Lovable    | MCP                                    | Authenticated, 3 workspaces                                                                                                        |
| Replit     | MCP                                    | Authenticated, `spineworkspace-live (1)` listed                                                                                    |
| Clerk      | MCP                                    | Authenticated (the Platform console still signs in with Clerk; it is to move to One Auth)                                          |
| Vercel     | MCP                                    | Authenticated, Hobby plan (no Vercel deploys, per founder direction)                                                               |
| npm        | Public registry                        | Reads work. Not logged in here: publishing runs on the founder's machine                                                           |

## Public packages (`pnpm release:packages:check`)

All 8 packages passed the check. They were packed, inspected, installed from the tarballs into an empty project, and
every entry point imported:

- `@spineworkspace/contracts@1.1.0`
- `@spineworkspace/gateway-sdk@0.2.0`
- `@spineworkspace/connector-contracts@1.0.0`
- `@spineworkspace/projection-contracts@1.0.0`
- `@spineworkspace/design-system@1.0.0`
- `@spineworkspace/sdk@1.2.0`
- `@spineworkspace/spine-schema@1.0.0`
- `iw-spine-network@1.1.0`

The npm scope `@spineworkspace` does not exist yet. The registry answers "Scope not found", so the npm organization
must be created before the first publish.
