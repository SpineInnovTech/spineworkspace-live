# Host-managed connector acceptance (HC-01 / HC-02)

Date: 2026-11-12 · Trace: SPINE-SEC, SPINE-ECO, SPINE-VERIFY
Redaction: code references and test results only.
Decision context: [ADR-2026-11-12-02](../../canonical/adr/ADR-2026-11-12-02-connection-ownership-modes-and-registry.md).

## How an external host reaches Spine today

An MCP host (for example ChatGPT, Claude or Grok) authorizes through Spine Network MCP's OAuth server
(`services/mcp-connector/src/lib/oauth-auth-server.ts`):

- authorization code with PKCE, bound to a verified Neon Auth session and active tenant membership;
- a stateless access token valid for 3,600 seconds, plus a rotating refresh token.

Tool calls verify the token's signature, issuer, audience, expiry, tenant, subject and non-empty scope
(`handlers/tools.ts`, `verifyAuth`). Membership is re-checked at code redemption and at refresh.

## Findings

| Item | Before this change | After |
| --- | --- | --- |
| **HC-01** an authorized host invokes a capability | Proven locally by the consent-chain end-to-end tests (`oauth.test.ts`, `oauth-code-binding.test.ts`) | Unchanged; live external-host acceptance not done |
| **HC-02a** a removed or suspended member's host is refused | **Not enforced on issued tokens.** The token kept working for up to an hour, with the role it was minted with | Tokens now carry `sub_type` (`user` or `client`) and `client_id`. A person's token re-checks active membership in its tenant on every call. A regression test fails on the previous code |
| **HC-02b** revoking a host's delegation in the Console stops that host | **Not linked.** Console revocation updates `host_consent_records` (Tenants), but MCP tokens carried no client id and nothing consults those records at call time | Not yet fixed; follow-up task |
| Gateway-forwarded MCP calls | A call carrying the Gateway assertion but no `x-user-role` defaults to `Admin` (`handlers/tools.ts`). The Gateway re-stamps identity headers after verification, so this should be unreachable | Hardening follow-up: default to least privilege after auditing every forwarding path |

## Residuals

- Tokens minted before `sub_type` existed keep their prior behavior until they expire (at most one hour after release).
- Machine grants (`client_credentials`) have no membership to re-check. They are revoked by rotating the client
  secret and its refresh tokens, and their access tokens stay valid until expiry.

## Proof (local)

- `oauth-code-binding.test.ts` "stops an already-issued person token…" (HC-02): the issued token is
  accepted, refused after suspension, accepted after reactivation and refused after the member's row is deleted.
  With the verification change removed, this test fails.
- MCP connector full suite: 487 passed. Typecheck clean.
