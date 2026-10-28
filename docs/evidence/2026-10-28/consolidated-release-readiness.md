# Consolidated release repair and validation

Date: 2026-10-28. Base: dev `48ab1fe42ed873ce9177c65c3d2f16a315cfa36c`.
Status: **Proven locally** for the consolidated source candidate after final combined validation. This is a source
repair batch, not evidence of production publication or authenticated acceptance.

The founder requested one local batch, combined review and validation, followed
by one integration into dev and one push. No per-fix PR or push is part of this
batch. The founder subsequently requested committing work so far; the checkpoint
is local and does not create an additional CI run. PR #693 remains the dev-to-staging promotion train. The earlier #694 and
#695 checks cannot certify this new source candidate.

## Customer-path repairs

| Stage | Concrete repair | Proof boundary |
| --- | --- | --- |
| Entry and onboarding | Persist canonical-registration intent in existing D1 tenant metadata before background Hyperdrive registration. Recover a verified member's missing primary workspace. Reattempt failures on subsequent entry/initial-data reads; preserve partial healthy provider results and login destination. Retire the unused unsafe membership-completion route with authenticated 410. | Real local D1 SQL and handler/component tests; actual Descope signup and production Hyperdrive target remain live gates. Retry is entry/read driven, not a new scheduled registration worker. |
| Workbench navigation | Use actual served Web routes for every domain and mode, authorized session-reported views, the approved logo and one keyboard-accessible search owner. Preserve query, selection and mode across recovery; avoid fabricated domain counts and unavailable action claims. | All-domain route/alias and component tests plus fixture browser validation; domain hints never grant permission. |
| Prepare, approve and resume | Require signed tenant/workspace plans; read owned durable pending history with keyset continuation. Keep submitted/uncertain work blocked pending canonical closure. Cancel only an owned unsubmitted pending plan through the same atomic run fence used by approval. Reread authority after uncertain responses. | Actual local action-ledger SQL, race tests and Web state tests; provider execution is a separate acceptance gate. Legacy unsigned-scope plans must be prepared again. |
| Canonical persistence | Allocate immutable D1 retry intent and monotonic revision atomically. Fence canonical Neon updates by tenant, revision and intent identity. Older replays are superseded; historical unorderable intents are retained for review. | Disposable local PostgreSQL and SQLite tests; D1 sequence and Neon lineage must stay paired through production rollout and recovery. |
| Goals and progress | Enforce tenant-qualified references, actual metric/definition/binding provenance, immutable measurement identity, stable paginated remeasurement and event/cursor CAS. Order context by measurement chronology and current goal/target versions. | Real PostgreSQL reference/rollback/replay tests. Unsupported nonempty source-authority, field or freshness rules produce unmeasurable results instead of invented progress. |
| Knowledge and memory | Verify the private service hop and current membership, bind private sources to stored owner/workspace, require the viewed revision for consent, and keep source consent separate from organizational publication. Rehydrate search candidates through authoritative scoped records. Preserve verified MCP actor forwarding; remove the traced ownerless private-memory fallbacks. | Local migrated SQLite and real handlers with provider fixtures. Unscoped legacy records receive no inferred access grant; external indexing and approved processing remain separately gated where their source contract is missing. |
| Protocol and admission | Share streamed byte/depth/value limits before JSON/Zod processing. Bound validation errors and memory batch admission. Return bodyless accepted responses for valid MCP notifications, immediate errors for malformed envelopes, and prevent internal initialization-ID collisions. | Protocol and resource-boundary tests; no model provider or admission policy was replaced. |

## Verification and dependency changes

The old manual verification workflow used obsolete browser commands, a no-op
integration path and suppressed failures. Both CI providers now call the same
explicit `candidate-fixtures` or `production-entry-smoke` runner. A nonempty
verification scope excludes every publishing workflow, even if conflicting
release parameters are supplied. Candidate tests use the nested Playwright
configuration, serial browser execution and isolated fixture services. Missing,
failed, skipped or flaky browser proof is rejected. Public HTTPS smoke does not
claim a deployed source identity or authenticated customer journey.

The required runtime gate includes actual disposable PostgreSQL/SQLite proofs.
CI provisions a pinned PostgreSQL 16.10 sidecar; the proof runner requires an
explicit owned-local-service flag and fixed loopback database names. It ignores
ambient production database URLs and rejects absent/skipped required suites.
Managed proxy and TLS settings remain intact.

Visual release reporting now distinguishes incomplete evidence from passing
evidence. Pending human/live/baseline/lifecycle checks, skipped checks, dry-run
reviews, stale screenshots and mismatched source/report/prompt hashes cannot
produce a release-ready result. Draft screenshot inspection remains useful local
evidence and is not a substitute for these acceptance requirements.

Compatible lockfile updates affect existing Undici 7.x, follow-redirects and
selected existing Zod 4 consumers. No broad major-version upgrade was introduced.
The pinned frozen install passed across 120 workspace projects. The production
dependency audit changed from 0 critical / 40 high / 39 moderate / 7 low to
0 critical / 29 high / 31 moderate / 7 low. Remaining advisories are not claimed
resolved; affected Zod 3 request paths receive bounded pre-validation admission.

## Combined checks

Node 22.19.0 and repository-pinned pnpm 10.4.1 were used. Raw local logs are under
`/workspace/artifacts/final-batch/`; focused review logs are under
`/workspace/artifacts/production-readiness/`. Logs are local artifacts, not
production telemetry or deployed acceptance receipts.

| Check | Result at this checkpoint |
| --- | --- |
| Frozen dependency install | Passed, no lockfile re-resolution |
| Required PostgreSQL/SQLite proof | 80 passed, zero skipped, five explicitly required suites |
| Release, CI propagation, schema and visual-evidence regressions | 243 passed, zero skipped |
| Governed chain | 1,250 passed; 201 optional Pipeline cases skipped by the existing broad harness. The separate required storage proof executed its database cases. |
| Marketing | 441 tests and production build passed |
| Configuration Fabric and static policies | Passed: Fabric validation/compile/equivalence and 20 tests, strict architecture, governed binding declarations, deployment/hosting/URL/configuration checks |
| Web authority | Final typecheck and 653 tests across 45 suites passed. |
| Full-stack and browser | In-process proofs passed. Final serial browser run: 90 passed, zero skips/failures/flakes. The governed case reloads the same persisted signed proposal before approval. Identity, provider and canonical services remain fixtures; proposal storage executes actual migrated SQLite SQL. |
| Runtime boundaries | Eleven service typechecks and 625 tests passed, including the required 80-test database proof. |
| Gateway full suite | 958 passed; five explicit live/long-running harness cases skipped. No live acceptance is claimed by the skips. |
| Knowledge | Full 135-test suite, Gateway forwarding and fresh/upgrade schema checks passed. |
| Domain configuration and Signals | All 200 Workbench configuration tests; Signals typecheck and 37 tests passed. |
| Production artifacts | Both final OpenNext production builds passed; all six affected backend production config checks and Wrangler dry runs passed without warnings. The six backend bundles match 607 repository source entries. Frontend builds retain existing third-party/deprecation notices. |
| Visual follow-up | Desktop 1440×900 and mobile 390×844 captures of Workbench/search in light and dark themes: zero axe WCAG A/AA violations, failed resources or document overflow. Focused component suite: 67 passed. |

The founder-requested checkpoint is `c1f0937bc`. Its remaining reload assertion
exposed an incomplete browser ledger adapter; the final fixture now uses the
migrated action ledger and passes the stronger assertion. Fresh local plans
start authority polling in both Workbench views, including permission-loss,
pause/resume and cleanup checks. Final visual review repaired low-contrast
metadata and badges, mixed light/dark canvas/header backgrounds, and keyboard
access to the horizontally scrolling Sales table. Shared tokens retain readable
contrast in both themes. The complete visual release gate still reports missing
full-matrix/current-source vision, baseline, human and live evidence; the four
focused states are not claimed as that complete gate.

These are independently scoped checks; overlapping tests are not added into a
single misleading total. Fixtures retain their authority, persistence and
verified-outcome assertions. No browser failure was hidden with a retry or a
weakened assertion.

## Schema and rollout requirements

No live migration is applied by this batch. The local fresh-schema compiler is
for isolated new stores; it must not be used as an upgrade script for production.

| Change | Target and precondition | Recovery boundary |
| --- | --- | --- |
| Existing 107 and new 108 | Canonical Neon goals schema. Inspect target identity, existing 107 shape and tenant references; 108 must reject invalid existing cross-tenant references. | Preserve data and investigate rejected rows; no automatic cleanup or FK removal. |
| New 109 | Operational D1 Work retry store after 103. Capture sequence/outbox inventory and backup; old pending rows are quarantined for review. | Never reset or restore the sequence independently of canonical Neon lineage. |
| New 110 | Canonical Neon Work/decision/commitment/continuity tables. Transactional columns, trigger function and revision fences. Apply before the new writer begins positive revisions. | An old writer cannot overwrite positive-revision records. Prefer a forward fix; do not remove the fence to make an old binary writable. |
| New D1 027 | Gateway authority ledger using the unified baseline or a verified compatible shape. Adds action-run scope/link fields and audit storage without invented approval history. | Inventory older/partially upgraded tables; do not blindly replay ALTER statements or replace proposal rows. |
| New D1 028 | Knowledge operational store with inspected baseline conversation/memory tables. Adds explicit private scope and missing D1 support tables without backfilling legacy ownership. | Retain scoped records and deny legacy records whose authority cannot be established. Reverting to the previous broad private reads is not an acceptable recovery. |
| Gateway registration target | Explicit nonsecret target/schema identity must match the production Hyperdrive binding. | A target or binding change invalidates the registration memo; it does not authorize a new database target. |
| Private Knowledge hop | Verify existing managed service assertions and same operational membership/source store across Gateway, MCP Connector and Knowledge. | Missing or inconsistent authority denies the request; do not fall back to caller-supplied tenant/owner claims. |

Before publication, capture exact existing Worker versions, routes and binding
metadata, validate these schema preconditions, and publish only the reviewed
source through the existing production lane. Preserve Strict SSL. The retired
TEST Worker fleet is not a release prerequisite.

### Fresh production preflight

Read-only Cloudflare metadata confirms the existing Gateway, Pipeline and
Knowledge share the intended operational D1, and the affected canonical readers
and writers use the same production Hyperdrive. The Hyperdrive origin matches
Neon compute `ep-polished-meadow-awdoz02w`, project `long-lake-80169625`, branch
`br-empty-dream-aw2o2h90`, database `neondb`. This is the deployed target; the
Neon project's default branch is a different branch and must not be selected by
omitting the explicit branch/compute arguments.

The actual operational schema is partially upgraded: action runs already have
`plan_id` and `actor_id`, but lack `updated_at`. Private Knowledge base tables,
triage/feedback tables and Work retry tables are absent. Neither the fresh-store
compiler nor migrations 027/028 can be blindly applied to that mixed shape.
Prepare a target-specific additive upgrade with backup and exact schema checks.
The canonical metadata read confirms goals/metric/observation tables and Work
revision columns/triggers are absent, so 107→108 and 110 remain real prerequisites.
No production SQL writes were performed by this preflight.

The missing Knowledge private-hop binding was repaired through official
Infisical MCP access to the existing production secret; no key was rotated or
printed. The binding-only version is `7c4fad34-54b7-4191-8b04-355b5a324587`, replacing
`4a0d61cf-b3a2-47ec-aeff-d711e464361f`. Independent Cloudflare readback confirms the
binding and 100% active version. Both Worker module hashes and all other bindings
are unchanged; no application code, route, SSL setting or schema was published.
The prior module digests and version remain in the local rollback artifact.

## Outstanding acceptance

Source promotion and production publication remain separate. Fresh-user Descope
signup, existing-organization membership, real ChatGPT consent, authorized host
execution, independent provider readback, canonical projection refresh and
return/resume still require current live evidence. No domain is chosen as the
fixed proving ground; all thirteen canonical solution doors and their declared
aliases retain scope. Residual dependency advisories and any deliberately
unavailable legacy ingestion/processing paths remain explicit release gaps.

In particular, the legacy Knowledge ingest/session-embedding HTTP paths report
`SOURCE_SCOPE_UNAVAILABLE` until durable source ownership/publication is wired.
Upload, reprocess, manual triage-run and consolidation processing also remain
unavailable or retry explicitly. The functional private conversation, source
review and scoped-search paths do not establish full ingestion/sync completion.

Current network recheck still rejects CircleCI API and Descope CDN requests at
the managed proxy CONNECT boundary with HTTP 403 before provider authentication.
GitHub fetch works. No proxy bypass, credential rotation or allowlist mutation
was attempted; this remains an external constraint on native CircleCI schedule
inspection and live identity/browser acceptance.
