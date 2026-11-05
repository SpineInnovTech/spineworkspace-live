import type { ReactNode } from "react";
import { PageHeader } from "@spineworkspace/design-system";
import { AdminSubnav } from "@/components/admin/admin-subnav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Platform Control Board"
        title="Super-admin control plane"
        description="Govern tenants, runtime workloads, knowledge, and capabilities from one administrative surface."
      />
      <div className="px-4 lg:px-6">
        <AdminSubnav />
      </div>
      <div className="px-4 lg:px-6">{children}</div>
    </div>
  );
}
