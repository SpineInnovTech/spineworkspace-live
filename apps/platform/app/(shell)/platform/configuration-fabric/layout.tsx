import { Suspense, type ReactNode } from "react";

import { ConsolePage } from "@/components/console/module-page";
import { FabricSubnav } from "@/components/fabric/fabric-subnav";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

/** Compiled configuration is admin-only even for reading (ADR-2026-12-02-01, decision 4). */
export default async function ConfigurationFabricLayout({ children }: { children: ReactNode }) {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage route="/platform/configuration-fabric">
      <Suspense fallback={<div className="h-11 border-b border-border" aria-hidden />}>
        <FabricSubnav />
      </Suspense>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </ConsolePage>
  );
}
