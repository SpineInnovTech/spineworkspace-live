# Actor-bound personal memory reads

Date: 2026-10-27. Baseline: 4cdaccffbe895acbd1cdc63bd253e5b5d0adf582. Status: Proven locally; no deployment.

Continuity assembly and historical recall previously accepted a query user_id in preference to the authenticated actor. Both now reject a conflicting identity before any database/provider read. Assembly defaults to approved organization memory and the authenticated user's personal memory; userless service calls may request organization memory only. Historical provider recall requires the authenticated user because it lacks a separate organizational visibility contract.

Scope tokens are validated. Explicit department/team hints fail closed until verified grants exist, and HTTP assembly cannot regain a role through tenant-wide configuration. Matching own-user queries remain supported. Internal assembler callers and session lifecycle routes are unchanged.

## Proof

- Node 22.19.0, pnpm 10.4.1; DATABASE_URL unset.
- 40 Continuity tests passed, including 25 routed tests using the real Worker and in-memory SQLite, two users and two tenants. Provider calls are fixtures. Tests cover impersonation, owner-role denial, missing private assertion, invalid scopes, restricted team/role selection and legitimate own-user reads.
- 14 Gateway trust-header/adversarial tests passed; Continuity TypeScript and all 31 architecture rules passed; git diff --check passed.
- The existing SQLite fixture now includes the production approved_content_hash column. No schema migration.

## Boundary and rollout

Explicit role/team reads now return 403 until an authorized selection contract exists. Twin service assertions, session ownership/sharing, historical provider tag/filter semantics and retention/deletion remain separate release gates. These tests do not prove live provider isolation or cross-host continuity.

Merge through dev, validate the deployed boundary in TEST before production promotion. Rollback is a source revert; no data migration or external action occurred. Restoring the old implementation would restore the identity vulnerability and is not an acceptable release fallback.

Trace: SPINE-AUTH → SPINE-MEM. Local logs: /workspace/artifacts/release-consolidation/personal-memory-{root-tests,gateway-tests,root-types,architecture}.log.
