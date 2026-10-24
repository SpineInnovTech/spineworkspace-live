import currentCaptures from "../public/images/workbench/current/provenance.json";
import type { CapturedWorkbenchView } from "@spineworkspace/design-system/components/workbench-capture-gallery";

export type CurrentWorkbenchId =
  | "my-work"
  | "account-success"
  | "technical-account-success"
  | "sales"
  | "finance"
  | "operations"
  | "workbench-canvas"
  | "workbench-table"
  | "workbench-editable"
  | "workbench-documents"
  | "workbench-graph"
  | "workbench-analytics"
  | "workbench-twin";
export const WORKBENCH_VIEWS = [
  "account-success",
  "workbench-canvas",
  "workbench-table",
  "workbench-documents",
  "workbench-graph",
  "workbench-analytics",
  "workbench-twin",
  "sales",
  "workbench-editable",
] as const satisfies readonly CurrentWorkbenchId[];
const CURRENT_TITLES: Record<CurrentWorkbenchId, string> = {
  "my-work": "My Work",
  "account-success": "Dashboard",
  "technical-account-success": "Technical Account Success",
  sales: "Pipeline",
  finance: "Finance",
  operations: "Operations Center",
  "workbench-canvas": "Canvas",
  "workbench-table": "Tables & records",
  "workbench-editable": "Editable views",
  "workbench-documents": "Documents",
  "workbench-graph": "Graph",
  "workbench-analytics": "Analytics",
  "workbench-twin": "Twin",
};
const CURRENT_DESCRIPTIONS: Partial<Record<CurrentWorkbenchId, string>> = {
  "account-success": "Account health, commitments and next steps in one view.",
  "workbench-canvas": "Explore the records behind the work on a visual canvas.",
  "workbench-table": "Inspect structured records in the authorized Workbench table.",
  sales: "Follow opportunities through the sales pipeline.",
  "workbench-editable": "Prepare a territory record draft. The example is unsaved.",
  "workbench-documents": "Edit a document beside the authorized account records.",
  "workbench-graph": "Explore relationships in the current account context.",
  "workbench-analytics": "Read supplied business KPIs without replacing missing values.",
  "workbench-twin": "Review contextual work and pending proposals with the Twin.",
};
/** Select only reviewed captures from the current build, never historical fallback images. */
export function currentWorkbenchCapture(id: CurrentWorkbenchId): CapturedWorkbenchView {
  const desktop = currentCaptures.captures.find(
    (capture) => capture.id === id && capture.width > 700
  );
  const mobile = currentCaptures.captures.find(
    (capture) => capture.id === id && capture.width < 700
  );
  if (!desktop || !mobile) throw new Error(`Missing current Workbench capture: ${id}`);
  return {
    id,
    title: CURRENT_TITLES[id],
    desktop: desktop.file,
    mobile: mobile.file,
    alt: desktop.alt,
    description: CURRENT_DESCRIPTIONS[id],
    width: desktop.width,
    height: desktop.height,
    sourceCommit: desktop.sourceCommit,
    capturedAt: desktop.capturedAt,
    route: desktop.route,
    sourceBuildId: desktop.sourceBuildId,
    fixtureSha256: desktop.fixtureSha256,
    dataMode: "fictional",
  };
}
