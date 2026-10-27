import type { Metadata } from "next";
import { UnifiedWorkbench } from "@/components/workbench/unified-workbench";
import type { WorkbenchSurface } from "@spineworkspace/contracts";

export const metadata: Metadata = {
  title: "My Work | SpineWorkspace",
  description:
    "The primary role-aware Human Workbench for accounts, tasks, commitments, approvals, and live governed business context.",
};

export default async function WorkspaceWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ surface?: string; domain?: string; view?: string }>;
}) {
  const { surface, domain, view } = await searchParams;
  const initialSurface =
    surface === "canvas" || surface === "twin" || surface === "library" || surface === "workbench"
      ? (surface as WorkbenchSurface)
      : "workbench";

  return (
    <UnifiedWorkbench
      initialSurface={initialSurface}
      initialDomainId={domain}
      initialViewId={view}
    />
  );
}
