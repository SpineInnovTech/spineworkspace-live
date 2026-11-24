"use client";

import { Panel, Badge, Button } from "@spineworkspace/design-system/primitives";

export interface TwinProposal {
  id: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "executed";
  evidence: Array<{ id: string; source: string; summary: string }>;
  authorityChain: Array<{ kind: "user" | "twin" | "agent" | "workflow"; name: string; role: string; narrowedBy?: string }>;
  createdAt: string;
  expiresAt?: string;
  requiredApprovals: number;
  currentApprovals: number;
}

export interface TwinProposalPanelProps {
  proposals: TwinProposal[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onViewEvidence?: (id: string) => void;
}

export function TwinProposalPanel({ proposals, onApprove, onReject, onViewEvidence }: TwinProposalPanelProps) {
  return (
    <Panel title="Twin Proposals" description={`${proposals.length} proposals from Twin`}>
      <div className="space-y-4">
        {proposals.map((proposal, i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium">{proposal.title}</h4>
                  <Badge variant={
                    proposal.status === "pending" ? "secondary" :
                    proposal.status === "approved" ? "primary" :
                    proposal.status === "rejected" ? "destructive" : "default"
                  }>
                    {proposal.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{proposal.description}</p>
                <p className="text-xs text-muted-foreground mt-1">Created: {proposal.createdAt}{proposal.expiresAt ? ` · Expires: ${proposal.expiresAt}` : ""}</p>
              </div>
              <div className="flex items-center gap-2">
                {proposal.status === "pending" && (
                  <>
                    {onApprove && <Button variant="primary" size="sm" onClick={() => onApprove(proposal.id)}>Approve</Button>}
                    {onReject && <Button variant="destructive" size="sm" onClick={() => onReject(proposal.id)}>Reject</Button>}
                  </>
                }
                {onViewEvidence && (
                  <Button variant="outline" size="sm" onClick={() => onViewEvidence(proposal.id)}>
                    View Evidence ({proposal.evidence.length})
                  </Button>
                )}
              </div>
            </div>

            <div className="border-t pt-3 mt-3 space-y-3">
              <div>
                <p className="font-medium text-sm mb-2">Authority Chain</p>
                <div className="flex flex-col gap-1">
                  {proposal.authorityChain.map((actor, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm">
                      <span className="px-2 py-0.5 bg-gray-100 rounded">{actor.kind}</span>
                      <span className="font-medium">{actor.name}</span>
                      <span className="text-muted-foreground">≤ {actor.role}</span>
                      {actor.narrowedBy && (
                        <span className="text-xs text-muted-foreground">narrowed by: {actor.narrowedBy}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-medium text-sm mb-2">Approval Status: {proposal.currentApprovals}/{proposal.requiredApprovals}</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${(proposal.currentApprovals / proposal.requiredApprovals) * 100}%` }}
                  />
                </div>
              </div>

              {proposal.evidence.length > 0 && (
                <div>
                  <p className="font-medium text-sm mb-2">Evidence ({proposal.evidence.length})</p>
                  <div className="space-y-1">
                    {proposal.evidence.map((ev, k) => (
                      <div key={k} className="text-sm text-muted-foreground flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{ev.source}</Badge>
                        <span>{ev.summary}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        {proposals.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No Twin proposals for this entity
          </div>
        )}
      </div>
    </Panel>
  );
}