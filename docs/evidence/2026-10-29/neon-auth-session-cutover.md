# Neon Auth session cutover

Live JWKS check: GET of the configured issuer's `/.well-known/jwks.json` returned HTTP 200, `application/json`, one key. Algorithm EdDSA, key type OKP, curve Ed25519, key id present. Key material was not recorded.

Tests use a local Ed25519 key and a mocked JWKS URL. They do not call the live issuer.

- Gateway `src/neon-auth-principal.test.ts`: 2/2
- Gateway Descope project-binding regression `src/lib/jwt-descope-project-binding.test.ts`: 7/7
- MCP connector `src/oauth.test.ts` and `src/oauth-code-binding.test.ts`: 67/67
- Web session route and cookie challenge: 25/25
- Web Neon sign-in and account menu: 13/13
- Store token authority: 8/8

No deploy, publication, or merge.

Follow-up: product OAuth consent no longer calls Descope JWKS. Gateway verifier rejects a Descope issuer when NEON_AUTH_BASE_URL is set, without fetching that JWKS. Gateway tests 11/11. MCP OAuth tests 67/67.
