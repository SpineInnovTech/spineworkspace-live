"use client";

import { useState } from "react";
import {
  EmptyState,
  EvidenceRef,
  Panel,
  PlatformBadge,
  TwinApprovalCard,
} from "@spineworkspace/design-system/primitives";
import { proposals as initialProposals, type Proposal } from "@/lib/data";

export function GovernanceQueue() {
  const [items, setItems] = useState<Proposal[]>(initialProposals);
  const [decided, setDecided] = useState<Record<string, "HUMAN_APPROVED" | "DENY">>({});

  const decide = (id: string, decision: "HUMAN_APPROVED" | "DENY") => {
    setDecided((previous) => ({ ...previous, [id]: decision }));
    setItems((previous) =>
      previous.map((proposal) => (proposal.id === id ? { ...proposal, state: decision } : proposal))
    );
  };

  const pending = items.filter((proposal) => proposal.state === "AWAIT_HUMAN_APPROVAL");
  const resolved = items.filter((proposal) => proposal.state !== "AWAIT_HUMAN_APPROVAL");

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="pending-approvals-heading" className="flex flex-col gap-3">
        <h2 id="pending-approvals-heading" className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Awaiting approval · {pending.length}
        </h2>
        {pending.length === 0 ? (
          <EmptyState title="Queue is clear" description="No proposals are awaiting your decision." />
        ) : (
          <ul className="flex flex-col gap-3">
            {pending.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                pendingDecision={decided[proposal.id]}
                onDecide={decide}
              />
            ))}
          </ul>
        )}
      </section>

      {resolved.length > 0 ? (
        <section aria-labelledby="resolved-approvals-heading" className="flex flex-col gap-3">
          <h2 id="resolved-approvals-heading" className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Resolved · {resolved.length}
          </h2>
          <ul className="flex flex-col gap-3">
            {resolved.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                pendingDecision={decided[proposal.id]}
                onDecide={decide}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function ProposalCard({
  proposal,
  pendingDecision,
  onDecide,
}: {
  proposal: Proposal;
  pendingDecision: "HUMAN_APPROVED" | "DENY" | undefined;
  onDecide: (id: string, decision: "HUMAN_APPROVED" | "DENY") => void;
}) {
  const currentState = pendingDecision ?? proposal.state;
  const isPending = proposal.state === "AWAIT_HUMAN_APPROVAL" && !pendingDecision;

  const gates = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Gate 1</span>
      {(["authority", "scope", "policy"] as const).map((key) => (
        <PlatformBadge key={key} tone={proposal.pre[key] === "pass" ? "success" : "danger"}>
          {key} {proposal.pre[key]}
        </PlatformBadge>
      ))}
    </div>
  );

  if (currentState === "ALLOW_TO_PROPOSE") {
    return (
      <li className="flex flex-col gap-3">
        {gates}
        <Panel title={proposal.title} description={proposal.detail}>
          <p className="text-sm text-muted-foreground">{proposal.capability} → {proposal.target}</p>
          <p className="mt-2 font-mono text-[11px] text-muted-foreground">
            {proposal.id} · allowed to propose
          </p>
        </Panel>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-3">
      {gates}
      <TwinApprovalCard
        action={
          <span>
            <span className="block">{proposal.title}</span>
            <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">
              {proposal.detail}
            </span>
          </span>
        }
        requestedBy={`${proposal.requestedBy} · ${proposal.requestedAt}`}
        authority={proposal.capability}
        risk={`${proposal.post.risk} · ${Math.round(proposal.post.confidence * 100)}% confidence`}
        constraints={[
          { label: "Target", detail: proposal.target },
          { label: "Evidence", detail: proposal.post.evidence },
        ]}
        evidence={
          <EvidenceRef
            source={proposal.target}
            timestamp={proposal.requestedAt}
            confidence={proposal.post.confidence}
          >
            <span className="font-mono">{proposal.id}</span>
          </EvidenceRef>
        }
        state={currentState === "HUMAN_APPROVED" ? "approved" : currentState === "DENY" ? "rejected" : "awaiting"}
        onApprove={isPending ? () => onDecide(proposal.id, "HUMAN_APPROVED") : undefined}
        onReject={isPending ? () => onDecide(proposal.id, "DENY") : undefined}
      />
    </li>
  );
}
