"use client";

// Proposal Approval Card — renders a governed approval for a Twin-proposed action.
// Part of the HITL governance loop: Twin proposes → this card surfaces → human approves/rejects.
// All write-backs follow: Intent → Twin Proposal → Capability Resolution → Policy Check →
// Approval (if required) → Execution → Provider Acceptance → Reconciliation → Spine Update.

import type { ReactNode } from "react";

interface ProposalApprovalCardProps {
  proposal: {
    id: string;
    title: string;
    description: string;
    status: "pending" | "approved" | "rejected" | "expired";
  };
  actions?: ReactNode;
}

export function ProposalApprovalCard({ proposal, actions }: ProposalApprovalCardProps) {
  return (
    <article className="space-y-3 rounded-lg border bg-card p-4" aria-label={proposal.title}>
      <div>
        <h3 className="font-medium">{proposal.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{proposal.description}</p>
      </div>
      <dl className="flex gap-2 text-xs">
        <dt className="font-medium">Approval state</dt>
        <dd>{proposal.status}</dd>
      </dl>
      {actions}
    </article>
  );
}
