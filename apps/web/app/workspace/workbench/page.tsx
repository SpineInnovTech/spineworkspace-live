import type { Metadata } from "next";
import { UnifiedWorkbench } from "@/components/workbench/unified-workbench";
import type { WorkbenchSurface } from "@spineworkspace/contracts";

export const metadata: Metadata = {
  title: "Unified Workbench | SpineWorkspace",
  description:
    "One common Workbench where humans, Twin, specialized agents, and execution services collaborate.",
};

export default async function WorkspaceWorkbenchPage({
  searchParams,
}: {
  searchParams: Promise<{ surface?: string; role?: string; domain?: string }>;
}) {
  const { surface, role, domain } = await searchParams;
  const initialSurface =
    surface === "canvas" || surface === "twin" || surface === "library" || surface === "workbench"
      ? (surface as WorkbenchSurface)
      : "workbench";

  return (
    <UnifiedWorkbench
      initialSurface={initialSurface}
      userRole={role || "Account Success Lead"}
      userDepartment={domain || "Customer Success"}
    />
  );
}
