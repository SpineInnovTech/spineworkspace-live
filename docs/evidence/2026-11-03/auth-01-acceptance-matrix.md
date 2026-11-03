# AUTH-01 — acceptance matrix for both session verifiers

**Date:** 2026-11-03
**Card:** AUTH-01 · P0 — complete the auth acceptance contract without replacing Neon Auth
**State:** **Proven locally** (source and tests only)
**Boundary:** no runtime, credential, schema, migration or deployment change

## What the card required

> Correct issuer accepted; unconfigured issuer/subdomain/path, missing/wrong
> audience, bad signature, unsupported algorithm, malformed/missing/expired
> lifetime, revoked session and cross-environment tokens rejected as applicable
> to each verifier. Keys are selected from trusted configuration, not arbitrary
> token URLs.

Two verifiers guard the product: the generic Gateway verifier
(`services/gateway/src/lib/jwt.ts`) and the Neon Auth product-session verifier
(`packages/types/src/neon-auth.ts`). Before this pass the Gateway verifier had
algorithm and lifetime coverage plus helper-level issuer/audience tests, and the
Neon Auth verifier — the one that actually guards product login — had no
negative coverage at all.

## Coverage added

### `packages/types/src/neon-auth-acceptance.test.ts` — 33 tests

| Requirement | Cases |
| --- | --- |
| Correct issuer accepted | configured issuer; issuer origin as audience |
| Unconfigured issuer | different origin, subdomain, look-alike host, same-origin different path, plain `http`, missing issuer |
| Audience | missing, empty list, foreign, look-alike, non-string |
| Lifetime | missing `exp`, non-numeric `exp`, expired, future `nbf` |
| Subject | missing `sub` |
| Algorithm | `none`, `HS256`, `RS512`, `ES256`, missing `alg` |
| Signature | key absent from the JWKS, unknown `kid`, tampered payload |
| Key selection | JWKS fetched from the configured issuer; **no fetch at all** for an untrusted issuer |
| Cross-environment | test-lane token to the production verifier and the reverse, both with no key fetch |
| Base URL hardening | `http`, embedded credentials, query string, fragment, empty, non-URL |

### `services/gateway/src/lib/jwt-acceptance.test.ts` — 15 tests

| Requirement | Cases |
| --- | --- |
| Correct issuer accepted | valid HS256; valid RS256 against the configured key |
| Signature | wrong HS256 secret, RS256 signed by a foreign key, tampered payload, malformed token, no verification secret configured |
| Audience | missing, wrong, look-alike |
| Issuer | unconfigured, missing, Descope session rejected before any key fetch |
| Cross-environment | test-lane token to the production verifier and the reverse |

The existing `jwt-verifier-hardening.test.ts` (9 tests) and
`jwt-trusted-issuer.test.ts` (16 tests) continue to cover the algorithm
allowlist, lifetime, and issuer/audience helper semantics.

## Validation

| Check | Result |
| --- | --- |
| `@spineworkspace/types` tests | 130 passed / 130 (9 files) |
| `@spineworkspace/types` typecheck | pass |
| `@spineworkspace/gateway` tests | 1112 passed, 5 skipped, 0 failed (107 files) |
| `@spineworkspace/gateway` typecheck | pass |

The nine identity/principal failures recorded in the 2026-11-03 board entry are
resolved in the current tree: the previous run reported 9 failed / 1088 passed,
and the current run reports 0 failed / 1112 passed, which is those nine plus the
fifteen new Gateway cases.

## Still unproven

- **Revoked-session behaviour.** Revocation is a session-store concern, not a
  JWT claim check; neither verifier can prove it from a token alone. It needs a
  live session store and an explicit revocation path.
- **The environment-specific issuer, key and audience values themselves.** The
  matrix proves the verifiers reject what they should; it does not prove that
  the deployed development and production environments are configured with the
  intended values. That belongs to ENV-01/ENV-02.
- **Any live acceptance.** No sign-in, no deployed Gateway, no real token.

## Next smallest action

ENV-01 can now treat the AUTH-01 local contract as satisfied and proceed to the
isolated development topology, carrying the two open items above as its own
acceptance obligations.
