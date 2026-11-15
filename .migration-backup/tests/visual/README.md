# SpineWorkspace Visual QA — Vision-Enabled UI Release Gate

Vision models are a **formal part of the UI design and QA workflow**, not an
occasional helper. For SpineWorkspace, the UI is the product surface, so visual
inspection is a release gate alongside typechecks, API contracts, and backend
tests.

Vision models can dramatically improve UI quality; they cannot guarantee
"perfect UI" by themselves. They are used in a disciplined loop with design-system
rules, live browser screenshots, accessibility checks, and real user walkthroughs.

## The UI quality loop

```
Spine projection contract
  → UI implementation
  → render real and fixture states
  → capture screenshots at target breakpoints
  → vision-model critique
  → fix visual / interaction issues
  → automated accessibility + visual regression checks
  → human review
  → release
```

## Structure

```
tests/visual/
├── playwright.config.ts            # Visual QA Playwright config (4 breakpoints)
├── screenshot-matrix.ts             # Breakpoint × state × region capture plan
├── fixtures/
│   └── account-states.ts            # 11 Account state fixtures (AccountMaster-shaped)
├── prompts/
│   └── workbench-vision-review.md    # Structured vision review prompt (10 doctrine questions)
├── runners/
│   └── vision-reviewer.ts            # Model-agnostic OpenAI-compatible vision API caller
├── suites/
│   └── visual-contract.ui.ts         # Playwright: DOM invariants + screenshot capture
├── release-gate.mjs                 # The full release gate
├── screenshots/                     # Captured screenshots (gitignored artifacts)
├── reviews/                         # Vision review JSON + manifest
└── reports/                         # Release gate reports
```

The **Workbench Visual Contract** type lives in
`packages/contracts/src/projections/visual-contract.ts` alongside
`SharedWorkbenchProjection` and is re-exported from `@spineworkspace/contracts`.

## Running

### 1. Capture screenshots (Playwright visual suite)

```bash
npx playwright test --config=tests/visual/playwright.config.ts
```

Captures full-page screenshots at desktop (1440×900), laptop (1280×800),
tablet (1024×768), and mobile (390×844) for every Workbench surface and all 11
Account states.

### 2. Run vision review

```bash
# Set credentials for the vision model (OpenAI-compatible)
export VISION_API_KEY=sk-...
export VISION_MODEL=gpt-4.1  # default

# Review all captured screenshots
npx tsx tests/visual/runners/vision-reviewer.ts \
  --screenshots tests/visual/screenshots \
  --out tests/visual/reviews
```

Without `VISION_API_KEY`, the runner operates in dry-run mode (no API calls,
emits placeholder reviews). The runner writes one JSON review per screenshot
plus a `manifest.json` summary. Exit code 2 if any blocking issues are found.

### 3. Full release gate

```bash
node tests/visual/release-gate.mjs              # full gate
node tests/visual/release-gate.mjs --skip-vision  # skip vision API
node tests/visual/release-gate.mjs --check-only    # read existing artifacts
node tests/visual/release-gate.mjs --human-walkthrough  # emit walkthrough template
```

The gate checks:

1. Projection contract tests pass
2. Component tests pass
3. Fixture matrix renders (screenshots captured)
4. Accessibility checks (documented requirement)
5. Vision review has no unresolved blocking issue
6. Human walkthrough (5-minute task)

## The 10 SpineWorkspace doctrine questions

Every main Workbench screen is reviewed against:

1. Can a user identify what needs attention within five seconds?
2. Can they see why it matters?
3. Can they see whether the information is current, partial, restricted, or stale?
4. Can they find the evidence behind the recommendation?
5. Can they identify the owner and current Work?
6. Can they understand what action is available or awaiting approval?
7. Can they tell whether an outcome is proposed, executing, acknowledged,
   verified, or unresolved?
8. Does Twin feel integrated into the work — or like a generic chat sidebar?
9. Does the screen feel like an operational work surface, not a dashboard?
10. Is the left navigation stable while the central content adapts?

## The screenshot matrix (Account vertical slice)

11 states × 4 breakpoints = 44 full-page screenshots, plus region crops:

| State                         | What it tests                            |
| ----------------------------- | ---------------------------------------- |
| account-healthy               | Good standing, improving trend           |
| account-at-risk               | Declining health, high renewal risk      |
| account-partial-context       | Some sources missing — coverage gap      |
| account-stale-context         | Data is stale — freshness warning        |
| account-restricted-finance    | User lacks permission for financial data |
| account-source-degraded       | A connected source is degraded           |
| account-awaiting-approval     | Prepared action pending human approval   |
| account-executing-action      | Approved action currently executing      |
| account-provider-acknowledged | Action acknowledged by provider          |
| account-verified-outcome      | Action completed and outcome verified    |
| account-indeterminate-outcome | Action completed but outcome unverified  |

## Multiple visual reviewers

Do not rely on one model. Use a design-review ensemble:

| Reviewer                 | Primary job                                               |
| ------------------------ | --------------------------------------------------------- |
| Vision design critic     | Hierarchy, density, spacing, alignment                    |
| UX/workflow critic       | Can a user understand what matters and what to do next?   |
| Accessibility critic     | Contrast, focus, labels, state communication              |
| Product-doctrine critic  | Does the screen reflect SpineWorkspace principles?        |
| Responsive-layout critic | Desktop, tablet, mobile behavior                          |
| Data-state critic        | Loading, empty, restricted, stale, degraded, error states |

The vision reviewer returns structured JSON, not vague feedback. Every issue
names the exact UI region, the concrete problem, why it matters, and a specific
recommended fix.

## Fixture injection

The Playwright suite injects `window.__WORKBENCH_PROJECTION__` (a complete,
schema-valid `WorkbenchProjection` from `fixtures/account-projections.ts`) and
`window.__WORKBENCH_QA_MODE__` before navigation. The screen renders only the
injected DTO — no API calls, no entity hooks — so every fixture state is
deterministic.

## Render paths — one DTO, one mapper

Account 360 renders from the browser-safe `WorkbenchProjection` contract
(`packages/contracts/src/projections/workbench-projection.ts`). The single
canonical derivation from the internal `SharedWorkbench` is
`mapToWorkbenchProjection` in `@spineworkspace/projection-engine`. Both render
paths use it:

- **Work route (production)** — `/<domain>/account-360` resolves via
  `[...view]` → `loadProjectionRoute` → `DomainViewShell` →
  `ProjectionDataProvider`. The registered `account-360` domain view
  (`l1/account-success/views/account-360-view.tsx`) reads the authorized
  `payload.workbench` via `useProjectionPayload()`, runs
  `mapToWorkbenchProjection`, and renders `Account360View`. QA mode short-circuits
  to the injected `__WORKBENCH_PROJECTION__`.
- **Entity deep-link / QA reference** — `/accounts/:accountId` renders
  `Account360View` from the injected fixture, or in live mode fetches
  `/api/workbench-projection`, which resolves the authorized SharedWorkbench
  server-side and returns only the compiled DTO.

The browser never receives the internal `SharedWorkbench` — only the
versioned `WorkbenchProjection`.

## Model configuration

The vision reviewer is model-agnostic via an OpenAI-compatible endpoint:

| Env var               | Default                     | Purpose                    |
| --------------------- | --------------------------- | -------------------------- |
| `VISION_API_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible base URL |
| `VISION_API_KEY`      | (none)                      | API key; dry-run if unset  |
| `VISION_MODEL`        | `gpt-4.1`                   | Model name                 |

Use the strongest available multimodal model for final design review; run
cheaper models for frequent CI feedback.

## Known test-runtime risk — cold-server parallel-load flake

The visual suite can transiently fail when five parallel workers start
against a cold dev server and route/module compilation races test execution.

- **Observed (2026-09-15):** two causality specs failed during a full
  parallel run on a cold server; all four causality projects passed in
  isolation; a subsequent complete matrix passed 104/104.
- **Disposition:** non-blocking while the full matrix passes, but tracked as
  a test-infrastructure reliability risk — a flake is not "fixed" because an
  isolated rerun passes.

**Mitigations to evaluate:**

- Explicit dev-server readiness + warmup phase before worker fan-out
- Pre-hit the critical visual routes (shell surfaces, `/accounts/:id`,
  `/account-success/account-360`) to precompile before the matrix begins
- Limit parallelism during cold start, then restore configured concurrency
- Retry only clearly classified transient startup failures — never assertion
  failures
