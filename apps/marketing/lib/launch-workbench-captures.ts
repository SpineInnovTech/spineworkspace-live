import { ACCOUNT_SUCCESS_CAPTURE } from "./account-success-capture";
import type { DemoCapture } from "./demo-capture-manifest";

const source: DemoCapture["source"] = {
  application: "apps/web",
  kind: "local-application-capture",
  data: "QA fixtures and application sample state",
  capturedAt: "2026-11-01",
  applicationRevision: null,
  documentedBatchDate: "2026-11-01",
  reviewedOn: "2026-11-01",
  dateNote: "Captured from the release candidate's running application; source hashes and limitations are recorded in the showcase evidence.",
  references: ["apps/marketing/scripts/capture-launch-workbench.mjs", "docs/evidence/2026-11-01/marketing-workbench-showcase.md"],
};

function image(name: string, mobile = false): DemoCapture["desktop"] {
  const width = mobile ? 390 : 1440;
  const height = mobile ? 844 : 1000;
  return {
    src: `/images/workbench/account-success/${name}${mobile ? "-mobile" : ""}.png`,
    width, height, viewport: { width, height }, status: "ready",
  };
}

/** Current application screens, explicitly separate from live customer evidence. */
export const LAUNCH_WORKBENCH_CAPTURES: readonly DemoCapture[] = [
  // `Object.assign` rather than a spread: with a spread, esbuild inlines the base object and sees `title`/`caption` twice, which
  // surfaces as a duplicate-object-key warning and blocks the release gate (Wrangler refuses to publish a bundle that warns).
  Object.assign({}, ACCOUNT_SUCCESS_CAPTURE, {
    title: "Account health",
    caption:
      "Review account health, renewals and follow-ups. This populated dashboard uses illustrative records; a new workspace starts with setup and empty data states.",
  }),
  {
    id: "account-success-workspace-setup",
    domainId: "account-success",
    title: "Workspace setup",
    route: "/workspace/setup",
    status: "ready",
    scope: "domain-view",
    label: "Actual application screen · Sample workspace",
    caption: "Set your business profile, connect a permitted source, then check for your first records. You can explore the workspace while setup is in progress.",
    alt: "Actual workspace setup screen: business profile, connect a source and first data, shown with a sample organization.",
    desktop: image("workspace-setup"),
    mobile: image("workspace-setup", true),
    visibleFields: ["Business profile", "Connect a source", "First data", "Organization name", "Business type"],
    limitations: ["Local sample organization; no live account or provider connection is demonstrated."],
    source,
  },
  {
    id: "account-success-received-record",
    domainId: "account-success",
    title: "Source review",
    route: "/workspace/approvals",
    status: "ready",
    scope: "domain-view",
    label: "Actual application screen · Sample record",
    caption: "Inspect a received record, its reported source and its original fields before sharing it as workspace knowledge. A pending record is not an approved fact or a dashboard import.",
    alt: "Actual Approvals workbench showing a sample source record awaiting review, with source identity, original fields and an evidence link.",
    desktop: image("source-review"),
    mobile: image("source-review", true),
    visibleFields: ["Pending review", "Source app", "Source record", "Reported host", "Original fields", "Evidence"],
    limitations: ["Sample browser data; this capture does not prove a live ChatGPT read, receipt, approval or canonical import."],
    source,
  },
];
