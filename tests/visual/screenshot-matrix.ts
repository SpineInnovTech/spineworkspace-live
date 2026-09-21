/**
 * Screenshot Matrix — the canonical capture plan for Workbench visual QA.
 *
 * For each Account state × breakpoint × region, a screenshot is captured and
 * made available for vision-model review. Vision models are more accurate with
 * focused, high-resolution screenshots than with crowded full-page images, so
 * region crops are captured in addition to full-page shots.
 */

export interface ScreenshotBreakpoint {
  name: string;
  width: number;
  height: number;
}

export const BREAKPOINTS: readonly ScreenshotBreakpoint[] = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "tablet", width: 1024, height: 768 },
  { name: "mobile", width: 390, height: 844 },
] as const;

/**
 * The Workbench surfaces that must be captured. Each surface maps to a route
 * in the web app. The Account states use fixture injection (see fixtures/).
 */
export interface SurfaceCaptureTarget {
  surface: string;
  /** Route path relative to baseURL. */
  route: string;
  /** Whether this surface uses fixture injection (Account states). */
  fixtureState?: string;
  /** Regions to crop and review individually. */
  regions: string[];
}

export const ACCOUNT_REGIONS = [
  "full-page",
  "kpi-strip",
  "signal-work-section",
  "twin-panel",
  "approval-modal-drawer",
  "evidence-drill-down",
  "action-outcome-timeline",
] as const;

export const ACCOUNT_STATES = [
  "account-healthy",
  "account-at-risk",
  "account-partial-context",
  "account-stale-context",
  "account-restricted-finance",
  "account-source-degraded",
  "account-awaiting-approval",
  "account-executing-action",
  "account-provider-acknowledged",
  "account-verified-outcome",
  "account-indeterminate-outcome",
] as const;

/**
 * The full capture matrix: every Account state at every breakpoint.
 * Produces 11 states × 4 breakpoints = 44 full-page screenshots,
 * plus region crops per the SCREENSHOT_REGIONS contract.
 */
export function buildCaptureMatrix(): SurfaceCaptureTarget[] {
  return ACCOUNT_STATES.map((state) => ({
    surface: state,
    route: "/workspace/work/account-health",
    fixtureState: state,
    regions: [...ACCOUNT_REGIONS],
  }));
}

/**
 * The shell surfaces (non-fixture) that must also pass visual QA.
 */
export const SHELL_SURFACES: SurfaceCaptureTarget[] = [
  { surface: "home", route: "/workspace/home", regions: ["full-page"] },
  { surface: "my-work", route: "/workspace/my-work", regions: ["full-page"] },
  { surface: "work-queue", route: "/workspace/queue", regions: ["full-page"] },
  { surface: "approval-review", route: "/workspace/approvals", regions: ["full-page"] },
];

/**
 * Total screenshot count for the Account vertical slice (full-page only).
 */
export const TOTAL_ACCOUNT_SCREENSHOTS = ACCOUNT_STATES.length * BREAKPOINTS.length;
