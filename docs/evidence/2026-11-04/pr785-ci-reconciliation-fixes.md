# PR #785 CI reconciliation fixes — 2026-11-04

## What broke on the consolidation head (`2de8b0be`)

| CI job | Failure | Root cause |
|---|---|---|
| Governed execution chain (hard gate) | `services/mcp-connector` `oauth-code-binding.test.ts` 39/47 + `oauth.test.ts` 3 ("G-18 browser-bound consent flow") — all 401 "Sign-in failed" | Neon Auth session fixture JWTs minted **no `aud` claim**; `audienceAllowed` (packages/types/src/neon-auth.ts) correctly fail-closes on empty `aud` since the AUTH-01 hardening. |
| Governed execution chain (hard gate) | same suite, 2 cases (`…/mcp`, `…/mcp/` resource binding) after sign-in fix | `verifyJWT`'s hardened audience check is exact-match; the removed legacy `value.includes("spineworkspace")` fuzzy match was what admitted RFC 8707 sub-path resource audiences (`acceptedMcpResources` = origin + origin`/mcp`). |
| Unit Tests (signal) | `services/conformance/src/static-canon.test.ts` GATE-04 (stop-ship) | EstateHub merge added `apps/web/components/estate/intelligence-memory.tsx:7` with a literal `model: "GPT-4o"` — a concrete model id outside the router (canon law 11). |

Baseline (`main@6826b39e`, PR #783) for comparison: `oauth-code-binding.test.ts` passed 47/47 and static-canon passed — both failures are regressions of the consolidation; the 38 failing `apps/web` test files were already failing at baseline and are untouched.

## Fixes (landed in `96cdee51`, verified in this record)

1. `services/mcp-connector/src/oauth-code-binding.test.ts`, `services/mcp-connector/src/oauth.test.ts` — fixture session JWT payloads now carry `aud: NEON_BASE` (mirrors `makeSessionJwt`, which already set `aud`, and `packages/types/src/neon-auth-acceptance.test.ts`).
2. `services/mcp-connector/src/handlers/tools.ts` (`verifyAuth`) — passes `trustedAudiences: acceptedMcpResources(configuredResource)` to `verifyJWT`: exactly this server's origin and `/mcp` endpoint resource, matching what `mcpAccessTokenClaimsAllowed` already enforces. No weakening of the strict verifier; the fuzzy domain-substring trust stays removed.
3. `apps/web/components/estate/intelligence-memory.tsx` — provider rows use generic display copy ("Frontier models" / "Open-weight models") and the comparison copy drops the concrete "GPT-4o" id, clearing the GATE-04 scan (canon law 11: no concrete model outside the router).

## Proof

- `pnpm --filter ./services/mcp-connector exec vitest run src/oauth-code-binding.test.ts src/oauth.test.ts` — **86/86 pass** (was 42 failing); re-verified on `96cdee51`
- `pnpm test:governed-chain` — **15/15 turbo tasks pass** (capability, govern, hermes, pipeline, connector, projection-engine, mcp-connector)
- `pnpm --filter ./services/conformance exec vitest run` — **91 passed, 15 skipped** (static-canon GATE-04 clean; was 1 stop-ship failure); `static-canon.test.ts` 24/24 re-verified on `96cdee51`
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean
- Toolchain: pnpm 10.4.1 (pinned), `pnpm install --frozen-lockfile` clean; local Node 26 vs CI Node 22.

## Not proven / boundary

- No deployment, secret, or migration change. The preview-origin/CORS allowlist gap (Vercel/v0 preview hosts vs Gateway `ALLOWED_ORIGINS` + `isProjectionEntryHostname`) is documented as exposed-not-introduced and remains open.
- Vercel check failures on PR branches (deploymentEnabled map vs required Vercel checks) unchanged here — process/config decision.
- apps/web's 38 failing test files and `check:gateway-dev-isolation` remain pre-existing baseline failures.
