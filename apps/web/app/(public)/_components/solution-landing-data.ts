import type { PublicSolution } from "@spineworkspace/workbench-config";
import { compiledUrlBinding } from "@spineworkspace/config/runtime-url-binding";
import provenance from "@/public/images/workbench/current/provenance.json";
import type { PublicWorkbenchCapture } from "./solution-landing";

export const productOrigin = compiledUrlBinding("SPINE_WORKSPACE_APEX", "https://spineworkspace.com");
export function solutionCapture(solution: PublicSolution): PublicWorkbenchCapture | null {
  const id = solution.domainId === "executive" ? "founderops" : solution.domainId === "customer_success" ? "account-success" : solution.domainId;
  const desktop = provenance.captures.find(capture => capture.id === id && capture.width > 700);
  const mobile = provenance.captures.find(capture => capture.id === id && capture.width < 700);
  if (!desktop || !mobile) return null;
  return { desktop: desktop.file, mobile: mobile.file, title: `${solution.label} Workbench`, alt: `Actual ${solution.label} product view with the explicitly fictional Northstar example scenario.`, width: desktop.width, height: desktop.height, sourceCommit: desktop.sourceCommit, capturedAt: desktop.capturedAt, route: desktop.route, sourceBuildId: desktop.sourceBuildId, fixtureSha256: desktop.fixtureSha256, dataMode: "fictional" };
}
