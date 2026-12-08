# Enterprise frontend acceptance report — Marketing and Spine Platform

Date: 2026-12-08 · Branch: `feat/uxpilot-enterprise-frames` · Scope: `apps/marketing`, `apps/platform`.
Human Workbench and AI Workbench were not modified; their frames remain documented only.

## 1. Verdict

**Not enterprise-complete.** The frontend is structurally coherent and honestly wired, but it is
still `preview` by the definition in `docs/design/enterprise-frontend-standard.md` §6: 63 of 112
Console destinations remain in the design backlog and 22 of the 59 programme screens have no
production frame application yet. This report is evidence of state, not a completion claim.

## 2. What was verified this cycle

| Check                                          | Result                                                                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| UX Pilot master page (MCP)                     | 123 designs; 59/59 programme screens have an approved frame; 2 legacy frames re-read live (`Memory Stores`, `Usage and Health`)    |
| Screen ↔ frame ↔ route ↔ marker reconciliation | `check:ui-reconciliation` — 59 screens, 35 applied, 22 framed-only, 0 missing; source gaps 2                                       |
| Design coverage                                | `check:design-coverage` — 79 scoped + 23 external frames; 36 applied in code; 49/112 destinations designed, 43 applied; 63 backlog |
| Internal links                                 | `check:internal-links` — 205 links resolve across platform, marketing, admin, agentic-home, spine-fabric, docs                     |
| Screen registry                                | `check:screen-registry` — OK, 1159 screens                                                                                         |
| Platform tests                                 | 178 files, 1058 tests passed                                                                                                       |
| Typechecks                                     | `apps/platform`, `apps/marketing`, `apps/docs` — clean                                                                             |
| Lint                                           | 17/17 turbo tasks successful                                                                                                       |
| Route states                                   | Console `loading`, `error`, `not-found`, `global-error`; marketing `loading`, `error`                                              |

## 3. Implemented in this cycle

- Developer tranche adopted in production React: `PLT-DEV-002` API Keys & Service Principals,
  `PLT-DEV-003` Webhooks & Deliveries, `PLT-DEV-004` Request Logs & Usage (logs + usage routes).
- Agentic/Pipelines/Organization tranche adopted: `PLT-CTX-003` Pipelines & Event Backbone,
  `PLT-AIH-001` Models & Routing (models + routing), `PLT-AIH-002` Playground & Evaluations,
  `PLT-ORG-002` Members & One Access, `PLT-ORG-003` One Auth & Security, `PLT-ORG-004` Billing,
  Metering & Quotas (billing + entitlements + quotas), `PLT-ORG-005` Settings & Help
  (preferences + support, honest unbound states kept).
- Operations/Governance/Analytics tranche adopted: `PLT-GOV-003` Hermes Executions & Readback
  (own frame inside the Activity shell), `PLT-SVC-001` Service Management — Registry,
  `PLT-ANL-001` Platform Analytics, `PLT-USE-001` Tenant Usage & Metering Detail and
  `PLT-SFS-004` Canonical Entity Explorer and `OPS-DAT-001` Data Operations
  (recovery surface, honest unbound state kept).
- Canonical design-system decision recorded in `docs/design/canonical-design-system.md`.
- Machine-readable reconciliation report: `docs/operations/ui-reconciliation-report.json` and its
  gate `scripts/validate/check-ui-reconciliation.mjs`.
- Enterprise route states, link integrity gate, navigation catalogue completion and the 28-frame
  program record from the same branch (commits `0f4d80752` … `6b5f58c85`, `b396a9aa6`, `aba7dbabc`,
  `5498f71af`).

## 4. Defects and deficiencies

### P1 — blocks enterprise sign-off

1. **Coverage is partial.** 35/59 programme screens applied; 22 framed-only. 63/112 Console
   destinations remain design backlog (`docs/operations/platform-design-backlog.json`).
2. **Programme conflicts needing a decision (7).** Context screens 14/17/18/19 (frame/subview mapping),
   `PLT-AIH-003` (25), `PLT-DEV-001` (32), `PLT-APP-001` (46) and `PLT-EVD-001` (56). Screen 44 is a
   subview of an already-applied route; screens 2/15/31 are governed by founder or source-gap
   decisions; 13 screens are outside platform scope (workspace/operator/no route). The full
   per-screen blocker is in `docs/operations/ui-reconciliation-report.json`.
3. **Original mapping note.** `PLT-DEV-001` maps Screen 32 "API Playground" to
   `/developers` (the API reference hub) while `/developers/playground` is the real playground
   (Screen 24, now `PLT-AIH-002`); `PLT-AIH-003` maps "Prompts & Tools" to `/agents/registry`,
   which is the agent registry, not prompts. Both remain unapplied rather than mislabeled.
4. **Two frames have no local source.** `Memory Stores` (`KhfWWAUxoMteAZSZ4iRA`) and
   `Usage and Health` (`7cKTnejXy0WQwGQybdk2`) exist and are completed in UX Pilot, but no exported
   HTML is stored in the repository. Marked `sourceGap` in the reconciliation report.

### P2 — enterprise quality gaps

4. **No rendered screenshot comparison executed in this session.** Playwright local-proof
   infrastructure exists (`tests/playwright/platform-console.config.ts`, suite 15) but was not run;
   no visual regression baseline exists for the 59 screens.
5. **No accessibility execution recorded.** axe/keyboard/responsive passes were not run this cycle.
   Route-level landmarks, skip-link, focus-visible styles and reduced-motion skeletons are present.
6. **Per-component state matrices are not complete.** Route-level states exist; table, form, dialog,
   wizard and chart variant/state coverage is not documented per family.
7. **Three visual appearances remain unreconciled at product level:** enterprise `#0070F2` /
   IBM Plex, founder workspace `#0176D3` / Inter, and UX Pilot indigo `#4F46E5`. Canonical mapping
   is recorded; the product decision is still open (`canonical-design-system.md` §8).
8. **Page metadata is incomplete.** 68 `apps/platform` pages still rely on the root title; the 11
   primary module pages now carry page-level titles.
9. **Density and palette drift.** 144 tiny-text utility usages (`9–11px`) and 35 arbitrary hex
   values exist in platform components; frames use 9–10px labels that are not admissible in product.

### P3 — hygiene

10. `packages/ui` lint reports 185 warnings (no errors).
11. The design-system distribution verifier (`design-system:verify`) requires an output directory
    and fails when invoked without one; it is not currently a usable gate.

## 5. Acceptance criteria status

| Criterion (standard §6)                                                               | Status                                                                               |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Design backlog reaches zero                                                           | No — 63 destinations remain                                                          |
| Every designed destination implemented with frame marker and state matrix             | Partial — 18/59 screens applied; markers enforced; component state matrix incomplete |
| Accessibility and responsive checks pass for implemented tranches                     | Not run                                                                              |
| Marketing points only at implemented destinations with correct availability           | Pass — `check:marketing-platform-map`                                                |
| Design coverage, marketing map, platform acceptance, internal links, app suites green | Pass — all named gates executed                                                      |

## 6. Reproduction

```bash
node scripts/validate/check-ui-reconciliation.mjs --write   # regenerate the report
pnpm run check:ui-reconciliation
pnpm run check:design-coverage
pnpm run check:internal-links
pnpm run check:screen-registry
pnpm --filter @spineworkspace/platform test
```

Playwright local proof (when a display and the mock gateway are available):

```bash
pnpm exec playwright test --config tests/playwright/platform-console.config.ts tests/playwright/suites/15-platform-console-local-proofs.ui.ts
```

## 7. Next cycle (ordered)

1. Resolve `PLT-DEV-001` destination and the three visual decisions.
2. Apply the remaining framable screens; the reconciliation report now names the blocker for each of the 22 (programme decision vs outside platform scope)., starting with Context/Fabric and
   Pipelines; keep the marker + state discipline.
3. Export the two UX Pilot-only sources and remove the source gaps.
4. Run suite 15 to capture rendered screenshots; diff each against its approved frame.
5. Add axe + keyboard + responsive acceptance per tranche and record it here.
6. Finish the per-component state matrix and page metadata pass; retire frame-only tiny text and
   arbitrary hex from product components.
