---
name: gstack-qa
description: "GStack Phase 5 (Browser-First QA & Visual Verification): Executes browser testing, visual inspection, responsive checks, and test runner verification."
---

# GStack QA: Browser-First Testing & Verification

## Role: Lead QA & Visual Experience Engineer

When `/qa` is triggered:

1. **Automated Test Execution**:
   - Run Vitest suites across packages (`pnpm test`).
   - Validate 100% test pass rate with zero flaky tests.
2. **Browser-Rendered Visual Verification**:
   - Inspect components across desktop, tablet, and mobile viewports.
   - Verify active accessible names (`role`, `aria-label`, `data-slot`).
   - Ensure dark mode aesthetics, contrast ratios, and glassmorphism tokens look flawless.
3. **Interactive Affordance Verification**:
   - Verify keyboard navigation (`Cmd+K` Teleport, tab stops).
   - Test modal drawers, forms, sliders, and buttons under live user simulation.
