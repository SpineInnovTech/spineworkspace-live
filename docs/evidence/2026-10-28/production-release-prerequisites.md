# Production release prerequisites after the deployment correction

Date: 2026-10-28. Base: `6ea4bea3746e02185ac9aec803c51411fc5f6f8d`.
Status: **Demonstrated** for the bounded production resource repairs below;
**Proven locally** for release/binding changes. Complete live acceptance remains
**Blocked**. ChatGPT is the selected host; all 13 domains and existing aliases
remain in scope with no fixed proving domain.

## Active deployment decision

The founder explicitly selected dev and prod, explained that TEST Workers were
removed to avoid duplicate fleets, and authorized continuing against production.
The missing TEST fleet is therefore retired infrastructure, not a release blocker.
No TEST Worker or replacement fleet was created. AGENTS.md records this direction
so later sessions do not reopen the obsolete bootstrap requirement. Historical
TEST resources, configuration, fixtures and previous evidence are preserved.

The founder subsequently clarified **production only for this release effort**.
No remote development fleet is being created or expanded. Local validation
continues before bounded updates to the existing production Workers.

CircleCI deployment inputs and environment registration now use dev/prod. The
production planner validates explicit prod config without requiring env.test;
it still rejects production names that resolve to dev/staging/TEST identities.
The production executor requires `release_candidate_evidence`, carries its
reference into the release receipt and runs the required checks. It retains
protected main, the restricted context, serial publication, exact-version
rollback and frontend route recovery. The previous `test_release_evidence`
parameter is retired; manual callers must use the new parameter. Evidence is a
review reference, not an automatic assertion of live success.

## Actual production defects and repairs

1. **OAuth persistence absent.** Fresh `sqlite_master` inspection of the actual
   MCP/Gateway operational binding found no OAuth registry, refresh or revocation
   tables. Both live Worker settings identify `spineworkspace-spine-cache`, UUID
   `782ba037-7c68-4ac8-ad0a-9e7f2ceab63a`. After local schema replay and the full
   319-case MCP suite, the existing committed
   `services/mcp-connector/migrations/0001_oauth_tables.sql` was applied to that
   exact production database at 03:19 UTC. Its SHA-256 is
   `4bda5635db2001e5bfe99c53835c12c756d0907ee0da111c0d6cec15b3d12df8`.
   A fresh pre-apply check confirmed all six objects absent and captured a D1
   recovery bookmark. All six DDL statements succeeded. Independent readback
   matched all three table and three index definitions exactly to local SQLite,
   confirmed zero rows in all three tables, and passed the refresh-token FK
   check. No account, client, token or customer record was seeded.
2. **Nonexistent Spine deployment target.** Source prod config selected database
   `08d9f306-0f89-435a-8141-45097e3a0769`, which returned Cloudflare 404/7404.
   Live Spine and Govern instead bind canonical store
   `49434cc3-9378-40e5-85ba-f5d6be5d9352`. Spine prod config now preserves that
   actual canonical identity. Its actual prod dry-run bundles successfully.
   No live Worker binding changed, and this is not proof that all canonical
   tables match every newer runtime query.
3. **Two terminal queues absent.** Complete production queue inventory confirmed
   the configured `knowledge-ingest-dlq` and `memory-consolidation-tasks-dlq`
   were absent. Both were created and independently read back at 03:23 UTC.
   Each has zero producers/consumers and the default four-day retention. No
   consumer was attached, no message was submitted and no Worker was deployed.

The [production ledger](production-prerequisite-ledger.json) records exact
identities, times and the schema recovery bookmark. Full metadata, local schema
proof and independent API receipts are under
`/workspace/artifacts/production-readiness/production-*`.

## Validation

Pinned Node 22.19.0, pnpm 10.4.1 and Wrangler 4.76.0. Eleven authority environment
variables were removed from affected runtime tests/builds. The full MCP run used
a throwing external-fetch guard; its identity/Govern/provider fixtures remain
explicit. Production schema replay used only read-back DDL in local SQLite,
with no customer rows, applied the existing migration twice and verified every
preexisting object definition was unchanged.

- Release planner: 59 cases passed, including an actual CLI invocation with
  prod-only configuration and no TEST lane.
- Production prerequisites: seven cases passed, covering the canonical binding,
  CircleCI lane/context wiring, early evidence refusal and unchanged protected
  branch/CI/account guards. These tests join both required CI and production gates.
- Combined publisher/initial-data/registration checks: 51 passed (includes the
  seven prerequisite cases; counts are not additive).
- Final planner/prerequisite/required-gate run: 81 passed, zero skips. This
  overlaps the planner and prerequisite counts above.
- MCP Connector: 319 passed across 23 files, zero skips; actual handlers,
  SQLite migration and SDK contracts, with provider/auth fixtures.
- Architecture (31 rules), deployment policy and governed binding declarations
  passed; preexisting unrelated binding warnings remain visible. Bash syntax and
  the actual Spine production bundle passed without publication.

Logs: `prod-only-release-plan-tests.log`, `production-prerequisites-tests.log`,
`production-lane-boundaries.log`, `production-oauth-validation.log`,
`production-prerequisite-architecture.log`, `production-spine-binding-bundle.log`
under the artifact directory. The final required-gate run is recorded in
`production-release-final-gates.log`. An initial architecture command referenced
a nonexistent script; the actual `pnpm run check:architecture` then passed.
No browser success, real Descope signup or host/provider execution is inferred.

## Remaining production work

- Publish the repaired OAuth/runtime artifacts through the protected lane;
  adding persistence does not deploy the PKCE, scope or refresh fixes. Verify
  actual ChatGPT connection, current consent and requested permissions.
- Reconcile missing production conversation/triage/organizational-memory schema
  and the current producers/readers before enabling those features. Their
  source/authority and durable processing gaps remain; do not apply an entire
  historical schema over existing production tables.
- Complete current host/model admission, registered execution consumption,
  independent provider readback, canonical refresh and durable return/resume.
  ChatGPT selection supplies neither an API credential nor a named live tenant.
- Complete production source/artifact provenance and the all-domain Marketing/Web
  route handoff. Twelve canonical hosts still belong to the old Web deployment;
  RevOps lacks a Worker mapping. Preserve Strict SSL and verify over HTTPS.
  The shell's proxy CONNECT 403 was not a response from the product.
- Retain remaining storage/replay, migration107, dependency and visual acceptance
  gates where applicable. There is no requirement to reconstruct the TEST fleet.

## Recovery

Retain the additive OAuth tables and their eventual clients/revocations during
code rollback; dropping them would discard identity state and replay protection.
The recorded D1 bookmark is an incident recovery reference, not permission for
an automatic whole-database restore over concurrent writes. Keep the two new
unattached queues until their publication/replay contract is ready. Do not
reintroduce the nonexistent Spine database reference. No production Worker,
route, SSL setting, provider operation or credential was changed in this repair.

## Follow-up publication boundary

Inspection found that `deploy:gateway:dev`, `deploy:intelligence:dev` and
`deploy:pipeline:dev` invoked bare Wrangler against root names identical to their
production Worker names. CircleCI's legacy dev dispatcher also dropped its
dry-run flag. These entrypoints now require an explicit distinct `env.dev`,
reject production route/storage/service/queue crossover and forward the actual
dry-run flag. Gateway already has a separate named declaration; the other two
are rejected before execution. This prevents accidental production mutation;
it does not create, configure or certify any development Worker. Unmapped
frontend dev publication fails before build or network operations.

The focused real-shell/function boundary suite passes 72 tests with zero skips.
An initial new test incorrectly assumed Gateway lacked an explicit `env.dev`;
it was corrected to verify its existing declaration is selected with `--env dev`
and `--dry-run`. Every external command is stubbed. No remote deploy was run.

The existing `CIRCLECI_PAT` was resolved in memory through the official Infisical
MCP server. The CircleCI API returned plaintext 403 responses; a separate
unauthenticated curl check failed at HTTPS CONNECT with 403. This environment
cannot establish CircleCI API access. That is not evidence of an expired token
or a site/SSL defect. GitHub can still observe the running CircleCI status.
No credential was exposed, rotated or copied to repository files.

Fresh Cloudflare metadata readback found no Workers Builds triggers on Gateway,
MCP Connector, Web or Marketing. This checks only those four customer-path
Workers, not the entire account. MCP Connector remains on production version
`137308f9-26ae-4b26-a6f3-cfac8717221d`, deployed on October 25; the newer OAuth
implementation has not yet been published.

The MCP production dry-run exposed three missing non-inherited Infisical
coordinate variables, which would stop the strict publisher on warnings.
Independent live settings readback confirmed the existing project ID,
environment `prod` and path `/`; these same non-secret coordinates are now
explicit in `env.prod.vars`. No credential or vault scope changed. The actual
production release dry-run now passes without warnings; the focused boundary
suite is 73 passed after adding the configuration regression check.

## Complete backend publication preflight

All 17 registered backend Workers now pass actual `--env prod --dry-run`
bundles with **zero Wrangler warnings**. The final pass also repairs:

- Gateway's shared Workbench package export order (`types` first, `default`
  last; every condition still resolves to the same source file).
- Continuity's omitted production variables, Intelligence's Vectorize index
  variable, and Agent Runtime's log-level variable. All match independent live
  readback; no retention value, index or model selection was changed.
- Pipeline's unused top-level `KV_CACHE` declaration. Its normalizer already
  adapts `SCHEMA_CACHE` to the accessor's property, and the live Worker has no
  `KV_CACHE` binding. Production `SCHEMA_CACHE` is unchanged.

Final focused proof: 74 publisher/prerequisite boundary cases, 65 release-plan
and initial-data cases, and all 200 Workbench configuration tests passed, with
zero skips. Bundle receipts/logs are in `production-backend-bundles/`; the
validation does not certify missing schemas, credentials or live consumers.

At 04:00 UTC, all 19 registered release Workers (17 backend plus two frontend)
had one active 100% version, and none had a Workers Builds trigger. Exact
rollback IDs are in `production-rollback-inventory-2026-10-28.json` under the
artifact directory. This is not a claim about unregistered Workers or an
inferred source-to-deployment SHA match.

Fresh Cloudflare Browser Rendering requests over HTTPS reached Gateway/MCP
health and OAuth discovery without relaxing TLS. All 12 reachable canonical
solution doors and the three aliases still render the older generic Web page
with relative `/login` links; RevOps failed with a browser network-close error,
so no product HTTP status was obtained for it. All 16 door results are recorded
in `production-domain-public-readback.json`. Desktop and mobile login snapshots
show the old sign-in shell but no accessible identity controls; this remains
unverified rather than an asserted authentication success. A regex initially
matched Next.js's embedded 404 fallback; stripping scripts confirmed that the
reachable solution documents themselves are not 404 pages.

Current production settings also lack private assertion bindings on Gateway,
Govern and Knowledge. Required key names exist in the vault, but no credential
was changed: publish the verified authorization code with matched service
assertions before claiming the private service path works. Missing conversation,
triage and memory tables remain separate schema work. Production publication
and full user acceptance are still **Blocked**.
