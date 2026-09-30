# Weekly Canonical Documentation Maintenance — 2026-09-14

**Repository:** `spineworkspace/spineworkspace-live`  
**Review basis:** current `main` at `afd76e63b2e1bd91316a890e3b7243fe184659c4`  
**Coda:** Canonical workspace access required interactive user input in this automation run. No Coda register mutation or status promotion was performed.

## Lifecycle rule

Canonical lifecycle remains **Draft → Review → Approved → Superseded → Archived**. Repository presence, merge status, passing tests, or a document calling itself “canonical” is not sufficient to promote it to **Approved**.

## Changes detected

- **Business-context chain materially advanced.** Wave 1 closed the implementation gaps for provider-object classification/mapping activation (G-18), first-class KPI → Signal (G-19), Work identity + ContinuityRun wiring (G-20), and Objective → Goal → KPI context reaching the action surface with business-priority ranking (G-12). Live-provider/runtime verification residuals remain.
- **Fortress audit plane landed partially.** G-15 now has a typed decision-trace contract, tamper-evident hash-chain writer, migration, ADR and tests; live-store wiring remains incomplete.
- **AI continuity advanced partially.** G-10 now has persisted/grounded AI continuity contracts and Fortress trace integration, but Wave 2 is explicitly partial.
- **Account Follow-Up certification baseline landed** on `main` through PR #169; this is certification evidence, not automatic production approval.
- **Runtime-canon-conformance program is defined but not merged.** PR #170 contains 41 RCC requirements, 12 gates and a 71-leaf-task conformance plan; it remains open.
- **Duplicate/stale PR state exists.** PR #167 overlaps the already-merged Wave 1 scope and its body says it supersedes PR #166 even though #166 is now merged into `main`; this PR should be reconciled/closed rather than treated as independent current evidence.
- **Canonical authority conflict introduced.** `docs/canonical/README.md` says only `00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` may redefine architecture, while `.kiro/steering/spineworkspace-locked-canon.md` now declares itself the repository-wide architectural source of truth. This is the highest-priority documentation contradiction this week.
- **Canonical Glossary is no longer missing.** `18-CANONICAL-GLOSSARY.md` exists as a proposed downstream document; prior maintenance reports listing “Canonical Glossary” as missing are stale.
- **Three documentation roots remain** (`docs/`, `apps/docs/`, `apps/web/public/docs/`), and the canonical root records this as migration debt.

## Canonical register updates

**Coda register:** no mutation performed; connector access required interactive user input.

**Evidence-backed updates to apply when Coda is writable:**

| Concern                                   | Recommended lifecycle | Register note                                                                                                                                      |
| ----------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Founder Canon / Final Architecture        | **Review**            | Keep `00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` as the governing architecture unless a founder-approved ADR explicitly transfers authority.        |
| `.kiro` Locked Canon                      | **Review**            | Supporting implementation steering only until reconciled with canonical source precedence; it currently conflicts with `docs/canonical/README.md`. |
| Business Context → Work Priority Contract | **Review**            | G-12 implementation wiring is now closed in code; live-data verification remains a residual.                                                       |
| KPI → Signal → Work                       | **Review**            | G-19/G-20 wiring landed with tests; deployment/runtime evidence still required.                                                                    |
| Fortress Audit Plane                      | **Draft / Review**    | Contract, migration, writer and tests landed; live-store wiring remains partial.                                                                   |
| AI Continuity                             | **Draft / Review**    | Persist/ground path landed partially; complete three-scope/runtime verification remains open.                                                      |
| Canonical Glossary                        | **Review**            | Exists as `18-CANONICAL-GLOSSARY.md`; remove old “Missing” register notes.                                                                         |
| Runtime Canon Conformance                 | **Draft**             | PR #170 is an unmerged verification program, not implementation truth.                                                                             |

No item is promoted to **Approved**.

## Unresolved contradictions

### P0 — Canonical source precedence

`docs/canonical/README.md` gives architecture authority exclusively to `00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`; the newly added `.kiro/steering/spineworkspace-locked-canon.md` independently claims repository-wide architectural authority.

**Owner:** Founder / Architecture  
**Required action:** choose one governing authority and make the other explicitly downstream/supporting via ADR and headers.

### P0 — Identity authority

The alignment register still records both Clerk and Descope in Gateway and no final One Auth/IdP layering decision.

**Owner:** Security / Identity

### P0 — Discovery / Activation

Activation Bridge and Discovery Engine are still not represented as unambiguous first-class runtime contracts.

**Owner:** Platform / Activation

### P0 — Continuity completeness

Wave 2 advances AI continuity, but the canonical three-scope continuity requirement is not yet fully evidenced end to end.

**Owner:** Spine / Memory

### P0 — Production conformance

Several gaps are now code-complete or test-complete but still lack deployed/live-provider verification. PR #170 correctly treats conformance as a separate verification program.

**Owner:** Engineering / Platform / QA

### P1 — Capability route vocabulary

The host-federation spec introduced a rich route descriptor while runtime `CapabilityRoute` remains the frozen `connector | mcp_pool` dispatcher union. The additive descriptor exists, but the naming collision remains open pending founder decision.

**Owner:** Capability Platform / Founder

### P1 — PR/document evidence duplication

PR #167 duplicates already-merged Wave 1 work and carries stale supersession wording.

**Owner:** Engineering / Documentation

## Missing P0 canonical documents / slots

The canonical root itself still lists these governing slots as absent:

- `03-HUMAN-WORKBENCH-AND-PERSONAL-MEMORY.md`
- `04-AI-WORKBENCH-TWIN-AGENTS-AND-AI-MEMORY.md`
- `05-WORK-CONTINUITY-AND-HANDOFF.md`
- `06-IDENTITY-CONFIG-INTEGRATION-DISCOVERY-ACTIVATION.md` (the landed `06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md` is a different downstream spec)
- `07-INGESTION-FOUR-FLOWS-AND-GOVERNED-WRITES.md`
- `08-PROJECTION-UI-AND-CONTEXT-COMPOSITION.md`
- `10-GOVERNANCE-AUTHORITY-AND-APPROVAL.md`
- `13-MEMORY-KNOWLEDGE-EVIDENCE-AND-PRIVACY.md`
- `15-SECURITY-TENANCY-AUDIT-OBSERVABILITY.md`

## Missing P1 canonical documents / slots

- `11-HERMES-EXECUTION-AND-PROVIDERS.md`
- `12-SYNC-VERIFICATION-RECONCILIATION.md`
- `14-MCP-CONTINUITY-BRIDGE-MARKETPLACE-SDK.md`
- `16-ONBOARDING-CUSTOMER-ZERO-AND-GO-LIVE.md`
- SRE / operations runbook set
- release/versioning strategy
- testing/verification strategy consolidated around RCC gates
- repository-to-canon traceability matrix

## Stale / superseded material

- Any document claiming architectural authority above `00` without an explicit founder ADR.
- Prior maintenance reports that still list Canonical Glossary as missing.
- Older Clerk/Stack Auth/provider-specific identity claims presented as current.
- Universal-ingress Triage diagrams that place Triage in structured operational ingestion.
- Direct Twin/agent-to-store access diagrams that bypass Projection/Context boundaries.
- Older fixed MCP-tool-count statements treated as permanent architecture.
- PR #167 as an independent current Wave 1 source unless reconciled with merged PR #166.
- Historical/pre-canon UI terminology already stamped `SUPERSEDED`.

## Duplicate consolidation candidates

1. `00` + 6.1 expansion + Founder Architecture/Flow records + `.kiro` Locked Canon → **one authority + downstream implementation steering**.
2. Business Context / schema / domain KPI material → **Spine Data Contract**.
3. Projection Engine / Workbench / surface registry → **Projection & View Architecture**.
4. Memory / continuity / Triage / Fortress evidence → **Memory, Continuity & Evidence Architecture**.
5. Capability Fabric / MCP Pool / host federation / route descriptors → **Capability & MCP Contract**.
6. Marketplace / installation / activation / discovery → **Marketplace & Activation Contract**.
7. Hermes / execution / verification / reconciliation → **Execution & Reconciliation Contract**.
8. RCC tasks + gap register + certification baselines → **Verification & Certification framework**, not architecture.

## Required actions

| Priority | Owner                         | Action                                                                                                                                      |
| -------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| P0       | Founder / Architecture        | Resolve the `00` vs `.kiro` Locked Canon authority conflict by ADR; do not leave two documents claiming supreme architecture authority.     |
| P0       | Documentation Owner           | Update Coda register notes/statuses when connector access is available; remove “Canonical Glossary missing”.                                |
| P0       | Security / Identity           | Decide One Auth + Clerk/Descope layering and document it in the missing 06 canonical slot.                                                  |
| P0       | Spine / Memory                | Complete the three continuity scopes and reconcile AI continuity with Fortress/evidence contracts.                                          |
| P0       | Platform / QA                 | Execute the runtime-canon-conformance program after PR #170 is merged; preserve the distinction between implemented, deployed and verified. |
| P1       | Capability Platform / Founder | Close the `CapabilityRoute` naming decision without breaking frozen plan hashes.                                                            |
| P1       | Engineering                   | Close/reconcile stale duplicate PR #167 against merged Wave 1 evidence.                                                                     |
| P1       | Documentation Owner           | Continue consolidating the three documentation roots and enforce one canonical concern → one governing document.                            |

## Maintenance rule

**Canon defines target. Alignment measures repository reality. Certification proves runtime conformance.**  
Do not collapse these three states, and do not infer **Approved** from a merge, a passing test, or a document label.
