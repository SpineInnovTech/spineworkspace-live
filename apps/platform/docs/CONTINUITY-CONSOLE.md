# Continuity and reconciliation evidence

The customer Console reads `GET /api/v1/continuity-console` through its session BFF, Gateway's current workspace membership, and the retained Pipeline owner. Overview, Context → Continuity, and Pipelines → Reconciliation share this evidence. They no longer query PostgreSQL from the frontend.

The projection is **your Work in this workspace**. A run is visible only when its tenant, recorded workspace and actor match the caller, and its current Work record has the same tenant/workspace and owner. An administrator does not receive other actors' Work through this endpoint. Legacy rows without this provenance are unavailable here. The response contains at most 50 runs and 48 recorded stages per run, with explicit truncation. Counts describe this returned window, not platform-wide totals. Actual verification and reconciliation states remain distinct; a reconciliation row alone does not establish Work resumption.

The separate operator route, `GET /api/v1/control-reconciliation`, is not a customer-scope expansion. Gateway requires a verified current administrator/owner workspace and signs a short-lived assertion bound to Tenants' access route. Pipeline independently calls Tenants before every query. Tenants checks current membership and an active, unexpired explicit `platform_operators` grant. Shared service credentials, browser role headers and Console visibility cannot replace that grant. Revocation suppresses previously loaded rows on the next read.

Operator output contains at most 100 failed/mismatched records with tenant/workspace identifiers, run/correlation identifiers, recorded stage/status/verification/reconciliation, and timestamps. Work titles, business payloads, raw errors and mutation controls are excluded. The SQL requires recorded workspace provenance to match an existing Work record. Unknown or incompatible owner storage is an unavailable state, not an empty success.

## Runtime prerequisites

- Pipeline needs its canonical PostgreSQL binding and `SERVICE_SECRET`.
- Gateway needs the private Pipeline binding and the same Gateway assertion key verified by Tenants.
- Pipeline has an explicit `TENANTS` service binding in the source configuration for default, test and production environments. This local change does not provision or deploy those bindings.
- The current `091_spine_work_continuity_run.sql` owner shape must exist. The historical `084_spine_memory_continuity_reconciliation.sql` also names `spine.continuity_runs` with a different shape. This read-only change does not apply migrations or silently reinterpret that older table. Missing current columns return unavailable and require a reviewed migration before live readiness can be asserted.

## Local proof

Customer owner tests use an isolated, explicitly owned loopback PostgreSQL database. They cover scope and current ownership, legacy exclusion, actual stage/state projection, bounded output, missing schema, and operator-only failure projection. Operator authority tests cover missing/spoofed/stale/expired/foreign grant responses; Gateway tests verify exact signed scope and path. Frontend tests cover denied/unavailable reads, principal/tenant/workspace switches, bounded empty evidence and strict owner DTO validation.

No hosted database, provider connection, production environment or paid inference was used for these tests. The tests demonstrate source behavior and local owner compatibility, not a live migration or production deployment.
