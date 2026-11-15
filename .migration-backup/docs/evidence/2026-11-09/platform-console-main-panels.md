# Platform Console main-panel implementation

Date: 2026-11-09. PR #794, branch `feat/platform-console-assembly`.
Baseline: `e96ba8d3b98e75d55b22c7b374597d89e31c8b44`.
Status: Proven locally for the bounded paths below; full platform closure remains In progress.

## Scope and result

The user redirected this work to the shared platform and its Console, then identified that the sidebar existed while the main panels were empty. Existing business frontends remain consumers. This increment implements useful management/read panels and the supported workspace metadata lifecycle without inventing service state.

- Workspace configuration drafts, validation, impact preview, exact-version apply, independently observed metadata, audit, and rollback drafts use the actual Tenants owner. The supported apply payload is `workspace.name`; other runtime configuration sections remain blocked at apply.
- Overview reads the actual Govern workspace approval queue, validates its scope, distinguishes unavailable from zero, and marks truncated counts.
- Context and quality read the scoped versioned projection snapshot, show per-domain coverage, freshness and provenance, and preserve unmet/stale/unavailable states. Time-driven expiry downgrades current evidence while a page remains open.
- Capabilities, assets and network inspect activated provider-route evidence and support search. Activation is not permission or an execution receipt.
- MCP registry supports endpoint registration, independent readback and persisted identifiers. Pending discovery is explicit; unknown write outcomes require a successful read before retry. Concurrent registrations return the persisted row identity without downgrading an intervening active record. Credentials remain with the connection owner.
- Schemas inspect the shared canonical inventory and independently read the selected workspace's schema record. Routes inspect published contracts. Mappings expose provider object classifications. Policies expose compiled definitions and provenance. These are not tenant migration, effective permission, field-mapping activation or runtime health claims.

## Storage and authority

Board version/audit operations use isolated tenant/workspace transactions and advisory locks. Tenants applies workspace name plus version receipt atomically with a revision and active-admin compare-and-set. Readback hashes the actual workspace row rather than trusting the acknowledgement. Changed scope, stale preview, missing authority and owner failures are explicit. Verified bearer sessions work without cookies; local Board API keys cannot be promoted into owner authority.

New Console read/mutation routes require a verified session and a matching workspace scope. Mutations require current admin authority and same-origin checks. Endpoint registration rejects credential/query/fragment-bearing URLs. Browser clients receive bounded public evidence rather than upstream connection credentials.

## Local proof boundaries

The browser preview runs the actual Platform Next app with a separate loopback-only fixture Gateway. Workspace Board records use a new isolated local PostgreSQL cluster. The browser metadata owner is synthetic HTTP; real Tenants SQL and authority are tested separately against actual SQLite. All HubSpot/Nango traffic remains synthetic and external preview fetches are blocked.

Browser checks cover configuration draft → validate → apply → separate readback → reload; Context coverage/freshness filtering; capability search; MCP register → independent list → reload same ID; wrong workspace, cross-origin, member and URL validation; mobile overflow. This is not browser-to-hosted-D1 or live-provider acceptance.

## Remaining platform work

Exact-plan recovery from a reloaded approval queue and durable rejection enforcement remain open. The existing rejection acknowledgement is insufficient, so no Reject button is enabled by this increment. Tenant field-mapping management, effective execution-policy administration, full MCP discovery/authorization/execution, remaining pipeline/developer/operator pages and removal of the Gateway projection-registry dependency on the outgoing frontend still need owner-backed implementation and proof.

Earlier hosted test-D1 activation evidence is historical to its recorded commit; it was not rerun for these UI changes. No production deployment, remote migration, credential movement or provider action was performed.

## Validation on this batch

- `BOARD_TEST_DATABASE_URL=<isolated localhost fixture> pnpm --filter @spineworkspace/platform test`: **223 Vitest tests plus 42 native Twin checks passed**, including 9 actual PostgreSQL lifecycle tests. The database URL opt-in rejects non-loopback hosts.
- Node22.19 Gateway suite: **1,224 passed, 5 skipped, 11 existing TODOs**.
- Node22.19 Tenants suite: **72 passed**, including actual SQLite workspace apply/readback and authority tests.
- Root MCP challenge suite: **21 passed**; retained 29-tool contract parity.
- `npm run typecheck -- --filter=@spineworkspace/platform --filter=@spineworkspace/gateway --filter=@spineworkspace/tenants`: **16 tasks passed**.
- `pnpm --filter @spineworkspace/platform build`: **passed** with external preview fetches blocked.
- ESLint on 50 changed source/test modules: **passed**. Two touched legacy owner files retain exactly the same diagnostics as `HEAD`: Gateway integrations 10, Tenants index 37. Compared their original and current sources through the same ESLint invocation; zero new diagnostics.
- `npm run lint`: **failed in unchanged Portfolio dependency resolution**, `TypeError: expand is not a function` in minimatch/brace-expansion. The command did not establish a clean repository-wide lint result. No unrelated dependency override was changed.
- Strict architecture checks and frozen offline lockfile validation: **passed**.
- Actual Console browser: **17 assertions/groups passed** across configuration lifecycle 5, Context/capability/MCP 7 and Configure 5; no page errors. These are local browser runs, not hosted acceptance.

CI for the prior baseline passed. CI for the new commit is reported independently through the PR status and does not turn fixture evidence into live acceptance.

## Continuity checkpoint

Goal: populate Platform Console main panels and repair their supported service contracts on PR #794. Decisions: platform-only scope; preserve source ownership; HubSpot fixtures only; no production or live-provider changes. Changed areas: Console panels/scoped reads, Board metadata lifecycle/queue summary, Tenants metadata owner, Gateway MCP registry/pool, regression tests and evidence. All code edits were serialized between agents and reviewed as one local batch. Open items are listed above; full platform status remains In progress.
