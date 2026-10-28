# Promotion review: connection revocation and workspace search

Date: 2026-10-28. Base: `340a01932c58ec240b16647426243201f0d7ffa4` on dev. Scope: the two unresolved source findings on promotion PR #693. Status: **Proven locally**; this repair has not been deployed.

## Revocation persisted against the real schema

`services/loader/src/index.ts` wrote `tenant_connections.status='disconnected'` during signed `auth.revoked` and `auth.deleted` events. Migration `017_tenant_connections_single_home.sql` permits `revoked`, but not `disconnected`. Its rejected UPDATE also prevented `authorization_status` from becoming revoked, returning 503 before connector/config cleanup. The old test fixture omitted the CHECK constraint and therefore missed the defect.

The handler now uses `revoked` for the connection table's status. The separate connector table retains its existing `disconnected` value; no schema changes are needed. The integration fixture loads the actual 017 connection schema and 014 authorization migration. Before the production change, both new revocation cases failed with 503 and the binding retained active authority. After the change, both event types persist revocation and deny the actual bound-sync HTTP route before another broker request. Repeated delivery succeeds, connector/config state is cleaned up, and other tenants/providers remain unchanged.

This is local SQLite and real HTTP-handler evidence with a stubbed broker; it does not establish delivery of a live provider webhook or production database compatibility.

## One workspace search owner

`ProjectionRouteRuntime` and `IAAppShell` each owned a modal and Cmd/Ctrl+K listener, while `TeleportSwitcher` registered another shortcut listener. In the composed workspace this could open overlapping dialogs and produce inconsistent dismissal.

The persistent shell now owns the sole modal and shortcut. Projection controls use a small client context to open that same dialog. The existing Radix Dialog primitive supplies modal semantics, focus containment and Escape handling; explicit focus restoration supports both triggers. A composed shell/projection regression verifies both controls, one dialog, Cmd/Ctrl+K toggling, Escape, focus return/trapping and a single navigation. The shell test's obsolete illustrative-branding assertion now matches the existing standard SaaS branding. Domain catalogs, routing and permissions are unchanged.

## Executed checks

Node 22.19.0 and pnpm 10.4.1 were used without dependency-manifest or lockfile changes.

- Four Loader suites: 25 passed. The final required-gate invocation uses `pnpm --filter ./services/loader exec vitest run` with explicit webhook, bound-sync, initial-data readiness and host-ingestion files.
- Five focused Web suites: 65 passed; Web typecheck passed.
- Expanded Web authority gate: typecheck and 520 tests across 36 files passed.
- Expanded runtime boundary gate: eight service typechecks and 307 tests passed (Knowledge 80, Loader 25, Continuity 48, Agent Runtime 24, native Node continuity checks 7 and Gateway 123).
- CI failure-propagation checks: 17 passed, including failure or absence of a required Loader suite. All four Loader suites now run in the required runtime gate; the composed workspace and shell suites now run in the required Web gate.
- Strict architecture boundaries, shell syntax, branch lane and whitespace checks passed.
- Loader's standalone declaration-generating typecheck reports 39 TS2742 errors. An in-memory compiler-host comparison against the two unchanged base files produced exactly the same diagnostics. These existing declaration-portability errors are recorded rather than claimed fixed.

Raw root-run logs are under `/workspace/artifacts/production-readiness/promotion-review/`. The Loader agent's earlier validation summary is a transcript, not a raw test log. No real identity login, provider action, browser screenshot or live acceptance is claimed by these tests.

## Promotion and release boundary

PR #694 is merged into dev at the base above; its final feature head and the resulting dev head both have successful CircleCI gates. The confirmed PR #693 findings require this focused repair before promotion. Keep the existing dev → staging promotion PR, integrate this repair through a feature → dev PR, and require the new revision's CI and review results before continuing.

This session's environment currently reports restricted/enforced revision 1 with working GitHub access. The user's separate runtime report describes unrestricted policy with an unreachable proxy and an older checkout. Those are different observations, not evidence that the source commits disappeared. No proxy bypass or network-policy change is part of this repair. Native CircleCI schedule management, protected release dispatch and real Descope browser validation remain blocked from this session.

No production resources, routes, schedules, databases, schemas, secrets, SSL settings or Worker versions changed during this repair. Loader rollout must verify the existing production table constraints and preserve the prior Worker version for recovery; reverting this status fix would restore the revocation defect, so stop affected ingestion if recovery is needed. Web ships through the coordinated Web/Marketing publisher with its captured version/domain rollback snapshot. Fresh Descope identity, authorized ChatGPT connection, provider execution/readback and return/resume remain release acceptance gates. All 13 domains retain equal scope; no domain is selected as the proving ground.
