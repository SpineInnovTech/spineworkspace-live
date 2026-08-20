# Frontend ↔ Backend Evidence Register

**Status:** Point-in-time repository assessment — 2026-08-21  
**Use with:** [Frontend ↔ Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md)

| Claim | Evidence seen | Confidence | What it does not prove | Required next proof |
| --- | --- | --- | --- | --- |
| Shared projection contracts exist | `packages/projection-contracts/index.ts` defines discovery, event, command, cursor, and delivery types. | Source verified | A deployed Projection Engine or active event stream. | Contract tests plus deployed integration evidence. |
| Gateway owns discovery computation | `apps/platform/app/api/v1/workspace/discovery/route.ts` forwards to Gateway and fails closed if missing. | Source verified | Gateway endpoint deployment/reachability or returned data correctness. | Authenticated environment test with trace correlation. |
| Workbench routes exist | Numerous pages and API routes exist under `apps/web/app`. | Source verified | Product completeness or backend wiring. | Route-level tests and contract traces. |
| Twin supports contextual ask/assign/review semantics | `apps/web/src/lib/twin-runtime.ts` and public tool descriptors define these operations. | Source verified | Live Twin/model access, permitted-memory filtering, or provider execution. | Integration tests and auditable live staging proof. |
| Public MCP tool count is 19 | `packages/gateway-sdk/spine-tools.ts` includes a compile-time tuple-length check. | Source verified | Marketplace publication or inaccessible internal tools. | Manifest/deployment audit. |
| Approval is required for certain public actions | `approve_action` and `store_in_spine` descriptors require approval. | Source verified | Governance service enforces it in a runtime path. | Deny/approve/receipt integration proof. |
| Platform UI is canonical runtime data | Platform comments state several views are bounded/mock projections. | Contradicted as a general claim | Any canonical-data or live-action assertion based solely on platform UI. | Replace mocks with trusted read contracts and prove them. |
| Browser proxy is safe for production authorization | Proxy currently includes fallback Gateway URL, tenant, and service token behavior. | Drift/blocker | Secure actor derivation or tenant isolation. | Remove defaults, use verified session server-side, add security tests. |
| Canonical architecture is recoverable from current docs | `AGENTS.md` references the missing architecture file; many documentation files appear as user-owned deletions. | Blocked | Any unqualified canon claim. | Restore/locate source under owner direction. |
| Canonical storage authority is decided | Current repository material conflicts between operational D1 and Neon/Postgres descriptions. | Unresolved | Which store is canonical for each class of business state. | Approved ADR, schema, migration, and runtime proof. |
| Gateway route dispatch is ordered and centralized | `services/gateway/src/index.ts` contains the first-match `ROUTES` array; `/api` is final. | Source verified | Deployed binding targets or end-to-end route availability. | Environment route probes with Gateway trace IDs. |
| Browser uses a BFF helper | `apps/web/lib/gateway/proxy.ts` is used by current API handlers. | Source verified | That every browser route avoids direct Gateway access, or that tenant context is forwarded by the helper. | Global import scan plus Gateway auth/tenant integration test. |
| Spine route binding reaches the intended implementation | Gateway test/prod target `integratewise-spine-test`/`integratewise-spine-prod`. HEAD `5b5f7fd8` Spine configuration produces `integratewise-live-test`/`integratewise-live-prod`; a later uncommitted edit changes only the production Worker name back to `integratewise-spine-prod`. Same-day operator inventory reportedly found both production aliases, but the inline comment in the edit is source text rather than retained provider/version evidence. | Drift/blocker | Which revision is deployed under either production name, whether the uncommitted rename is correct, canonical ownership, or `/api/v1/spine` runtime success. | Preserve and review the uncommitted edit, compare deployment versions/content lineage and routes before commit, deployment, or rebind, then run an authenticated trace. |
| Web Pages release produces a deployable BFF artifact | Workflow deploys `apps/web/out`; current Next config lacks static-export configuration while route handlers exist. | Drift/blocker | Successful Pages hosting of BFF routes. | Build artifact check and a deployment-model decision/test. |
| `src/app` governance/marketplace routes serve | Both `apps/web/app` and `apps/web/src/app` exist. | Indeterminate | Route reachability from source presence. | Build manifest/e2e route tests after resolving the root. |
| Production Gateway is deployed and its bindings resolve | A later authenticated operator query returned `10007` for `gateway-prod`; Workers inventory reportedly succeeded. | Verified absent at query time / release blocker | Historical nonexistence, later account state, or runtime binding behavior. | Approved deployment plus binding metadata and authenticated route traces; see Production Ring Readiness Record. |

## Evidence discipline

Do not upgrade a row from source verified to production verified without the relevant authenticated runtime test, provider receipt where applicable, and a reconciled projection read. Do not use this register to restore, delete, or overwrite any pre-existing documentation file.

## Functional execution suite

Use [Frontend ↔ Backend Functional Test Cases](FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md) to turn each source-level claim and release gate into an observable, environment-specific test. A test marked blocked remains unresolved evidence.

## Documentation recovery plan

The broader documentation inventory and sequenced recovery plan are in [Documentation Recovery & Consolidation Plan](DOCUMENTATION_RECOVERY_AND_CONSOLIDATION_PLAN.md). It explicitly protects user-owned deletions and treats archive content as a source candidate, not active authority.

## Production ring readiness

The committed production and test-profile repairs, later uncommitted candidate remediations, earlier credential failure, later authenticated Workers inventory, clean-HEAD and candidate-working-tree local preflights, remaining resource/profile/isolation gaps, and required verification sequence are recorded in [Production Ring Readiness Record](PRODUCTION_RING_READINESS_RECORD.md).
