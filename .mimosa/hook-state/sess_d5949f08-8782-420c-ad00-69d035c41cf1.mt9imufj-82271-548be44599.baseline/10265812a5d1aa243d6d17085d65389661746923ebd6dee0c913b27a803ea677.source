"use client";

import { useState } from "react";
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  FileText,
  User,
  ChevronDown,
  ChevronUp,
  Gavel,
  Shield,
} from "lucide-react";

interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: "Twin";
  requestedAt: string;
  pre: { authority: "pass" | "fail"; scope: "pass" | "fail"; policy: "pass" | "fail" };
  post: { risk: "low" | "medium" | "high"; evidence: "complete" | "partial"; confidence: number };
  state: "ALLOW_TO_PROPOSE" | "AWAIT_HUMAN_APPROVAL" | "HUMAN_APPROVED" | "DENY";
}

interface GovernancePanelProps {
  proposals?: Proposal[];
}

const mockProposals: Proposal[] = [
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
    id: "gov-1042",
    title: "Update opportunity stage — Globex to Negotiation",
    detail:
      "New stakeholder added (VP Engineering). Stage move recommended based on buying committee shift.",
    capability: "update.opportunity.stage",
    target: "Salesforce",
    requestedBy: "Twin",
    requestedAt: "12m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.94 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1043",
    title: "Sync Stripe invoices — Q3 batch",
    detail: "Reconcile 47 invoices against Spine entities. 3 conflicts need human resolution.",
    capability: "sync.finance.invoices",
    target: "Stripe → Spine",
    requestedBy: "Twin",
    requestedAt: "26m ago",
    pre: { authority: "pass", scope: "pass", policy: "fail" },
    post: { risk: "high", evidence: "partial", confidence: 0.62 },
    state: "DENY",
  },
  {
    id: "gov-1040",
    title: "Draft outreach email — Initech expansion",
    detail: "Context assembled from account history, support tickets, and renewal timeline.",
    capability: "draft.outreach.email",
    target: "Gmail",
    requestedBy: "Twin",
    requestedAt: "1h ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "medium", evidence: "complete", confidence: 0.88 },
    state: "HUMAN_APPROVED",
  },
];

export function GovernancePanel({ proposals = mockProposals }: GovernancePanelProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "denied">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = proposals.filter((p) => {
    if (filter === "all") return true;
    if (filter === "pending") return p.state === "AWAIT_HUMAN_APPROVAL";
    if (filter === "approved") return p.state === "HUMAN_APPROVED";
    if (filter === "denied") return p.state === "DENY";
    return true;
  });

  const pendingCount = proposals.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL").length;

  const stateStyles = {
    AWAIT_HUMAN_APPROVAL: "text-primary bg-primary/10",
    HUMAN_APPROVED: "text-success bg-success/10",
    DENY: "text-destructive bg-destructive/10",
    ALLOW_TO_PROPOSE: "text-muted-foreground bg-muted",
  };

  const stateLabels = {
    AWAIT_HUMAN_APPROVAL: "Awaiting Approval",
    HUMAN_APPROVED: "Approved",
    DENY: "Denied",
    ALLOW_TO_PROPOSE: "Allowed to Propose",
  };

  const stateIcons = {
    AWAIT_HUMAN_APPROVAL: AlertCircle,
    HUMAN_APPROVED: CheckCircle2,
    DENY: XCircle,
    ALLOW_TO_PROPOSE: ShieldCheck,
  };

  const riskColors = {
    low: "text-success bg-success/10",
    medium: "text-primary bg-primary/10",
    high: "text-destructive bg-destructive/10",
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gavel className="size-5 text-primary" />
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Governance
          </span>
        </div>
        {pendingCount > 0 && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">
            {pendingCount} pending
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-1">
        {[
          { id: "all" as const, label: "All" },
          { id: "pending" as const, label: "Pending" },
          { id: "approved" as const, label: "Approved" },
          { id: "denied" as const, label: "Denied" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
              filter === f.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Proposals */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <Shield className="size-12 mb-2 opacity-30" />
            <p className="text-sm">No proposals match this filter</p>
          </div>
        ) : (
          filtered.map((proposal) => {
            const Icon = stateIcons[proposal.state];
            const isExpanded = expandedId === proposal.id;

            return (
              <div
                key={proposal.id}
                className="rounded-lg border border-border bg-card overflow-hidden"
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : proposal.id)}
                  className="flex w-full items-start justify-between gap-2 p-3 hover:bg-accent/40 transition-colors"
                  aria-expanded={isExpanded}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md ${stateStyles[proposal.state]}`}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm text-foreground truncate">
                          {proposal.title}
                        </h4>
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${stateStyles[proposal.state]}`}
                        >
                          {stateLabels[proposal.state]}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${riskColors[proposal.post.risk]}`}
                        >
                          {proposal.post.risk} risk
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground truncate">
                        {proposal.detail}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {proposal.requestedAt}
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="size-3" />
                          {proposal.capability}
                        </span>
                        <span className="flex items-center gap-1">
                          <Shield className="size-3" />
                          {proposal.target}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono text-[10px] ${riskColors[proposal.post.risk]}`}>
                      {Math.round(proposal.post.confidence * 100)}%
                    </span>
                    <span className="text-muted-foreground">
                      {isExpanded ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border bg-background/50">
                    <div className="p-3 space-y-3">
                      {/* Pre-gate */}
                      <div className="rounded-md border border-border bg-card p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <ShieldCheck className="size-4 text-primary" />
                          <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                            Pre-proposal Gate
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div
                            className={`flex items-center gap-1.5 rounded px-2 py-1 ${proposal.pre.authority === "pass" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}
                          >
                            <Shield className="size-3" />
                            Authority: {proposal.pre.authority}
                          </div>
                          <div
                            className={`flex items-center gap-1.5 rounded px-2 py-1 ${proposal.pre.scope === "pass" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}
                          >
                            <FileText className="size-3" />
                            Scope: {proposal.pre.scope}
                          </div>
                          <div
                            className={`flex items-center gap-1.5 rounded px-2 py-1 ${proposal.pre.policy === "pass" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}
                          >
                            <Gavel className="size-3" />
                            Policy: {proposal.pre.policy}
                          </div>
                        </div>
                      </div>

                      {/* Post-gate */}
                      <div className="rounded-md border border-border bg-card p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="size-4 text-primary" />
                          <span className="font-mono text-[10px] uppercase tracking-widest text-primary">
                            Post-proposal Gate
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div
                            className={`flex items-center gap-1.5 rounded px-2 py-1 ${riskColors[proposal.post.risk]}`}
                          >
                            <AlertCircle className="size-3" />
                            Risk: {proposal.post.risk}
                          </div>
                          <div
                            className={`flex items-center gap-1.5 rounded px-2 py-1 ${proposal.post.evidence === "complete" ? "bg-success/10 text-success" : "bg-amber/10 text-amber"}`}
                          >
                            <FileText className="size-3" />
                            Evidence: {proposal.post.evidence}
                          </div>
                          <div
                            className={`flex items-center gap-1.5 rounded px-2 py-1 ${proposal.post.confidence >= 0.85 ? "bg-success/10 text-success" : proposal.post.confidence >= 0.6 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}
                          >
                            <CheckCircle2 className="size-3" />
                            Confidence: {Math.round(proposal.post.confidence * 100)}%
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t border-border">
                        {proposal.state === "AWAIT_HUMAN_APPROVAL" && (
                          <>
                            <button className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                              <CheckCircle2 className="size-3.5" />
                              Approve
                            </button>
                            <button className="flex-1 flex items-center justify-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                              <XCircle className="size-3.5" />
                              Deny
                            </button>
                            <button className="flex-1 flex items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-accent/60 transition-colors">
                              <Clock className="size-3.5" />
                              Defer
                            </button>
                          </>
                        )}
                        {proposal.state === "HUMAN_APPROVED" && (
                          <span className="flex-1 flex items-center justify-center gap-2 text-sm text-success">
                            <CheckCircle2 className="size-3.5" />
                            Executed at {proposal.requestedAt}
                          </span>
                        )}
                        {proposal.state === "DENY" && (
                          <span className="flex-1 flex items-center justify-center gap-2 text-sm text-destructive">
                            <XCircle className="size-3.5" />
                            Denied —{" "}
                            {proposal.pre.policy === "fail"
                              ? "Policy violation"
                              : "Insufficient evidence"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
