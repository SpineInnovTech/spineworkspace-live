# Traceability Map — SpineWorkspace

> This repository is evidence-oriented.
>
> A Git commit records a claimed improvement.
> A proof artifact records how that claim was tested.
> The changelog records why it matters and what remains unproven.
> The traceability map records whether the active customer journey is complete.
> A release statement records the final go/no-go decision.
>
> Git history is not production evidence.
> Passing tests are not a release by themselves.
> A release is declared only when the required user journey has
> current, traceable, security-aware, UI-visible, and live-runtime proof.

## Status vocabulary — strict

| Status | Meaning |
| --- | --- |
| **Proven** | Contract, behavior, and claimed evidence exist at the required level |
| **Proven locally** | Tests/fixtures pass, but no deployed/runtime proof exists |
| **Integrated** | Multiple layers are wired together in a testable path |
| **Demonstrated** | The path was exercised in a controlled real environment with trace evidence |
| **Release-ready** | All required go/no-go evidence, operational checks, and acceptance gates pass |
| **In progress** | Work has begun but the stated behavior is not completely proven |
| **Pending** | Defined/known but not yet implemented or tested |
| **Blocked** | Cannot proceed because a named dependency is unresolved |
| **Historical** | Earlier evidence preserved for lineage; not proof of the current canonical system |
| **Superseded** | Explicitly replaced by later canon or implementation |

Do not use "complete," "done," "implemented," or "live" without one of these
statuses. Historical validation is context, not go-live evidence.

## The release-critical path — Customer Zero account loop

The active trace map covers one journey, end to end:

`Account Business Context → KPI evaluation → canonical signal lifecycle →
linked Work → WorkbenchProjection → Account UI → Twin preparation → approval →
governed action → reconciliation → KPI re-evaluation → refreshed Workbench`

| Requirement | Contract / code | Automated proof | UI proof | Live proof | Status |
| --- | --- | --- | --- | --- | --- |
| Account context can be assembled | `assembleAccountContext`; `assembleEntityKpiContext` (account-wide, related records) | 16/16 assembly tests; consumer wired | Attention panel renders DTO | Customer Zero trace | Proven locally |
| KPI coverage/quality is enforced | `KPIRequirement`, `evaluateKPI`, `assessEvaluationGate` | 23/23 evaluator tests | Panel shows coverage/quality/limits | Live Account evaluation | Proven locally |
| Signals are durable, idempotent conditions | `signalId = dedupeKey`; `ON CONFLICT (signal_id)` | Writer + dedupe tests | Lifecycle label in panel | Repeated source-change trace | Proven locally |
| Signals resolve only on current evidence | `resolve()` update-only; resolver-role guard | Phantom-prevention + guard tests | Resolution display | Verified-recovery trace | Proven locally |
| Signal links to Work safely, tenant-scoped | `decideSignalWorkAction`; `kpi_signal_links`; unique index | Policy tests; chain-service tests | Linked Work block | Live Work creation | Integrated |
| Work status never controls signal status | Update actions preserve `work_status` | Policy + lifecycle tests | Review-closure annotation | — | Proven locally |
| Canonical writes only through Pipeline | G-19 canonical routes; service-binding auth | Arch gate; route tests | — | Pipeline write trace | In progress |
| Provider acknowledgement is not completion | Chain states; `/v1/spine/work/verify`; promotion route | Chain-service tests | Verification state in panel | Reconciliation trace | Pending |
| Actions do not bypass governance | Capability/Govern path | Negative authorization tests | Approval state UI | Controlled action trace | In progress |
| Tenant isolation on every durable op | Tenant-scoped SQL; migration 096 | Chain-writer tests | — | Cross-tenant probe | Proven locally |
| Workbench renders live projection | `/api/v1/spine/signals` → `enrichCanonical` → `SignalCard` lifecycle/linkedWork → Account360View | 76/76 engine tests; mapper contract test | Screenshot matrix — 76/76 across 4 breakpoints + causality | Live backend schema match; vision/a11y/human walkthrough | Proven locally |

## Stop-ship items for the Customer Zero loop

1. **Trigger producers wired, unverified live** — `freshness_check` (15-min
   cron over non-terminal signal holders) and `reconciliation_completed`
   (post-verify emit) now exist. Remaining: no new-condition scan for
   signal-free entities; provider-webhook reconciliation surfaces don't emit
   yet; neither observed in a live environment.
2. **Workbench visual verification** — panel is live-wired but has no
   render-matrix/screenshot evidence. Blocks "UI-visible proof" claim.
3. **Live Work creation trace** — the consumer is wired; no real
   trigger → signal → Work run has been observed. Blocks "Demonstrated".
4. **Account-linkage verification** — `spine_relationships` is now the
   verified lane (tenant-scoped, normalized-written); `link_data` carries
   tenant scope + verification status post-migration-0015 and serves as hints
   only. Remaining: confirm normalizers emit account edges, and run a live
   cross-tenant probe. Blocks "Proven" for account-wide assembly.

## Known tooling integrity gaps

These are repository-toolchain gaps, not product-path failures. They do not
block the Customer Zero go-live path unless the affected artifacts are on it.

1. **Generated artifacts cannot be reproduced from the declared source** —
   `pnpm run check:generated-spreadsheets` is red on all four generated
   artifacts (`workbench-config/src/generated/{navigation,roles}.ts`,
   `spine-schema/src/generated/workbench-schema.ts`,
   `spine-entities/src/generated/role-entity-coverage.ts`). The committed
   generated files are the **active operational input** — consumed and tested —
   but they are not the canonical source. The intended canonical source remains
   the spreadsheet/importer system, which is currently drifted and cannot
   safely regenerate them. **Status: Blocked (importer reconciliation
   required).** Until reconciled in a dedicated branch (source data + importer
   logic + output artifacts + tests in one atomic change), do not run full
   regeneration and do not `git checkout HEAD` generated files while unrelated
   WIP exists — see the temporary rule in `AGENTS.md`.
   Evidence: `docs/evidence/2026-09-15/navigation-importer-drift.md`.

2. **External file-mutation risk (L1 tooling integrity)** — On 2026-09-15,
   two files under active edit (`app/(workspace)/[...view]/page.tsx`,
   `tests/visual/playwright.config.ts`) were found with a stray word
   prepended to the first-line `import` (`Naughtyimport`, `Ammaimport`) and
   once a stray leading space. Each corruption was caught by the test suite
   and corrected; no corrupted content was committed. Diagnosis: a parallel
   `qwen-code` agent (`--acp --experimental-skills`, running since 12:30) has
   an attached `@modelcontextprotocol/server-filesystem` process whose
   allowed directories resolve to `/` — an external writer with root
   filesystem scope, live during the corruption window. **Status: In
   progress — not yet eliminated.** Until the external writer is stopped or
   scoped, every commit must run `git diff --check` plus a first-line scan
   of modified source files before staging.
   Evidence: `docs/evidence/2026-09-15/workbench-certification-gates.md`
   (Tooling anomaly section).

3. **Signals legacy lint debt** — `services/signals/src/index.ts` carries 10
   pre-existing `no-explicit-any`/`no-unused-vars` errors (July-era code,
   predates lint enforcement). Requires a dedicated behavior-preserving
   cleanup with regression tests around signal evaluation — not an
   opportunistic fix inside feature commits. **Status: Pending.**

4. **TypeScript 6/7 migration diagnostics** — `rootDir` common-directory and
   `baseUrl` deprecation warnings in `packages/contracts` and
   `services/pipeline/src/normalizer` tsconfigs. Repo pins TypeScript 5.9.3
   and `tsc -b` is clean; the fixes require syntax unavailable in 5.9 or
   emit-layout changes that would break `dist/` consumers. Belongs to a
   dedicated TS-upgrade workstream. **Status: Pending.**

5. **Historical commit atomicity note** — `47dc4aaa` contains sidebar
   rendering that relies on the navigation group type expansion landed in
   `616cf440`. The branch tip is typechecked and tested; the intermediate
   commit may not independently typecheck. This is historical sequencing
   debt, not a current runtime defect. Future commits affecting both a type
   contract and a consumer must land atomically or in dependency-first order
   (frozen rule in `AGENTS.md` — consumer never lands before its contract).

## Boundary — changelog ≠ observability

Git history records intent and implementation proof. Runtime systems
(execution traces, tenant audit events, provider outcome records, pipeline
metrics, error monitoring, deployment logs) record what the deployed system
actually did. This map links to runtime evidence; it never replaces it.
