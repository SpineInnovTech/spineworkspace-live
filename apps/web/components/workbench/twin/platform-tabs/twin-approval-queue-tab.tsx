"use client";

/**
 * TwinApprovalQueueTab — Adapted Platform Consequential Action Approval Queue.
 *
 * Requirements:
 * - Adapted from apps/platform/components/approvals/approval-queue.tsx
 * - Displays pending consequential action proposals requiring human signoff
 * - Each proposal card displays requester ID, risk badge (high, medium, low),
 *   target system, title, details, and interactive Approve and Reject action buttons
 *   (data-testid="approve-btn", data-testid="reject-btn")
 * - Clicking Approve/Reject updates status and provides clear visual feedback
 * - Empty state displays clear queue confirmation (data-testid="queue-clear-state")
 * - Web-native UI (@/components/ui/*) without cross-app build collisions
 */

import { useState } from "react";
import { Check, X, ShieldAlert, ShieldCheck, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ProposalRisk = "high" | "medium" | "low";
export type Decision = "approved" | "rejected";

export interface PreProposalGate {
  authority: "pass" | "fail" | "pending";
  scope: "pass" | "fail" | "pending";
  policy: "pass" | "fail" | "pending";
}

export interface PostProposalGate {
  risk: ProposalRisk;
  evidence: "complete" | "partial" | "missing";
  confidence: number;
}

export interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: string;
  requestedAt: string;
  pre?: PreProposalGate;
  post: PostProposalGate;
  state?: string;
}

export const DEFAULT_PROPOSALS: Proposal[] = [
  {
    id: "gov-1041",
    title: "Draft renewal summary email — Acme Corp",
    detail:
      "Prepared from signed quote, billing history and account notes. Twin drafted; no send occurs until approved.",
    capability: "draft.renewal.email",
    target: "Gmail · Workspaces",
    requestedBy: "Twin",
    requestedAt: "4m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "medium", evidence: "complete", confidence: 0.86 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1040",
    title: "Move 8 opportunities to Negotiation",
    detail:
      "Stage change based on signed-quote signals from DocuSign. Reversible via projection re-write.",
    capability: "update.opportunity.stage",
    target: "Salesforce · Prod",
    requestedBy: "Twin",
    requestedAt: "11m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.94 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1039",
    title: "Page #on-call for incident cluster",
    detail:
      "14 correlated gateway errors in 20 minutes. High-risk action requires explicit human authority.",
    capability: "notify.oncall",
    target: "Slack · #on-call",
    requestedBy: "Twin",
    requestedAt: "18m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "high", evidence: "partial", confidence: 0.71 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1038",
    title: "Batch-create 12 Jira issues from triaged intake",
    detail: "Labels and priorities pre-mapped from this morning's classified signals.",
    capability: "create.jira.issues",
    target: "Jira · SPINE",
    requestedBy: "Twin",
    requestedAt: "32m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.91 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1037",
    title: "Execute Redline Contract Revision — Globex Corp",
    detail:
      "Automated clause modification on indemnity and liability limits for enterprise contract.",
    capability: "legal.contract.redline",
    target: "Ironclad · Legal",
    requestedBy: "Twin",
    requestedAt: "45m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "high", evidence: "complete", confidence: 0.89 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
];

export interface TwinApprovalQueueTabProps {
  initialProposals?: Proposal[];
  autoDismissDelayMs?: number;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  className?: string;
}

export function TwinApprovalQueueTab({
  initialProposals = DEFAULT_PROPOSALS,
  autoDismissDelayMs = 700,
  onApprove,
  onReject,
  className,
}: TwinApprovalQueueTabProps = {}) {
  const [items, setItems] = useState<Proposal[]>(initialProposals);
  const [decided, setDecided] = useState<Record<string, Decision>>({});

  const decide = (id: string, decision: Decision) => {
    setDecided((prev) => ({ ...prev, [id]: decision }));
    if (decision === "approved") {
      onApprove?.(id);
    } else {
      onReject?.(id);
    }

    if (autoDismissDelayMs > 0) {
      setTimeout(() => {
        setItems((prev) => prev.filter((a) => a.id !== id));
      }, autoDismissDelayMs);
    } else if (autoDismissDelayMs === 0) {
      setItems((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const pendingCount = items.filter((item) => !decided[item.id]).length;

  return (
    <div
      className={cn("flex flex-col gap-6", className)}
      data-testid="twin-approval-queue-tab"
    >
      {/* Header */}
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary font-semibold">
              Governance & Consequential Actions
            </span>
            <Badge variant="outline" className="text-[10px] font-mono border-primary/30 text-primary">
              Zero-Trust Gate
            </Badge>
          </div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Approval Queue
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Pending consequential proposals requiring explicit human authorization before execution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={pendingCount > 0 ? "secondary" : "outline"}
            className="text-xs font-mono"
            data-testid="pending-count-badge"
          >
            {pendingCount} Pending Review
          </Badge>
        </div>
      </header>

      {/* Queue Content */}
      {items.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center bg-card/40"
          data-testid="queue-clear-state"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Queue is clear</h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-sm">
              Nothing waiting on your decision. Consequential actions proposed by AI agents will appear here for review.
            </p>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="approval-list">
          {items.map((apr) => {
            const decision = decided[apr.id];
            return (
              <li
                key={apr.id}
                data-testid={`proposal-card-${apr.id}`}
                className={cn(
                  "rounded-xl border p-4 transition-all duration-200 bg-card/60",
                  decision ? "opacity-50" : "opacity-100",
                  apr.post.risk === "high"
                    ? "border-destructive/40 shadow-sm shadow-destructive/5"
                    : apr.post.risk === "medium"
                      ? "border-amber-500/30"
                      : "border-border/80"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                        {apr.requestedBy} · {apr.id}
                      </span>
                      <span
                        data-testid={`risk-badge-${apr.post.risk}`}
                        className={cn(
                          "flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider font-semibold",
                          apr.post.risk === "high" &&
                            "bg-destructive/10 text-destructive border border-destructive/20",
                          apr.post.risk === "medium" &&
                            "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
                          apr.post.risk === "low" &&
                            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                        )}
                      >
                        {apr.post.risk === "high" && <ShieldAlert className="h-3 w-3" />}
                        {apr.post.risk} risk
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {Math.round(apr.post.confidence * 100)}% confidence
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-foreground tracking-tight">
                      {apr.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {apr.detail}
                    </p>
                    <div className="pt-1 flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
                      <span>
                        Target:{" "}
                        <strong className="font-semibold text-foreground/80">
                          {apr.target}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>requested {apr.requestedAt}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-start pt-1">
                    {decision ? (
                      <span
                        data-testid={`decision-status-${apr.id}`}
                        className={cn(
                          "font-mono text-xs uppercase tracking-wider font-bold px-2.5 py-1 rounded-md",
                          decision === "approved"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            : "bg-destructive/10 text-destructive border border-destructive/20"
                        )}
                      >
                        {decision}
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => decide(apr.id, "rejected")}
                          className="gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40"
                          data-testid="reject-btn"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => decide(apr.id, "approved")}
                          className="gap-1.5 text-xs bg-primary text-primary-foreground hover:opacity-90"
                          data-testid="approve-btn"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Optional alias for platform compatibility
export { TwinApprovalQueueTab as ApprovalQueue };
