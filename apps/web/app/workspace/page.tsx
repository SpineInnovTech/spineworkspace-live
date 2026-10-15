import type { Metadata } from "next";
import { BlueprintWorkbench } from "@/components/workbench/blueprint";
import type { BlueprintMode, WorkbenchShellView } from "@/components/workbench/blueprint";

export const metadata: Metadata = {
  title: "Workbench | SpineWorkspace",
  description: "Your personalized, role-based workbench with Canvas, Graph, and Twin.",
};

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams?: Promise<{ mode?: string; shell?: string }>;
}) {
  const params = await searchParams;
  const validModes: BlueprintMode[] = [
    "workbench",
    "canvas",
    "table",
    "graph",
    "twin",
    "documents",
    "automations",
    "analytics",
  ];
  const initialMode = validModes.includes(params?.mode as BlueprintMode)
    ? (params?.mode as BlueprintMode)
    : "workbench";

  const validShells: WorkbenchShellView[] = [
    "account-success",
    "founder-bizops",
    "sales",
    "default",
  ];
  const initialShell = validShells.includes(params?.shell as WorkbenchShellView)
    ? (params?.shell as WorkbenchShellView)
    : undefined;

  return <BlueprintWorkbench initialMode={initialMode} initialShell={initialShell} />;
}
