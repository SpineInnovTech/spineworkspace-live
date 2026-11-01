# Production receive/review path repair

Date: 2026-11-01. Base: dev `b905571edca08f0b38d395ea801d808a0e5b5d32`.
Status: local verification; protected publication and live host acceptance pending.

## Observed blockers

The Approvals BFF defaulted to a retired TEST Pipeline URL and required a secret
not declared in Web's production configuration. Production operational D1 also
lacked `org_memory`, `memory_promotion_audit` and `personal_memory`. Pipeline,
Continuity and Context Fetch still ran October 25 versions. Updating the screens or MCP permission alone could
not produce a durable record visible to a signed-in member.

CI 454 independently found that Gateway's public OAuth discovery omitted
`continuity:observe` while the private MCP implementation advertised it. That
candidate failed and is not release evidence for this repair.

## Change and boundaries

- Web's pending, approved and decision endpoints use a private `PIPELINE` binding.
  It selects Pipeline's named `MemoryReviewService` entrypoint, which admits only
  those three exact method/path combinations. The shared handler retains the
  existing review SQL and separation of duties; Pipeline's default public HTTP
  handler retains its service-authentication gate, queue and scheduled behavior.
  Gateway membership resolution still supplies the tenant and reviewer. Browser
  tenant/actor headers are not trusted. Production fails closed when the binding
  is absent; only explicit local development may use an HTTP target and secret.
- Uploaded Web versions must target the exact production Pipeline service and
  `MemoryReviewService` entrypoint before activation.
- Gateway's authorization and protected-resource discovery advertise the same
  observation permission as the implementation. Registration and consent remain
  mandatory; this metadata change does not upgrade an existing token or client.
- The protected release reads the exact production table shape before approval.
  Publication creates only the three reviewed tables and their indexes, using the
  existing additive DDL contracts. Existing incompatible tables block the release;
  no table is rebuilt, altered or dropped. Readback confirms the resulting schema.
- Applying DDL requires the production CI publication context. Validation-only,
  non-main, local and unapproved execution contexts are refused before network
  access. Worker rollback preserves additive tables and any received records.

The reviewed DDL is `sql-migrations/d1/026_org_memory_current.sql`,
`services/pipeline/migrations/0004_memory_promotion_audit.sql` and
`sql-migrations/d1/030_personal_memory_current.sql`. The production preflight
confirmed all three tables absent in Pipeline and Continuity's shared operational D1.
The personal-memory contract supports the existing topic- and title-based writers;
it does not apply the incompatible historical `004_maximal_ssot` definition.
Existing private-memory rows or different table shapes require explicit drift review.
The combined SQL SHA-256 is
`bce74fc1cebb98fd97d248e0932d23b85738cbe1844ca98e656b582c48084995`.
No customer rows are inserted by release preparation or schema creation.

## Verification and remaining acceptance

Local checks cover the bound tenant/reviewer transport, missing-binding refusal,
production rejection of the old TEST fallback, additive creation, idempotent retry,
preservation of existing rows, schema-drift refusal and release ordering. The
final required Web suite passed 898 tests across 66 files. The complete runtime
boundary gate passes, including both actual Worker binding regressions and 80
owned local PostgreSQL/SQLite tests. Gateway discovery tests, 204 release-contract
tests, 72 gate/evidence contract tests, architecture and deployment-policy checks
pass. Full CI must run again on the integrated tree before promotion.

Independent review reproduced a transport assumption missed by a mocked Fetcher:
the actual private Worker binding did not inject a `cf-worker` header. The named
entrypoint removes that dependency without adding a public bypass header. A new
regression executes the production Wrangler dry-run bundle in workerd with local
D1. It proves tenant-filtered reads and reload, private route/method restrictions,
missing-tenant refusal, cross-tenant denial, separation of duties, approved
readback, and continued refusal of unauthenticated default HTTP. Seven existing
host-ingress integration tests and twelve Web review transport/BFF tests also pass.

The release includes Pipeline, Continuity, MCP Connector, Context Fetch, Gateway, Web and
Marketing. Capture their exact prior versions and routes, review the schema plan,
then publish through the existing protected job. Backend providers publish before
their dependent bindings; both frontend uploads are checked before activation.
Marketing still builds before Web. Failure-path shell tests preserve reverse
Worker rollback and the original route snapshot. A successful publication is
separate from the real ChatGPT source-read → submission → visible pending record →
reload acceptance described in [the host-data procedure](./connected-host-customer-zero.md).

Fresh production signup completed OTP verification and session creation on the
existing build. Its verification email exposed the legacy auth display name.
The exact deployed Neon Auth integration was renamed to `SpineWorkspace`, and
configuration readback confirmed it; identity endpoints, users and credentials were
unchanged. A subsequently delivered sign-in email used the corrected name. Its
code was accepted by the live provider, followed by successful token and workspace
session exchange. This confirms provider capability; the newly added email-code
login UI still requires post-publication verification.

Trace: SPINE-CTX → SPINE-UI → SPINE-VERIFY → SPINE-OPS.
