"use client";

/**
 * Cockpit View — Replicates the Blueprint Model (Shell 2: Founder / Business Ops Workbench Shell)
 *
 * All domains accessible -> Cross-domain view -> Organization workbench
 * 4 Top KPIs ($48.2M ARR, 92% NRR, $8.4M Pipeline, 24 Active Projects),
 * Subtabs (Overview/Financials/Customers/Product/Engineering/People/Operations),
 * Company Performance line chart, Key Priorities, Cross-Domain Insights,
 * and Recent Cross-Domain Activity.
 */

import { useRouter } from "next/navigation";
import { FounderBizOpsShell } from "@/components/workbench/blueprint/shells/founder-bizops-shell";

export function CockpitView() {
  const router = useRouter();

  return (
    <div className="w-full h-full overflow-y-auto" data-testid="cockpit-view">
      <FounderBizOpsShell
        onOpenDomain={(dom) => router.push(`/workspace?shell=${encodeURIComponent(dom)}`)}
      />
    </div>
  );
}

export default CockpitView;
