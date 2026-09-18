# Changelog

All notable changes to SpineWorkspace and the IntegrateWise Platform
are recorded here.

This changelog is evidence-oriented: each entry states what changed,
why it matters, what proves it, and what remains unproven.

Entries are categorized by product path, not implementation folder:

`SPINE-CTX` Business Context · `SPINE-KPI` KPI requirements and evaluation ·
`SPINE-SIG` Signals and lifecycle · `SPINE-WORK` Work and accountability ·
`SPINE-PROJ` Projection contracts and context assembly · `SPINE-UI` Human
Workbench experience · `SPINE-TWIN` Twin and AI Workbench behavior ·
`SPINE-ECO` Connected Ecosystem discovery/access · `SPINE-CAP` Capability
resolution · `SPINE-GOV` Governance, approvals, policy · `SPINE-EXEC` External
execution · `SPINE-VERIFY` Reconciliation and verified outcomes ·
`SPINE-AUTH` One Access and tenant authorization · `SPINE-MEM`
Personal/AI/organizational continuity · `SPINE-OPS` Reliability, observability,
deployment · `SPINE-SEC` Security and isolation · `SPINE-DOC` Canon, ADRs,
architecture decisions

## [Unreleased]

### Fixed

- **[SPINE-OPS]** Deploy scripts no longer invoke a nonexistent
  `tests/doctrine/` directory — `deploy-rc1.sh` and `pre-deploy-verify.sh`
  failed at step 1 with "No test files found". Remaining paths verified
  present (`tests/thesis/` plus three service test files). DNS/deploy
  anomalies recorded as tooling gap 6 in `docs/TRACEABILITY.md`: the
  nested `omniroute.integratewise.ai.spineworkspace.com` zone record
  (Cloudflare-side cleanup), unprovisioned platform labels falling through
  the Vercel wildcard, and stale D1-migration steps in `deploy-rc1.sh`
  flagged for re-validation.
  - Proof: `bash -n` clean on both scripts; all remaining vitest path
    arguments exist on disk.
  - Boundary: scripts' D1 migration steps not re-validated (predate the
    PostgreSQL-canonical ruling); zone anomalies are infrastructure
    actions outside the repo.
  - Evidence: `docs/evidence/2026-09-18/dns-subdomain-inventory.md`.

- **[SPINE-OPS / SPINE-DOC]** Empty-file sweep per the new three-state file
  law. `scripts/doctrine-baseline.json` is now a deprecated stub recording
  that the doctrine ratchet was intentionally removed in `2448e71b` and
  accidentally resurrected empty in `9d644603`; its two remaining consumers
  were retired (`tests/e2e/external-customer-surface.test.ts` Doctrine Guard
  → `it.todo`, `scripts/pre-deploy-verify.sh` V10 → skipped). Three stray
  zero-byte files received explicit state declarations:
  `packages/ui/src/views/home-view.tsx` (Deprecated — canonical home
  surfaces in `apps/web`), `services/intelligence/integratewise-spine-cache`
  (defect notice, pending deletion), two `DONOR_MIGRATION_REGISTER.mdx`
  archive placeholders (Deprecated).
  - Proof: `bash -n scripts/pre-deploy-verify.sh` clean;
    `doctrine-baseline.json` parses; `home-view.tsx` typechecks
    (`export {}`); `git ls-files` empty-file sweep → zero remaining.
  - Boundary: does not decide whether the doctrine gate should be
    reinstated; the stray cache file is marked, not deleted (deletion
    requires explicit confirmation). Four tracked `codex-sessions` empties
    are imported session artifacts, left as lineage.
  - Evidence: `docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md` § Empty/stub
    sweep 2026-09-17.

- **[SPINE-OPS]** `apps/marketing/` type errors repaired. The app compiled
  with real defects: a JSX `class` attribute in `continuity-home`, missing
  `motion`/`MARKETING_POSITIONING` imports in `final-cta`, a nonexistent
  `useVariant` import plus hero animation values carried on the
  `transition` prop in `hero-section`, and navigation CTAs passing
  unsupported `asChild` props to Base UI `Button` — the CTAs now render as
  Next.js `Link`s styled with `buttonVariants`/`cn`. Customer Success
  route metadata was completed with qualitative `integrations`/`metrics`
  fields; no numerical performance claims added.
  - Proof: compiler comparison on a cached toolchain shows the original
    diagnostics eliminated (3 residual TS2307s are missing
    `framer-motion`/`@base-ui/react` modules absent from that cache); SSR
    smoke renders the Customer Success proof text; existing vitest
    failures unchanged (pre-existing taxonomy counts).
  - Boundary: the cached toolchain's module set and versions differ from
    the repo lockfile — a fully locked marketing typecheck has not run,
    and other apps' health is unverified.
  - Evidence: merge commit `06b91df`.

### Added

- **[SPINE-OPS / SPINE-DOC]** DNS subdomain inventory reconciling live
  Cloudflare zone exports (2026-09-17) against the canonical IA doc.
  Confirms `spineworkspace.com` projections resolve through a Vercel
  wildcard + middleware hints (no per-subdomain deploy step needed);
  records that `auth`/`connector`/`mcp`/`marketplace`/`admin` and internal
  labels have no explicit record and fall through to the web app, while
  `platform`, `aigateway`, `omniroute` have distinct deploys;
  `integratewise.ai` carries the tunnel-fronted ops plane and VPS
  A-records. Flags `omniroute.integratewise.ai.spineworkspace.com` as a
  probable zone error.
  - Proof: docs-only change; inventory cites the zone exports and IA doc
    §8 now reflects observed state.
  - Boundary: DNS presence is deployment-declared, not runtime-verified —
    no host was probed for correct app behavior. The zone anomaly is
    flagged, not fixed.
  - Evidence: `docs/evidence/2026-09-18/dns-subdomain-inventory.md`.

- **[SPINE-DOC]** `docs/canon/HOST_DISTRIBUTION_MODEL.md` — records the
  founder-stated distribution model: the product ships as a Plugin
  Marketplace package deployed onto host-controlled environments
  (ChatGPT / Claude / Perplexity), surfaces one UI over all host-connected
  applications, resolves missing apps through Spine-mediated host/agent
  routes, and splits ownership as operational memory/DB + agent memory in
  `integratewise-live` vs platform concerns in the platform repo with
  operational→canonical sync between them. Also records the doctrine
  "builds successfully ≠ what is actually needed" against the maturity
  ladder.
  - Proof: docs-only change; no runtime behavior affected. Content
    reconciled against `09-CAPABILITY-FABRIC-AND-ADK.md` and
    ADR-2026-09-11-01 (host federation boundary) — no canon redefined.
  - Boundary: distribution model is founder-stated target; no marketplace
    packaging code or host deployment is proven. Subdomain IA doc +
    middleware/resolver WIP remains uncommitted in-tree.
  - Evidence: `docs/canon/HOST_DISTRIBUTION_MODEL.md`.

- **[SPINE-DOC]** Agent-ready operating pack under `docs/canon/`:
  `README.md` (pack index + precedence + final architecture principle),
  `ECOSYSTEM_MAP.md` (six-layer + four-profile ecosystem, ownership table,
  infrastructure-as-architecture, invariants), `RUNTIME_FLOWS.md` (primary
  product loop, missing-context flow, development-agent flow, governed
  execution path, memory/continuity flow), `ACCESS_AND_PROFILES.md` (four
  access profiles, One Access claims, environment rules), and
  `SERVICE_AND_CAPABILITY_CATALOG.md` (all `services/*` + key `packages/*`
  ownership/boundary/status rows, three-state file law, stub manifest
  template). `AGENTS.md` gained a required reading order, source-of-truth
  precedence, access-profile matrix, agent start/end session protocol, the
  planned/stub-file rule, and a known-incomplete-infrastructure section
  pointing at the Phase-1 runtime inventory. Closes the gap where an agent
  could read the code but not the operating model: the pack is explicitly
  downstream of `docs/canonical/` and does not redefine canon.
  - Proof: docs-only change; no runtime behavior affected. All referenced
    paths verified to exist in-tree; status claims cite
    `docs/canonical/PHASE-1-RUNTIME-INVENTORY-EVIDENCE-2026-09-11.md` and the
    `17-` gap register.
  - Boundary: catalog status reflects the 2026-09-11 inventory SHA
    `d4203ef`; not re-measured. Stub-manifest sweep of empty files not
    performed (proposed follow-up). Sibling-repo AGENTS.md files
    (iw-mcppool-mcp-server, iw-continuity-bridge, iw-one-auth-ecosystem)
    are outside this workspace.
  - Evidence: this entry; pack at `docs/canon/`.

- **[SPINE-TWIN / SPINE-DOC]** Agent-fleet donor report dispositioned as
  **no port required**: the pasted fleet taxonomy (7 core + 18 domain
  twins + 4 subagents), activation drawer, OODA action grammar,
  continuity-gated activation, and model-routing abstraction all already
  exist in-repo (`agent-registry.ts` 29 definitions, tests 7/7). Two real
  gaps separated out: the platform fleet page renders `initialAgents`
  demo data (audit found **no authoritative runtime contract** for
  per-agent state — `/api/v1/agents` is declared but no route exists;
  wiring is deferred pending its own design), and the donor's `mimo`
  model claim is unverified and stays out of the catalog unless
  OmniRoute/provider config approves it. Corrections recorded: 29
  definitions ≠ 29 active agents (availability stays
  continuity-governed); no literal model ids in the registry.
  - Proof: docs-only disposition; audit checked `iw-agent-runtime`,
    `twin-orchestrator`, `apps/platform/app/api/**`, and `activation.ts`.
  - Boundary: does not create a fleet-state runtime contract (its own
    architecture decision); does not touch the held tranche-11 WIP.
  - Evidence: `docs/evidence/2026-09-18/agent-fleet-donor-disposition.md`.

- **[SPINE-UI → SPINE-PROJ → SPINE-ECO → SPINE-AUTH]** Fixed sidebar now
  renders the locked canonical section hierarchy. The live sidebar
  (`ia-sidebar.tsx`) splits the combined "Platform & Administration" umbrella
  into top-level **Platform** and **Administration** sections, nests
  **Connected Ecosystem** as a subsection under Platform, and nests
  **Plan & Usage** (commercial) under Administration. The generated
  `WORKBENCH_NAVIGATION_GROUPS` is updated to the same structure. The
  `profile.navigation` resolver contract (`common`/`work`/`ecosystem`/
  `platform`) is unchanged — internal navigation resolution ≠ visible
  sidebar grouping.
  - Proof: web + workbench-config typecheck clean; workbench-config nav
    tests 10/10; projection-profile-resolver 21/21; web nav/sidebar tests
    30/30; generated groups verified to carry no top-level
    `connected-ecosystem`/`commercial`.
  - Boundary: does not reconcile the spreadsheet importer (see tooling gap);
    does not change Work route resolution or L1 domain projections.
  - Evidence: `docs/evidence/2026-09-15/fixed-sidebar-canonical-order.md`

- **[SPINE-DOC → SPINE-UI]** Recorded canonical navigation grouping in the
  spreadsheet importer source (`workbenchGroupsSection`) so a future
  reconciliation emits the locked structure. Also recorded the
  generated-artifact ↔ importer drift as a known tooling integrity gap:
  committed generated files are the active operational input but not the
  canonical source; `check:generated-spreadsheets` is red on all four
  artifacts. Temporary guard rules added to `AGENTS.md`; gap row added to
  `docs/TRACEABILITY.md`.
  - Proof: importer typecheck clean; importer tests 5/5;
    `check:generated-spreadsheets` fails (pre-existing, all 4 artifacts).
  - Boundary: importer still cannot reproduce committed generated artifacts;
    full reconciliation belongs on a dedicated branch. Intent-only change —
    no runtime behavior.
  - Evidence: `docs/evidence/2026-09-15/navigation-importer-drift.md`

- **[SPINE-PROJ → SPINE-UI]** Workbench visual proof runs green. Fixed the
  pre-existing dev-server blockers (dead Clerk `[[...sign-in]]`/`[[...sign-up]]`
  catch-alls vs canonical redirect pages) and the `/home` → legacy `/work`
  shadowing redirect. QA-mode profile synthesis renders the fixed sidebar
  nav grammar under fixtures; `ia-sidebar`/`mobile-nav-toggle` testids added;
  `workbench:projection-refresh` event lands a refreshed projection in QA
  and live modes; spine-to-screen causality now hard-asserts a canonical
  update produces a visible UI change.
  - Proof: `npx playwright test --config=tests/visual/playwright.config.ts`
    — **76/76 pass** across 4 breakpoints (4 shell surfaces, 11 Account
    states, DOM invariants, causality); 60 screenshots captured; web
    typecheck clean.
  - Boundary: fixture-driven — live backend schema match, vision review,
    axe a11y run, and human walkthrough still pending; legacy `/work` route
    still shadows the workspace catch-all.
  - Evidence: `docs/evidence/2026-09-15/workbench-visual-proof.md`

- **[SPINE-PROJ → SPINE-UI]** Certification gates executable. Removed the
  legacy `app/work` page that shadowed the canonical Work route with a
  non-projection AppShell surface. Added route-equivalence contract (same
  Account → identical KPI/signal/Work meaning on deep-link and canonical
  domain routes), axe WCAG A/AA a11y gate (caught and fixed real
  color-contrast and button-name violations via new `-fg` status tokens),
  and gate verification — `release-gate.mjs` now reads the Playwright JSON
  report so causality/action-state/a11y can only pass with real test results.
  - Proof: `npx playwright test --config=tests/visual/playwright.config.ts`
    — **104/104 pass** across 4 breakpoints; release gate: 4 verified steps.
  - Boundary: live backend conformance, vision review, and human walkthrough
    still pending — they require a deployed runtime / credentials / human.
  - Evidence: `docs/evidence/2026-09-15/workbench-certification-gates.md`

- **[SPINE-VERIFY / SPINE-OPS]** The remaining KPI evaluation trigger
  producers. `freshness_check`: a 15-minute `scheduled()` handler in the
  signals worker enumerates non-terminal signal holders via
  `GET /v1/spine/signal/due` (service-binding allowlist — it enumerates
  tenants) and re-requests evaluation so stale evidence degrades conditions
  honestly. `reconciliation_completed`: `/v1/spine/work/verify` emits a
  re-evaluation request for the verified signal's entity, closing the
  verified-outcome → re-evaluation loop.
  - Proof: signals typecheck clean; pipeline typecheck unchanged; both
    emissions use the declared KPIEvaluationRequested contract.
  - Boundary: freshness only covers entities with existing non-terminal
    signals (no new-condition scan); verify-path only; not deployed.
  - Evidence: `docs/evidence/2026-09-15/evaluation-trigger-producers.md`

- **[SPINE-CTX / SPINE-AUTH]** Canonical entity linkage. `CanonicalEntityLink`
  contract + `isRecordLinkedToAnchor` predicate; `GET
/api/v1/pipeline/relationships` exposes the tenant-scoped
  `spine_relationships` store (normalized-written); migration 0015 adds
  tenant scope + verification fields to `link_data` and tenant-scopes its
  routes. Signals assembly reads the verified relationship lane first, legacy
  links as hints only — `invalidated` never nominates.
  - Proof: 172/172 spine-schema tests; signals typecheck clean; pipeline
    typecheck unchanged (21 pre-existing).
  - Boundary: normalizer edge emission unverified; no live cross-tenant probe;
    pre-0015 link rows excluded by design.
  - Evidence: `docs/evidence/2026-09-15/entity-linkage-verification.md`

- **[SPINE-SIG → SPINE-PROJ → SPINE-UI]** Canonical KPI signals now compose
  into the authorized WorkbenchProjection. `POST /api/v1/spine/signals`
  (services/spine, tenant-scoped, signal + linked-Work join) feeds
  `SignalEnricher.enrichCanonical` (env.SPINE binding); canonical signals land
  in `SharedWorkbench.signals`, linked Work lands in `wb.tasks`, and
  `SignalCard` gains lifecycle / coverage / quality / confidence / freshness /
  evidence / `linkedWork` fields. Account360View renders lifecycle, evidence
  basis, and linked-Work owner/status/verification on each signal card. No
  component-level fetch added — the Account page still renders only the
  compiled projection.
  - Proof: 76/76 projection-engine tests; typechecks clean (contracts,
    projection-engine, spine, web).
  - Boundary: `SPINE` binding optional and unbound in dev config — canonical
    lane unexercised in any deployed environment; visual verification not run.
  - Evidence: `docs/evidence/2026-09-15/canonical-signal-projection.md`

- **[SPINE-CTX → SPINE-KPI]** Account-wide Business Context assembly for KPI
  evaluation. `assembleAccountContext`
  (`packages/spine-schema/src/account-context-assembly.ts`) derives declared
  KPI inputs from the account record plus account-linked related records —
  renewals/opportunities, tickets, invoices, commitments, ops metrics — with
  per-domain coverage, quality, freshness, and evidence refs. The signals
  consumer's `assembleEntityKpiContext` now resolves related records through
  tenant-scoped Pipeline reads; `link_data` is a candidate-id hint layer only
  (it carries no tenant column). Zero-open-cases is reported as a real answer
  so evidence-proven recovery can resolve a signal.
  - Proof: `vitest run` 164/164 spine-schema, 62/62 pipeline canonical, signals
    typecheck clean.
  - Boundary: account linkage depends on normalizers emitting account
    references; related-type list is bounded; not deployed.
  - Evidence: `docs/evidence/2026-09-15/account-context-assembly.md`

- **[SPINE-OPS]** `pnpm typecheck:apps` — per-app check harness
  (`scripts/typecheck-apps.mjs`) that runs every direct `apps/*`
  package's typecheck sequentially, streams stdout/stderr into per-app
  log files, continues past failures, and records each exit status in
  `summary.json`; missing scripts fail explicitly. `typecheck` scripts
  added to `apps/marketing/`, `apps/desktop/`, and `apps/mcp-servers/`;
  `apps/docs/` keeps `type-check` through an alias, and `apps/desktop/`
  gains a `tsconfig.json` covering main, preload, and electron-vite. New
  PR workflow `.github/workflows/apps-typecheck.yml` installs with a
  frozen lockfile and uploads complete per-app logs, including on
  failure; no deployment or secret access.
  - Proof: runner tests 4/4 — >2 MiB output preservation, continuation
    after compilation/launch failures, legacy script names, missing or
    empty app scope.
  - Boundary: the workflow parses but has not executed in GitHub Actions
    — the trigger run ended in `startup_failure` with zero jobs, so CI
    verification across all apps is still pending.
  - Evidence: `scripts/typecheck-apps.mjs`,
    `.github/workflows/apps-typecheck.yml` (merge commit `06b91df`).

## [2026-09-15] — KPI Signal Foundation

### Added

- **[SPINE-KPI]** Canonical KPI requirement, context coverage, data-quality,
  and canonical signal contracts in `packages/spine-schema/src/kpi-requirements.ts`.
  `ACCOUNT_KPI_REQUIREMENTS` declares the first five Account KPIs (renewal
  timing, usage trend, escalation exposure, payment risk, commitment completion).
- **[SPINE-KPI → SPINE-SIG]** Deterministic evaluator
  `packages/spine-schema/src/kpi-evaluator.ts`: coverage × quality gate,
  `evaluateKPI`, `buildDedupeKey`, `nextSignalLifecycle`.
- **[SPINE-SIG]** `SignalLifecycle` on `CanonicalKPISignal`:
  detected → active → acknowledged → in_progress → suppressed → resolved →
  expired → invalidated.
- **[SPINE-SIG → SPINE-WORK]** `SignalWorkLink` contract and
  `decideSignalWorkAction` policy in `kpi-requirements.ts`; signal→work
  decision is derived, never assumed.
- **[SPINE-SIG]** `KPIEvaluationRequested` trigger contract; Pipeline emits it
  post-canonical-write onto `SIGNAL_QUEUE`; signals worker consumes it for
  Account entities.
- **[SPINE-SIG → SPINE-WORK]** `applySignalWorkPolicy` in the signals worker —
  reads the chain before persisting, derives the honest transition
  (new/escalated/resolved/unchanged), writes Work via `POST /v1/spine/work`
  with deterministic `signal-work:{tenant}:{signal}:{template}` ids.
- **[SPINE-VERIFY]** `GET /v1/spine/signal/chain` — tenant-scoped chain read
  joining `kpi_signal_links` to current signal and linked Work state.
- **[SPINE-PROJ → SPINE-UI]** Account attention projection:
  `GET /api/v1/spine/accounts/:id/attention` DTO, web proxy route, and
  `AccountAttentionPanel` rendering condition → evidence → coverage/quality →
  lifecycle → linked Work → verification state.
- **[SPINE-DOC]** Physical-storage-authority ADR
  (`docs/canonical/adr/ADR-2026-09-15-01-physical-storage-authority.md`):
  the Business Context Spine is the canonical logical authority; physical
  placement is a deployment decision.
- **[SPINE-DOC]** Commit proof convention (`scripts/check-commit-proof.mjs`,
  `.githooks/commit-msg`) and retroactive audit
  (`scripts/audit-commit-proof.mjs`); founder origin story recorded at
  `docs/canonical/FOUNDER-ORIGIN-STORY-2026-09-15.md`.

### Fixed

- **[SPINE-SIG]** KPI signal identity is deterministic:
  `tenantId:entityRef:kpiId:definitionVersion`. Transient evaluation state was
  removed from the dedupe key; `signalId` defaults to the dedupe key so the
  Pipeline `ON CONFLICT (signal_id)` upsert is idempotent by construction.
- **[SPINE-SIG]** Resolution is update-only (`SignalCanonicalWriter.resolve`
  with `RETURNING`): a recovered condition cannot create a phantom "resolved"
  row, and re-resolving is a no-op.
- **[SPINE-SIG]** Resolution is caller-guarded: `mode: "resolve"` requires a
  trusted service-binding identity or an explicit
  `x-signal-resolver-role: reconciliation|admin_correction`; a shared service
  secret alone is insufficient.
- **[SPINE-SEC]** `linkSignalToWork` and `markChainVerified` are now
  tenant-scoped (`WHERE signal_id AND tenant_id`); chain updates can no longer
  cross tenants.
- **[SPINE-WORK]** Work upsert now persists `next_action`, `evidence_refs`,
  `metadata` on conflict so policy annotations (review-closure, basis-refresh)
  survive updates.
- **[SPINE-SIG]** `spine.kpi_signal_links` gains a tenant-first unique index
  `(tenant_id, signal_id)` — migration `096`.

### Why this matters

- A KPI signal now represents a continuing business condition, not an
  evaluation event — repeated evaluation updates one enduring record instead
  of duplicating alerts and Work.
- A user completing a task cannot falsely resolve the underlying KPI
  condition; only re-evaluated current evidence resolves it.
- Stale or unassessable evidence cannot be used to prove recovery.
- The Workbench shows the causal chain — condition, evidence, freshness,
  lifecycle, linked Work, verification — never a bare score.

### Proof

- `pnpm --filter @integratewise/spine-schema exec vitest run src/kpi-evaluator.test.ts` — 23/23 pass (gate matrix, dedupe stability, missing-input blocking, lifecycle transitions, work policy).
- `pnpm --filter ./services/pipeline exec vitest run src/canonical/` — 62/62 pass (writer upsert, update-only resolve, tenant-scoped chain).
- `pnpm --filter ./services/signals exec tsc --noEmit` — clean.
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean.
- `node scripts/check-architecture-boundaries.mjs --strict` — 22/22 pass.
- Negative coverage: stale "healthy" evidence does not resolve a signal;
  nonexistent signal id resolves nothing and inserts nothing; completing
  related Work does not close the condition.
- Commit-proof audit of 1965-commit history:
  `docs/canonical/commit-proof-audit-2026-09-15.{json,md}`.

### Boundary

- Context assembly is record-scoped: `assembleEntityKpiContext` reads only the
  Account's canonical record; related-entity assembly (cases, invoices, usage,
  commitments) is not yet wired — coverage is honestly narrower than a full
  Account health view.
- `freshness_check` and `reconciliation_completed` trigger producers are not
  yet emitting; the contract accepts them.
- The Account attention panel is live-wired to the DTO but not yet visually
  reviewed against the doctrine's render matrix.
- No deployment performed; runtime loop unproven in production.

### Related

- `docs/canonical/adr/ADR-2026-09-15-01-physical-storage-authority.md`
- `sql-migrations/096_kpi_signal_links_tenant_signal_unique.sql`
- `docs/canonical/commit-proof-audit-2026-09-15.md`

**Path:** `SPINE-CTX → SPINE-KPI → SPINE-SIG → SPINE-WORK → SPINE-UI`

**Status:** Implemented and tested; not yet exercised by live runtime traffic.
