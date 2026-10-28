# Weekly Canonical Documentation Maintenance — 26 October 2026

**Lifecycle:** Draft (maintenance evidence, not architectural approval)  
**Owner:** Documentation Governance / Architecture  
**Scope:** architecture, product, security, deployment, operations, onboarding, marketplace, governance, data, implementation  
**Current source:** SpineInnovTech/spineworkspace-live main at 26889a0209f22d886a418bb78862869d77590c4d (latest observed 2026-10-25)  
**Coda:** read/write blocked by interactive authorization in this run; register changes are **proposed only** in [coda-register-sync-patch.md](coda-register-sync-patch.md).

## Work performed

Read repository canonical/operational documentation, ADRs, current 25 October deployment/acceptance evidence, and recent mainline commits. Prepared these maintenance changes on a review branch: corrected obsolete **Spine InnovLabs** parent-name references in the proposed glossary and canonical target/forensic documents using accepted [ADR-2026-10-16-01](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/adr/ADR-2026-10-16-01-spine-innovtech-parent-company-name.md). No architecture change, deletion, status promotion, external deployment, or Coda write was made. This is a **targeted sampled review**, not certification of every file.

## Changes detected

| Concern | Observed evidence | Interpretation |
| --- | --- | --- |
| Live production release | [25 Oct deploy commit](https://github.com/SpineInnovTech/spineworkspace-live/commit/26889a0209f22d886a418bb78862869d77590c4d) and [release receipt](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/evidence/2026-10-25/release-acceptance-receipt.md) report Workers/frontend deployment, HTTP 200 smoke checks, architecture rules 31/31 and web 2,493/2,493 tests. | **Deployed / smoke-tested** for the enumerated surfaces; authenticated third-party OAuth, second-tenant, governed writes and live source readback are *not established* by HTTP 200. |
| Workbench + MCP + onboarding | [25 Oct implementation commit](https://github.com/SpineInnovTech/spineworkspace-live/commit/881c5c54002be5ddc198ce5e3ce284bfea83d1be) adds 13 solution domain doors, solution-context handoff, one shell, cross-host continuity guardrails, and 29-tool Spine Network MCP; local Chromium suites 37/37 and 12/12. | **Implemented and locally tested**; do not infer external host marketplace certification. |
| Security and environment isolation | [25 Oct hardening commit](https://github.com/SpineInnovTech/spineworkspace-live/commit/21d5ec0c331cd800c822ebeb1ded65be0bafbb43) reports test/prod binding repairs, 31 architecture checks and production dry runs. Production routes also removed tenant-customer-zero fallback patterns. | Better fail-closed posture. Require live negative tests and confirmation that local QA-session fallbacks cannot activate in production. |
| Organization goals | [24 Oct accepted ADR](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/adr/ADR-2026-10-24-01-goals-based-operating-profiles.md) and [v2 downstream specification](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md) establish product vs service/consulting operating profiles and source-backed KPI evaluation. | Accepted *design decision*; document explicitly says migration/API/runtime implementation remains a target, not certified. |
| Deployment policy | [CircleCI release policy](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/operations/circleci-daily-release-policy.md) says **candidate / NOT activated**; [Cloudflare CI cutover](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/operations/cloudflare-native-ci-cutover.md) is stamped historical; [Netlify/Vercel decommission](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/operations/DECOMMISSION_VERCEL_NETLIFY.md) leaves an org-owner action open. | Keep **policy decision**, **configured automation**, **manual deployment** and **production verification** separate. |
| Account Success/TAS | [22 Oct TAS commit](https://github.com/SpineInnovTech/spineworkspace-live/commit/ddffd4dea723cb2a970246bc61ee88874187b54f) fixed the TAS view policy ledger; vendor-neutral entity assembly gaps remain explicitly out of scope. | P1 follow-up before claiming all 27 views are source-populated. |

## Unresolved contradictions and authority defects

| Priority | Contradiction or drift | Owner | Action |
| --- | --- | --- | --- |
| P0 | [Canonical README](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/README.md) permits only document 00 to redefine architecture, but 23 says "Final Unified Platform Canon" / "Architecture freeze" and 26/35 describe themselves as frozen/canonical; README describes 00–18 as target while entries run to 39. | Founder / Architecture | Publish a source-precedence ADR and classify 21–39 as downstream, alignment, decision or historical. Do not silently approve any claimant. |
| P0 | [Proposed glossary](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/18-CANONICAL-GLOSSARY.md) used old parent label; 35 and 36 did likewise despite accepted corporate-name ADR. [Customer Zero path](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/25-CUSTOMER-ZERO-IMPLEMENTATION-PATH.md) still depicts "SPINEWORKSPACE LLP". | Documentation / Founder | Three current references fixed in this PR; reconcile 25 only after checking whether its label is an org account name or an obsolete legal declaration. Preserve historical ADR wording. |
| P0 | [Release receipt](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/evidence/2026-10-25/release-acceptance-receipt.md) documents local deterministic E2E fallbacks keyed to QA session settings while later sections assert removal of production Customer Zero hardcodes. | Security / QA | Verify QA gates are environment-isolated and cannot be spoofed via user-controlled production cookies/queries; record adversarial runtime proof. No vulnerability is asserted without that test. |
| P0 | 25 Oct smoke receipt claims production deployment, while CircleCI scheduled policy remains NOT activated and Cloudflare Builds cutover notes remain; release ownership is easy to misread. | DevOps / Release Engineering | Publish one current CI-to-deployment authority matrix with actual production activator, trigger, approval, rollback and receipts. |
| P0 | [September production-readiness plan](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/PRODUCTION-READINESS-PLAN.md) still reports mock auth/fixtures and unverified runtime with no snapshot banner, conflicting with fresher release evidence. | QA / Documentation | Mark dated baseline; reconcile per scenario and avoid replacing it with a blanket "complete" claim. |
| P1 | [TAS view note](https://github.com/SpineInnovTech/spineworkspace-live/commit/ddffd4dea723cb2a970246bc61ee88874187b54f) acknowledges reused views sourcing kinds not yet fetched by Account Success assembler. | Workbench / Data | Map all 27 view sources to assembler support and prove non-empty real data/explicit empty states. |
| P1 | [Glossary](https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canonical/18-CANONICAL-GLOSSARY.md) says status "proposed" but "human-approved-canonical" authority and "freezes" terminology. | Documentation Owner | Reconcile document lifecycle metadata; no automatic Approved promotion. |

## Documents needing governed consolidation

**P0 (standalone approved specification or complete acceptance evidence not confirmed in this scoped review):**
- Consolidated host-delegation, cross-tenant and QA-bypass **Threat Model** (Security).
- **Data Contracts** for operational Spine, field provenance, source authority and goals measurement (Data Platform).
- Unified **Artifact Fabric Architecture** for documents, source evidence, storage, retention and retrieval (Data / Knowledge).
- Complete **One Auth Trust Boundary / external-user acceptance matrix**, including host and provider identity (Identity / QA).
- **Live end-to-end verification matrix**: signup → onboarding → host discovery → canonical ingest → projection/Twin → approved execution → provider readback/reconciliation (Platform / QA).

**P1 (material exists in fragments; no single approved governing record confirmed):**
- SRE/incident/rollback/queue-DLQ runbooks (DevOps); Marketplace certification matrix by host (Marketplace); Testing Strategy (Engineering); Release/Versioning Strategy (Release); Documentation Standards and repository-to-Coda source traceability (Documentation); TAS source-coverage matrix (Workbench / Data).

## Consolidation / stale-document disposition

- **Authority cluster:** 00, 00-6.1, 23, Founder documents, and "frozen" target docs → one governing 00 + accepted ADRs; supporting documents explicitly typed. Preserve history; do not delete.
- **Projection/workbench:** 38, 39, projection coverage, domain manifests and renderers → one governed projection/view contract with source/role/operating-profile variants.
- **Connection/Marketplace:** 26–29, 33, MCP Pool, Descope/host material → One Auth/Host Binding contract plus versioned public MCP catalog (29 is this release's ratified surface, not an eternal architecture count).
- **Data/memory:** Operational Spine, Artifact Fabric and Triage/Memory Promotion should remain three distinct authority domains; reconcile older one-ingress/direct-store statements.
- **Operations:** historical Cloudflare Builds cutover, CircleCI candidate policy, decommission checklist and October 25 release receipt should each retain clearly dated evidence class.

## Required actions / owners (next maintenance)

1. **Founder / Architecture — P0:** ratify source precedence and status taxonomy; preserve Draft / Review / Approved / Superseded / Archived separately.
2. **Security / QA — P0:** test external user + second tenant denial + local QA flag isolation + revocation + governed write/reconciliation live, with trace IDs.
3. **DevOps — P0:** publish which production release system is actually active and prove rollback/trigger ownership; remove lingering org-level Netlify access only with owner authorization.
4. **Product / Data — P0:** implement/test product-vs-service operating profiles and goal metrics using connected-source bindings; verify Account Success/TAS read coverage.
5. **Documentation Governance — P0:** reconcile Coda once interactive access is restored; apply the attached register patch, not inferred approvals.
6. **Marketplace / Operations — P1:** certify public 29-tool MCP surface across target hosts; finish SRE, marketplace, test and evidence runbooks.

**Disposition:** work committed to a review branch. Coda read/write blocked; no current Coda row or approval changed.