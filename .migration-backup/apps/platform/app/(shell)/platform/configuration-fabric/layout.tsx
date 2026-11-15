import { Suspense, type ReactNode } from "react";

import { ConsolePage } from "@/components/console/module-page";
import { FabricSubnav } from "@/components/fabric/fabric-subnav";

export default function ConfigurationFabricLayout({ children }: { children: ReactNode }) {
  return (
    <ConsolePage route="/platform/configuration-fabric">
      <Suspense fallback={<div className="h-11 border-b border-border" aria-hidden />}>
        <FabricSubnav />
      </Suspense>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </ConsolePage>
  );
}
