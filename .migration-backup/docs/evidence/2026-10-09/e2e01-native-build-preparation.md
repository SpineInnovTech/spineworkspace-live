# E2E-01 workspace scope and native build preparation

Goal: a fresh authorized user and organization completes signup, onboarding,
host consent, workspace entry and returning-user continuity without seeded identity
or Customer Zero fallbacks. Production remains unverified.

## Change

Gateway actor responses, template-instance requests, internal projections and
scoped forwarding now return `409 WORKSPACE_UNRESOLVED` when no runtime workspace
exists. They no longer substitute a tenant ID as the workspace. Integration tests
use a newly provisioned tenant and actual SQLite workspace records to check both
the missing-workspace denial and forged header replacement.

The existing inline projection fallback test fixture now supplies the runtime
membership that the resolver requires. Previously it supplied remote authority
responses but returned no membership from every database query. Production
authorization checks have not been relaxed to make this test pass.

The Cloudflare Workers Builds helper performs dependency-scoped frozen installation,
shared prerequisite compilation, service tests and an explicit-environment dry-run.
It preserves the gateway/pipeline TEST release orchestrator and permits inactive
production version upload only. Settings are documented in
`docs/operations/cloudflare-workers-builds-e2e01.md`.

## Executed checks

All commands used Node 22.23.3 and pnpm 10.4.1.

| Check | Observed result |
| --- | --- |
| Gateway native TEST build | 597 tests passed; 5 skipped; dry-run exited 0 |
| Context-fetch native TEST build | 100 tests passed; dry-run exited 0 |
| Pipeline native TEST build | 247 tests passed; 139 skipped; dry-run exited 0 |
| `node --test scripts/cloudflare-workers-build.test.mjs` | 4 passed |
| Gateway typecheck | Fails with 34 baseline errors; zero new normalized diagnostics |
| Workspace integration regression | Observed failure before implementation; 4 tests passed after |
| Architecture boundary check | Passed |
| Shell syntax and whitespace checks | Passed |

Gateway dry-run reports nine TEST service-binding inheritance warnings. A native
build success does not establish publishability: the canonical release command
blocks these warnings unless they are resolved or explicitly approved. No warning
override is enabled by the new helper. Some earlier Wrangler runs also could not
write their default log directory; subsequent checks used a writable log location.

## External and product gaps

No live publication, migration, branch reset or rollback drill was performed.
The user reported a Codex Cloudflare connection, but no callable Cloudflare tools
were exposed to this session and the prescribed Wrangler identity check remained
unauthenticated. Neither dashboard pipeline settings nor live versions are proven.

Anonymous production login returned HTTP 402 / Deployment Paused. TEST browser
signup could not load identity assets through the environment proxy. The TEST
web Worker's Descope variables differ from the browser build and TEST gateway.
Fresh signup, host consent, canonical persistence recovery, proposal authority
and the exact original 12-row acceptance table remain release prerequisites.

## Rollout and rollback

Deploy only the TEST Workers first, after account/integration validation and
checking the actual Neon branch used by pipeline. Apply the trace migration only
to the intended TEST database if pending, after inspecting the migration state.
Record actual Worker version IDs and runtime bindings, then execute the browser
and backend journey against the same freshly provisioned tenant.

For a failed TEST rollout, restore each affected Worker's recorded previous version
using Cloudflare's version rollback mechanism and rerun health and identity checks.
Do not drop trace data or run a destructive reverse migration; inspect any database
failure and repair forward. Revert the source commit if necessary so the next
build cannot reintroduce the failed behavior. Production activation and CircleCI
retirement wait for release evidence and a demonstrated recovery.
