# Retire inactive Descope Web bindings — source evidence

Date: 2026-10-31. Candidate: PR #722 (`fix/retire-descope-web-bindings`). Trace: SPINE-AUTH → SPINE-CAP → SPINE-OPS. This is source validation, not a production release receipt.

## Change and proof

- Removed Web-only `DESCOPE_PROJECT_ID` and `NEXT_PUBLIC_DESCOPE_PROJECT_ID` Wrangler variables and build injection, plus the unused `@descope/nextjs-sdk` package, dead test mock, stale fixtures and matching lockfile entries. Neon Auth URLs stay configured.
- The legacy `/api/connections/descope` POST and callback return 410 because their former response did not persist a usable connection.
- Two focused route tests passed in an isolated NextResponse shim. JSONC and package assertions, TypeScript transpile, and pnpm-lock YAML parsing passed. The complete Web build and integrated suite were not run locally for this PR; the candidate head requires its own CircleCI gate.

## Release and rollback boundary

This does not replace Gateway host access-key verification or outbound provider-token management. Those paths require independent connection and authorization proof. The production Web version, its bindings, and end-to-end callback behavior have not been read back after publication; no production deployment occurred.

Promote only a reviewed, green combined source candidate through the manual CircleCI release path. Include Web and Marketing together, verify active/uploaded Neon URL and onboarding signing bindings, capture exact prior Worker versions and frontend route ownership, then wait at `approve-production`. The `spine-release-YYYYMMDDTHHMMSSZ-<SHA12>` marker and `release-receipt.json` artifact are written only after successful publication. If live entry regresses, use CircleCI's exact-version and route-snapshot rollback.
