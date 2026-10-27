# Release readiness after PR consolidation

Date: 2026-10-27. Recommendation: **do not promote to production yet**. Merge and publishing authorization is established. Remaining gates are concrete defects and missing live evidence.

Follow-up repairs and newer validation are recorded in [production readiness blocker repairs](production-readiness-blocker-repairs.md). The ledger below is the consolidation baseline, not the latest test result. The evidence-check defects are repaired in that follow-up. Fresh inventory also establishes that D1 list `num_tables=0` is inconclusive for schema presence; read-only schema inspection is required before migration decisions.

## Integrated baseline and continuity checkpoint

All four originally open PRs were reconciled into dev: marketing #676, documentation #667, dependencies #666 and Workbench #665. Follow-up PRs #677–#683 repair domain authority, persisted receipts, memory selection, browser interaction, Inbox tenant authority, host claim truth and release topology. The final Inbox action-truth change is documented below. Feature branches are removed after merge; staging/main remain separate promotion lanes. Historical commit 26889a0 remains in /workspace/spineworkspace-live. The unrelated Schema AI TEST KV draft remains preserved in the named local stash, outside the clean integration tree.

No domain is fixed as the proving ground or demo. Cover all 13 canonical domains and preserve additional doors/aliases; the founder can choose any domain.

## Journey evidence

| Stage | Current evidence | Remaining acceptance gate |
| --- | --- | --- |
| Marketing/solution entry | Reviewed branding/navigation, actual captures and domain doors; earlier 404 marketing tests/build/browser evidence | Final release build and deployed host/routing ownership |
| Authentication/membership | Strict profile updates, concurrent revocation protection and all-domain role fixes; 307 focused tests | Fresh Descope signup, expired sessions and multiple-membership selection |
| Onboarding/first useful work | Domain retained, automatic profile, nonblocking initial-data and background-sync UI | Real authorized ingestion, initial useful subset, full sync and refreshed projections |
| Workbench/context/Twin | Static Work lists removed, KPI hydration/scoped drafts/context safety; 130 focused tests and 3 Chromium cases | Remaining canned Twin/platform/activation states; real proposal/model admission; responsive/keyboard/error acceptance |
| Inbox/approval | Verified tenant before privileged reads; exact structured intent, stable retry key and approval token; 88 action tests | Real proposal producer, operational email view compatibility and pending resume |
| Execution | Govern/Hermes local proofs and SQLite cross-plan duplicate suppression | Connector→Loader dispatch, actual host consumer and fresh S5 membership/consent/delegation/revocation |
| Verified outcome | Receipts require canonical closure; unbound host writes remain unverified; 87 focused tests | Approved desired-field assertions, trusted dispatch boundary, independent readback, promotion and refreshed context |
| Return/resume | Identity/cache cleanup and actor-bound personal reads; 54 focused tests | Twin assertions, scoped session ownership/sharing, provider filtering and memory lifecycle |
| Release | Named bindings, hard binding gate and foundational inventory; 83 tests and 6 named static validations | Other standalone targets, Signals schema/resources, TEST bootstrap and immutable live evidence |

Counts are per area and overlap across runs; do not add them into one total. Provider/canonical fixtures do not establish live business outcomes.

## Ordered remediation and verification criteria

1. **Actual execution/outcome (P1):** repair Connector→Loader's loop/wrong target and service assertion; bind S5 to fresh membership, consent, delegation and revocation. Bind approved desired fields, server dispatch time and authorized readback with tenant/provider/connection/target provenance. Prove a real approved action, denied/revoked and duplicate attempts, delayed/error/contradictory readback, canonical persistence and refreshed context. Legacy host writes stay unverified until this works.
2. **Continuity isolation (P1):** repair Twin→Continuity assertions; authorize session list/read/resume/search/delete by verified owner or explicit sharing. Verify external filtering/tags, retention/deletion, two-user/two-tenant denial, logout/login and second-host resume. Role/team memory remains unavailable until verified grants are carried.
3. **First useful work/UI truth (P1/P2):** prove real initial data and background sync; repair Inbox email view/query mismatch and expose read failures; wire actual structured proposals and read-only pending status refresh. Remove remaining canned Twin/platform/activation claims. Preserve unknown/empty/error distinctions and all-domain behavior.
4. **Release substrate (P1):** complete named targets/rollback identities for other changed standalone Workers. Live metadata reports zero production Signals tables, absent TEST Signals Worker/DLQ and an unused TEST signals queue. Validate required schema and resources through the existing release path. Add TEST frontend bootstrap with ownership-checked cleanup. Migration 107 remains unapplied live and requires its exact approved target.
5. **Fresh final acceptance (P1):** repair stale browser fixtures without relaxing guards; run the five nested suites serially with governed local Gateway, final production builds and required CI gates. Inspect 1440×900 and 390×844, keyboard/focus/errors and all 13 domain doors. Capture fresh signup→useful work→proposal→approval→real action→independent readback→return/resume against immutable TEST versions, then promote dev→staging→main and verify production.

## Validation limits

Final broad local checks: governed-chain 953 passed, 139 existing skips; 15 tasks completed without cache. Full-stack wiring passed 93 tests with substituted provider/canonical fixtures. The evidence checker reproduces the same20 pre-existing violations. Logs: final-governed-chain.log, final-full-stack-wiring.log and final-evidence-check.log under the artifact directory below. These counts overlap focused suites and are not a live journey certification.

The diagnostic 82-case run finished 54 passed / 28 failed. Classification separates stale identity/onboarding fixtures, obsolete static-list assertions, MCP fixture mismatch and concrete browser defects. Three affected browser scenarios now pass; the full suite has not been recertified. Earlier marketing evidence proves its own SHA only. No fresh CircleCI green or production acceptance is claimed.

Migration 107, storage replay/tenant-reference protection, scheduled ownership and full memory lifecycle remain prerequisites where needed by the journey. Existing 20 documentation-check issues and generated-spreadsheet importer drift remain unresolved. This phase used read-only Cloudflare metadata; no Worker publication, live provider action or database mutation occurred during consolidation/remediation.

## Evidence

- [Workbench consolidation](pr-consolidation-workbench.md), [dependencies](pr-consolidation-dependencies.md), [marketing](marketing-brand-and-navigation.md).
- [Domain authority](domain-entry-authority.md), [durable receipts](verified-outcome-receipts.md), [private memory](personal-memory-authority.md).
- [Browser recovery](workbench-browser-recovery.md), [Inbox tenant boundary](inbox-tenant-authority.md), [Inbox action truth](inbox-governed-action-truth.md).
- [Host claim boundary](host-outcome-claim-boundary.md), [release topology](governed-release-topology.md).

Detailed source traces/logs remain under /workspace/artifacts/release-consolidation/: customer-entry-and-pr665-audit.md, work-route-data-audit.md, governed-outcome-review.md, governed-minimal-remediation.md, continuity-memory-remediation.md, release-blocker-patch-recommendations.md and pr665-browser-failure-classification.md. Recheck remaining findings against the release SHA and deployed version before closing them.
