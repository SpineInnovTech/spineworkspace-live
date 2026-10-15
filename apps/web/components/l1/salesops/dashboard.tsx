"use client";

/**
 * SalesOps Dashboard — Replicates the Blueprint Model (Shell 3: Sales User Workbench Shell)
 *
 * One role -> One domain view (Sales) -> Personalized workbench
 * 4 Top KPIs ($8.4M Pipeline, 42 Open Opps, $2.1M Commitments, 76% Win Rate),
 * Subtabs (Pipeline/Opportunities/Forecast/Activity/Accounts),
 * Pipeline by Stage chart, Top Opportunities, Recent Opportunities table,
 * Spine Twin side panel, and Today's Activities schedule.
 */

import { useRouter } from "next/navigation";
import { SalesShell } from "@/components/workbench/blueprint/shells/sales-shell";

export interface SalesOpsDashboardProps {
  className?: string;
}

export function SalesOpsDashboard({ className }: SalesOpsDashboardProps = {}) {
  const router = useRouter();

  return (
    <div className="w-full h-full overflow-y-auto" data-testid="salesops-dashboard">
      <SalesShell
        className={className}
        onOpenCanvasForOpportunity={(opp) => router.push(`/workspace?mode=canvas&opportunity=${encodeURIComponent(opp)}`)}
        onOpenTwinAction={(prompt) => router.push(`/workspace?mode=twin&prompt=${encodeURIComponent(prompt)}`)}
      />
    </div>
  );
}

export default SalesOpsDashboard;
