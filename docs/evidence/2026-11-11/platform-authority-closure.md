# Platform authority and dependency closure — local fixtures

This candidate continues `codex/platform-workflow-closure` from `cdb79ca188f8da1ecef94c3c6e6ea0a5a7d0e20a`. It changes source and local fixtures only. Production remains held: no deployment, hosted migration, provider mutation or paid CI was run for this pass.

## Closed source workflows

| Area | Behavior and authority |
| --- | --- |
| Domain-bound execution | Govern resolves the provider first without persisting, reads exact canonical Work/Account attribution from Spine, then resolves again using fresh bindings. The plan hash includes Work revision/write intent, owner-linked canonical entity, current entity version, business domain and intake event. Current originating actor/reviewer roles and target evidence are checked again at approval and before dispatch, including after the execution claim. |
| Personal HubSpot company | The bounded update path additionally verifies current grant, intent version, portal/company, retained activation envelope and independent Pipeline intake receipt. The canonical Work and Account relation must already exist. The original Work ID/cache anchor is retained. Cross-portal/raw-ID substitution is refused. All provider calls in proof use fixtures. |
| Durable refusal | Govern migration 003 adds immutable pre-dispatch refusal receipts, mutually exclusive with reconciliation for the same execution. Hermes checks POST acknowledgement and independent GET under one eight-second deadline with bounded response consumption. A refusal retains consumed approval/idempotency claims, reports `complete=false`, and requires a new plan. A timeout remains uncertain and never enables replay. |
| Personal continuity | Pipeline migration 0019 owns explicit human notes, origin/thread correlation, immutable command receipts and content-clearing deletion. Console Twin supports select, save, reload, exact-note resume, selected-note export and forget. Current tenant/workspace/principal/context and real SQL time are enforced. Model output is buffered and owner authority rechecked before release; AI answers are not automatically saved. |
| Authoritative registry | Existing L1 capability/MCP declarations constrain the retained Integration Management owner. Semantic schema/policy cannot be replaced by reusing an ID; source, lifecycle, effect, risk and fixed implementation identity are checked. Route writes require exact tenant/workspace bindings and independent readback. Discovery cannot self-approve a write. Console snapshot review fingerprints L1 and grants no execution authority. |
| Frontend contract | The published catalogue grows from 132 to 137 operations, adding the five Personal routes and optional exact-note Twin input. Approval outcomes expose refusal receipts. Operation map and frontend documentation are updated; contract drift validation passes. |

The source changes retain Capability → Govern → Hermes execution, Pipeline-owned Personal memory and the existing registry authority. They add no parallel credential store, registry database, automatic organization-memory promotion or permissive legacy adoption.

## Dependency and build closure

The full installed audit reports **0 critical, 0 high, 62 moderate and 6 low findings**, across 3,435 resolved dependencies. No advisory is ignored and no severity filter is used. The fifteen prior high findings are closed; lower-severity findings remain explicit in [the retained inventory](platform-authority-closure/remaining-dependency-advisories.json).

The changes include Zod 4 validation compatibility, AI 6/OpenAI 3 transport and cumulative usage accounting, a coherent Desktop builder family, fixed Vite 8, and narrowly scoped Metro/image-size, query-string/decoder, Terser and Descope compatibility. Three reviewed `pnpm.patchedDependencies` source patches are committed and hash-bound by the lockfile. Both runtime consumers and exported Descope declarations are tested. [Audit summary](platform-authority-closure/dependency-audit.json) · [exact lock and patch hashes](platform-authority-closure/dependency-graph.json).

All six stale build exclusions are removed from CircleCI, GitHub Gate and Vercel: Desktop, Descope MCP, Docs, One Access Auth, Service Projection and Session Logs. Docs no longer bypasses TypeScript errors. **All 51 configured build tasks passed from scratch.** This proves configured builds, not native installer execution or a mobile/device release.

## Verification

Commands use Node 22 and the repository's `verificationEnvironment('candidate-fixtures')`, removing runtime/cloud credentials. Browser owners are loopback only; synthetic identity/model/provider transports remain clearly distinguished from actual persistence and authorization owners.

- Workspace typecheck: **117/117 tasks**. Lint: **19/19 tasks**, with existing warnings retained.
- Complete configured regression: **94/94 tasks**, run sequentially at the task level after resource contention. Representative suites: Gateway 1,637; Platform 739; Web 4,687; Govern 195; Hermes 93; Intelligence 239; Pipeline 395; Spine 87. Existing opt-in skips/todos remain; this is not a claim that skipped tests ran.
- Registry PostgreSQL: **8/8 separately required cases**, zero skips, using a disposable local PostgreSQL 18 database and actual migration 095 DDL. The cluster was stopped. These are the eight opt-in cases skipped by the ordinary registry suite; its other 32 cases also pass. [Receipt](platform-authority-closure/registry-postgres.json).
- Installed dependency consumer probes: **12/12**. Actual AI SDK transport fixtures: **5/5**, including two-step cumulative usage.
- Release/schema/architecture regression cohort: **116/116**; strict architecture check also passes. New read-only schema guard checks exact reviewed tables, checks, indexes and immutable/exclusion triggers, plus source binding alignment. It cannot apply migrations.
- Personal browser: **6/6 groups**, actual Console/BFF and Gateway/Pipeline/Intelligence owners, file-SQLite persistence, lost acknowledgement recovery, restart/reload, exact-note resume, export, cancel/forget and current revocation. Zero page errors or external browser requests. [Receipt](platform-authority-closure/personal-browser.json).
- Registry browser: **6/6 groups**, actual Console/BFF, scoped review owner and durable SQLite audit, with synthetic registry transport. [Receipt](platform-authority-closure/registry-browser.json).
- HubSpot domain fixture: retained grant/intake evidence and Govern/Hermes execution preserve the same Work and independent receipt. Canonical attribution is explicitly seeded; this does not claim existing hosted data has it. [Focused receipt](platform-authority-closure/hubspot-domain-fixtures.json).
- Integration Management test Worker packaging passes with Wrangler `--dry-run`; nothing was uploaded.

The full regression initially exposed authority fixtures that seeded connections without current identities. Those now execute the actual membership join or explicitly seed current members, with negative cases for revoked/foreign/malformed policy. A Twin-origin fixture now proves unregistered preparation is rejected and membership alone still cannot grant human delegation. No runtime check was weakened. Two existing Web stress cases timed out during parallel builds; both pass with their original assertions/time limits in the sequential run. A later successful 51-task build exhausted local disk when saving its report; generated ignored Next caches were cleared and final verification was repeated. Historical failed logs remain in the local task output.

## Deliberate boundaries and held publication

1. Domain attribution currently covers supported Account updates. Unsupported targets and legacy unbound plans fail closed under explicit roles. Existing personal HubSpot intake does not itself create a canonical business domain or canonical Work relation; D1-only/no-domain records must be attributed through approved canonical owners before that lane can execute under explicit domain roles. No fabricated domain or automatic backfill was added.
2. Domain authorization is a point-in-time check, not a transaction spanning revocation and an external provider operation. Provider acknowledgement still cannot certify completion; independent readback remains required.
3. Personal continuity stores explicit notes and user-supplied thread correlation, not reconstructed historical chat transcripts. Selected-note export is not bulk account export. Old mixed memory is neither imported nor certified.
4. General dynamic-write discovery has no implicit approval path. A Console registry snapshot review is inspection evidence, not a grant, connection or lifecycle activation.
5. Production requires separately reviewed migration 0019/003 application, existing canonical/registry schemas, actual binding/secret parity and hosted owner health. The new guard returns schema-only readiness and keeps full readiness false. Integration Management also needs explicit inclusion in the protected release cohort with version/schema/rollback checks; the current cohort was not silently expanded.
6. Live sign-in/provider consent, authenticated external frontend acceptance, exact-source hosted CI and production publication remain unverified for this candidate. Production holds remain unchanged.

Reproduce the source checks with `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm exec turbo build`, and `pnpm exec turbo test --continue=always --concurrency=1` in the sanitized fixture environment. New permanent consumer tests and schema tests are registered in the three aligned CI hard-gate copies. The browser runner modes are `--personal-continuity` and `--registry-readiness` under `scripts/verification/platform-workflows/run.mjs`.
