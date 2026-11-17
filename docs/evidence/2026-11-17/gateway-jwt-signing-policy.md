# Gateway JWT signing policy

Date: 2026-11-17. Branch `fix/gateway-jwt-signing-policy`, based on `dev` at `aff3a51b`.

## Defect

`signJWT` in `services/gateway/src/lib/jwt.ts` swallowed every failure of a configured
`OAUTH_PRIVATE_KEY` (unparseable JSON, a public key in its place, a secret-store read error) and
signed with HS256 instead. The published JWKS advertises one RS256 key, so the downgrade was
invisible, and a verifier that holds only the published key rejects the token.

## Token classes

| Class | Signed in | Verified by | Policy |
| --- | --- | --- | --- |
| `session` (24 h) | `auth.ts`: signup, password login, provider sign-in | Gateway and MCP connector, both with `OAUTH_HS256_SECRET` | HS256-compatible |
| `oauth-state` | `auth.ts`: OAuth start | Gateway only | HS256-compatible |
| `twin-launch` | `twin-handoff.ts` | Workbench `/work/twin`; existing tests run with only the HS256 secret | HS256-compatible until its consumer is confirmed |
| `service` (60 s) | `lib/service-call.ts` | Downstream workers through `verifyServiceToken`, with no HS256 secret | RS256-only |

## Change

- `signJWT` takes `{ requireRs256, tokenClass }`.
- A configured key that cannot sign: RS256-only classes throw `JwtSigningError`
  (`signing_key_unusable`); other classes log
  `{"event":"jwt_signing_key_unusable","tokenClass":…,"fallback":"HS256"}` and sign HS256 as before.
- No configured key: RS256-only classes throw `signing_key_missing`; other classes sign HS256 as
  before.
- Once per isolate, `jwt_signing_key_not_published` (kid only) is logged when the signing key is
  not the key served at `/.well-known/jwks.json`.
- No token class changes algorithm, and verification is unchanged.

## Evidence

- `https://auth.spineworkspace.com/.well-known/jwks.json` serves one key, `iw-oauth-key-1`,
  RS256, 2048-bit. Its modulus is identical to `PUBLIC_JWK` in `jwt.ts`.
- The public OAuth start routes return 503 (`google sign-in not configured`, same for GitHub), so
  no gateway-signed token is publicly observable. Whether production `OAUTH_PRIVATE_KEY` is set
  and valid is not verified.
- vitest 2.1.9, the gateway's pinned major: `jwt-signing-policy.test.ts` (10 new) and the existing
  `jwt-acceptance`, `jwt-verifier-hardening`, `jwt-trusted-issuer`,
  `jwt-descope-project-binding` and `twin-handoff` suites pass, 57 tests.
- Strict `tsc` on `jwt.ts` and `service-call.ts` passes, with the Workers `Fetcher` type stubbed.
- Not run here: ten broader gateway suites that need the full workspace install. They fail to load
  in this environment on `dev` and on this branch alike.

## Rollout

1. Read-only: confirm the production gateway has `OAUTH_PRIVATE_KEY` and `OAUTH_HS256_SECRET`
   (secret names only).
2. Merge to `dev`, deploy to test, and check that neither log event appears and service calls work.
3. Production only through the governed release, with approval. Watch the same two events.
4. Either event in production means the key is unusable or is not the published key. Changing
   `OAUTH_PRIVATE_KEY` is a separate, approved operation.
5. Rollback: revert the commit. There are no data, schema or secret changes.

Follow-up: make `session` and `twin-launch` RS256-only once their consumers verify with the
published key.
