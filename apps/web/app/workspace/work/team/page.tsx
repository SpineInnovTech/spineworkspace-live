import type { Metadata } from "next";
import { BlueprintWorkbench } from "@/components/workbench/blueprint";

export const metadata: Metadata = {
  title: "My Team – Work | SpineWorkspace",
  description: "Team-scoped work, assignments, priorities, and outcomes.",
};

export default function TeamWorkPage() {
  return <BlueprintWorkbench initialShell="default" initialMode="workbench" />;
}
