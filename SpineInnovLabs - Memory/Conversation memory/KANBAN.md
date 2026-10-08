# SpineInnovLabs continuity Kanban — 2026-10-08 evening (post-ADR-03)

## Now

- **`dev` at `24703312b`** — PRs #374–#380 merged. `main`/`staging` at `891254f75`.
- **ADR-2026-10-08-03 accepted** (founder decision): Workers Builds replaces CircleCI as the CI/CD default for both repositories (service-scoped builds; governed production promotion preserved); Cloudflare Observability is the default platform; Spine audit evidence stays separate; Datadog removal gated on a proven rollback drill; MCP single-entry; telemetry retirement sequenced. `docs/canonical/adr/ADR-2026-10-08-03-cloudflare-native-cicd-and-observability.md`.
- **Telemetry fail-closed landed**: `/api/logs` requires the service secret (missing worker secret denies), `workers_dev = false`. Finding: it had been an unauthenticated `SELECT *` against the shared spine-cache D1. Gateway `TELEMETRY` binding is declared but never invoked — no caller breaks. 5/5 tests.
- Migration `024` applied to `spineworkspace-spine-test` (window 13:57:25Z–14:01:15Z). Schema-compat fixes + resolver deny-by-default landed (PR #379). Backup outside the repo is the rollback artifact.
- T1–T3 **NO-GO**. Cloudflare prod **not** deployed. TEST Workers still run pre-fix builds.

## Next

1. Operator: connect both repos to Workers Builds in the Cloudflare dashboard (spinemarketing first, non-production validation, then spineworkspace-live service-scoped builds with path filters). Keep production promotion governed per ADR-03.
2. Deploy TEST Gateway/Store/apps (post-024 + post-schema-compat code).
3. Restore Descope management health → T1 → T2 → T3.
4. Cloudflare-native observability enablement (logs/traces/Issues/alerts) across prod Workers; release-evidence + rollback drill before Datadog removal.
5. Prod `PRAGMA` audit before any prod migration. Never `wrangler d1 migrations apply` on TEST.

## Waiting

- CircleCI credits (superseded by ADR-03 direction); Descope management; deploy gate (manual/parameterized); Neon credential rotation (pasted in chat — treat as exposed; store replacement in Infisical).