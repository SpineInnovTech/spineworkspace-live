# Domain entry and membership metadata authority

2026-10-27. Base: consolidated dev9230dd5ef3d9a7929ccc4026c128f9b2c9cca8fe. All four previously open PRs are merged; the checkout was clean before this focused fix. Schema AI TEST KV draft remains safely stashed.

## Fixed

- PATCH /api/v1/auth/update accepts only its existing strict work_profile contract. Unsupported arbitrary metadata writes are rejected with400/work_profile_required. The sole current production caller sends work_profile; no current preferences API client relies on the deleted merge path.
- Owner/admin authority includes Technical Account Success. Restricted selectable work roles use membership authority before a presentation profile exists; an unprofiled user still receives only Personal as projected allowed_domains. Members still require explicit restricted-domain grants; a host hint never creates one.
- Profile persistence compares the membership metadata snapshot, status, role, tenant and verified principal and requires exactly one affected row. An administrator revoking a grant mid-request cannot have it restored by the old profile snapshot.

## Validation

Pinned Node22.19/pnpm10.4.1. Gateway authority/entry/signup/membership suites:133 passing. Additional projection tests:149 passing, with unchanged explicit-TAM-denial fixtures. Updated profile tests independently read persisted metadata and auth/me after selection. Frontend automatic onboarding/start-workspace:25 passing, including TAM/Content/Service/Ops. Gateway TypeScript and all31 strict architecture rules passed; diff check passed. Independent source review found no additional authority or compatibility defect.

Legacy-session escalation regression uses an actually signed local JWT and in-memory SQLite. IdP lookup is a labeled fixture; no live identity/provider action occurs. Tests also cover ungranted members, foreign principals, revoked memberships, metadata tampering and concurrent grant revocation.

The older universal-entry SQLite adapter failed D1 numbered placeholders under pinned Node22 (SELECT ?1 with positional args gives column index out of range). The test adapter now supplies named bindings for numbered placeholders; business assertions are unchanged. This is a local fixture compatibility fix, not a product query rewrite.

## Release boundary

The diagnostic browser sweep finished54passed/28failed across82 cases with system Chromium and the nested Playwright configuration. It began before these auth changes and is not certification of this commit. Failures include obsolete onboarding completion-cookie setup, obsolete static Work-list assertions and unresolved reachable UI paths. No assertions were weakened to pass it. Production release remains blocked by execution/readback, S5, continuity/privacy, deployment configuration and fresh immutable acceptance evidence listed in release-readiness-after-consolidation.md.

Rollback: revert this focused commit through a reviewed PR. No migration or live deployment occurred. Reverting the authority fix would restore the identified privilege-escalation path and must not be used as a release workaround.
