# IW-Spine-Network OpenAI Plugin Release

**Status:** Pre-submission implementation package; not submitted or deployed by this document.

## Product boundary

`IW-Spine-Network` is the single public MCP-backed plugin submitted to the
OpenAI universal plugin directory for use in ChatGPT and Codex. It is not an
"OpenAI Connector." OpenAI hosts the client experience; IntegrateWise owns the
MCP resource server, One-Auth authorization server, Gateway policy boundary,
and private managed runtime.

| Surface | Exposure | Ownership |
| --- | --- | --- |
| `IW-Spine-Network` plugin | Public directory after approval | IntegrateWise |
| `iw-spine-network` npm package | Public npm package | IntegrateWise |
| `mcp.integratewise.ai/mcp` | Public, authenticated MCP endpoint | IntegrateWise |
| `auth.integratewise.ai` | Public OAuth discovery and consent surface | One-Auth / IntegrateWise |
| Spine schema, MCP Pool, managed connector runtime | Private | IntegrateWise |
| Provider credentials and tenant authority | Private | IntegrateWise |

## Required OpenAI/OAuth topology

```text
ChatGPT or Codex (OAuth client)
  -> mcp.integratewise.ai/mcp (MCP resource server)
  -> auth.integratewise.ai (One-Auth authorization server)
  -> IntegrateWise Gateway (token validation and derived authority)
  -> private managed connector, provider, policy, and Spine runtime
```

The MCP resource must publish protected-resource metadata. One-Auth must
publish OAuth 2.1 or OpenID Connect discovery metadata, support PKCE-compatible
clients, preserve the `resource` parameter, issue narrowly scoped tokens, and
validate user membership and consent before token issuance. The Gateway derives
tenant/workspace authority from the validated token; no request header supplied
by a client can establish that authority.

## Release gates

All gates require recorded evidence. A source file, fixture, or local test is
not proof of a deployment.

| Gate | Required evidence | Current source status |
| --- | --- | --- |
| Public endpoint | HTTPS `mcp.integratewise.ai/mcp` reachable from an external review environment | Unverified |
| Protected-resource metadata | Public `/.well-known/oauth-protected-resource` response points only to One-Auth | Implemented locally; live unverified |
| One-Auth discovery | Public authorization-server/OIDC metadata, JWKS, authorization and token endpoints | Implemented locally; live unverified |
| OAuth safety | PKCE flow proves login, membership selection, consent, correct resource/audience, and token rejection after revocation | Not evidenced |
| Public enablement | `MCP_EXTERNAL_OAUTH_ENABLED=true` only after the OAuth safety gate | Deliberately disabled |
| Governance | Production Governance service binding and approval/receipt/reconciliation proof | Not provisioned/evidenced |
| Tool contract | Server enumerates only the approved public semantic tool set with accurate metadata | Local manifest present; live unverified |
| Plugin package | Valid `.codex-plugin/plugin.json`, MCP definition, skills, and no private material | Created locally |
| OpenAI prerequisites | Verified publisher identity and `api.apps.write` / Apps Management write access | Requires account-owner action |
| Submission | Portal draft includes listing, policy URLs, test cases, server URL, auth details, countries, and attestations | Not started |

## Prohibited release shortcuts

- Do not expose the Spine schema, MCP Pool, connector tokens, provider keys, or
  internal service bindings through plugin metadata, tool output, or logs.
- Do not enable external OAuth by changing a flag without the live membership
  and consent proof.
- Do not claim OpenAI directory publication based on npm publication.
- Do not submit a localhost, test, placeholder, or unverified endpoint.
- Do not allow `approve_action` to claim execution without a governed receipt
  and reconciliation status.

## Submission handoff

1. In ChatGPT Developer Mode, register the live MCP endpoint and complete its
   One-Auth connection.
2. Record the generated `plugin_asdk_app_...` connection ID in the private
   release system; do not commit it to this repository.
3. Create a local test mapping in a deployment secret/configuration, then run
   the test cases in `submission/test-cases.md`.
4. Use the OpenAI plugin submission portal to submit the MCP server from
   scratch, with the verified IntegrateWise identity.
5. Upload the requested listing content, logo/screenshots, support links,
   privacy/terms URLs, country availability, policy attestations, and reviewer
   credentials only through the portal.
6. Retain the resulting submission ID, review result, deployment version, and
   production verification evidence in the release record.
