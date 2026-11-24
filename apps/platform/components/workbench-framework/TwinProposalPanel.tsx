"use client";

import {
  Banner,
  Button,
  Panel,
  Badge,
  Progress,
  TwinProposalCard,
} from "@spineworkspace/design-system/primitives";

export interface TwinProposal {
  id: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "executed";
  evidence: Array<{ id: string; source: string; summary: string }>;
  authorityChain: Array<{
    kind: "user" | "twin" | "agent" | "workflow";
    name: string;
    role: string;
    narrowedBy?: string;
  }>;
  createdAt: string;
  expiresAt?: string;
  requiredApprovals: number;
  currentApprovals: number;
}

export interface TwinProposalPanelProps {
  proposals: TwinProposal[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

function statusVariant(status: TwinProposal["status"]): "info" | "success" | "destructive" | "neutral" {
  if (status === "pending") return "info";
  if (status === "approved" || status === "executed") return "success";
  if (status === "rejected") return "destructive";
  return "neutral";
}

function toCardState(status: TwinProposal["status"]): "proposed" | "accepted" | "dismissed" {
  if (status === "pending") return "proposed";
  if (status === "approved" || status === "executed") return "accepted";
  return "dismissed";
}

/** Twin proposal list with authority chain and approval progress — presentational. */
export function TwinProposalPanel({ proposals, onApprove, onReject }: TwinProposalPanelProps) {
  return (
    <Panel title="Twin proposals" description={`${proposals.length} proposals`}>
      <div className="space-y-4">
        {proposals.length === 0 ? (
          <Banner variant="info" title="No Twin proposals">
            Twin has not proposed any actions for this account yet.
          </Banner>
        ) : (
          proposals.map((proposal) => {
            const progress =
              proposal.requiredApprovals > 0
                ? Math.min(100, Math.round((proposal.currentApprovals / proposal.requiredApprovals) * 100))
                : 0;
            return (
              <div key={proposal.id} className="space-y-3">
                <TwinProposalCard
                  title={proposal.title}
                  rationale={
                    <div className="space-y-2">
                      <p>{proposal.description}</p>
                      <p className="text-xs">
                        Created {proposal.createdAt}
                        {proposal.expiresAt ? ` · Expires ${proposal.expiresAt}` : ""}
                      </p>
                      <Badge variant={statusVariant(proposal.status)}>{proposal.status}</Badge>
                    </div>
                  }
                  proposedWork={
                    <div className="space-y-3">
                      <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Authority chain
                        </p>
                        <div className="space-y-1">
                          {proposal.authorityChain.map((actor, index) => (
                            <div key={`${proposal.id}-actor-${index}`} className="flex flex-wrap items-center gap-2 text-sm">
                              <Badge variant="neutral">{actor.kind}</Badge>
                              <span className="font-medium">{actor.name}</span>
                              <span className="text-muted-foreground">≤ {actor.role}</span>
                              {actor.narrowedBy ? (
                                <span className="text-xs text-muted-foreground">
                                  narrowed by {actor.narrowedBy}
                                </span>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Approvals {proposal.currentApprovals}/{proposal.requiredApprovals}
                        </p>
                        <Progress value={progress} />
                      </div>
                      {proposal.evidence.length > 0 ? (
                        <div>
                          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Evidence ({proposal.evidence.length})
                          </p>
                          <div className="space-y-1">
                            {proposal.evidence.map((item) => (
                              <div key={item.id} className="flex flex-wrap items-center gap-2 text-sm">
                                <Badge variant="outline">{item.source}</Badge>
                                <span className="break-words">{item.summary}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  }
                  state={toCardState(proposal.status)}
                  onAccept={
                    proposal.status === "pending" && onApprove
                      ? () => onApprove(proposal.id)
                      : undefined
                  }
                  onDismiss={
                    proposal.status === "pending" && onReject
                      ? () => onReject(proposal.id)
                      : undefined
                  }
                  footer={
                    proposal.status === "pending" && (onApprove || onReject) ? (
                      <div className="flex flex-wrap gap-2">
                        {onApprove ? (
                          <Button type="button" size="sm" variant="primary" onClick={() => onApprove(proposal.id)}>
                            Approve via Govern
                          </Button>
                        ) : null}
                        {onReject ? (
                          <Button type="button" size="sm" variant="outline" onClick={() => onReject(proposal.id)}>
                            Reject
                          </Button>
                        ) : null}
                      </div>
                    ) : null
                  }
                />
              </div>
            );
          })
        )}
      </div>
    </Panel>
  );
}
