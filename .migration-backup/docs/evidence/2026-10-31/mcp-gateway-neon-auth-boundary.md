# MCP gateway Neon Auth discovery boundary — source evidence

Date: 2026-10-31. Candidate: PR #724 (`codex/mcp-gateway-neon-auth-discovery`). Trace: SPINE-AUTH → SPINE-CAP → SPINE-OPS. This records source validation; it is not a production release receipt.

## Verified in source and focused checks

- Managed Neon Auth JWTs are verified by the shared issuer/JWKS verifier. A subject resolves to an active `tenant_users` membership in the Gateway D1 projection; a requested tenant selects only among that subject's active rows. Missing binding, inactive membership, foreign tenant, ambiguous multi-tenant selection, expired or tampered JWT fail closed.
- Neon identity plus membership permits scoped discovery with an empty capability list. MCP tool/resource calls, REST compatibility, upstream/direct connector proxy, and vault paths return 403 before downstream invocation. Legacy host access-key and service-token paths are preserved.
- Focused Vitest suite: 16/16 passed, including signed EdDSA, membership selection and spoofing, legacy HS256, discovery-only responses and no downstream call on denied invocation. A targeted TypeScript check of the resolver and tests passed with local D1 type stubs.
- The original PR head `4d510022199465731667119822b307eb1c94bff3` passed `ci/circleci: gate`. This evidence follow-up requires its own green gate. No full live Worker route, D1 membership, custom-domain or active binding readback was performed.

## Rollout and acceptance

PR #727 adds the public `apps/mcp-servers` Worker as a distinct `mcp-gateway` target in the protected CircleCI release inventory. Do not publish this change through the similarly named `mcp-pool` target. The on-demand production validation must compare the candidate Neon issuer and D1 binding with Gateway, confirm an existing 100%-active Worker and its preowned custom domain, run typecheck/tests and Wrangler dry-run, and capture the previous version. A missing prerequisite blocks publication.

After the `approve-production` hold, CircleCI publishes the immutable reviewed SHA, checks the active version/bindings/domain and health, then records `release-receipt.json` and the `spine-release-YYYYMMDDTHHMMSSZ-<SHA12>` tag. Live acceptance separately uses an authorized Neon principal with an active membership to confirm tenant-scoped discovery returns no implied tool grant, and each invocation/proxy/vault negative path remains 403 without downstream execution. Test missing and revoked membership as negative cases. No production deployment is claimed here.

## Rollback

If the protected release or live negative checks fail, use the CircleCI recorded previous `mcp-gateway` Worker version and exact production lane rollback. Preserve the existing custom-domain owner; a conflicting or absent owner is a preflight stop, not a route to create implicitly. Review the release receipt and active version after rollback. This PR changes no canonical records, credentials, auth policy or production traffic.
