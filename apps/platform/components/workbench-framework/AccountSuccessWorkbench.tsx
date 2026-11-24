"use client";

import { useMemo, useState } from "react";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import {
  AccountHealthCard,
  Entity360,
  EvidenceRail,
  TwinProposalPanel,
} from "@/components/workbench-framework";
import type { TwinProposal } from "@/components/workbench-framework";
import type { WorkbenchAccountFixture } from "@/lib/workbench/account-success-fixtures";

/**
 * Account Success workbench body for one account.
 * Fixtures are mock-validated. Approve/reject are local UI only — Govern execution is not wired here.
 */
export function AccountSuccessWorkbench({ account }: { account: WorkbenchAccountFixture }) {
  const [proposals, setProposals] = useState<TwinProposal[]>(account.proposals);

  const summary = useMemo(
    () => `${account.tier} · ${account.arr} · renewal ${account.renewal}`,
    [account]
  );

  return (
    <div className="space-y-4">
      <Banner variant="info" title="Evidence separation">
        Structure is mock-validated against fixtures (`account-360` contract pending). Session/shell paths that
        already run authenticated stay production-verified. Twin approve/reject here only update local UI state —
        they do not call Govern or execute actions.
      </Banner>

      <Panel title={account.name} description={summary}>
        <p className="text-sm text-muted-foreground">
          Shared Account ID <code className="font-mono">{account.id}</code> · owner on Entity360 · Twin proposals
          share the same account scope.
        </p>
      </Panel>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AccountHealthCard health={account.health} />
        <EvidenceRail evidence={account.evidence} title="Account evidence rail" />
      </div>

      <Entity360 entity360={account.entity360} />

      <TwinProposalPanel
        proposals={proposals}
        onApprove={(id) =>
          setProposals((prev) =>
            prev.map((p) =>
              p.id === id
                ? {
                    ...p,
                    status: "approved",
                    currentApprovals: Math.min(p.requiredApprovals, p.currentApprovals + 1),
                  }
                : p
            )
          )
        }
        onReject={(id) =>
          setProposals((prev) => prev.map((p) => (p.id === id ? { ...p, status: "rejected" } : p)))
        }
      />
    </div>
  );
}
