import type { DemoCapture } from "./demo-capture-manifest";

/** Real dashboard component, captured locally with explicitly illustrative data. */
export const ACCOUNT_SUCCESS_CAPTURE: DemoCapture = {
  id: "account-success-current-dashboard", domainId: "account-success", title: "Account Success dashboard",
  route: "/workspace/work/account-success/dashboard", status: "ready", scope: "domain-view",
  label: "Actual dashboard · Illustrative data",
  caption: "Account health, renewals and follow-ups shown with demonstration records, not connected customer data.",
  alt: "Account Success dashboard with illustrative health scores, renewals, account records and risk alerts.",
  desktop: { src: "/images/workbench/account-success/dashboard-current.png", width: 1440, height: 900, viewport: { width: 1440, height: 900 }, status: "ready" },
  mobile: { src: "/images/workbench/account-success/dashboard-current-mobile.png", width: 390, height: 844, viewport: { width: 390, height: 844 }, status: "ready" },
  visibleFields: ["Average health", "Total ARR", "Renewals", "At-risk accounts", "Health distribution", "Health trend"],
  limitations: ["Illustrative local data; this capture does not demonstrate an authenticated live connection or execution."],
  source: {
    application: "apps/web", kind: "local-application-capture", data: "QA fixtures and application sample state",
    capturedAt: "2026-11-01", applicationRevision: null, documentedBatchDate: "2026-11-01", reviewedOn: "2026-11-01",
    dateNote: "Captured from the reviewed dashboard working tree. Source hashes and capture procedure are recorded in the release evidence.",
    references: ["scripts/capture-account-success-demo.mjs", "tests/visual/fixtures/account-success-demo.ts", "apps/web/components/domain-views/account-success/dashboard.tsx"],
  },
};
