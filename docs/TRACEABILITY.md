# Traceability Map — SpineWorkspace

## 2026-12-02 Gateway handoff routes

**Proven locally** for `POST /api/v1/auth/handoff/issue` and `POST /api/v1/auth/handoff/redeem`: the credential digest
is derived from the bearer the Gateway verified (a body-supplied digest is ignored and provably cannot redeem), the
destination allowlist is exact, `host`/`guest` sessions are refused, redemption is atomic and single-use, and
revalidation fails closed — an unverifiable credential leaves the reference intact, a revalidation failure burns it.
15 route tests, gateway typecheck clean, 1827 gateway tests pass. **Not implemented** for the estate: no credential
establishment (the destination still receives no credential), no browser-cookie flow, no per-application entitlement
source (`entitlement_source: "membership"`), migration 286 unapplied to any D1 database and no expiry cron. No
deployment and no live Clerk acceptance. [Evidence](evidence/2026-12-02/gateway-handoff-routes.md)

## 2026-12-02 Documentation build target; Platform Console freeze

**Proven locally** for the Documentation application's independent release: a Worker config for
`docs.spineworkspace.com`, an OpenNext config, build scripts, two Workers Builds bindings scoped to
`apps/docs/**`, an owned release target and a release-plan entry — with `check-deployment-ownership`
exiting 0, `frontend-targets` 5/5, the release plan 79/79 and `pnpm install --frozen-lockfile` passing.
**Deliberately not done** for the Platform Console: ADR-2026-11-26-02 freezes its Worker while
`platform.spineworkspace.com` is served by the Lovable console, so it keeps zero build bindings and the
"seven of seven" objective is six of seven in source. **Not verified** for the live estate:
`GET /workers/domains` answers 401 with the approved token, so host → Worker attachment is unread, and
nothing was deployed, routed or built. [Evidence](evidence/2026-12-02/docs-build-target-and-platform-freeze.md)

## 2026-12-02 Handoff credential binding and redemption revalidation

**Proven locally** for the cross-application handoff contract: the reference is bound to the
credential's SHA-256 at issue and must be presented at redemption, the destination's tenant is
compared rather than assumed, and membership/entitlement are revalidated by a required
trusted-authority callback that fails closed when it answers "no" or cannot answer. 25 tests pass in
`packages/session`, including 4 that run the shipped 285/286 migrations against SQLite to prove
one-winner concurrent redemption, the expiry guard, the sweep and replay refusal. **Not implemented**
for the runtime: no Gateway route issues or redeems a handoff, there is no credential transport, and
no D1 database was migrated — the launcher and destination session readers stay unconnected until a
handoff can actually be redeemed end to end. [Evidence](evidence/2026-12-02/cross-app-handoff-binding-and-revalidation.md)

## 2026-12-02 Gateway release closure and estate-wide infrastructure context

**Proven locally** for the two release-blocking Gateway type errors (typecheck 0 errors, 1798 tests
pass), and for infrastructure mapping across the observed estate: 23 resource kinds on one
`infra_resource → Asset` source type, environment/ownership, `depends_on` vs `uses` vs `part_of`
edges, and `verification: declared | observed | executed` where `executed` requires an execution
reference. **Verified against the account** for 148 Cloudflare resources across nine readable classes
(R2 refused `403`); the 103 platform-prefixed resources produced 103 canonical `Asset` entities and
115 edges in the local fixture, and `readContextGraph` returned its documented 100-node bound with a
foreign tenant seeing nothing. **Not started** for connector mapping, role mapping, infrastructure
projections, frontend synchronization, MCP continuity and end-to-end acceptance. **Blocked** for
deployment and canonical landing — no Bitbucket credential, R2 not activated with the approved token.
Nothing is deployed and no authenticated journey ran.
[Evidence](evidence/2026-12-02/adaptive-estate-and-gateway-closure.md)

## 2026-12-02 Adaptive Spine propagation and infrastructure context

**Proven locally** for idempotent tenant propagation (a replay returns the same state and
provenance), shallow attribute merge inside a namespace, normalised namespace ownership, a guarded
version insert that survives concurrent connectors, parent-chained adaptive hashes, and a Gateway
boundary that drops raw payloads and refuses secret-shaped propagation attributes. 222 `spine-schema`
tests, 15 `schema-ai` tests, 422 `pipeline` tests and 13 `onboarding-schema` tests pass; the storage
suite runs 4/4 against a disposable local PostgreSQL 17.12. **Verified against a real readback** for
one Worker: `spineworkspace-hermes` deployment `3b26d866` became 9 `Asset` entities and 8
`depends_on` edges through the admitted intake path; replay inserted 0 edges and 0 versions, and
`readContextGraph` returned 9 nodes / 8 edges with tenant isolation intact. **Blocked** for canonical
landing: no Bitbucket credential exists in Infisical `dev`/`prod` (five names, all 404), HTTPS and SSH
both refuse, so this is on the GitHub mirror only. Nothing is deployed and no authenticated journey
was run. [Evidence](evidence/2026-12-02/adaptive-infrastructure-context.md)

## 2026-12-02 Verification attestations — commit-proof sequencing debt

**In progress** for the engineering record of six commits pushed on `feat/verification-attestations`
without the footer this repository requires: `c173df9`, `7a735ea`, `5b65f70`, `5ce2f22`, `0d387f7`,
`157e928`. Each carried prose results instead of `Proof:` / `Boundary:` / `Trace:` / `Evidence:`, and
each fails `scripts/validate/check-commit-proof.mjs` on its own. **Cause:** the enforcement is
per-clone opt-in — `.githooks/commit-msg` and `.githooks/pre-push` both run the checker, but
`core.hooksPath` was never set in the working clone, and the CI gates
(`.github/workflows/gate.yml`, `.circleci/config.yml`) run `scripts/validate/check-evidence.mjs`, not
the commit-proof checker. Published history is preserved; the debt is discharged by corrective commit
`76b093a` (changelog entry plus evidence artifact, 5 verification entries) rather than by rewriting
those commits.

**Proven locally** for the attestation module (`node --test scripts/verification/attestation.test.mjs`,
8/8), the credential registry reconciliation (74 entries, 34 credential names declared,
`check:external-coverage` green, `js-yaml` parse clean) and the runtime binding inventory (8 Workers
inspected, 15 distinct secret names, names only). **Blocked** for authenticated MCP execution:
`initialize` returns `401 invalid_token` and the failing check is not isolated; no token will be
minted outside the supported issuance flow. Nothing above is deployed or published.
[Evidence](evidence/2026-12-02/verification-attestations-and-secrets.md)

## 2026-11-11 Platform authority closure

**Proven locally** for bounded canonical Work/Account domain execution, immutable pre-dispatch refusal receipts, Pipeline Personal note continuity, L1-constrained registry authority, closure of the 15 high dependency findings and all six restored builds. Workspace checks: 117 types, 19 lint, 51 builds and 94 regression tasks. **In progress** for hosted canonical attribution of legacy HubSpot Work, reviewed migrations/bindings/secrets, Integration Management release-cohort inclusion, exact-source CI, live provider/frontend acceptance and publication. Production remains held. [Evidence and explicit boundaries](evidence/2026-11-11/platform-authority-closure.md).

## 2026-11-11 Consolidated Platform owner workflows

**Proven locally** for durable API-key lifecycle, per-domain role decisions, context-bound retained Twin proposals, Registry snapshot inspection, all-page entry/recovery and public identity/invitation/connection journeys. **Proven in CircleCI run544** on `f455164cf`: all eleven hard gates, 117 typecheck tasks, 19 lint tasks, 45 builds, 92 active unit tasks and accepted report ingestion with 338 successful uploaded results. New review findings held promotion; all six findings and the additional hydration version-ordering race are repaired and locally verified in the [final review batch](evidence/2026-11-11/review-batch-verification.md), which still needs fresh exact-head CI. **In progress** for dev/main promotion, production owner prerequisites, live provider consent and independent frontend acceptance. Current serving production versions and domains remain behind temporary automatic-publication holds. [Consolidated evidence](evidence/2026-11-11/consolidated-candidate.md) · [hosted verification](evidence/2026-11-11/ci-544-verification.md) · [signup compatibility](evidence/2026-11-11/review-compatibility.md).

## 2026-11-10 Integration Connect readiness

**Proven locally** for request-bound actor/credential forwarding, native authenticated traffic throttling, verified-first provider discovery, AI-model separation, explicit setup guidance, owner-outage handling and refresh recovery. Platform/Gateway typechecks, production builds/dry-run, 1,271 Gateway tests and 22 isolated integration/main-panel/session-recovery browser scenario groups pass. **Verified live** for read-only GitHub readiness and the preceding successful Console release. **In progress** for this repair's exact-source CI, protected Gateway/Platform publication and signed-in provider consent. [Evidence and boundaries](evidence/2026-11-10/integration-connect-readiness.md).

## 2026-11-10 Local frontend font assets

**Proven locally** for all three production frontend builds/typechecks, 510 Marketing tests and emitted font-byte/CSS-variable readback. **Verified** for seven original upstream font files and four OFL licenses against pinned commits and SHA-256 hashes. Release 42767488543 failed before publication while parsing an external Google font URL; current live versions and routes remain preserved. **In progress** for fresh CI and protected publication. [Evidence](evidence/2026-11-09/platform-production-release-support.md).

## 2026-11-10 Connector publication compatibility

**Proven locally** for the pinned Wrangler version-upload dry run, supported variable preservation, private temporary synthetic credentials and safe diagnostic categories (300 release-contract tests). **Verified live** for the additive production schema and restoration of original versions/routes after release 42760945448 failed before Connector activation. **In progress** for fresh CI, protected application publication and authenticated integration acceptance. [Evidence](evidence/2026-11-09/platform-production-release-support.md).

## 2026-11-10 Protected publication runner repair

**Demonstrated** for the successful unrouted Console bootstrap and the unsupported-runner failure before application/schema publication. **In progress** for the Ubuntu 24.04 runner repair's fresh CI and protected publication. Browser checks remain enforced. [Evidence](evidence/2026-11-09/platform-production-release-support.md).

## 2026-11-10 Activation and integration review repairs

**Proven locally** for verified activation readiness, atomic retry recovery, legacy Connector identity containment and MCP registration wire/schema agreement. **Demonstrated** for a read-only production inventory identifying the five missing operational activation tables; their protected additive publication is prepared, not applied. PR #794 is merged into dev after mandatory CircleCI success; this repair batch still needs fresh CI, main promotion and protected publication. [Evidence and deferred owner findings](evidence/2026-11-09/platform-production-release-support.md).

## 2026-11-10 Production release gate repair

**Proven locally** for the three-owner routing assertions, exact-source validation of both generated Fabric artifacts, release receipt hashes and shell fixture isolation. [Evidence](evidence/2026-11-09/platform-production-release-support.md). **In progress** for exact-SHA remote CI, source promotion, protected publication and authenticated integration acceptance.

## 2026-11-09 Platform production release preparation

The production alias repair preserves the existing binding-equality regression, and the regular CI contract suite now covers bootstrap and credential staging (250 local checks passed). Exact-source remote CI remains the promotion gate.

**Proven locally** for the separate Console Worker artifact, protected first-install preparation, exact host transfer/rollback, production personal-authorization boundaries, staged candidate secrets and fail-closed schema repair. [Release evidence](evidence/2026-11-09/platform-production-release-support.md). **In progress** for protected publication, authenticated cross-host sign-in and real provider consent/readback. Source ownership declarations and fixture checks do not establish a live release or business-data activation.

## 2026-11-09 Integration Console and personal provider lifecycle

**Proven locally** for the provider-neutral Console, scoped personal OAuth owner contracts, versioned removal, immutable approved HubSpot adoption, Work authority checks and fixture readback. **Demonstrated** for the actual local Connector reading Nango configuration and additive hosted test D1 schema verification. [Integration evidence](evidence/2026-11-09/integration-console-personal-providers.md). **In progress** for browser provider consent, canonical data intake, real governed execution and same-Work resumption; the manual Work path still requires the typed canonical Work owner. Production remains untouched.

## 2026-11-09 Authenticated Platform Console entry

**Proven locally** for safe signup errors, fixed Console destinations, authoritative membership verification and preservation of explicit frontend destinations. [Auth handoff evidence](evidence/2026-11-09/signup-console-handoff.md). The user reported successful test sign-in; cross-host browser acceptance and provider consent remain **In progress**. No production configuration or deployment changed.

## 2026-11-09 Platform Console main panels

**Proven locally** for the supported workspace metadata lifecycle, context/capability/MCP panels, definition catalogues, scoped queue count and recorded fixture browser checks. [Main-panel evidence](evidence/2026-11-09/platform-console-main-panels.md). **In progress** for full Platform Console closure: exact-plan queue recovery and durable rejection, mapping/policy management, full MCP activation, remaining operational screens and independent frontend boundary. Production and live-provider acceptance are not established by this increment.

## 2026-11-03 AUTH-01 acceptance matrix

[AUTH-01 acceptance matrix](evidence/2026-11-03/auth-01-acceptance-matrix.md):
**Proven locally** for both session verifiers. The card's rejection list is now
exercised end to end rather than at helper level only.

- `packages/types/src/neon-auth-acceptance.test.ts` (33 tests) covers the
  verifier that guards product login: unconfigured issuer, subdomain, look-alike
  host, same-origin path variant, missing issuer, missing/empty/foreign/
  look-alike/non-string audience, missing/non-numeric/expired lifetime, future
  `nbf`, missing subject, `none`/`HS256`/`RS512`/`ES256`/missing `alg`, a
  signature from a key absent from the JWKS, an unknown `kid`, a tampered
  payload, and both cross-environment directions. It also asserts the JWKS
  document is fetched from the configured issuer and never for an untrusted one.
- `services/gateway/src/lib/jwt-acceptance.test.ts` (15 tests) covers the generic
  Gateway verifier end to end: bad HS256 secret, RS256 signed by a foreign key,
  tampered payload, malformed token, missing verification secret,
  missing/wrong/look-alike audience, unconfigured/missing issuer, Descope
  rejection, and both cross-environment directions.

Validation: `@spineworkspace/types` 130/130 tests and typecheck pass;
`@spineworkspace/gateway` 1112 passed / 5 skipped / 0 failed and typecheck
passes. The nine identity/principal failures recorded in the board entry below
are resolved in the current tree.

Still unproven: revoked-session behaviour (a session-store concern, not a JWT
claim check), the environment-specific issuer/key/audience values themselves,
and any live acceptance. No runtime, credential, schema or deployment change was
made.

## 2026-11-03 V1 execution board

[V1 task board](plans/2026-11-03-v1-task-board.md): **Approved** as the execution
order for V1, derived from the canonical master plan and the November 3 gap
addendum. Baseline is `dev` at `00878bd4`. Every card remains **Pending**,
**Integrated** or **Blocked** on its own evidence; board approval proves no
runtime behaviour. The exposed production Neon credential (SEC-01), the
incomplete isolated development Gateway bindings (ENV-01/02), and the
completion-based readiness defect (HYDRATE-01) are the current P0 blockers.
Deployment, credential rotation, migrations and publication keep their separate
authorization gates.

Two source changes in this step, both **Proven locally**:

- Brand-string repair: the strict architecture gate was failing on pre-existing
  R18 because the onboarding header read "Spine Workspace". It now reads
  "SpineWorkspace" in `apps/web/components/onboarding/layout.tsx`, and
  `pnpm run check:architecture` passes.
- AUTH-01 verifier hardening in `services/gateway/src/lib/jwt.ts`: an explicit
  `HS256`/`RS256` algorithm allowlist (rejecting `none`, `HS384`, `RS512` and a
  missing `alg`) and a required numeric `exp`. Covered by the new
  `jwt-verifier-hardening.test.ts` (9 tests) alongside the 18 existing
  issuer/audience/project-binding tests; Gateway typecheck passes. The full
  Gateway suite reports 9 failed / 1088 passed, and the same 9 identity/principal
  tests fail on the unmodified baseline, so they are pre-existing rather than
  regressions.

No runtime, credential, schema or deployment change was made. The
environment-specific issuer/key/audience contract, cross-environment token
rejection and revoked-session behaviour remain unproven.

## 2026-10-28 Final consolidated candidate

[Final validation and production preflight](evidence/2026-10-28/consolidated-release-readiness.md):
**Proven locally** for the combined source, required storage/runtime/Web gates,
90 browser fixture journeys, production artifacts and focused light/dark visual
repairs. **Demonstrated** for the existing-key Knowledge binding repair with
unchanged Worker code. Current-candidate CI/promotion, target-specific production
schema upgrades, application publication and authenticated host/readback/resume
acceptance remain **Blocked** until their recorded gates complete. The production
Neon branch is explicitly identified; no default-branch assumption is permitted.

## 2026-10-28 Consolidated repair checkpoint

[Consolidated evidence](evidence/2026-10-28/consolidated-release-readiness.md):
**Proven locally** for the recorded focused onboarding, navigation, pending-action,
storage, Knowledge and protocol repairs. Final combined validation and source
integration remain **In progress**. The founder requested a local checkpoint
before the remaining work; this does not create a per-fix CI push. Production
schemas, publication, real identity/host outcomes and return/resume remain
**Blocked** until their documented acceptance gates are proven. No domain is
fixed as the proving ground, and the retired TEST Worker fleet is not required.

## 2026-10-28 Promotion review repairs

[Revocation and search evidence](evidence/2026-10-28/promotion-review-blockers.md): **Proven locally** for migration-backed connection revocation, replay/isolation and denied bound sync, plus a single accessible shell-owned search dialog. The required CI gates include these regressions. PR #694 and its dev merge have successful CircleCI gates; the new review repair needs its own CI before promotion PR #693 proceeds. Production publication and real identity/host outcome/resume acceptance remain **Blocked**. No live resources changed in this repair.

## 2026-10-28 On-demand publishing and unified entry

[Entry and release evidence](evidence/2026-10-28/on-demand-unified-entry.md): **Proven locally** for all-domain destination preservation, single public landing ownership, guarded production signing and protected on-demand frontend publication/recovery. **Demonstrated** for the minimal production signing binding with unchanged code/routes. CI promotion, disabling the external saved schedule, actual frontend publication, live Descope/ChatGPT outcomes and return/resume remain **Blocked**; no domain is fixed as the proving ground.

PR #694's initial commit passed CI. Review follow-up repairs the actual upload-wrapper argument boundary and generic-return onboarding continuity across all declared solution doors; the expanded authority gate passes 485 tests. These repairs remain **Proven locally** until the follow-up commit's CI and promotion complete.

## 2026-10-28 Production MCP publication and OAuth discovery

[Publication and discovery evidence](evidence/2026-10-28/production-oauth-discovery.md): **Demonstrated** for the CI-verified MCP production artifact, independent active-version readback and HTTPS health; **Proven locally** for public Gateway PKCE metadata parity. The retired TEST fleet is not a prerequisite. Gateway assertions, frontend handoff, live identity/host outcomes and continuity remain **Blocked**. The older prerequisite entries below describe their original evidence time.

## 2026-10-28 Production deployment correction and prerequisites

[Production prerequisite evidence](evidence/2026-10-28/production-release-prerequisites.md): **Demonstrated** for the applied OAuth schema and two unattached production terminal queues; **Proven locally** for dev/prod release gates and corrected Spine target. The founder retired the separate TEST fleet; its absence is no longer a blocker. Worker publication, remaining production schema/host outcomes and live continuity remain **Blocked**. Strict SSL is preserved.

## 2026-10-28 Knowledge source review

[Review authority evidence](evidence/2026-10-28/knowledge-review-authority.md): **Proven locally** for verified source-owner decisions, atomic conflict handling, Gateway scope forwarding and truthful submission state. Canonical D1 schema acceptance, paired deployment assertions, durable outbox/replay and authorized memory processing remain **Blocked**. Source consent is not organizational publication authority.

## 2026-10-28 TEST bootstrap configuration

[Configuration evidence](evidence/2026-10-28/test-bootstrap-config-repairs.md): **Proven locally** for the Scheduler export, Provider/Webhook binding declarations and Twin's TEST D1 compatibility. The actual dependency graph, Hub schema, vector isolation, ingress authority and protected bootstrap execution remain **Blocked**. No remote activation occurred.

## 2026-10-28 host OAuth and action contract

[Host contract evidence](evidence/2026-10-28/host-oauth-and-action-contract.md): **Proven locally** for public PKCE, code binding/single use, confidential refresh authentication, consent scope restriction and actual MCP schema parity. The integrated 319-test suite passes. TEST activation, explicit host write consent, execution/readback and live return/resume remain **Blocked** across the all-domain product journey.

## 2026-10-28 TEST resources and runtime boundaries

[Runtime and resource evidence](evidence/2026-10-28/test-runtime-boundaries.md): **Proven locally** for storage failure reporting, stream isolation and queue retry boundaries; **Demonstrated** for eight TEST resource creations and the new Signals schema. TEST Worker deployment, actual storage/consolidation, host outcomes and live acceptance remain **Blocked**. Availability failures are explicit; they are not feature completion.

## 2026-10-28 combined production candidate

[Combined validation](evidence/2026-10-28/combined-production-candidate.md): **Proven locally** for the integrated host-entry and dependency source. All 90 fixture browser cases pass across the five nested suites. Production remains **Blocked** on TEST activation, real host outcomes, continuity, residual advisories and live acceptance; historical entries retain their original scope.

PR 686 review adds actual signup/login issuance proof and closes the semantic native-token fallback. The final Gateway patch passes 885 tests and full types; the required runtime gate includes the eleven new issuance/environment tests. Live identity and host outcomes remain **Blocked**.

## 2026-10-27 host entry and TEST access

[Host entry and access evidence](evidence/2026-10-27/host-entry-and-test-access.md): **Proven locally** for OAuth/workspace routing; **Demonstrated** for read-only vault/account access and the single missing-key creation. TEST resources, actual host execution and live customer acceptance remain **Blocked**. PR #685 is merged into dev with a passed CircleCI gate; this is not production promotion.

## 2026-10-27 compatible dependency remediation

[Dependency evidence](evidence/2026-10-27/compatible-dependency-remediation.md): **Proven locally** for the bounded dependency candidate. Affected builds and fixture browser checks pass; remaining high advisories, combined revision validation and live acceptance prevent a release-ready claim.

## 2026-10-27 production readiness follow-up

Evidence: [production readiness blocker repairs](evidence/2026-10-27/production-readiness-blocker-repairs.md). This is the current release decision for the all-domain customer journey; earlier rows retain their historical scope.

| Path                      | Requirement                                             | Status         | Acceptance                                                                                                                       |
| ------------------------- | ------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| SPINE-AUTH → SPINE-GOV    | Fresh authority and immutable policy before execution   | Proven locally | SQLite revocation, expiry, policy-content and service-boundary tests; live membership/consent acceptance pending                 |
| SPINE-EXEC → SPINE-VERIFY | Real host execution and independent canonical outcome   | Blocked        | Safe claims/pending states implemented; registered ChatGPT consumer, approved field assertions and provider readback missing     |
| SPINE-MEM                 | Private session ownership and asserted runtime identity | Proven locally | Scoped session/runtime tests; external lifecycle and cross-host resume pending                                                   |
| SPINE-UI → SPINE-PROJ     | All-domain entry and truthful first work                | In progress    | All 13 entry fixtures, Inbox source repair and Sales binding; real initial data, structured proposals and durable resume pending |
| SPINE-SIG                 | Authorized signals and durable subscriber retries       | Proven locally | 37 tests on exact local migrations, including real context fan-out; live resources, schema and receiver acceptance pending       |
| SPINE-OPS                 | TEST deployment and protected production promotion      | Blocked        | Missing TEST fleet/resources, unsupported release lanes and fresh CI/live evidence; no production promotion                      |

> This repository is evidence-oriented.
>
> A Git commit records a claimed improvement.
> A proof artifact records how that claim was tested.
> The changelog records why it matters and what remains unproven.
> The traceability map records whether the active customer journey is complete.
> A release statement records the final go/no-go decision.
>
> Git history is not production evidence.
> Passing tests are not a release by themselves.
> A release is declared only when the required user journey has
> current, traceable, security-aware, UI-visible, and live-runtime proof.

## Status vocabulary — strict

| Status             | Meaning                                                                           |
| ------------------ | --------------------------------------------------------------------------------- |
| **Proven**         | Contract, behavior, and claimed evidence exist at the required level              |
| **Proven locally** | Tests/fixtures pass, but no deployed/runtime proof exists                         |
| **Integrated**     | Multiple layers are wired together in a testable path                             |
| **Demonstrated**   | The path was exercised in a controlled real environment with trace evidence       |
| **Release-ready**  | All required go/no-go evidence, operational checks, and acceptance gates pass     |
| **In progress**    | Work has begun but the stated behavior is not completely proven                   |
| **Pending**        | Defined/known but not yet implemented or tested                                   |
| **Blocked**        | Cannot proceed because a named dependency is unresolved                           |
| **Historical**     | Earlier evidence preserved for lineage; not proof of the current canonical system |
| **Superseded**     | Explicitly replaced by later canon or implementation                              |

Do not use "complete," "done," "implemented," or "live" without one of these
statuses. Historical validation is context, not go-live evidence.

## TEST lane go-live — tiered gaps (7 October 2026)

### All-domain marketing and entry — 27 October 2026

| Work                                                                                              | Evidence                                                                                 | Boundary                                                                                                                                                     | Status         |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| Shared Magic UI, real product imagery, domain-preserving SaaS entry and frontend release recovery | [Implementation and validation](evidence/2026-10-27/all-domain-marketing-and-release.md) | All 13 canonical domains plus existing additional doors; no fixed proving ground. TEST bootstrap, live authenticated outcome and publication remain pending. | Proven locally |

### Public marketing presentation — 18 October 2026

| Scope                                                               | Evidence                                                                                                                                                                                                                                                          | Boundary                                                                                                                                          | Status       |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Marketing positioning, responsive components and preview navigation | [Marketing verification](evidence/2026-10-18/marketing-positioning-update.md): 52 unit tests; nine local-production browser checks; nine deployed TEST browser cases including one isolated browser-start retry; strict architecture and full monorepo build pass | Public presentation only. Production activation is recorded separately; no host interoperability or authenticated business-outcome certification. | Demonstrated |

Structured E2E gap analysis for Cloudflare **`[env.test]`** (`gateway.test.spineworkspace.com`,
`spineworkspace-workbench-test`, test D1 / Neon pool) — **not** Customer Zero, **not** staging/production
release certification.

| Tier             | Intent                                       | Go/no-go @ certification SHA `690d9a35` (live operator run 2026-10-07)                                                                                                                                                     |
| ---------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1 API / UAT     | Dry-run + seeded demo tenant on gateway-test | **No-go** — gateway **`5d8509f1`** loopback deploy + fabric/deploy readiness **Proven locally**; dry-run **Blocked** without `UAT_BEARER` / synced `DEMO_AUTH_SECRET`; prior 503/continuity not re-proven on this revision |
| T2 Workbench E2E | Signed session + live Neon readback on test  | **No-go** — workbench-test deployed; seed counts OK; no Neon readback / Playwright in agent session; ledger not promoted                                                                                                   |
| T3 P0.6 C14      | Renewal-risk loop with real providers        | **No-go** — local harness **ready_for_live_execution**; TEST freeze gateway revision updated; not RUNTIME OBSERVED                                                                                                         |

Evidence: [`docs/evidence/2026-10-07/test-env-e2e-gap-analysis.md`](evidence/2026-10-07/test-env-e2e-gap-analysis.md) · status: [`test-lane-certification-status.md`](evidence/2026-10-07/test-lane-certification-status.md)

**2026-10-10 workbench/canvas update (dev `aa2100eff`):** Blueprint shell,
governed `WorkbenchNavigationSummary`, authorized Personal/Team/Organization
scope, Twin rail on the live governed-approve path, and post-auth entry
alignment are **Integrated** on `dev` (revisions `e2ad7d7a0`–`aa2100eff`).
TEST runtime proof is pending — no row above is promoted by this update.
Ledger: [`docs/evidence/2026-10-10/workbench-canvas-blueprint-ledger.md`](evidence/2026-10-10/workbench-canvas-blueprint-ledger.md)

## Release control view — `58e3cb394` (6 October 2026)

**Current go/no-go posture for continuity + goal progression:** **not
release-ready** at pinned revision
[`58e3cb394`](https://github.com/SpineInnovLabs/spineworkspace-live/commit/58e3cb394ffadf61edf019dc60e26367375fd5e2)
(`origin/main` per master plan).

Authoritative release-control document:
[`docs/evidence/2026-10-02/RELEASE-CONTROL-VIEW-58e3cb394.md`](evidence/2026-10-02/RELEASE-CONTROL-VIEW-58e3cb394.md)

**Historical assessment pin (2 October 2026):**
[`docs/evidence/2026-10-02/RELEASE-CONTROL-VIEW-f23c7fd1.md`](evidence/2026-10-02/RELEASE-CONTROL-VIEW-f23c7fd1.md) —
**Historical**; G01–G54 counts at `f23c7fd1` are lineage only.

**Canonical implementation gaps (separate register):** G-01–G-22 in
[`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)
(assessment G22 ≠ canonical G-22).

Supporting assessment artifacts (same folder):

- `SpineWorkspace_Gap_Register.csv` — 54 gaps (G01–G54)
- `SpineWorkspace_Current_State_Assessment.md` — full inspection report

**Five closure defects blocking certification** (not missing architecture):

1. Context can still be synthesized (G47, G48, G53) — **P0.1 code/wired closed** on PR #275 @ `e50a4120`; production proof **partial**
2. Continuity can still escape the correct scope (G49, G51, G54) — **P0.2 code/wired closed** on `remediation/p0-2-scoped-continuity`; production proof **partial**
3. Canonical write can still diverge from durable event intent (G22) — **P0.3 code/wired closed** on `remediation/p0-3-canonical-write-integrity`; production proof **partial**
4. Execution can still close without independent verification (G31, G32) — **P0.4 code/wired closed** on `remediation/p0-4-verified-closure`; Hermes→Pipeline promotion handoff still partial; production proof **partial**
5. Some AI paths can still bypass canonical authority (G18, G19, G29, G33) — **P0.5 code/wired closed** on `remediation/p0-5-authority-convergence`; production proof **partial**
6. Runtime proof is still incomplete (G08 wiring **Integrated**; G21, G42–G44 traces pending)

**P0 remediation slices** (execute as integrated verticals, not disconnected
tickets): P0.1 Context (**code/wired closed**) → P0.2 Scoped continuity (**code/wired closed**) → P0.3
Canonical write integrity (**code/wired closed**) → P0.4 Verified closure (**code/wired closed**) → P0.5 Authority convergence (**code/wired closed**)
→ **P0.6 Runtime proof (IN PROGRESS — certification program on `main`).**

P0.6 evidence pack: [`docs/evidence/2026-10-02/P0-6-RUNTIME-CERTIFICATION.md`](evidence/2026-10-02/P0-6-RUNTIME-CERTIFICATION.md)
Pre-flight freeze: [`docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml`](evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml)
Harness: `node scripts/p0-6-operator-certification-run.mjs` · `node scripts/p0-6-release-readiness-audit.mjs` · `node scripts/p0-6-operator-env-check.mjs` · `node scripts/p0-6-live-harness-bundle.mjs` · `node scripts/p0-6-certification-status.mjs` · `node scripts/p0-6-live-wiring-audit.mjs` · `node scripts/p0-6-record-live-trace.mjs` · `node scripts/p0-6-operator-runbook.mjs` · `node scripts/p0-6-preview-deploy-plan.mjs` · `node scripts/smoke/verify-p0-6-certification.mjs` · `node scripts/p0-6-preflight-scaffold.mjs` · `node scripts/p0-6-ecosystem-freeze-candidates.mjs` · `node scripts/p0-6-preflight-apply.mjs` · `node scripts/p0-6-preflight-blockers.mjs` · `node scripts/p0-6-scaffold-live-evidence.mjs` · `node scripts/p0-6-verify-operator-artifacts.mjs` · `node scripts/p0-6-preflight-hints.mjs` · `node scripts/p0-6-preflight-field-guide.mjs` · `node scripts/p0-6-preflight-validate.mjs` · `node scripts/p0-6-c00-environment-freeze.mjs` · `node scripts/p0-6-capture-revisions.mjs` · `node scripts/p0-6-c01-multi-source-harness.mjs` · `node scripts/p0-6-g42-host-install-harness.mjs` · `node scripts/p0-6-deploy-readiness.mjs` · `node scripts/p0-6-c14-harness.mjs` · `node --test scripts/p0-6-operator-env-check.test.mjs` · `node --test scripts/p0-6-live-harness-bundle.test.mjs` · `node --test scripts/p0-6-release-readiness-audit.test.mjs` · `node --test scripts/p0-6-preflight-apply.test.mjs` · `node --test scripts/p0-6-scaffold-live-evidence.test.mjs` · `node --test scripts/p0-6-verify-operator-artifacts.test.mjs` · `node --test scripts/p0-6-failure-matrix.test.mjs`

| Certification   | DEFINED     | WIRED                                                                                                                  | RUNTIME OBSERVED      | PRODUCTION PROVEN |
| --------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------------- |
| C00–C14 program | In progress | C12 slice PASS (80 P0 regression tests)                                                                                | Pending Customer Zero | Pending           |
| C11 readiness   | PASS        | **PASS** (bindings 23/23; deploy-readiness gate PASS; runtime revisions captured 7/7; folder-watcher-prod deployed v1) | —                     | —                 |
| C13 Supermemory | PASS        | PASS (grounding mirror + continuity historical-recall API + Twin recall + failure-matrix)                              | Pending live ingest   | Pending           |

Gap register at this revision (post consolidation on `main`):
**~24 Implemented**, **~21 Partial (mostly WIRING/PROJECTION)**, **~3 Conflicting (pre-existing docs drift only)**,
**0 Absent**, **1 Unknown (G44)**, **G21/G42 → Implemented** (C01/C10 PRODUCTION PROVEN Cap-First). G46 → Partial (R18 PASS — `g46-architecture-boundaries-pass.md`). G15 template registry moved to Partial (D1 + gateway wired). See
[`docs/evidence/2026-10-02/GAP-CLOSURE-MATRIX.md`](evidence/2026-10-02/GAP-CLOSURE-MATRIX.md).
Vercel hosting removed from product path (merged from `cursor/remove-vercel-6413`); `infrastructure.inspect` routes via `cloudflare-api`.
CONTEXT_FETCH declared all gateway envs; context-fetch `env.prod` added; prod gateway bindings **23/23** (`verify-gateway-bindings.mjs` PASS). Gateway **v7** + context-fetch **v3** with `CONTEXT_FETCH_ASSERTION_SECRET` — `docs/evidence/2026-10-03/context-fetch-assertion-secret-binding.md`. **Live wiring audit Integrated** — `docs/evidence/2026-10-03/p0-6-live-wiring-audit.md`. **C00 runtime revisions verified** against live Workers API — `docs/evidence/2026-10-03/p0-6-runtime-revisions-verified.md`. **Capability-First authorized plane:** communication=`host` (customer-io on Devin); support=`managed` (Composio Linear ACTIVE `linear_shawn-avowed`); CRM=`managed` (Composio Pipedrive ACTIVE `pipedrive_faint-ninja`). `authorized_multi_source_plane.ready=true` without IW-owned connectors — discover host-connected estate OR managed-only; siloed IW Nango OAuth is of no strategic use. Freeze One Access confirmed (`confirmed_by_one_access=true`, founder). **C01/C10/C14 PRODUCTION PROVEN** — `docs/evidence/2026-10-02/c01-multi-source-trace-2026-10-03T11-36-15-208Z.json`, `c10-host-install-trace-2026-10-03T11-36-15-232Z.json`, `c14-renewal-risk-trace-2026-10-03T11-36-15-259Z.json`. Evidence: `docs/evidence/2026-10-03/p0-6-host-discovery-lock.md`, `p0-6-authorized-source-plane.json`, `p0-6-one-access-founder-attest.json`. **D1 freeze audit** remains IW-native custody evidence only. G45 static scan PASS; rotation sign-off still pending.
The Customer Zero account loop evidence below remains
valid historical/demonstrated proof for its scoped journey; it does **not**
supersede the October 2026 continuity assessment for release certification on
the broader goal-progression product loop.

## The release-critical path — Customer Zero account loop

The active trace map covers one journey, end to end:

`Account Business Context → KPI evaluation → canonical signal lifecycle →
linked Work → WorkbenchProjection → Account UI → Twin preparation → approval →
governed action → reconciliation → KPI re-evaluation → refreshed Workbench`

| Requirement                                | Contract / code                                                                                                                                        | Automated proof                                                | UI proof                                                           | Live proof                                                                                                                                                                                                                                         | Status         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| Account context can be assembled           | `assembleAccountContext`; `assembleEntityKpiContext` (account-wide, related records)                                                                   | 16/16 assembly tests; consumer wired                           | Attention panel renders DTO                                        | **Live:** `entities read account:acct_demo_001 status=200 count=1` (signals tail 12:26)                                                                                                                                                            | Demonstrated   |
| KPI coverage/quality is enforced           | `KPIRequirement`, `evaluateKPI`, `assessEvaluationGate`                                                                                                | 23/23 evaluator tests                                          | Panel shows coverage/quality/limits                                | **Live:** 5 KPIs evaluated; 4 emitted "context met", `usage_trend` honestly gated "context missing"                                                                                                                                                | Demonstrated   |
| Signals are durable, idempotent conditions | `signalId = dedupeKey`; `ON CONFLICT (signal_id)`                                                                                                      | Writer + dedupe tests                                          | Lifecycle label in panel                                           | **Live:** 2 eval runs → same dedupe-keyed signal ids, upserted not duplicated (5 signal_records rows)                                                                                                                                              | Demonstrated   |
| Signals resolve only on current evidence   | `resolve()` update-only; resolver-role guard                                                                                                           | Phantom-prevention + guard tests                               | Resolution display                                                 | Verified-recovery trace                                                                                                                                                                                                                            | Proven locally |
| Signal links to Work safely, tenant-scoped | `decideSignalWorkAction`; `kpi_signal_links`; unique index                                                                                             | Policy tests; chain-service tests                              | Linked Work block                                                  | **Live:** 4 work_records + 4 kpi_signal_links on `iw-customer-zero`                                                                                                                                                                                | Demonstrated   |
| Work status never controls signal status   | Update actions preserve `work_status`                                                                                                                  | Policy + lifecycle tests                                       | Review-closure annotation                                          | —                                                                                                                                                                                                                                                  | Proven locally |
| Canonical writes only through Pipeline     | G-19 canonical routes; service-binding auth                                                                                                            | Arch gate; route tests                                         | —                                                                  | **Live:** `canonical_spine_write_success canon_3y9j5a neon_written=true`; canonical signal writes via `/v1/spine/signal/canonical`                                                                                                                 | Demonstrated   |
| Provider acknowledgement is not completion | Chain states; `/v1/spine/work/verify`; promotion route                                                                                                 | Chain-service tests                                            | Verification state in panel                                        | **Live:** `run-cz-renewal-001` — verify → reconciliation trigger consumed → KPI re-evaluated (signal stays `detected`, honestly)                                                                                                                   | Demonstrated   |
| Actions do not bypass governance           | Capability/Govern path                                                                                                                                 | Negative authorization tests                                   | Approval state UI                                                  | **Live:** 7-stage continuity trace `trace-cz-renewal-001` — governance `allowed` → execution → outcome → verification → reconciliation → canonical_refresh                                                                                         | Demonstrated   |
| Tenant isolation on every durable op       | Tenant-scoped SQL; migration 096                                                                                                                       | Chain-writer tests                                             | —                                                                  | Cross-tenant probe                                                                                                                                                                                                                                 | Proven locally |
| Workbench renders live projection          | `/api/v1/spine/signals` → `enrichCanonical` → `SignalCard` lifecycle/linkedWork → Account360View                                                       | 76/76 engine tests; mapper contract test; 104/104 visual suite | Live screenshot `account-360-live.png`; axe 0 violations/33 passes | **Live:** `/accounts/acct_demo_001` rendered from real WorkbenchProjection (5 signals, 4 KPIs, 4 Work, honest coverage); release gate PASS; human walkthrough recorded                                                                             | Demonstrated   |
| Memory promotion is governed (Loop 2)      | `spine.written` → `MEMORY_PROMOTE` → `scoreForPromotion` → governance gate → `org_memory` + `memory_promotion_audit`; `org-search` reads approved-only | Promoter unit tests                                            | —                                                                  | **Live 2026-09-16:** source-governed write → `approved`; AI-origin candidate → `staging` (excluded from grounding) → human approval via governed write → Twin-visible. Two queue/schema defects fixed en route (`loop2-memory-promotion-trace.md`) | Demonstrated   |

## Stop-ship items for the Customer Zero loop

1. **Trigger producers wired, partially verified live** —
   `reconciliation_completed` (post-verify emit) was observed live on
   2026-09-15: the signals worker consumed it and re-evaluated
   `acct.renewal_timing` (`updated_at` advanced; signal stays `detected` —
   honest). `freshness_check` cron remains unobserved. Remaining: no
   new-condition scan for signal-free entities; provider-webhook
   reconciliation surfaces don't emit yet.
2. ~~**Workbench visual verification**~~ — **Resolved 2026-09-15**: 104/104
   visual-suite pass across 4 breakpoints (contract, accessibility,
   action-state, causality, route-equivalence); live render screenshotted;
   release gate PASS; human walkthrough recorded
   (`human-walkthrough.md`).
3. ~~**Live Work creation trace**~~ — **Resolved 2026-09-15**: full
   webhook → sectorize → `kpi_evaluation_requested` → eval → signal → Work
   run observed on live test estate; canonical rows verified in Neon
   (`run-report.md`).
4. **Account-linkage verification** — `spine_relationships` is now the
   verified lane (tenant-scoped, normalized-written); `link_data` carries
   tenant scope + verification status post-migration-0015 and serves as hints
   only. Remaining: confirm normalizers emit account edges, and run a live
   cross-tenant probe. Blocks "Proven" for account-wide assembly.

**Post-cert hardening (2026-09-16, `pipeline-test` version `ab26c4e7`)** —
the continuity-run gaps recorded in the cert run report are closed and
verified live: `POST /v1/spine/continuity-run` now creates runs canonically
(requires `actor`, verifies tenant-owned Work, seeds `stage_history` with the
created event), and `/v1/spine/continuity-run/advance` fails closed with 404
on a missing `run_id` instead of a silent no-op. The fixture-integrity gap is
also closed — `wrk-renewal-review-001` now has a canonical `work_records` row
created through `POST /v1/spine/work` and linked to its source signal.
Still open: real vision review (`VISION_API_KEY` unset) and the IW
MCP/Continuity Bridge handoff path (servers unavailable; file fallback in
use). Evidence: `run-report.md` "Hardening — 2026-09-16".

**Structural follow-ups registered (2026-09-16)** — the Loop 2 trace and
write-up alignment measured five code-vs-canon gaps now recorded in
`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`. **Closed
same-day:** G-39 (`pipeline_outbox_events` — pending→ready→sent|orphaned,
drain per write + `scheduled` hook), G-41 (`GET /v1/memory/promotion/pending`

- `POST /v1/memory/promotion/decision` — reviewer identity, 404
  cross-tenant, 409 non-staging, audit row), G-42 (`translatePromotionMessage`
  — `execution_memory` → `execution_outcome` staging candidate; verified
  outcomes score as decision-grade), G-43 (`tenant_spine_config` policy
  columns + observable `memory_promotion_schema_fallback` log). **G-40 closed by authority decision (2026-09-16):** founder designated
  `org_memory` (D1 edge) the authoritative organizational-memory plane —
  `docs/canonical/adr/ADR-2026-09-16-01-org-memory-authority.md`. The
  consolidator now writes `org_memory` under the governed lifecycle (approved
  inputs → `approved`; raw sessions → `staging` review), knowledge endpoints
  query `org_memory` directly, and the unwired Neon `continuity.memories`
  helper was removed. `spine.memory_*` (Neon) is the reserved future prod-tier
  family — dark; provisioning requires a superseding ADR.

## Known tooling integrity gaps

These are repository-toolchain gaps, not product-path failures. They do not
block the Customer Zero go-live path unless the affected artifacts are on it.

1. **Generated artifacts cannot be reproduced from the declared source** —
   `pnpm run check:generated-spreadsheets` is red on all four generated
   artifacts (`workbench-config/src/generated/{navigation,roles}.ts`,
   `spine-schema/src/generated/workbench-schema.ts`,
   `spine-entities/src/generated/role-entity-coverage.ts`). The committed
   generated files are the **active operational input** — consumed and tested —
   but they are not the canonical source. The intended canonical source remains
   the spreadsheet/importer system, which is currently drifted and cannot
   safely regenerate them. **Status: Blocked (importer reconciliation
   required).** Until reconciled in a dedicated branch (source data + importer
   logic + output artifacts + tests in one atomic change), do not run full
   regeneration and do not `git checkout HEAD` generated files while unrelated
   WIP exists — see the temporary rule in `AGENTS.md`.
   Evidence: `docs/evidence/2026-09-15/navigation-importer-drift.md`.

2. **External file-mutation risk (L1 tooling integrity)** — On 2026-09-15,
   two files under active edit (`app/(workspace)/[...view]/page.tsx`,
   `tests/visual/playwright.config.ts`) were found with a stray word
   prepended to the first-line `import` (`Naughtyimport`, `Ammaimport`) and
   once a stray leading space. Each corruption was caught by the test suite
   and corrected; no corrupted content was committed. Diagnosis: a parallel
   `qwen-code` agent (`--acp --experimental-skills`, running since 12:30) has
   an attached `@modelcontextprotocol/server-filesystem` process whose
   allowed directories resolve to `/` — an external writer with root
   filesystem scope, live during the corruption window. **Status: In
   progress — not yet eliminated.** Until the external writer is stopped or
   scoped, every commit must run `git diff --check` plus a first-line scan
   of modified source files before staging.
   Evidence: `docs/evidence/2026-09-15/workbench-certification-gates.md`
   (Tooling anomaly section).

3a. **Projection-engine legacy lint debt** — 13 `no-explicit-any` errors in
`packages/projection-engine/src/{types.ts,enrichers/signal-enricher.ts}`
(pre-existing `Record<string, any>` metadata fields from `d3989b95`;
verified identical on clean HEAD). Same cleanup discipline as item 3 —
dedicated pass, not opportunistic. **Status: Pending.**

3. **Signals legacy lint debt** — `services/signals/src/index.ts` carries 10
   pre-existing `no-explicit-any`/`no-unused-vars` errors (July-era code,
   predates lint enforcement). Requires a dedicated behavior-preserving
   cleanup with regression tests around signal evaluation — not an
   opportunistic fix inside feature commits. **Status: Pending.**

4. **TypeScript 6/7 migration diagnostics** — `rootDir` common-directory and
   `baseUrl` deprecation warnings in `packages/contracts` and
   `services/pipeline/src/normalizer` tsconfigs. Repo pins TypeScript 5.9.3
   and `tsc -b` is clean; the fixes require syntax unavailable in 5.9 or
   emit-layout changes that would break `dist/` consumers. Belongs to a
   dedicated TS-upgrade workstream. **Status: Pending.**

5. **DNS/deploy-surface anomalies (zone exports 2026-09-17)** —
   `omniroute.spineworkspace.com.spineworkspace.com` is a nested record inside
   the `spineworkspace.com` zone pointing at the OmniRoute tunnel —
   probable zone error requiring Cloudflare-side cleanup (outside this
   repo). `auth`, `connector`, `mcp`, `marketplace`, `admin`, and internal
   labels have no explicit `spineworkspace.com` record and fall through to
   the Vercel wildcard → web app; `auth` is provisioned on
   `spineworkspace.com`, the rest are unprovisioned at DNS level. Deploy
   scripts `deploy-rc1.sh` / `pre-deploy-verify.sh` referenced a
   nonexistent `tests/doctrine/` directory (removed 2026-09-18); all other
   referenced paths verified present (2026-09-18 static check: three
   service test files, `tests/thesis/`, intelligence D1 migrations
   0001–0003, both `wrangler.toml`s). Residual: `deploy-rc1.sh` applies D1
   migrations to `spineworkspace-spine-cache` and deploys only
   `intelligence` + `gateway` — written before the PostgreSQL-canonical
   ruling and the current 12-Worker release set, so its coverage of the
   current deploy topology is unverified.
   **Status: Pending (zone cleanup + platform-label provisioning are
   infrastructure actions outside the repo).**
   Evidence: `docs/evidence/2026-09-18/dns-subdomain-inventory.md`.

6. **Cloudflare credential exposure (open incident)** — Nine `cfut_`/`cfat_`
   token literals were committed to the repo (deploy script, architecture
   doc, session-archive JSON) and additional literals plus an R2 S3 keypair
   passed through chat transcripts. HEAD was scrubbed 2026-09-18
   (`ba5a3d6e`), but literals remain in git history → every credential is
   treated as compromised pending owner-performed manual rotation. The MCP
   credential lacks token-management scope (`9109`) — correct posture;
   rotation is not automated. Closure criteria: HEAD scrubbed ≠ closed;
   rotated = contained; consumers verified = closed. Credential-dependent
   deployment changes are frozen and tranche 11 (`projects + documents`)
   is held until rotation + consumer verification complete.
   **Status: Open — rotation ledger in evidence doc.**
   Evidence: `docs/evidence/2026-09-18/cf-token-exposure-inventory.md`.

7. **Historical commit atomicity note** — `47dc4aaa` contains sidebar
   rendering that relies on the navigation group type expansion landed in
   `616cf440`. The branch tip is typechecked and tested; the intermediate
   commit may not independently typecheck. This is historical sequencing
   debt, not a current runtime defect. Future commits affecting both a type
   contract and a consumer must land atomically or in dependency-first order
   (frozen rule in `AGENTS.md` — consumer never lands before its contract).

8. **G-22 EffectiveConfig Worker boot (canonical)** — shadow load + compiled
   fail-closed on `feat/runtime-alignment-g22` (`1c8387f5f`); register status
   **Partial (shadow loaded)**. **Demonstrated locally** via `pnpm fabric:check`
   and gateway/web vitest; **test deploy pin not proven**.
   Evidence: `docs/evidence/2026-10-06/runtime-alignment-shadow-boot.md`.

## Platform URL SSOT — P1 closed / P2 register

P1 (PR #342): compiler → EffectiveConfig → Wrangler + runtime consumers + CI gates.
Evidence: `docs/evidence/2026-10-07/platform-url-bindings-p1.md`. Status: **Proven locally** pending merge + ops cleanup.

| ID           | Requirement                                                            | Status          | Acceptance                                                                                                                                                                                            |
| ------------ | ---------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **URL-P2-A** | `infrastructure/config/*` migrated, deprecated, or explicitly exempt   | **In progress** | Manifest + reference graph (`graph:infrastructure-config`); layout canon `REPO-LAYOUT-CONFIG-MAP.md`; commit `b73c90b2d`; evidence `docs/evidence/2026-10-07/infrastructure-config-p2-a-inventory.md` |
| **URL-P2-B** | Production uses strict compiled bindings (`SPINE_URL_BINDINGS_STRICT`) | **In progress** | Helper in `@spineworkspace/config/runtime-url-binding`; deploy injects vars + strict flag on prod                                                                                                     |
| **URL-P2-C** | GitHub branch protection matches Cloudflare/CircleCI only              | **Blocked**     | Vercel/Netlify required checks removed; evidence in ops runbook                                                                                                                                       |

Plan: `docs/evidence/2026-10-07/platform-url-bindings-p2-plan.md`.

## Engineering quality program (architecture → daily dev)

**Intent:** Move from “architecturally impressive” to **measurable complexity reduction** (see
`docs/evidence/2026-10-07/architecture-discipline-external-assessment.md`). Percentile claims are
**not** release criteria; these rows are.

| ID               | Requirement                                              | Status          | Acceptance                                                                                                        |
| ---------------- | -------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------- |
| **G-23**         | Documented developer entry points; PRs hook blessed APIs | **In progress** | `DEVELOPER-ENTRY-POINTS.md`; `check:developer-entry-points-alignment` blocks runtime `infrastructure/config` refs |
| **QUAL-URL**     | Governed product URL literals trend down                 | **Pending**     | `check:governed-url-literals` + P2-B strict on prod                                                               |
| **QUAL-DUP**     | `infrastructure/config` authority shrinks                | **In progress** | URL-P2-A inventory; parity baselines shrink over time                                                             |
| **QUAL-EXEC**    | No new govern bypass paths                               | **Integrated**  | Govern → Hermes boundary (see G-22 era audits); extend on new routes                                              |
| **QUAL-ONBOARD** | “First safe PR” path documented                          | **In progress** | Entry points + `docs/canon/README.md` reading order                                                               |

## Boundary — changelog ≠ observability

Git history records intent and implementation proof. Runtime systems
(execution traces, tenant audit events, provider outcome records, pipeline
metrics, error monitoring, deployment logs) record what the deployed system
actually did. This map links to runtime evidence; it never replaces it.

## Parent company rename — Spine InnovLabs → Spine InnovTech Private Limited

Founder decision 2026-10-16: the parent company is **Spine InnovTech Private
Limited** (display **Spine InnovTech**). Recorded in
`docs/canonical/adr/ADR-2026-10-16-01-spine-innovtech-parent-company-name.md`,
superseding the "Spine InnovLabs" naming from ADR-2026-09-28-01.

| ID          | Requirement                                                                                  | Status             | Acceptance                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **NAME-01** | ADR records the founder decision and supersession                                            | **Proven locally** | `ADR-2026-10-16-01`; supersedes ADR-2026-09-28-01 parent-name layer                                                                                                                                                                                                                                                                                                                                                                                            |
| **NAME-02** | Authority docs corrected (canon `00`, `AGENTS.md`, `README.md`)                              | **Proven locally** | `grep -n InnovLabs` in those files shows only supersession notes + filename/clone-URL refs                                                                                                                                                                                                                                                                                                                                                                     |
| **NAME-03** | Mechanical sweep of remaining live references                                                | **In progress**    | Config + marketing-lib done (Approach A — internal keys `spine_innovtech*` renamed; emitted env var names `SPINE_INNOVLABS_*` kept stable with InnovTech default URLs + transitional flag alias; config `37/37`, marketing `47/47`, typecheck clean). Remaining: `18-CANONICAL-GLOSSARY.md`, broader docs copy, and the wire-level env var rename (NAME-05). `grep` should trend to zero outside historical ADRs, session memory, and the GitHub org/clone URL |
| **NAME-05** | Wire-level env var rename `SPINE_INNOVLABS_* → SPINE_INNOVTECH_*`                            | **Pending**        | Coordinated ops change: emit both names during a transition window, grep all apps for readers, then drop the legacy names + the `SPINE_INNOVLABS_CANONICAL_LIVE` flag alias                                                                                                                                                                                                                                                                                    |
| **NAME-04** | `feat/marketing-product-site` legal line adds "Private Limited" + rebased onto current `dev` | **Pending**        | `COMPANY_NAME`/footer read `Spine InnovTech Private Limited`; branch 0 behind `origin/dev`                                                                                                                                                                                                                                                                                                                                                                     |

**Deliberately not swept:** historical ADRs, `SpineInnovLabs - Memory/` session
logs, prior evidence files (historical record), and the GitHub org / clone URL
`github.com/SpineInnovLabs/...` (repo path, not a display name — unchanged by
this decision).
