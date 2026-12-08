# Enterprise frontend acceptance report — Marketing and Spine Platform

Date: 2026-12-08 · Branch: `feat/uxpilot-enterprise-frames` · Scope: `apps/marketing`, `apps/platform`.
Human Workbench and AI Workbench were not modified; their frames remain documented only.

## 1. Verdict

**Not enterprise-complete.** The approved routes are in place, but the programme remains
`preview`. Of 118 Console destinations, 64 still lack a mapped design. Of 59 programme screens,
22 have a reference but no registered application marker and 2 lack an approved reference.
The 35 screens with markers have not all been signed off for visual parity, interaction, or binding.

## 2. What was verified this cycle

| Check                          | Result                                                                                                                                       |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| UX Pilot references            | 57 approved programme references; Living Context & Memory and Continuity need distinct references. Two legacy references lack local sources. |
| Screen-to-frame reconciliation | 59 screens: 35 with registered markers, 22 framed-only, 2 missing approved references.                                                       |
| Design coverage                | 79 scoped + 23 external frames; 37 registered as applied; 54/118 Console destinations designed, 64 backlog.                                  |
| Binding acceptance             | 69 routes catalogued as bound and 49 unbound; no deployed verification inferred.                                                             |
| Internal links                 | 231 checked literal links in Platform, Marketing and Docs.                                                                                   |
| Screen registry                | `check:screen-registry` — OK, 1159 screens                                                                                                   |
| Platform tests                 | 180 files, 1,068 tests passed.                                                                                                               |
| Typecheck                      | Platform TypeScript passed.                                                                                                                  |
| Lint                           | 17/17 turbo tasks successful                                                                                                                 |
| Route states                   | Console `loading`, `error`, `not-found`, `global-error`; marketing `loading`, `error`                                                        |
| Browser proof                  | 2 Playwright tests passed with a local fixture; 16 captures and a clean desktop axe scan across the tranche.                                 |

## 3. Implemented in this cycle

- Developer tranche adopted in production React: `PLT-DEV-002` API Keys & Service Principals,
  `PLT-DEV-003` Webhooks & Deliveries, `PLT-DEV-004` Request Logs & Usage (logs + usage routes).
- Agentic/Pipelines/Organization tranche adopted: `PLT-CTX-003` Pipelines & Event Backbone,
  `PLT-AIH-001` Models & Routing (models + routing),
  `PLT-ORG-002` Members & One Access, `PLT-ORG-003` One Auth & Security, `PLT-ORG-004` Billing,
  Metering & Quotas (billing + entitlements + quotas), `PLT-ORG-005` Settings & Help
  (preferences + support, honest unbound states kept).
- Operations/Governance/Analytics tranche adopted: `PLT-GOV-003` Hermes Executions & Readback
  (own frame inside the Activity shell), `PLT-SVC-001` Service Management — Registry,
  `PLT-ANL-001` Platform Analytics, `PLT-USE-001` Tenant Usage & Metering Detail and
  `PLT-SFS-004` Canonical Entity Explorer and `OPS-DAT-001` Data Operations
  (recovery surface, honest unbound state kept).
- Canonical design-system decision recorded in `docs/design/canonical-design-system.md`.
- The seven approved routes and the API Playground remap are implemented. See
  [route evidence and binding gaps](../evidence/2026-12-08/platform-enterprise-ia.md). The
  Relationship & Lineage, Tools Management, and Application Details boundaries are preserved.
- Machine-readable reconciliation report: `docs/operations/ui-reconciliation-report.json` and its
  gate `scripts/validate/check-ui-reconciliation.mjs`.
- Enterprise route states, link integrity gate, navigation catalogue completion and the 28-frame
  program record from the same branch (commits `0f4d80752` … `6b5f58c85`, `b396a9aa6`, `aba7dbabc`,
  `5498f71af`).

## 4. Defects and deficiencies

### P1 — blocks enterprise sign-off

1. **Coverage is partial.** 64/118 Console destinations remain in the design backlog. The
   applied markers do not prove that every subview, variant or action is complete.
2. **Missing programme references.** The route decisions are implemented. Screen 14 and Screen
   19 need new references. Screen 44 still needs the Service Management detail subview. Other
   screen-specific blockers are in `docs/operations/ui-reconciliation-report.json`.
3. **Unbound functionality.** Object access, bundle and projection inventories, evaluations,
   prompt persistence, client registration and complete evidence exports remain unavailable.
   These were not promoted to bound based on a rendered state or a fixture test.
4. **Two frames have no local source.** `Memory Stores` (`KhfWWAUxoMteAZSZ4iRA`) and
   `Usage and Health` (`7cKTnejXy0WQwGQybdk2`) exist and are completed in UX Pilot, but no exported
   HTML is stored in the repository. Marked `sourceGap` in the reconciliation report.

### P2 — enterprise quality gaps

4. **Visual parity not signed off.** Sixteen local screenshots exist for this tranche. They are
   not compared against approved references and are not a visual regression baseline.
5. **Accessibility is scoped.** Desktop axe passed on eight authenticated fixture URLs. Mobile
   overflow and one keyboard focus path passed. Full mobile accessibility and keyboard flow
   acceptance are still open.
6. **Per-component state matrices are not complete.** Route-level states exist; table, form, dialog,
   wizard and chart variant/state coverage is not documented per family.
7. **Token migration remains incomplete.** Canonical primary is `#0070F2`. Platform enterprise
   already uses it; remaining Marketing overrides and raw accents need migration and contrast checks.
8. **Page metadata is incomplete.** The new routes have individual titles; older routes still
   need a metadata sweep.
9. **Density and palette drift.** 144 tiny-text utility usages (`9–11px`) and 35 arbitrary hex
   values exist in platform components; frames use 9–10px labels that are not admissible in product.

### P3 — hygiene

10. `packages/ui` lint reports 185 warnings (no errors).
11. The design-system distribution verifier (`design-system:verify`) requires an output directory
    and fails when invoked without one; it is not currently a usable gate.

## 5. Acceptance criteria status

| Criterion (standard §6)                                                               | Status                                                                           |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Design backlog reaches zero                                                           | No: 64 destinations remain.                                                      |
| Every designed destination implemented with frame marker and state matrix             | Partial: 35/59 screens marked; full composition and component states incomplete. |
| Accessibility and responsive checks pass for implemented tranches                     | Local route tranche passed; full programme not validated.                        |
| Marketing points only at implemented destinations with correct availability           | Pass — `check:marketing-platform-map`                                            |
| Design coverage, marketing map, platform acceptance, internal links, app suites green | Pass — all named gates executed                                                  |

## 6. Reproduction

```bash
node scripts/validate/check-ui-reconciliation.mjs --write   # regenerate the report
pnpm run check:ui-reconciliation
pnpm run check:design-coverage
pnpm run check:internal-links
pnpm run check:screen-registry
pnpm --filter @spineworkspace/platform test
```

Playwright local route and axe proof (run from the repository root):

```bash
pnpm exec playwright test --config tests/playwright/platform-enterprise.config.ts
```

## 7. Next cycle (ordered)

1. Review the Living Context & Memory and Continuity & Checkpoints candidates listed in
   `docs/design/ux-pilot-program-decisions.md`. Keep them out of approved coverage until signed off.
2. Finish Platform subviews and the state and binding inventories without adding owner APIs.
3. Apply the canonical semantic primary across Marketing and verify contrast.
4. Compare rendered screens to approved frames and expand keyboard, responsive and visual regression coverage.
5. Verify deployed workflows separately, only through the approved release path.
