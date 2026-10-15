"use client";

/**
 * Sales Operations — Dashboard View
 * Replicates the Blueprint Model (Shell 3: Sales User Workbench Shell)
 */

import { useRouter } from "next/navigation";
import { SalesShell } from "@/components/workbench/blueprint/shells/sales-shell";

export function SalesopsDashboardView() {
  const router = useRouter();

  return (
    <div className="w-full h-full overflow-y-auto" data-testid="salesops-dashboard-view">
      <SalesShell
        onOpenCanvasForOpportunity={(opp) => router.push(`/workspace?mode=canvas&opportunity=${encodeURIComponent(opp)}`)}
        onOpenTwinAction={(prompt) => router.push(`/workspace?mode=twin&prompt=${encodeURIComponent(prompt)}`)}
      />
    </div>
  );
}

export default SalesopsDashboardView;
