import type { ReactNode } from "react";
import { headers } from "next/headers";
import { IAAppShell } from "@/components/shell/ia-app-shell";
import { DepartmentProvider } from "@/components/providers/department-provider";
import { PROJECTION_HINT_HEADER } from "@/lib/entry-context";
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
  // Non-authoritative landing hint only. The Gateway remains the sole authority
  // for tenant, workspace and department grants; the projection profile fetch
  // re-resolves everything server-side before any work view renders.
  const projectionHint = headersList.get(PROJECTION_HINT_HEADER);
  const departmentSlug = (projectionHint as DepartmentSlug) || null;

  return (
    <DepartmentProvider departmentSlug={departmentSlug}>
      <IAAppShell>{children}</IAAppShell>
    </DepartmentProvider>
  );
}
