import type { Metadata } from "next";
import { BlueprintWorkbench } from "@/components/workbench/blueprint";

export const metadata: Metadata = {
  title: "Organization – Work | SpineWorkspace",
  description: "Authorized cross-domain organizational workbench.",
};

export default function OrganizationWorkPage() {
  return <BlueprintWorkbench initialShell="account-success" initialMode="workbench" />;
}
