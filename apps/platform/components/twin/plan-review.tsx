"use client";

import { useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";

import {
  decidePlan,
  newIdempotencyKey,
  type TwinClientOptions,
} from "@/lib/twin/surface-client";
import type {
  TwinApprovalState,
  TwinCommandResult,
  TwinPlanView,
} from "@/lib/twin/surface-contract";

const APPROVAL_LABEL: Record<TwinApprovalState, string> = {
  not_required: "No approval required",
  pending: "Awaiting your decision",
  approved: "Approved (execution not yet confirmed)",
  rejected: "Rejected",
  expired: "Approval expired",
  revoked: "Approval revoked",
  invalidated: "Plan changed. Approval no longer applies",
};

export function PlanReview({
  workId,
  plan,
  client,
  onDecided,
}: {
  workId: string;
  plan: TwinPlanView;
  client?: TwinClientOptions;
  onDecided: () => void;
}) {
  const [pending, setPending] = useState<"approve" | "reject" | null>(null);
  const [result, setResult] = useState<TwinCommandResult | null>(null);
  const keys = useRef<Record<string, string>>({});

  const decide = async (decision: "approve" | "reject") => {
    if (pending) return;
    const scope = `${plan.planId}:${plan.version}:${plan.digest}:${decision}`;
    keys.current[scope] ??= newIdempotencyKey();
    setPending(decision);
    const outcome = await decidePlan(
      {
        workId,
        planId: plan.planId,
        planVersion: plan.version,
        planDigest: plan.digest,
        decision,
        idempotencyKey: keys.current[scope],
      },
      client
    );
    setResult(outcome);
    setPending(null);
    if (outcome.outcome === "accepted" || outcome.outcome === "conflict") onDecided();
  };

  const decidable = plan.approvalState === "pending" && plan.canDecide && !pending;

  return (
    <section aria-label="Plan for review" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <header className="flex items-start justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <ShieldCheck className="size-4 text-primary" aria-hidden /> Plan v{plan.version}
        </h3>
        <span className="text-xs text-muted-foreground">{APPROVAL_LABEL[plan.approvalState]}</span>
      </header>

      <ol className="flex flex-col gap-2">
        {plan.actions.map((a) => (
          <li key={a.actionRef} className="rounded-md border border-border p-2 text-xs">
            <p className="font-medium">{a.title}</p>
            <p className="text-muted-foreground">
              Affects {a.targetLabel} <span className="font-mono">({a.targetRef})</span>
            </p>
            <p className="font-mono text-[10px] text-muted-foreground">capability {a.capability}</p>
          </li>
        ))}
      </ol>

      <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
        <div>
          <dt className="font-medium">Expected outcome</dt>
          <dd className="text-muted-foreground">{plan.expectedOutcome}</dd>
        </div>
        <div>
          <dt className="font-medium">How it will be verified</dt>
          <dd className="text-muted-foreground">{plan.verificationMethod}</dd>
        </div>
      </dl>

      {plan.constraints.length > 0 ? (
        <ul className="list-disc pl-4 text-xs text-muted-foreground">
          {plan.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      ) : null}

      {plan.approvalState === "pending" ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!decidable}
              onClick={() => void decide("approve")}
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending === "approve" ? "Submitting..." : "Approve plan"}
            </button>
            <button
              type="button"
              disabled={!decidable}
              onClick={() => void decide("reject")}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending === "reject" ? "Submitting..." : "Reject"}
            </button>
          </div>
          {!plan.canDecide ? (
            <p className="text-xs text-muted-foreground">
              {plan.decisionBlockedReason ?? "You cannot decide this plan."}
            </p>
          ) : null}
        </div>
      ) : null}

      {result ? (
        <p
          role={result.outcome === "accepted" ? "status" : "alert"}
          className={result.outcome === "accepted" ? "text-xs text-muted-foreground" : "text-xs text-destructive"}
        >
          {result.message}
        </p>
      ) : null}
    </section>
  );
}
