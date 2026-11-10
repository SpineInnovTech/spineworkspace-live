import { Suspense, type ReactNode } from "react";

import { PageHeader } from "@spineworkspace/design-system";

import { FabricSubnav } from "@/components/fabric/fabric-subnav";

export default function ConfigurationFabricLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Platform"
        title="Configuration Fabric"
        description="Compiled effective configuration, layer provenance, manifest inventory, and equivalence proofs that gate authority."
      />
      <div className="px-4 lg:px-6">
        <Suspense fallback={<div className="h-10 border-b border-border" aria-hidden />}>
          <FabricSubnav />
        </Suspense>
      </div>
      <div className="px-4 lg:px-6">{children}</div>
    </div>
  );
}
