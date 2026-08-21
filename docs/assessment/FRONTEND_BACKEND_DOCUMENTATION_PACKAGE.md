# Frontend ↔ Backend Documentation Package

**Package version:** 0.1.0-draft  
**Status:** Internal evidence package — not a release certificate  
**Prepared:** 2026-08-21  
**Scope:** Spine Workspace Workbench, BFF, Gateway, trusted-service routing, governance, execution/reconciliation, docs recovery, and production readiness

## Package purpose

This package is the single handoff point for the frontend ↔ backend documentation program. It separates intended architecture, source-verified implementation, functional test requirements, current deployment evidence, and source-recovery work.

It is deliberately a **documentation package**, not a deployable application archive. It contains no credentials, provider tokens, database dumps, production configurations, or extracted archive sources.

## Package contents

| Package component          | Artifact                                                                                           | Audience                    | Status                                                                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture mapping       | [Frontend ↔ Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md)                          | Product, frontend, platform | Active implementation contract, subordinate to restored canon.                                                                                                                  |
| Physical wiring            | [Request Path & Service Wiring](../architecture/REQUEST_PATH_AND_SERVICE_WIRING.md)                | Frontend, Gateway, SRE      | Source-verified routing plus explicit runtime gaps.                                                                                                                             |
| API contract               | [Workbench Projection & Command Contract](../api/WORKBENCH_PROJECTION_AND_COMMAND_CONTRACT.md)     | Frontend, platform          | Shared contract requirements.                                                                                                                                                   |
| Frontend build guide       | [Frontend ↔ Backend Implementation Guide](../frontend-v0/FRONTEND_BACKEND_IMPLEMENTATION_GUIDE.md) | Frontend                    | Implementation checklist.                                                                                                                                                       |
| Architectural decision     | [ADR 008](../adr/008-frontend-backend-mapping-authority.md)                                        | Architecture owners         | Proposed; requires canonical recovery/approval.                                                                                                                                 |
| Functional suite           | [Functional Test Cases](FRONTEND_BACKEND_FUNCTIONAL_TEST_CASES.md)                                 | QA, engineering, release    | 68 execution-ready cases.                                                                                                                                                       |
| Evidence baseline          | [Evidence Register](FRONTEND_BACKEND_EVIDENCE_REGISTER.md)                                         | All teams                   | Source/runtime distinction.                                                                                                                                                     |
| Production readiness       | [Production Ring Readiness Record](PRODUCTION_RING_READINESS_RECORD.md)                            | SRE, release owners         | Blocked — Workers inventory refreshed and `gateway-prod` absent; D1/Vectorize access, Signals, Spine lineage, durable-state isolation, and deployed route evidence remain open. |
| Documentation recovery     | [Recovery & Consolidation Plan](DOCUMENTATION_RECOVERY_AND_CONSOLIDATION_PLAN.md)                  | Docs/architecture owners    | Sequenced, no mass restore.                                                                                                                                                     |
| Implementation backlog     | [Frontend ↔ Backend Implementation Backlog](FRONTEND_BACKEND_IMPLEMENTATION_BACKLOG.md)            | Engineering leads           | Ticket-ready next work.                                                                                                                                                         |
| Production release package | [Production Release Evidence Package](PRODUCTION_RELEASE_EVIDENCE_PACKAGE.md)                      | Release approvers           | Blocked; evidence checklist only.                                                                                                                                               |
| Source recovery manifest   | [Documentation Source Recovery Manifest](DOCUMENTATION_SOURCE_RECOVERY_MANIFEST.md)                | Architecture/docs owners    | Read-only candidate record.                                                                                                                                                     |

## Package boundaries

| Included                                                                                                       | Excluded                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Documentation contracts, test cases, source evidence, known blockers, release gates, archive candidate hashes. | Production deployment, binding edits, Worker provisioning, SQL migration execution, archive extraction, deletion/cleanup of user-owned files. |
| Current worktree/source-history observations and clearly attributed same-day operator evidence.                | Account claims attributed to a runtime that did not produce them, or operator statements promoted to immutable release proof.                 |
| Per-resource permission and provisioning status.                                                               | Treating one runtime's invalid credential as proof that every token or Cloudflare product is unavailable.                                     |

## Acceptance criteria for this documentation package

- [x] Every Workbench write path is mapped to capability, governance, approval, receipt, reconciliation, and projection refresh requirements.
- [x] Functional tests distinguish route/source evidence from end-to-end proof.
- [x] Current production readiness is represented as blocked rather than assumed.
- [x] Missing architecture authority is identified with a recoverable archive candidate and hash.
- [x] User-owned documentation deletions remain untouched.
- [ ] Canonical architecture restoration has owner approval.
- [ ] A timestamped release-time account inventory is retained for Workers, routes, versions, bindings, D1, KV, Queues, R2, and Vectorize.
- [ ] All P0/P1 backlog work has source and runtime evidence.
- [ ] Documentation-site navigation is repaired and built successfully.

## Release rule

This package may be referenced for planning and implementation. It may not be used to approve a production release until the blocked gates in [Production Release Evidence Package](PRODUCTION_RELEASE_EVIDENCE_PACKAGE.md) are closed with environment-specific evidence.
