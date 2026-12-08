# Enterprise frontend standard — Platform and Marketing

This standard defines what "enterprise standard" means for `apps/platform` and `apps/marketing`.
It is enforceable where possible; the design-coverage gate already runs in CI.

## 1. Screen inventory gate

- The design program is the 59-screen index in `docs/design/UX-PILOT-FINAL-PROMPT.md`, mirrored
  machine-readably in `docs/operations/ux-pilot-screen-index.json` and enforced by
  `check:design-coverage`. Current state: 57 screens have approved references and 2 need new
  references. See `docs/operations/ui-reconciliation-report.json` for current marker counts.
  Unified Inbox and Global Search are framed but still lack a routed Console destination.
- Every Console destination in `docs/operations/platform-acceptance-matrix.json` must have an
  approved UX Pilot frame, or be explicitly descoped with a recorded decision.
- `docs/operations/platform-design-backlog.json` is the authoritative design backlog (currently
  64 of 118 Console destinations remain). `pnpm run check:design-coverage` fails on drift, on a frame
  pointing at a non-existent page, or on a missing `data-uxpilot-frame` marker for an applied frame.
- A screen is "designed" only when an active frame names it. Frame status inside UX Pilot is not a
  substitute for this map.

## 2. Frame conformance

- An implemented frame carries `data-uxpilot-frame="<CODE>"` on its page root.
- Layout, hierarchy, terminology and empty/denied/degraded states follow the frame; data comes from
  the page's own contract, never from the frame's sample data.
- Where a design and a page contract differ, the contract decides behaviour and the frame decides
  presentation (existing repo rule).
- A registered marker is evidence of frame application in source, not visual parity, a signed-off
  composition, or an operational binding. The canonical tokens are in `docs/design/canonical-design-system.md`.

## 3. Component and state matrix (required per component)

Every component family must define and render each applicable state before it is called complete:

| State               | Requirement                                              |
| ------------------- | -------------------------------------------------------- |
| Loading             | skeleton or progress, never a blank frame                |
| Empty               | explains why there is nothing and the next action        |
| Denied              | states what authority is missing; never hides the reason |
| Degraded / stale    | names the owner-supplied state and when it was observed  |
| Error / unavailable | fail-closed message; no fabricated values                |
| Recovery / retry    | an explicit retry or recovery path                       |
| Success             | evidence-backed success, not assumed                     |
| Disabled / locked   | explains the boundary and how to request access          |

Tables, forms, dialogs, drawers, wizards, selectors, navigation, notifications and charts each need
their variant and state coverage documented in the design system before screen sign-off.

## 4. Accessibility and responsive acceptance

- WCAG 2.2 AA: contrast, focus order, visible focus, keyboard operation, labels, landmarks, live
  regions for async state, reduced motion.
- Responsive: phone, tablet and desktop for every scoped screen; data-dense tables define their
  mobile behaviour (scroll, stack or subset) explicitly.
- Automated checks (axe or equivalent) and manual keyboard review are recorded per screen tranche.

## 5. Data honesty rules

- No placeholder truth: mock/sample data never renders in a production screen.
- Every number, status and badge traces to an owner contract; missing evidence is a refusal.
- Availability vocabulary: `available | preview | planned | restricted | unsupported`, with
  `preview` as the ceiling until deployed external acceptance (see the marketing map).

## 6. Completion definition for the frontend

1. Design backlog for the scoped destinations reaches zero (or descoped by decision).
2. Every designed destination is implemented with its frame marker and state matrix.
3. Accessibility and responsive checks pass for the implemented tranches.
4. Marketing pages point only at implemented destinations with correct availability states.
5. `check:design-coverage`, `check:marketing-platform-map`, `check:platform-acceptance`,
   `check:internal-links`, `check:ui-reconciliation` and the app test suites are green.

Until then the frontend is `preview`, not enterprise-complete.
