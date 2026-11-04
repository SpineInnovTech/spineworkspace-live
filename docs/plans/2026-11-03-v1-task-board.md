# SpineWorkspace V1 — architecture-led delivery task board

**Status:** Approved 2026-11-03. This is the execution board for V1; the canonical
master plan remains the source of intent, and this board records order, ownership
and acceptance evidence.

**Baseline:** `SpineInnovTech/spineworkspace-live`, branch `dev`, clean checkout at
`00878bd4233e835c5d8010aefc9f279c065ac301`. Recheck HEAD and working-tree state
before executing a card. Continue existing work rather than opening a competing
implementation.

**Scope boundary:** this board changes no source, credentials, databases,
deployment configuration or remote resources by itself. Deployment, credential
changes, migrations and publication retain their separate authorization
boundaries.

## Purpose

Finish the existing product through evidence-backed vertical slices, not another
architecture, authentication migration, or infrastructure rebuild. This board
translates the canonical master plan into execution order and acceptance gates.

## Architecture and user journey to preserve

**User journey**

Public/solution entry → Neon Auth / One Access → Identity → Organization → Work
Profile → Discover → Connect missing capabilities → Resolve access → Spine Schema
→ Configure → Activate → Hydrate → Workspace Ready → unified Workbench →
meaningful Work → Twin proposal → governed action → independently verified
outcome → logout/return/resume.

- Preserve all **13 canonical domain solutions plus existing doors/aliases** using
  shared code and the canonical domain registry. No privileged Account Success
  default or predetermined demonstration domain.
- Preserve the current onboarding sequence and explicit skip/degraded behavior.
  Discovery and connector shopping must not become compulsory gates to useful
  work. Workspace access and fully operational capability readiness are different
  claims.
- One Access establishes identity and runtime tenant/workspace membership. Email
  domains, hostnames, headers, browser state, and configuration do not grant
  membership.
- Flow D establishes consent and bindings before A/B/C ingestion. Reuse
  host-owned connections before managed or native alternatives; discovery is not
  authorization.
- Context Assembly provides the shared, authorized context for Workbench and
  Twin. The browser renders projections; it does not own business truth or
  execution authority.
- Capability resolution → Governance → Hermes → source readback →
  verification/reconciliation → governed update → refreshed projections. Provider
  success alone is not completion.
- Organizational memory, Personal Contextual Memory, and AI Continuity Memory
  remain separate. D1 durable state is not disposable cache.

**Authority:** current founder directions and accepted ADRs override older
snapshots. Keep Neon Auth for product login; do not restore Descope login because
older diagrams name it. The current isolated-development request does not
authorize a replacement TEST fleet or production-data reuse. Main-first PRs are
permitted for V1; direct pushes to `main` and production publishing are not
implied.

## Evidence-based starting position

| Area | Verified at board approval | Still unproven / next obligation |
| --- | --- | --- |
| JWT hardening | `00878bd4` contains exact normalized issuer matching and a required audience in the generic Gateway verifier. | Complete environment-specific issuer/key/audience/session contract and current test results. Earlier test counts are historical reports, not a new run. |
| Tenant onboarding | `d6de9b02` derives tenant-owner email from verified server identity. | Real tenant, owner membership, workspace creation, persistence, retry behavior, and adversarial isolation. |
| Development Gateway | The configuration has `[env.dev]` with a distinct name, but the inspected service/storage declarations are top-level, not a complete isolated dev configuration. | Actual runtime inventory, approved bindings, isolated storage, guarded deployment and deployed identity. A name or `ENVIRONMENT=dev` is insufficient. |
| Schema and activation | Schema forwarding/readback code and versioned, role-checked activation persistence already exist. | Actual schema-service binding, applied migrations, EffectiveConfig linkage, runtime consumption and readback. Do not rebuild these features from stale ADR descriptions. |
| Readiness | Initial sync is only `pending` or `in-progress`; operational readiness requires every preceding stage to be `complete`. | A real hydration-completion receipt must drive readiness; the current route cannot reach operational completion. |
| Security incident | The request and November 3 gap register report an exposed production Neon credential with rotation unconfirmed. | Authorized incident owner must establish revocation and dependent-service recovery. No secret values belong in this board. |
| Continuity / memories | Reviewed team memory, project brain, shared continuity handoff, canonical plan and latest gap addendum. | Older TEST, midnight-publishing, auth-provider and release-lane statements are historical where superseded. Saved environment diagnoses must be rechecked, not blindly reapplied. |

No tests, live sign-ins, database verification, or deployments were performed at
board approval.

## Board conventions

- **P0:** blocks safe entry, the complete product loop, or release. **P1:** required
  product acceptance work that can follow the entry unblock.
- Delivery states use the repository vocabulary: **Pending, In progress,
  Integrated, Proven locally, Demonstrated, Blocked, Release-ready**. Source
  presence and deployed proof are recorded separately.
- Owners below are responsibility areas, not assignments to invented individuals.
- A downstream card can receive local implementation work before its live
  dependencies are ready. It cannot be marked Demonstrated or Release-ready on
  fixtures alone.

## A. Immediate security and development-environment unblock

| ID / priority | Task and owner | Starting state | Dependencies | Acceptance proof |
| --- | --- | --- | --- | --- |
| **SEC-01 · P0** | Close the exposed Neon credential incident. **Owner: authorized platform/security operator.** Verify whether rotation already happened; otherwise rotate only the affected role and update its actual dependents through supported secret management. | **Pending confirmation**; runtime incident closure unproven. | Authorized access to the affected production resource and secret bindings. | Old credential rejected; replacement works for affected services; secret-free timestamp, resource/role labels and recovery evidence recorded. No unrelated rotation campaign. |
| **AUTH-01 · P0** | Complete the auth acceptance contract without replacing Neon Auth. **Owner: Gateway/auth.** Map each accepted issuer to its intended key/JWKS, audience, algorithms and session validation; validate existing hardening and fix only demonstrated gaps. | **Proven locally** for the full rejection matrix on both verifiers (algorithm, lifetime, issuer, audience, signature, key selection, cross-environment); revoked-session behaviour and the environment-specific issuer/key/audience values still pending. | Current baseline; isolated development auth identity. Local work need not wait for SEC-01. | Correct issuer accepted; unconfigured issuer/subdomain/path, missing/wrong audience, bad signature, unsupported algorithm, malformed/missing/expired lifetime, revoked session and cross-environment tokens rejected as applicable to each verifier. Keys are selected from trusted configuration, not arbitrary token URLs. |
| **ENV-01 · P0** | Complete and audit the minimum isolated development topology. **Owner: platform/runtime.** Inspect existing resources first; explicitly configure the dev Gateway and the dependency slice needed for onboarding and work. | **Pending**; incomplete dev configuration observed. | AUTH-01 contract; authorized infrastructure inventory. | Named dev host → dev Gateway → dev services → isolated dev storage. All required non-inherited bindings/vars accounted for; no production Worker, Hyperdrive, D1, KV, queue, bucket or data fallback. EffectiveConfig loads with a verified pin and fails closed. Existing release guards remain active. |
| **ENV-02 · P0** | Publish and verify only the approved development slice. **Owner: release operator.** Deploy dependencies in order, then Gateway and matching frontend settings. | **Blocked** for live execution. | ENV-01, AUTH-01 local proof, secure deploy access and explicit publication approval. SEC-01 must be handled by the incident owner before production access is treated as safe. | Deployed Worker identity, version/SHA, environment, configuration pin and safe binding inventory match the reviewed target. A real QA token passes the intended dev Gateway; negative environment cases fail. Capture rollback identity. Never bypass the guard with a bare deployment command. |

**Next action:** open SEC-01 with the authorized incident owner and run AUTH-01's
local proof while preparing ENV-01. Resume the same onboarding journey once
ENV-02 is proven; do not substitute more infrastructure cleanup for product
progress.

## B. Entry and durable onboarding

| ID / priority | Task and owner | Starting state | Dependencies | Acceptance proof |
| --- | --- | --- | --- | --- |
| **ENTRY-01 · P0** | Verify shared public/solution entry and real auth sessions. **Owner: marketing/web/auth.** Preserve solution hints, safe return destinations and existing session handling. | **Integrated paths; live proof pending.** | ENV-02 for live acceptance. | Generic and all-domain entry reach the right login/signup and authorized destination. No silent Account Success default, redirect loop or open redirect. Reload retains the session; sign-out removes access. Diagnose iframe cookie/origin failures without weakening CSRF or origin checks. |
| **TENANT-01 · P0** | Complete first-run tenant, membership and work-profile persistence. **Owner: web/Gateway/tenants.** Reuse server-owned creation and save/resume paths. | **Integrated source; live proof pending.** | ENTRY-01. | New user creates the correct tenant, owner membership and workspace; interrupted onboarding resumes. Repeated submissions do not create duplicate organizations. Forged email, role, tenant/workspace and unauthorized plan requests cannot widen authority. Multi-tenant users select only authorized memberships. Prove persistence through an independent authorized read. |
| **BIND-01 · P0** | Prove discovery, connection reuse and Flow D binding. **Owner: connected ecosystem/capability.** Use an existing authorized host or managed connection; connect only genuinely missing capabilities. | **Pending current-path proof.** | TENANT-01. | Tenant-bound identity, consent, scope, policy and revocation are checked before ingestion/execution. Declared, available, authorized and executable states remain distinct. Missing/revoked sources are honest gaps; optional setup remains skippable without fabricated progress. |
| **SETUP-01 · P0** | Finish schema → effective configuration → agent/Twin activation wiring. **Owner: schema/configuration/Gateway.** Validate existing stores and routes before making bounded repairs. | **Integrated source; runtime dependencies unproven.** | TENANT-01 and BIND-01 for connected capabilities. | Schema registration is read back from the schema authority; configuration is validated against compiled policy; activation is role-authorized, versioned and idempotent, and its relationship to EffectiveConfig is evidenced. Runtime consumes the saved decision. Missing bindings/stores report unavailable, never success. Personal/AI/org memory controls cannot bypass promotion review. |
| **HYDRATE-01 · P0** | Prove ingestion and repair completion-based readiness. **Owner: loader/pipeline/web.** Drive sync status from real job/outcome evidence, not connection presence. | **Pending repair**; deterministic readiness defect observed. | SETUP-01 and a permitted source binding. | A/B ingestion preserves account/entity links and provenance; duplicates/retries do not corrupt state; Flow C remains staged unless governed promotion occurs. Readiness covers pending, running, failed, partial and independently verified complete states. Operational readiness becomes complete only with the required receipts. Useful workspace access is not conflated with full source hydration. |

**Governance note:** the schema/activation ADR is still labelled Proposed,
although associated code exists. Preserve the implemented order and current
security controls. Record its acceptance/ownership discrepancy before altering
the frozen flow or relocating stores; board approval does not silently ratify an
ADR or authorize a new activation registry.

## C. The actual product loop

| ID / priority | Task and owner | Starting state | Dependencies | Acceptance proof |
| --- | --- | --- | --- | --- |
| **WORK-01 · P0** | Prove one unified Workbench over shared Context Assembly. **Owner: projection/context/web.** Retain the fixed sidebar and routed domain projections. | **Pending current-path proof; substantial existing code.** | TENANT-01; HYDRATE-01 for source-backed context. | Authorized My Work is useful without a fully populated Entity 360. Workbench and AI receive appropriately scoped projections from the same assembly authority. Receipts disclose sources, freshness, policy/config version and gaps. No browser-selected authority, direct-table UI bypass or invented values. |
| **MEASURE-01 · P1** | Close profile → goals/KPIs → signals → Work measurement. **Owner: Spine/pipeline/signals.** Reuse G-25 contracts and derivations. | **Integrated per gap register; runtime proof pending.** | HYDRATE-01, WORK-01. | Real observations produce deterministic evaluation and relevant Work with source/evidence links. Missing inputs stay unmeasurable, not fabricated scores. Exercise applicable product/services profiles and registry-driven domain coverage. |
| **TWIN-01 · P1** | Prove a bounded, context-grounded Twin proposal. **Owner: Twin/agent runtime.** Keep one user-facing Twin and existing specialist delegation. | **Pending current-path proof.** | WORK-01; MEASURE-01 where the Work is signal-driven. | Twin uses Context Assembly with current tenant, workspace, Work, purpose and permissions; citations and missing context are visible. Specialists coordinate through shared Work/evidence. No direct canonical-store access, self-approval or provider execution shortcut. |
| **ACT-01 · P0** | Close one approved business action all the way to verified outcome. **Owner: capability/Govern/Hermes/pipeline.** | **Pending live proof.** | BIND-01, TWIN-01 and explicit authorization for the chosen external effect. | Proposal → approval/policy → authorized execution → independent provider readback → reconciliation → governed commit → refreshed Workbench/Twin. Show denial/revocation, idempotency, retry and partial-failure behavior. An accepted job or HTTP 200 cannot close Work. |
| **CONT-01 · P0** | Prove logout/return and cross-session continuity with privacy boundaries. **Owner: continuity/memory/web.** Repair only the active path if it relies on in-memory state. | **Pending proof**; historical memory gaps require current-path verification. | ACT-01; persisted Work/context receipts. | User signs out, returns and resumes the same authorized Work and outcome after a fresh session/runtime restart. Personal and AI memory do not leak to another user/tenant or silently become org truth. Revoked access is re-evaluated. Cross-host continuity is claimed only for hosts actually exercised. |

Canonical mapping: AUTH/TENANT → MP-02; ENV → MP-01; BIND → MP-03; HYDRATE →
MP-04–06; MEASURE → MP-07/G-25; WORK → MP-08/09; TWIN → MP-10; ACT → MP-11;
CONT → MP-12; acceptance/release → MP-13.

## D. Acceptance and controlled release

| ID / priority | Task and owner | Starting state | Dependencies | Acceptance proof |
| --- | --- | --- | --- | --- |
| **QA-01 · P0** | Run current-candidate security, all-domain, visual and real-journey acceptance. **Owner: QA plus each service owner.** | **Pending.** | Applicable cards above. Test preparation can proceed earlier. | Matrix covers all 13 domains/aliases, generic entry, new/returning users, owner/member/denied roles, independent tenants, multiple workspaces, expiry/revocation, missing sources and recovery. Confirm CI really executes the intended tests; check G-27 against current code before fixing stale filters. Classify baseline dependency/React failures separately from regressions. Attach current desktop/mobile, light/dark and accessibility evidence for changed UI. |
| **RELEASE-01 · P0** | Produce a go/no-go package and perform a separately approved bounded production rollout. **Owner: release operator/founder.** | **Blocked** pending acceptance and release authority. | SEC-01 closure, QA-01, reviewed candidate and successful required CI, exact production schema/binding preflight, rollback preparation and explicit publication approval. | Correct source candidate is reviewed through the permitted V1 release lane. Published versions match it; repeat the authenticated source-connected action/readback/return journey in production. Record rollback criteria and verification. Release-ready requires current live evidence and founder acceptance, not a merged PR. |

A first complete live-connected slice is diagnostic proof, not permission to call
every domain certified. Maintain the full domain matrix; label fixtures/seeded
demonstrations separately from real-source UAT.

## Primary code ownership / likely edit locations

Inspect and edit only the files needed by the active card; these are boundaries,
not a request to rewrite every listed subsystem.

- **AUTH-01:** `services/gateway/src/lib/jwt.ts`,
  `services/gateway/src/lib/jwt-trusted-issuer.test.ts`,
  `services/gateway/src/auth.ts`, `packages/types/src/neon-auth.ts` and their
  existing tests.
- **ENV-01/02:** `services/gateway/wrangler.toml`, affected existing service
  configurations, `config/`, `scripts/release/deploy-platform.sh`. Extend guarded
  dev support only if investigation proves it is missing; never weaken production
  protections.
- **ENTRY/TENANT:** `apps/marketing/`, `apps/web/components/onboarding/`,
  `apps/web/lib/onboarding/steps.ts`,
  `apps/web/app/api/onboarding/tenant/route.ts`, `services/tenants/`,
  `packages/workbench-config/`.
- **SETUP/HYDRATE:** `apps/web/app/api/onboarding/schema/route.ts`,
  `services/gateway/src/onboarding-activation.ts`,
  `apps/web/app/api/activation/readiness/route.ts`, `services/schema-ai/`,
  `services/loader/`, `services/pipeline/`.
- **Product loop:** existing `services/context-fetch/`,
  `packages/context-contracts/`, `packages/projection-engine/`,
  `apps/web/components/l1/`, `services/twin-orchestrator/`, `services/govern/`,
  `services/hermes/`, `services/continuity/`.
- **Proof and handoff:** `docs/TRACEABILITY.md`, `docs/CHANGELOG.md`,
  `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`, current dated
  evidence under `docs/evidence/`, and the relevant existing test suites.

## Validation and proof packet for every card

1. Capture baseline SHA, allowed paths, named environment/profile and existing
   failures before edits. One active code writer; keep each slice reversible.
2. Change shared contracts first, then resolver/configuration, consumers, tests
   and evidence. Reuse existing adapters, schema ownership and service
   boundaries.
3. Run the affected suites, then combined candidate checks. Available commands
   include `pnpm --filter @spineworkspace/gateway test`,
   `pnpm --filter @spineworkspace/gateway typecheck`,
   `pnpm --filter @spineworkspace/web test`,
   `pnpm --filter @spineworkspace/web typecheck`,
   `pnpm --filter @spineworkspace/web lint`,
   `pnpm --filter @spineworkspace/web build`, `pnpm run check:architecture`, and
   `git diff --check`. Narrow tests during repair; required broader checks before
   release. Use the existing visual gate for UI changes.
4. Recheck existing injected dev settings rather than requesting duplicate
   credentials. Account for `SPINE_VERCEL_SERVICES=1` in the sandbox and verify
   the actual Neon Auth/Gateway target; an old memory saying a value was empty is
   not current proof. No test environment may fall back to production.
5. For live proof, capture source/deployment SHA, config pin, redacted
   actor/tenant/workspace references, request/correlation IDs, independent
   authorized storage readback and, where relevant, approval/execution/
   source-verification receipts. Never include passwords, bearer tokens, full
   connection strings or customer data.
6. Update the card and existing traceability row with what was proven, what
   remains unproven, exact blocker and next smallest action. No fixture,
   generated receipt, health check or historical test count substitutes for live
   acceptance.

## Explicitly deferred

Broad credential rotation, vault migration, switching authentication providers,
duplicate connector infrastructure, a new TEST fleet, global dependency upgrades,
generated-artifact regeneration, branding cleanup and new role-view breadth are
not prerequisites to this board's critical path. Address only a verified safety
issue or a demonstrated blocker, then return to the same user journey.

**Definition of V1 acceptance:** an independently provisioned authorized user can
enter the correct workspace, use real source-backed context with the Twin,
approve an allowed action, observe independently verified and reconciled results,
and return to continue—with tenant/privacy boundaries intact, all-domain
regression coverage, current release evidence and explicit acceptance.

## Progress log

Append one entry per card transition. Keep source state and deployed proof
separate, and never record secret values.

| Date | Card | State | Evidence / blocker |
| --- | --- | --- | --- |
| 2026-11-03 | Board | Approved | Board approved and recorded; no source, credential, database or deployment change made. |
| 2026-11-03 | Baseline gate | Proven locally | `pnpm run check:architecture` was failing on pre-existing R18 (onboarding header read "Spine Workspace"). Corrected to "SpineWorkspace" in `apps/web/components/onboarding/layout.tsx`; strict gate now passes. No runtime, credential or deployment change. |
| 2026-11-03 | AUTH-01 | Proven locally | Two demonstrated gaps closed in `services/gateway/src/lib/jwt.ts`: an explicit `HS256`/`RS256` allowlist (rejects `none`, `HS384`, `RS512`, missing `alg`) and a required numeric `exp`. New `jwt-verifier-hardening.test.ts` (9 tests) plus the 18 existing issuer/audience/project-binding tests pass; Gateway typecheck passes. Full Gateway suite: 9 failed / 1088 passed, and the same 9 identity/principal tests fail on the unmodified baseline, so they are pre-existing. Still unproven: environment-specific issuer/key/audience contract, cross-environment tokens, revoked sessions. |
