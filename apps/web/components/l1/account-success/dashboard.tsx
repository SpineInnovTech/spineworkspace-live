"use client";

/**
 * Account Success Dashboard — Replicates the Blueprint Model (Shell 1)
 *
 * One role -> One domain view -> Personalized workbench
 * 4 Top KPIs, Subtabs (Overview/Renewals/Health/Risks/Commitments/Trends),
 * Renewal Pipeline stacked chart, Top Renewal Risks, My Accounts table,
 * Spine Twin panel, and Active Work card.
 */

import { useRouter } from "next/navigation";
import { AccountSuccessShell } from "@/components/workbench/blueprint/shells/account-success-shell";

export interface AccountSuccessDashboardProps {
  domain?: string;
  className?: string;
}

export function AccountSuccessDashboard({ domain: _domain, className }: AccountSuccessDashboardProps = {}) {
  const router = useRouter();

  return (
    <div className="w-full h-full overflow-y-auto" data-testid="account-success-dashboard">
      <AccountSuccessShell
        className={className}
        onOpenCanvasForAccount={(acc) => router.push(`/workspace?mode=canvas&account=${encodeURIComponent(acc)}`)}
        onOpenTwinAction={(prompt) => router.push(`/workspace?mode=twin&prompt=${encodeURIComponent(prompt)}`)}
      />
    </div>
  );
}

export default AccountSuccessDashboard;
