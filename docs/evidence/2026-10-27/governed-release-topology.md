# Governed release topology and inventory

Date: 2026-10-27. Baseline: 116a09336afecaffe526f603ebd9f55db1502d7b. Status: Proven locally; no publication.

Add production Gateway GOVERN and correct TEST Govern's Integration Management target. The checker parses named environments, verifies binding type and resolved destination Worker, and rejects missing/duplicate/cross-lane declarations. Root bindings, other lanes, comments and same-named KV/D1 entries cannot satisfy it. Wrangler resolves the existing Integration Management TEST name; no live existence is assumed. This check and its regression suite are hard prerequisites in the production executor and CircleCI manual-release job.

The release inventory now includes Spine, Govern and Signals before their consumers. Unproven consumer-only mappings are removed: changed standalone Workers without a complete release target stop planning. Deleted files also participate. Every selected target must have explicit TEST/prod names and a Worker entrypoint; frontend/backend config paths are distinct. The default core fleet is unchanged.

## Signals metadata reconciliation

Cloudflare GET-only readback on this date confirms deployed spineworkspace-signals uses the current SpineWorkspace D1, signals queue, Pipeline binding, batch 100/wait 30 seconds/retries 3 and ops-dlq. The legacy Worker/database return 404. No Signals custom domains, zone routes or cron are registered; existing workers.dev/preview exposure is enabled. env.prod now matches these observations, without creating the misplaced route from obsolete env.production.

Readback artifacts with no credentials/customer records: /workspace/artifacts/release-consolidation/signals-live-metadata-2026-10-27.json and signals-queue-route-metadata.json. No resource, queue message, database or deployment was mutated.

## Proof

Node 22.19.0, pnpm 10.4.1, DATABASE_URL unset: 21 binding-check tests, 56 release-planner tests and six deployment-policy tests passed (83 unique). Both binding lanes pass. Six named static validations pass (Spine/Govern/Signals × TEST/prod). Architecture 31 rules, deployment policy, shell syntax and git diff --check pass. Independent patch reviews checked lane inheritance, target identity, path typing and deleted-file planning. Logs: binding-root-*, release-inventory-root-tests.log, release-root-*-*.log, release-config-*.log under /workspace/artifacts/release-consolidation/.

## Open live prerequisites

- Production Signals D1 metadata reports num_tables: 0; schema readiness needs independent verification and the governed migration path.
- TEST Signals Worker and spineworkspace-signals-dlq-test are absent. signals-test exists without producers/consumers.
- Other changed standalone Workers (including Admin, Tenants, Integration Management and Twin Orchestrator) need their own validated release inventory and rollback identities; planning now exposes this gap.
- TEST frontend bootstrap, required CI accounting, exact deployed binding/version provenance and authenticated end-to-end acceptance remain open. Static checks are not live certification.

Rollback: source revert before publication; no live rollback required in this session. Future publication requires captured immutable previous versions and existing release controls. Trace: SPINE-OPS → SPINE-GOV → SPINE-EXEC.
