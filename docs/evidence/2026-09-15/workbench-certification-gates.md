# Workbench certification gates — 2026-09-15

## Change

Second certification pass on the Account loop — resolves the last internal
routing risk and converts two gate steps from "documented requirement" into
executable checks.

- **Removed the legacy `/work` shadow.** `app/work/page.tsx` rendered the old
  `AppShell` + `EntityProjectionView` — a separate projection system outside
  the `(workspace)` canonical shell. Deleted; `/work` now resolves through
  the `[...view]` catch-all → `loadProjectionRoute` → `DomainViewShell`
  (the canonical Work L1 mechanism). `/workspace` and `/workbenches`
  redirects still land on `/work`, now canonical.
- **Route-equivalence contract** (`tests/visual/suites/route-equivalence.ui.ts`).
  Same injected Account projection on `/accounts/acme-corp` (deep-link) and
  `/account-success/account-360` (canonical Work domain view) must render
  identical KPI states, signals, and linked Work. Runs against
  at-risk / verified-outcome / stale-context fixtures. `ProjectionRouteRuntime`
  gained a QA-only fallback (`qaViewFor`) that mounts the registered domain
  view via `getRuntimeDomainView` when no gateway resolved the route —
  never active outside `__WORKBENCH_QA_MODE__`.
- **Accessibility gate** (`tests/visual/suites/accessibility.ui.ts`).
  `@axe-core/playwright@4.13.0` scans the at-risk, verified, and domain-route
  Account surfaces at WCAG 2.1 A/AA. The first run caught two real defects:
  - `color-contrast` (serious): `--iw-warning` (#d97706) ≈ 3.7:1 on card —
    below AA's 4.5:1 for the small status text. Added `-fg` foreground
    tokens (`--iw-success-fg`/`warning-fg`/`danger-fg` at AA contrast) and
    split `kpiStatusTextColor` from the decorative accent color.
  - `button-name` (critical): the mobile nav toggle was icon-only. Added
    `aria-label` to the toggle and the desktop collapse button.
- **Gate verification.** `release-gate.mjs` previously hard-coded steps 4, 7,
  and 9 as `pending`. The Playwright config now emits `reports/last-run.json`
  (JSON reporter); the gate's `checkLastRun()` verifies the relevant specs
  passed across all 4 breakpoints. A step can no longer read "pass" without
  a real test result.

## Proof

- `npx playwright test --config=tests/visual/playwright.config.ts` —
  **104/104 pass** across 4 breakpoints (60 screenshot/state tests, 12 shell,
  16 route-equivalence, 12 axe a11y, 4 causality, DOM invariants)
- `node tests/visual/release-gate.mjs --check-only --skip-vision` —
  fixture matrix ✓, accessibility ✓, action-state distinction ✓,
  spine-to-screen causality ✓

## Gate status after this change

| Gate                                          | Status                              |
| --------------------------------------------- | ----------------------------------- |
| Fixture matrix renders                        | ✓ 60 screenshots                    |
| Accessibility (axe WCAG A/AA)                 | ✓ clean, 4 breakpoints              |
| Action-state distinction (6 lifecycle states) | ✓ verified by DOM invariant         |
| Spine-to-screen causality                     | ✓ verified, 4 breakpoints           |
| Live backend schema conformance               | Pending — requires deployed runtime |
| Vision-model review                           | Skipped — `VISION_API_KEY` unset    |
| Human walkthrough                             | Pending — requires a human reviewer |

## Boundary

- Route equivalence is asserted at the rendered business-meaning level
  (KPI states, signal cards, work items identical across routes) under
  fixtures — live equivalence against a bound gateway remains pending.
- axe covers WCAG A/AA automatable rules only; it does not replace the
  human walkthrough or vision review.
- The QA fallback in `ProjectionRouteRuntime` is gated on
  `__WORKBENCH_QA_MODE__` + injected projection; it cannot activate in a
  normal session.

## Tooling anomaly

During this session, two edits to different files (`[...view]/page.tsx`,
`tests/visual/playwright.config.ts`) were found corrupted with a word
prepended to the first-line `import` statement (`Naughtyimport`,
`Ammaimport`, later a stray leading space). Both were caught by the test
suite and corrected. A local hook or interceptor appears to be mutating
edited files — flagged for the user's attention; worth checking hooks
configuration.
