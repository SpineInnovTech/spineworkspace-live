"use client";

import { useEffect, useState } from "react";
import { getPendingApprovals, decideProposal } from "@/app/(workspace)/platform/console/_lib/estate-api";
import type { PendingApproval } from "@/app/(workspace)/platform/console/_lib/types";

function RiskBadge({ risk }: { risk?: PendingApproval["risk"] }) {
  if (!risk) return <span className="text-[var(--iw-text-muted)]">—</span>;
  const config = {
    critical: { bg: "bg-[var(--iw-danger-soft)] text-[var(--iw-danger)]" },
    high: { bg: "bg-[var(--iw-danger-soft)] text-[var(--iw-danger)]" },
    medium: { bg: "bg-[var(--iw-warning-soft)] text-[var(--iw-warning)]" },
    low: { bg: "bg-[var(--iw-success-soft)] text-[var(--iw-success)]" },
  };
  const c = config[risk] || config.low;
  return (
    <span className={`${c.bg} px-2.5 py-1 rounded-full text-xs font-semibold uppercase`}>
      {risk}
    </span>
  );
}

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<PendingApproval[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState("");

  useEffect(() => {
    getPendingApprovals().then((a) => {
      setApprovals(a);
      setLoading(false);
    }).catch((cause: unknown) => { setError(cause instanceof Error ? cause.message : "Console service unavailable."); setLoading(false); });
  }, []);

  const handleDecision = async (id: string, decision: "approved" | "denied") => {
    const note = reviewNote.trim();
    if (decision === "denied" && !note) {
      setActionMessage("A review note is required to deny a proposal.");
      return;
    }
    const res = await decideProposal(id, decision, note || undefined);
    if (res.success) {
      setApprovals((prev) => prev.filter((item) => item.id !== id));
      setActionMessage(`Proposal ${id} has been ${decision} via the fail-closed governance gate.`);
    } else {
      setActionMessage(`Failed to record decision for ${id}: ${res.error || "Request failed"}`);
    }
    setTimeout(() => setActionMessage(null), 5000);
  };

  return (
    <div className="flex min-h-full bg-[var(--iw-bg-primary)]">
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {error && <p role="alert" className="m-6 rounded border p-4">{error}</p>}
          <div className="page-container max-w-7xl">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                  Founder Decision Authority
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Pending Consequential Approvals
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  High-risk and mutating actions prepared by AI Twins requiring human approval before execution
                </p>
              </div>
            </div>

            {actionMessage && (
              <div className="mt-4 p-4 rounded-lg bg-[var(--iw-success-soft)] border border-[var(--iw-success)] text-[var(--iw-success)] text-sm font-semibold">
                {actionMessage}
              </div>
            )}

            {/* Approvals Cards */}
            <div className="mt-8">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--iw-text-muted)]">
                Review note
              </label>
              <textarea
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="Written by the founder. Deny requires a note. Approve sends one only when this is filled."
                className="mt-2 w-full min-h-20 rounded-lg border border-[var(--iw-border)] bg-[var(--iw-bg-secondary)] px-3 py-2 text-sm text-[var(--iw-text-primary)] outline-none"
              />
            </div>

            <div className="mt-8 space-y-4">
              {loading ? (
                <div className="p-8 text-center text-[var(--iw-text-muted)]">
                  Loading pending governance gates...
                </div>
              ) : approvals.length === 0 ? (
                <div className="card text-center py-12">
                  <p className="text-lg font-semibold text-[var(--iw-text-primary)]">
                    No pending proposals were returned
                  </p>
                  <p className="text-sm text-[var(--iw-text-muted)] mt-1">
                    The gateway list was empty, or the request did not succeed.
                  </p>
                </div>
              ) : (
                approvals.map((appr) => (
                  <div key={appr.id} className="card flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <RiskBadge risk={appr.risk} />
                        <span className="font-mono text-xs text-[var(--iw-text-muted)]">
                          {appr.capability || "—"}
                        </span>
                        <span className="text-xs text-[var(--iw-text-muted)]">• {appr.requestedAt || "—"}</span>
                      </div>
                      <h3 className="text-base font-semibold text-[var(--iw-text-primary)]">
                        {appr.title || "—"}
                      </h3>
                      <p className="text-sm text-[var(--iw-text-muted)] mt-1">
                        {appr.description || "—"}
                      </p>
                      <p className="text-xs text-[var(--iw-primary)] mt-2 font-mono">
                        Requested by: {appr.requestedBy || "—"}
                        {appr.confidence !== undefined
                          ? ` (Confidence: ${(appr.confidence * 100).toFixed(0)}%)`
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleDecision(appr.id, "denied")}
                        className="px-4 py-2 border border-[var(--iw-border)] hover:bg-[var(--iw-bg-hover)] text-[var(--iw-text-primary)] text-sm rounded-lg font-semibold transition-colors"
                      >
                        Deny
                      </button>
                      <button
                        onClick={() => handleDecision(appr.id, "approved")}
                        className="px-4 py-2 bg-[var(--iw-primary)] hover:bg-[var(--iw-primary-hover)] text-[var(--iw-primary-foreground)] text-sm rounded-lg font-semibold transition-colors"
                      >
                        Approve & Execute
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
