# Documentation Governance Checklist

**Status:** Proposed review and CI standard  
**Date:** 2026-08-21

## For every documentation change

- [ ] Audience is declared: public, customer, partner, internal, restricted, or archive.
- [ ] Status is declared: canonical, scoped contract, proposed ADR, implementation guide, evidence record, runbook, design reference, or archive.
- [ ] Authority relationship is explicit; subordinate docs link to the canonical architecture.
- [ ] Architecture intent is separated from source evidence and runtime/provider verification.
- [ ] No static file, mock, screenshot, route, binding, PR, or test fixture is presented as deployed proof.
- [ ] Superseded documents identify their replacement and disposition.
- [ ] Public content contains no credential, internal binding, private topology, tenant identifier, or sensitive runbook detail.
- [ ] Local and external links resolve.
- [ ] Navigation changes build successfully.
- [ ] Dates, versions, owners, and review expiry are updated.

## For architecture and ADR changes

- [ ] Decision, context, alternatives, consequences, and acceptance criteria are present.
- [ ] Affected routes, services, packages, schemas, tests, deployments, and public claims are listed.
- [ ] Storage/write authority is explicit by data class.
- [ ] Identity/tenant/policy/capability authority remains server-derived.
- [ ] Workbench remains one projection-driven surface.
- [ ] Twin remains contextual and cannot self-approve or own provider credentials.
- [ ] Governed action path includes plan, approval where required, execution, receipt, reconciliation, and projection refresh.
- [ ] `KEEP | MOVE | SPLIT | MERGE | DELETE | ADAPT` disposition is assigned to displaced documents.

## For API and frontend contracts

- [ ] Schema version, freshness, sequence, trace ID, and error states are documented.
- [ ] Browser/client data is not treated as authority.
- [ ] Commands carry identity scope, idempotency, and expected version where applicable.
- [ ] Disabled/hidden UI does not replace backend authorization.
- [ ] Stale, degraded, denied, queued, approved, executing, receipted, reconciled, and failed states are distinct.
- [ ] Functional test IDs and evidence requirements are linked.

## For runbooks and operational claims

- [ ] Target environment and last execution date are recorded.
- [ ] Preconditions, permissions, rollback, failure modes, and recovery are included.
- [ ] Binding/resource IDs are verified against the target environment without publishing secrets.
- [ ] Test and production isolation is proved.
- [ ] Provider receipt and reconciliation evidence are captured where an external mutation occurs.
- [ ] “Deployed,” “live,” “ready,” and “complete” are used only with current evidence.

## For schema and migrations

- [ ] Engine is declared: Neon/Postgres, D1/SQLite, or another named system.
- [ ] Migration lineage/namespace is declared; numeric prefix alone is not authority.
- [ ] Dependencies, idempotency, rollback/recovery, tenant scope, and execution status are recorded.
- [ ] Test/seed/demo SQL is separated from production migration authority.
- [ ] Canonical owner and writer agree with ADR 009 after approval.
- [ ] Dry-run/schema validation and tenant-isolation tests pass.

## CI gates to implement

- [ ] MkDocs build and link check.
- [ ] Missing navigation target detection.
- [ ] Duplicate active-canon title/path detection.
- [ ] Superseded-document backlink validation.
- [ ] Documentation manifest drift check.
- [ ] Archive checksum verification.
- [ ] SQL registry/engine/lineage validation.
- [ ] Duplicate migration identifier detection within each lineage.
- [ ] Public/internal content boundary scan.
- [ ] Prohibited unsupported-claim scan for “live,” “deployed,” “complete,” and “production-ready.”

## Approval record

Every restoration, publication, deletion, or authority promotion must record:

```text
Document/path:
Source hash or Git blob:
Previous status/disposition:
New status/disposition:
Authority impact:
Evidence reviewed:
Approver:
Date:
Follow-up/expiry:
```
