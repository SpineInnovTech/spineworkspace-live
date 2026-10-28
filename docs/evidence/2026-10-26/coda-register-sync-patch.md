# Coda Canonical Document Register — Proposed Sync Patch (26 October 2026)

**State:** Pending — NOT applied to Coda. Coda connector returned "User input required but current turn is running in a non-interactive mode" to search and whoami. Exact register row IDs/columns therefore cannot be verified. This document is a reviewable change set **not a second canonical register**.

**Lifecycle vocabulary:** Draft, Review, Approved, Superseded, Archived. "Missing" and "not verified" are existence/evidence qualifiers, NOT replacement lifecycle statuses. Preserve any existing Approved status until explicit owner review; do not promote or demote automatically.

| Canonical concern / affected record | Recommended lifecycle handling | Evidence / note to append | Owner | Priority |
| --- | --- | --- | --- | --- |
| Constitutional Founder Canon (00) | **Retain existing**; precedence reconciliation in Review | README says only 00 may amend canon, but 23/26/35 claim frozen authority; require founder ADR. | Founder / Architecture | P0 |
| Canonical Glossary (18) | **Retain Draft/Review**; no automatic approval | Oct 16 ADR changes current parent label to Spine InnovTech Private Limited. GitHub PR corrects stale row and review date. | Documentation Owner | P0 |
| Three Adaptive Layers (35) | **Retain existing** (target architecture, not approval action) | Current parent label corrected per Oct 16 accepted ADR; no architecture change. | Architecture | P1 |
| Continuity/MCP Forensic Recovery (36) | **Retain existing** | Current parent references corrected; June–July forensic lineage preserved. | Platform / Documentation | P1 |
| Goals-Based Organization Architecture (39) | **Draft / Review** (target implementation), keep ADR Accepted separately | Oct 24 accepted product-vs-service/consulting profiles; versioned goal/source binding and runtime acceptance unproven. | Product / Data | P0 |
| Production Deployment and Release Policy | **Review**; CircleCI schedule not activated | Oct 25 release receipt claims deployed Workers/web/marketing plus HTTP 200 smoke; scheduled CircleCI policy remains candidate. Distinguish production deploy from autonomous trigger ownership. | DevOps | P0 |
| One Auth / Host Trust Boundary | **Review** | Local Tenant Required guardrails/host claim binding need authenticated external user + second-tenant + QA flag isolation proof. | Security / Identity | P0 |
| Marketplace / Spine Network MCP | **Review** | 29 ratified public semantic tools in Oct 25 release evidence; target host marketplace installation and delegated execution not certified. | Marketplace / Platform | P1 |
| Projection & Workbench | **Review** | 13 solution domain doors, unified shell and Playwright suites; TAS assembler gap remains explicitly open. | Product / Frontend | P1 |
| Data Contracts / Artifact Fabric | **No new Approved designation** | Standalone current canonical acceptance not confirmed; use existence flag "gap pending inventory" and create Draft only upon actual document creation. | Data / Knowledge | P0 |
| Threat Model | **No new Approved designation** | Need host, QA bypass, cross-tenant, secret, model egress and governed execution combined threat model; document presence unverified in this scoped review. | Security | P0 |
| Operations Runbooks / Testing Strategy | **Draft upon consolidation** | Document env-specific live proof, rollback/DR/DLQ and QA coverage without copying old snapshot states. | DevOps / QA | P1 |
| Weekly Documentation Maintenance — 2026-10-26 | **Draft** | GitHub evidence review + PR and explicit Coda sync limitation; do not treat it as canonical architecture. | Documentation Owner | P1 |

### Pending Coda operation

1. Resolve the *current* Book of Record doc, canonical register table URI, column IDs and row IDs from authenticated Coda.
2. Read rows and statuses before any write. Update **notes / last reviewed / evidence links** where supported; change lifecycle only when explicitly justified by replacement evidence and owner decision.
3. Read back amended cells, record row IDs/version in the maintenance receipt, and link the merged GitHub evidence commit.
4. Where Coda records conflict with accepted ADRs, create a Review finding first; never mass-approve, delete lineage or silently alter source authority.

### Evidence baseline

- GitHub main: https://github.com/SpineInnovTech/spineworkspace-live/commit/26889a0209f22d886a418bb78862869d77590c4d
- Oct 25 acceptance: https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/evidence/2026-10-25/release-acceptance-receipt.md
- Parent naming ADR: https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/adr/ADR-2026-10-16-01-spine-innovtech-parent-company-name.md
- Operating-profile ADR: https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/adr/ADR-2026-10-24-01-goals-based-operating-profiles.md
