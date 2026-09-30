import type { ReactNode } from "react";
import { headers } from "next/headers";
import { IAAppShell } from "@/components/shell/ia-app-shell";
import { DepartmentProvider } from "@/components/providers/department-provider";
import { PROJECTION_HINT_HEADER } from "@/lib/entry-context";
import type { DepartmentSlug } from "@/lib/department-context";

export const metadata = {
  title: { template: "%s | SpineWorkspace", default: "Workspace | SpineWorkspace" },
  description: "The common SpineWorkspace workbench for governed projected work.",
};

export default async function WorkspaceLayout({ children }: { children: ReactNode }) {
  const headersList = await headers();
  const projectionHint = headersList.get(PROJECTION_HINT_HEADER);
  const departmentSlug = (projectionHint as DepartmentSlug) || null;

  return (
    <DepartmentProvider departmentSlug={departmentSlug}>
      <IAAppShell>{children}</IAAppShell>
    </DepartmentProvider>
  );
}
