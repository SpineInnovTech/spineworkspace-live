import type { ReactNode } from "react";
import { headers } from "next/headers";
import { IAAppShell } from "@/components/shell/ia-app-shell";
import { DepartmentProvider } from "@/components/providers/department-provider";
import type { DepartmentSlug } from "@/lib/department-context";

interface WorkspaceLayoutProps {
  children: ReactNode;
}

export const metadata = {
  title: {
    template: "%s | IntegrateWise",
    default: "IntegrateWise",
  },
  description: "SpineWorkspace — subdomain-routed projection workspace",
};

export default async function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  const headersList = await headers();
  const projectionId = headersList.get("x-projection-id") || headersList.get("x-department");
  const departmentSlug = (projectionId as DepartmentSlug) || null;

  return (
    <DepartmentProvider departmentSlug={departmentSlug}>
      <IAAppShell>{children}</IAAppShell>
    </DepartmentProvider>
  );
}
