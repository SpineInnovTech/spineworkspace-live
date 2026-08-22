"use client";

import { useState, useEffect } from "react";
import { Check, X, ShieldAlert, ShieldCheck, ShieldX, BarChart2 } from "lucide-react";
import type { Proposal, ProposalState } from "@/lib/types";

export function GovernanceQueue() {
  const [items, setItems] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [decided, setDecided] = useState<Record<string, "HUMAN_APPROVED" | "DENY">>({});

  useEffect(() => {
    fetch("/api/v1/governance/proposals", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((body) => setItems(Array.isArray(body.data) ? body.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const decide = (id: string, decision: "HUMAN_APPROVED" | "DENY") => {
    setDecided((prev) => ({ ...prev, [id]: decision }));
    setTimeout(() => {
      setItems((prev) => prev.map((p) => (p.id === id ? { ...p, state: decision } : p)));
    }, 600);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
        Loading proposals...
      </div>
    );
  }

  const pending = items.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL");
  const resolved = items.filter((p) => p.state !== "AWAIT_HUMAN_APPROVAL");

  return (
    <div className="flex flex-col gap-6">
      {/* Pending */}
      {pending.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
          <ShieldCheck className="size-6 text-success" />
          <p className="text-sm font-medium">Queue is clear</p>
          <p className="text-xs text-muted-foreground">No proposals awaiting your decision.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Awaiting approval — {pending.length}
          </h2>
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
        </div>
      )}

      {/* Resolved */}
      {resolved.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Resolved — {resolved.length}
          </h2>
          <ul className="flex flex-col gap-2 opacity-60">
            {resolved.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                pendingDecision={undefined}
                onDecide={decide}
              />
            ))}
          </ul>
        </div>
      )}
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
  onDecide: (id: string, d: "HUMAN_APPROVED" | "DENY") => void;
}) {
  const riskColors = {
    low: "bg-success/10 text-success",
    medium: "bg-primary/10 text-primary",
    high: "bg-destructive/10 text-destructive",
  };

  const stateLabel: Record<ProposalState, { label: string; icon: typeof ShieldCheck }> = {
    ALLOW_TO_PROPOSE: { label: "Allowed", icon: ShieldCheck },
    AWAIT_HUMAN_APPROVAL: { label: "Awaiting", icon: ShieldAlert },
    HUMAN_APPROVED: { label: "Approved", icon: ShieldCheck },
    DENY: { label: "Denied", icon: ShieldX },
  };

  const currentState = pendingDecision ?? proposal.state;
  const stateCfg = stateLabel[currentState];
  const StateIcon = stateCfg.icon;
  const isPending = proposal.state === "AWAIT_HUMAN_APPROVAL" && !pendingDecision;

  return (
    <li
      className={`rounded-lg border bg-card p-4 transition-opacity ${
        pendingDecision ? "opacity-50" : "opacity-100"
      } ${proposal.post.risk === "high" ? "border-destructive/30" : "border-border"}`}
    >
      {/* Gate 1 badges */}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Gate 1
        </span>
        {(["authority", "scope", "policy"] as const).map((k) => (
          <span
            key={k}
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
              proposal.pre[k] === "pass"
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {k} {proposal.pre[k]}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {proposal.id}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${riskColors[proposal.post.risk]}`}
            >
              {proposal.post.risk === "high" && <ShieldAlert className="inline size-3 mr-1" />}
              {proposal.post.risk} risk
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              confidence {Math.round(proposal.post.confidence * 100)}%
            </span>
          </div>
          <h3 className="mt-1.5 text-sm font-medium">{proposal.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{proposal.detail}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <BarChart2 className="size-3" />
              {proposal.capability}
            </span>
            <span>→ {proposal.target}</span>
            <span>{proposal.requestedAt}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isPending ? (
            <span
              className={`flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${
                currentState === "HUMAN_APPROVED"
                  ? "text-success"
                  : currentState === "DENY"
                    ? "text-destructive"
                    : "text-muted-foreground"
              }`}
            >
              <StateIcon className="size-3.5" />
              {stateCfg.label}
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onDecide(proposal.id, "DENY")}
                className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
              >
                <X className="size-3.5" />
                Deny
              </button>
              <button
                type="button"
                onClick={() => onDecide(proposal.id, "HUMAN_APPROVED")}
                className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Check className="size-3.5" />
                Approve
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
