# Agent Brain — spineworkspace-live

Curated long-term memory for coding agents on this repo. Distilled state, not
raw logs — daily session notes live in `.devin/memory/YYYY-MM-DD.md`. The
canonical 9-month context anchor is `docs/canonical/memory-baseline/`; this
file tracks _current working state_ beneath it.

Last updated: 2026-10-27

## Founder delivery scope — 2026-10-27 (standing instruction)

- Complete the end-to-end product across all 13 canonical domain solutions using
  the existing codebases and shared design system. Preserve additional existing
  domain doors and aliases. Do not restrict development to Account Success.
- No domain is designated as the first or final proving ground. The founder may
  select any of the 13 for validation or demonstration. Shared changes require
  all-domain regression checks; never privilege Account Success or defer others.
- Marketing spans every domain with the same Magic UI quality. Solution subdomains
  carry their context through signup/login; never silently default generic users
  to Account Success or ask again for context already supplied by the subdomain.
- YC demonstrations remain the founder's choice: Founder Ops, Sales Ops or another
  domain. Do not hardcode a presentation domain or treat it as product scope.
- Use standard SaaS product/onboarding language. The founder authorized publishing
  the completed marketing/onboarding changes after validation. Do not present normal
  customer workspaces as examples. Keep real-capture provenance in evidence and do
  not claim sample records are live customer outcomes.
- Continue the [marketing plan](../../docs/plans/2026-10-27-marketing-magic-ui-plan.md)
  and [phased platform plan](../../docs/plans/2026-10-27-cloudflare-platform-integration-plan.md).

## Product frame (one line)

SpineWorkspace is the product surface; Spine is business-context/Work
authority; One Access is identity/authz; IW MCP Gateway is the agent entry;
IW MCP Pool is capability routing; Continuity Bridge is session continuity;
OmniRoute routes governed ecosystem access. Canon pack: `docs/canon/`;
source-of-truth precedence in root `AGENTS.md`.

**ADR-2026-09-24-01** (frozen): Business Context is the center (Goals → KPIs →
State → Attention → Work → Evidence → Source). Spine is SSOT of Business
Context, not a data warehouse. Twin is embedded in Work, not a separate
Workbench. `apps/web` = sole frontend. UI is the primary P0.

## Open security incident (OPEN — not closed)

- Exposed Cloudflare `cfut_`/`cfat_` tokens + R2 S3 keypair scrubbed from
  HEAD in `ba5a3d6e`. Rotation is **manual** (Cloudflare dashboard), one
  token at a time.
- Flow per credential: roll → `infisical secrets set KEY=<new> --env prod`
  → update GitHub Actions secrets + affected Worker secrets → verify
  capability end-to-end → record ledger row (labels only, never values).
- R2 keypair revocation is a **separate** step. Git history intentionally
  not rewritten. Credential-dependent deploy changes frozen until done.
- Cloudflare MCP credential stays least-privilege: `9109 Unauthorized` on
  token-management routes is correct; do not request `User API Tokens:Edit`.
- Evidence + ledger: `docs/evidence/2026-09-18/cf-token-exposure-inventory.md`

## Infisical topology

- `iw-providers` (`6b21acb7-…`): 25 registry secrets, dev+prod, mostly
  `PENDING_ROTATION` placeholders. Update via `infisical secrets set`.
- `IW`: `iw_sk_*` service-key vault only — project-wide validation rejects
  other value formats. Repo `.infisical.json` points here.
- AWS Secrets Manager/SSM migration deferred to the AWS dev move.

## Agent-fleet disposition (commit `f9245f2f` + updated 2026-10-18)

- Donor report reconciled — **no port required**.
- Preserved: 7 core + 18 domain twins + 4 subagents taxonomy, activation
  drawer, OODA action grammar, continuity-gated activation, model-routing
  abstraction.
- **Permanent Branch Release Baseline (Synced at `66a622829` across `main`, `staging`, `dev`):**
  - **PR #519 / #520 / #521 (Agentic Modernization & Runtime Skills):**
    - Corrected domain inventory to exactly 13 canonical business domains (`Executive`, `Sales`, `RevOps`, `CustomerSuccess`, `Support`, `Marketing`, `Finance`, `Operations`, `Product`, `Engineering`, `People`, `Legal`, `Platform`) + strictly isolated `Personal` workspace boundary.
    - End-to-end multi-agent coordination sequence certified: `Domain Agents → Structured CollaborationBrief → Twin → Govern → Hermes`. Collaboration briefs surface conflicting cross-domain recommendations (partitioned strictly by `account_id`) with non-unilateral advisory handling.
    - Canonical Hermes/Twin runtime boundaries preserved (single proposal authority, zero duplicate `DomainSpecialistAgent` or shadow Twin runtimes).
    - Rule R18 strictly satisfied (zero banned `\bCoworker\b` tokens across all production source files).
    - Passed all CI hard gates (Configuration Fabric bootstrap, Governed execution chain, Validate build) and merged up the permanent hierarchy (`feat → dev → staging → main`).
  - **PR #507 / #508 / #509:** Integrated full multi-tenant business lifecycle (Blueprint 37 ratification, Context-first assembly, 13-domain specialists, Model routing, Work/Governance integration).
  - **PR #510 / #511 / #512:** Hardened and certified the **Four Critical Production Checks** (Webhooks fail-closed/D1 hydration, Scheduler multi-alarm/governance denial, Hermes provider decoupling/reconciliation, 13-Domain synthesis).
  - **PR #513 / #514 / #515:** Marketing positioning and responsive workspace previews promoted to production.
- **Canonical Blueprint 37 Ratified (`docs/canonical/37-AGENTIC-TRANSFORMATION-AND-COORDINATION-BLUEPRINT.md`):**
  - **Two Roles of Hermes:** Hermes Agent (cognitive Twin runtime, `One Human ↔ One Twin`, domain agents delegated via `agents.delegate`) vs Hermes Execution Plane (`services/hermes/`, sole executor of `POST /execute` via `AuthorizedExecutionCommand` after `Govern` approval).
  - **Core Agent Modernization:** Triage, Discovery, Schema, Twin, Coworker, Auto-Tuner, Context Assembly mapped to `@spineworkspace/skills` replacing static shell scripts.
  - **Host Connected Environment:** 11 surfaces (Providers, Models, Apps, Tools, Plugins, MCPs, Schedules, Workflows, Automations, Hooks, Webhooks) governed via CapabilityFabric -> Govern -> Hermes.
  - **13 Domain Agents:** Mapped to Spine tables, `KPI_FAMILY_REGISTRY`, signal triggers, and work templates.
- `mimo` is unverified external vocabulary — never add to the model catalog
  without approved OmniRoute/provider support.
- 29 registry definitions ≠ 29 active agents; runtime availability is
  tenant/context/continuity governed.

## Donor-adapter tranche conventions (apps/web)

- Evidence-first: render authorized metadata verbatim; never infer health,
  status, severity, forecast, win likelihood, buying authority, or
  relationship strength. Missing fields disclose `Not available`; fail
  closed on mixed/undeclared entity kinds.
- Pinned-order invariant: `DONOR_RUNTIME_ADAPTER_IDS` in
  `lib/projection-registry/adapter-contract.ts` must exactly match
  `Object.keys(DONOR_ADAPTER_COMPONENTS)` in `domain-view-adapter.tsx`
  (domain ids grouped together).
- "Unreviewed view" test canaries must point at views still in defer
  dispositions (e.g. `sales/forecast`) — re-check before reuse when a
  tranche binds new views.
- Deferred/duplicate surfaces (`cs-*` duplicates, `task-manager` linkage
  enrichment, `qbrs`/`bizops` extras) bind only after canonical
  keep/redirect/retire decisions.

## Working rules

- IDE JSX diagnostics on actively-edited files are usually transient
  mid-edit noise — verify with a parse check before treating as defects.
- Tailwind `flex-shrink-0`→`shrink-0` warnings are cosmetic; do not touch
  user WIP files for them.
- User drives tranche edits; assistant verifies with narrow vitest +
  `tsc --noEmit`. Single-writer discipline on user WIP paths.
- Verify commands: `cd apps/web && npx vitest run
lib/projection-registry/donor-runtime.test.tsx
components/projections/domain-view-shell.test.tsx && npx tsc --noEmit`

## External memory stores (seeded 2026-09-18)

- `memory` MCP knowledge graph: `spineworkspace-live` project entity +
  `iw-credential-rotation-runbook` (linked).
- Supermemory (api.supermemory.ai): 5 project documents under metadata
  `project=spineworkspace-live`. Creds: vault
  `home_.supermemory-opencode/credentials.json`. Skill wrappers are
  uninstalled (empty dirs; `~/.agents` symlink broken →
  `dev-spine-vault/agent-tools/home_.agents` missing).
