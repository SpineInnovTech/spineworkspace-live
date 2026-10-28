"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { PreparedIntent } from "@/lib/capability/intent";
import { verifyReceiptViaServerBoundary } from "@/lib/capability/receipt-client";

type Phase = "idle" | "preparing" | "review" | "approving" | "submitting" | "pending" | "verifying" | "unverified" | "verified" | "error";
type PreparedAction = {
  execution_plan: { id: string; capabilityId: string; normalizedInput: Record<string, unknown> };
  governance_decision: { id: string; decision: string; executionPlanId?: string };
};
const decisions = ["allowed", "approval_required", "bounded_delegation", "denied", "blocked"];
const executableDecisions = ["allowed", "approval_required", "bounded_delegation"];
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function text(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }
function errorMessage(data: Record<string, unknown>, fallback: string): string {
  return text(data.message) ? data.message : text(data.error) ? data.error : fallback;
}
function parsePrepared(value: Record<string, unknown>, capabilityId: string): PreparedAction | null {
  const plan = value.execution_plan;
  const decision = value.governance_decision;
  if (!record(plan) || !text(plan.id) || plan.capabilityId !== capabilityId || !record(plan.normalizedInput) ||
      !record(decision) || !text(decision.id) || !text(decision.decision) || !decisions.includes(decision.decision) ||
      (decision.executionPlanId !== undefined && decision.executionPlanId !== plan.id)) return null;
  return value as unknown as PreparedAction;
}
async function readBody(response: Response): Promise<Record<string, unknown>> {
  const value: unknown = await response.json();
  if (!record(value)) throw new Error("The action service returned an invalid response.");
  return value;
}

/** Executes only an explicit canonical proposal. The server retains all authority. */
export function InboxActionReview({ intent, label }: { intent: PreparedIntent; label: string }) {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [plan, setPlan] = useState<PreparedAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [execution, setExecution] = useState<Record<string, unknown> | null>(null);
  const busy = useRef(false);
  const submitted = useRef(false);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);

  const prepare = async () => {
    setOpen(true);
    if (busy.current || plan || submitted.current) return;
    busy.current = true;
    setPlan(null);
    setError(null);
    setExecution(null);
    setPhase("preparing");
    try {
      const response = await fetch("/api/capability/prepare", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(intent),
      });
      const body = await readBody(response);
      if (!active.current) return;
      if (!response.ok) throw new Error(errorMessage(body, "Unable to prepare this action."));
      const prepared = parsePrepared(body, intent.capability_id);
      if (!prepared) throw new Error("Action details could not be confirmed. Nothing was submitted.");
      setPlan(prepared);
      setPhase("review");
    } catch (cause) {
      if (!active.current) return;
      setError(cause instanceof Error ? cause.message : "Unable to prepare this action.");
      setPhase("error");
    } finally { busy.current = false; }
  };

  const verify = async (payload: Record<string, unknown>) => {
    const receiptId = payload.receipt_id ?? payload.receiptId;
    if (!text(receiptId)) {
      setError("A signed receipt is not available yet.");
      setPhase("unverified");
      return;
    }
    setPhase("verifying");
    const result = await verifyReceiptViaServerBoundary({ receiptId, executionPayload: payload, ...(intent.work_id ? { workId: intent.work_id } : {}) });
    if (!active.current) return;
    if (result.valid === true && result.cryptographicallyVerified === true && result.reconciled === true && result.receiptId === receiptId) {
      setError(null);
      setPhase("verified");
    } else {
      setError(result.error || "The outcome could not be verified yet.");
      setPhase("unverified");
    }
  };

  const confirm = async () => {
    if (busy.current || submitted.current || !plan || !executableDecisions.includes(plan.governance_decision.decision)) return;
    busy.current = true;
    setError(null);
    const ids = { execution_plan_id: plan.execution_plan.id, governance_decision_id: plan.governance_decision.id };
    try {
      let approvalToken: string | undefined;
      if (plan.governance_decision.decision === "approval_required") {
        setPhase("approving");
        const response = await fetch("/api/capability/approve", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...ids, review_notes: "Approved by the user in Inbox" }),
        });
        const body = await readBody(response);
        if (!active.current) return;
        if (!response.ok) throw new Error(errorMessage(body, "Approval was not granted."));
        if (!text(body.approval_token) ||
            (body.execution_plan_id !== undefined && body.execution_plan_id !== ids.execution_plan_id) ||
            (body.governance_decision_id !== undefined && body.governance_decision_id !== ids.governance_decision_id)) {
          throw new Error("Approval could not be confirmed. Nothing was submitted.");
        }
        approvalToken = body.approval_token;
      }
      if (!active.current) return;
      submitted.current = true;
      setPhase("submitting");
      const response = await fetch("/api/capability/execute", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...ids, ...(approvalToken ? { approval_token: approvalToken } : {}) }),
      });
      const body = await readBody(response);
      if (!active.current) return;
      if (!response.ok) throw new Error(errorMessage(body, "Submission could not be confirmed. Check the action status before trying again."));
      setExecution(body);
      if (body.ok === false || body.state === "failed") throw new Error(errorMessage(body, "The action failed."));
      if (response.status === 202 || body.complete !== true || body.reconciled !== true) {
        setPhase("pending");
        return;
      }
      await verify(body);
    } catch (cause) {
      if (!active.current) return;
      setError(cause instanceof Error ? cause.message : "Submission could not be confirmed.");
      setPhase("error");
    } finally { busy.current = false; }
  };

  const retryVerification = async () => {
    if (busy.current || !execution) return;
    busy.current = true;
    setError(null);
    try { await verify(execution); } finally { busy.current = false; }
  };
  const working = ["preparing", "approving", "submitting", "verifying"].includes(phase);
  const canConfirm = plan && executableDecisions.includes(plan.governance_decision.decision) && !submitted.current;
  return <>
    <Button size="sm" onClick={() => void prepare()} disabled={working}>Review action</Button>
    <Dialog open={open} onOpenChange={(next) => { if (!busy.current) setOpen(next); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Review action</DialogTitle><DialogDescription>{label}</DialogDescription></DialogHeader>
        {plan && <div className="space-y-3 text-sm">
          <p className="font-medium">Proposed changes</p>
          <dl className="space-y-2 rounded-lg border p-3">
            {Object.entries(plan.execution_plan.normalizedInput).map(([key, value]) => <div key={key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
              <dt className="break-words text-muted-foreground">{key}</dt><dd className="break-words">{typeof value === "string" ? value : JSON.stringify(value)}</dd>
            </div>)}
          </dl>
          {plan.governance_decision.decision === "approval_required" && <p>Approval is required before this action can run.</p>}
          {["denied", "blocked"].includes(plan.governance_decision.decision) && <p role="status">This action is {plan.governance_decision.decision}. Nothing was submitted.</p>}
        </div>}
        {working && <p role="status">{phase === "preparing" ? "Preparing action…" : phase === "approving" ? "Requesting approval…" : phase === "verifying" ? "Verifying outcome…" : "Submitting action…"}</p>}
        {phase === "pending" && <p role="status">Submitted — awaiting confirmation.</p>}
        {phase === "unverified" && <p role="status">Submitted — outcome not verified.</p>}
        {phase === "verified" && <p role="status">Action completed. Outcome verified.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" disabled={working} onClick={() => setOpen(false)}>Close review</Button>
          {phase === "unverified" && <Button disabled={working} onClick={() => void retryVerification()}>Check verification</Button>}
          {canConfirm && <Button disabled={working} onClick={() => void confirm()}>{plan?.governance_decision.decision === "approval_required" ? "Approve and run" : "Run action"}</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
