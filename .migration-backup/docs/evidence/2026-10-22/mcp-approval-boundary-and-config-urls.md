# MCP approval boundary and config-driven host URLs — 2026-10-22

**Scope:** `services/mcp-connector`

**Related findings:** `docs/yc-w27/01-FUNDAMENTAL-ISSUES-AUDIT.md`

- FI-03: an AI host can approve its own action.
- FI-10: residual hardcoded and retired-brand values on live paths.

## Change

- **Approval over MCP is a request only.** `approve_action` returns `approval_pending_human_verification` with a Workbench approval path. It never calls Govern, and no caller-supplied field can turn it into an approval:
  - the input schema is strict, so `interactive_confirmation` and `user_presence_token` are rejected;
  - the previous presence branch is deleted.
- **The approval link reads `WEB_APP_URL`,** which the config fabric resolves from the `platform-bindings.yaml` `web_url` rule. If the variable is unset, the response carries `approval_url: null`, the `approval_path` and `approval_url_unconfigured: true`. No default host is substituted.
- **The ChatGPT connector descriptor reads its hosts from deployment variables** resolved by the config fabric:
  - `GATEWAY_URL` for the custom-connector server;
  - `MCP_GATEWAY_URL` for the direct server;
  - `AUTH_ORIGIN` for the authorization server.

  Any binding that is missing is listed in `unconfigured`, and nothing is filled in for it.

## Checks run

| Check                                                                                                       | Result                          |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `tsc --noEmit` for `services/mcp-connector`, on the committed tree (temporary worktree)                     | Clean                           |
| `vitest run` for `services/mcp-connector`, on the committed tree                                            | 14/14 files, 138/138 tests pass |
| `continuity-bridge.test.ts`: "FI-03: a host cannot claim human presence to approve over MCP"                | Pass                            |
| `chatgpt-connector.test.ts`: "never invents hosts: missing config-fabric bindings are reported, not filled" | Pass                            |

## Not proven by this change

- **Deployment.** None was performed.
- **Deployment variables.** The four URL variables are not yet set in any wrangler environment, so deployed workers report these bindings as unconfigured until the production rollout sets them.
- **Production approval flow.** End-to-end ChatGPT approval is not verified in production. It is blocked on the production gateway, auth and MCP hosts.
