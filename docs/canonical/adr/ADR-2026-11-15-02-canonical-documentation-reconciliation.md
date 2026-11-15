# ADR-2026-11-15-02 — Canonical documentation reconciliation and Workbench coverage

**Status:** PROPOSED — 2026-11-15. Requires founder decision on the items marked _Decision required_ in
[`../DECISION-AND-SUPERSESSION-REGISTER.md`](../DECISION-AND-SUPERSESSION-REGISTER.md). Until accepted,
nothing in this ADR amends `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` or any accepted ADR.

**Describes commit:** `106d59ad83ae0f0ab76067d39735e8ef80e134bd` (`dev`, 2026-11-15).

**Relates to:** ADR-2026-08-31-01 (AI Workbench supersedes Twin Workbench), ADR-2026-10-06-01 and
ADR-2026-11-05-01 (Configuration Fabric and tenant views), ADR-2026-11-04-01 (two frontend tiers over one
gateway), ADR-2026-11-13-01 (Spine hub, projection spokes; work loop and agent contract),
ADR-2026-11-13-02 (Learning Fabric), ADR-2026-11-13-05 (role and cross-domain projection),
ADR-2026-11-15-01 (Composio per-user managed connections).

## Context

Three bodies of documentation describe SpineWorkspace:

1. **The 2026-07-27 IntegrateWise Canonical Update Pack and its successors** (the "archive",
   38 files, held in the claude.ai Project as `Core docs/Archive.zip`). Its authority policy
   (`00_README_AND_UPDATE_POLICY.md`) places the pack **above** versioned contracts and ADRs.
2. **The repository canon** under `docs/canonical/` (00 canon, 73 ADRs before this one, numbered
   specifications 01–42, the gap register 17, the glossary 18) and the operating pack under
   `docs/canon/`.
3. **Code registries** in `packages/workbench-config` (13 domain shells, 12 roles, 27 projection
   manifests, the composition contract) and the route trees of `apps/web` and `apps/platform`.

They disagree in ways that matter for delivery: the archive's authority order is inverted relative
to the repository rule; the archive and the November founder direction name a "Twin Workbench" that
ADR-2026-08-31-01 retired; the approved business-domain list differs from the 13 shell ids in code;
super-roles, Developer Studio and the Auto-Tuning control contract have no canonical owner; and no
document traces every view from domain to implementation status.

## Decision (proposed)

1. **Documentation authority.** The repository source-of-truth order in `AGENTS.md` and
   `docs/canonical/README.md` governs. The archive's 2026-07-27 authority order is **superseded,
   not rewritten**: the archive is functional and historical reference, ranked below accepted ADRs,
   active versioned contracts and verified runtime behavior. The dated supersession record is
   `S-01` in the Decision and Supersession Register. Archive specifications imported for lineage
   live under `docs/canonical/archive/2026-07-27-canonical-update-pack/` with a banner and their original
   SHA-256.
2. **Product boundaries** (restating accepted canon; no new authority):
   - **Spine Intelligence Platform** — headless, independently consumable business-context,
     integration, capability, continuity and governed-execution platform, reached only through the
     Gateway contract (ADR-2026-11-04-01) by first-party Workbenches, third-party applications, APIs
     and MCP/AI hosts.
   - **SpineWorkspace** — the first-party workspace; one shared Workbench runtime (`apps/web`).
   - **Human Workbench** — the user's operating environment for understanding, deciding and
     progressing Work.
   - **AI Workbench** (ADR-2026-08-31-01) — the AI-side operating environment over the same Spine.
     It hosts the one **Twin** and governed Spine Agents. The phrase "Twin Workbench" is used in
     current founder direction and in `apps/platform` metadata; see decision `D-02`.
   - **Platform Console** — `apps/platform`, customer and authorized-administrator interface for
     Platform capabilities (ADR-2026-11-13-04 quality bar).
   - **Agentic Home / Developer Studio** — the existing Twin Home at `/intelligence/twin` in
     `apps/platform`, extended (proposed, `46-`) with governed development, configuration, testing
     and orchestration. Not a second application.
     No second Platform, Twin, Workbench runtime or source of organizational truth is introduced.
3. **Canonical owners for the seventeen reconciliation deliverables** are fixed in
   `docs/canonical/README.md` §"Reconciliation deliverables → canonical owner". Existing documents
   are updated first; new documents are created only where no owner existed:
   `43-WORKBENCH-MASTER-REGISTRY.md`, `44-HUMAN-AND-AI-WORKBENCH-SPECIFICATION.md`,
   `45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md`, `46-DEVELOPER-STUDIO-AND-AGENTIC-HOME.md`,
   `47-BILLING-AND-ENTITLEMENTS.md`, `IMPLEMENTATION-STATUS-MATRIX-2026-11-15.md`,
   `DOCUMENTATION-UPDATE-REGISTER.md`, `DECISION-AND-SUPERSESSION-REGISTER.md`.
4. **Every documented view is accounted for.** The Workbench Master Registry (`43-`) and its
   generated appendix enumerate all 13 domain shells × My Work / My Team / My Organization × domain
   canvases, the shared Human Workbench shell, the 8 Workbench modes, the 12 shared canvas
   blueprints, the 17 Twin facets, and every archive-documented Human and Twin area. An archive view
   with no registry entry is recorded as **Missing**, never dropped.
5. **Super-roles are governed compositions** of role projection contracts (proposed contract in
   `45-`). Composition can only take the union of requests; the authority boundary of
   ADR-2026-11-13-05 rule 6 still narrows the result, approvals accumulate and denials win.
   Platform administrative privilege never implies access to confidential business records.
6. **Auto-Tuning is a consumer of the Learning Fabric**, not a fifth authority
   (ADR-2026-11-13-02). The archive's tuning state machine, risk classes and approval modes are
   adopted as the proposed control contract in `35-` §9.
7. **Implementation claims use one vocabulary** in documentation: Verified / Partial /
   Disconnected / Missing / Deprecated / Not Assessed, each with evidence for Verified. This
   vocabulary describes documentation claims; the release vocabulary in `docs/TRACEABILITY.md`
   (Proven, Integrated, Release-ready, …) is unchanged and still governs release decisions.

## Consequences

- Gap register gains `G-46`–`G-54`: role key mismatch (46), domain taxonomy (47), per-domain
  "Twin" agent names (48), Twin Workbench IA coverage (49), shared Human Workbench IA including the
  Organizational Memory surface (50), Developer Studio (51), super-roles (52), billing and
  entitlement coverage (53), Auto-Tuning runtime (54).
- `docs/canonical/registry/` holds a generated, commit-stamped registry. Regenerate it with
  `pnpm exec tsx scripts/docs/generate-workbench-master-registry.ts`.
- No runtime code, route, navigation, migration or deployment changes.
- If PR #818 merges, `packages/workbenches`, the marketing site and the portfolio leave `main`; the
  registry generator reads only `packages/workbench-config` and `apps/web`, which stay, but the
  registry must be regenerated and `G-47` re-evaluated.

## Alternatives considered

- **Treat the archive as current authority** (its own policy). Rejected: it would let a July
  artifact override accepted ADRs from August–November — the exact failure recorded as `G-08`.
- **Rewrite 00 directly.** Rejected: canon changes require an accepted ADR; this ADR is proposed.
- **One new monolithic specification.** Rejected: duplicates 07, 41, 42 and the operating pack.
