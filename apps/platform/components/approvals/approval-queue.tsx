"use client";

import { useState, useEffect } from "react";
import { Check, X, ShieldAlert } from "lucide-react";
import type { Proposal } from "@/lib/types";

type Decision = "approved" | "rejected";

export function ApprovalQueue() {
  const [items, setItems] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [decided, setDecided] = useState<Record<string, Decision>>({});

  useEffect(() => {
    fetch("/api/v1/governance/proposals", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((body) => setItems(Array.isArray(body.data) ? body.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const decide = (id: string, decision: Decision) => {
    setDecided((prev) => ({ ...prev, [id]: decision }));
    setTimeout(() => {
      setItems((prev) => prev.filter((a) => a.id !== id));
    }, 700);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
        Loading proposals...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-16 text-center">
        <Check className="size-6 text-success" />
        <p className="text-sm font-medium">Queue is clear</p>
        <p className="text-xs text-muted-foreground">
          Nothing waiting on your decision. Agents will propose here.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((apr) => {
        const decision = decided[apr.id];
        return (
          <li
            key={apr.id}
            className={`rounded-lg border bg-card p-4 transition-opacity ${
              decision ? "opacity-40" : "opacity-100"
            } ${apr.post.risk === "high" ? "border-destructive/40" : "border-border"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {apr.requestedBy} · {apr.id}
                  </span>
                  <span
                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      apr.post.risk === "high"
                        ? "bg-destructive/10 text-destructive"
                        : apr.post.risk === "medium"
                          ? "bg-primary/10 text-primary"
                          : "bg-success/10 text-success"
                    }`}
                  >
                    {apr.post.risk === "high" && <ShieldAlert className="size-3" />}
                    {apr.post.risk} risk
                  </span>
                </div>
                <h2 className="mt-1.5 text-sm font-medium">{apr.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{apr.detail}</p>
                <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                  Target: {apr.target} · requested {apr.requestedAt}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {decision ? (
                  <span
                    className={`font-mono text-[11px] uppercase tracking-wider ${
                      decision === "approved" ? "text-success" : "text-destructive"
                    }`}
                  >
                    {decision}
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => decide(apr.id, "rejected")}
                      className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
                    >
                      <X className="size-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => decide(apr.id, "approved")}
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
      })}
    </ul>
  );
}
