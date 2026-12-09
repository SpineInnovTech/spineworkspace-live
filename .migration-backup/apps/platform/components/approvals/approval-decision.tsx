"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleTextarea } from "@/components/console/console-fields";
import { parseApprovalOutcome, type ApprovalOutcome } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { parseApprovalWorkflow, type ApprovalWorkflow } from "@/lib/approval-workflow";
import { twinHomeHref } from "@/lib/console-navigation";
import { trackEvent } from "@/lib/analytics";
import { formatAccessTime } from "@/components/access/access-data";

export function ApprovalDecision({ scope, planId, planHash }: { scope: BoardScope; planId: string; planHash: string }) {
  const scopeKey = boardScopeKey(scope);
  const [workflow, setWorkflow] = useState<ApprovalWorkflow | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [decisionBlocked, setDecisionBlocked] = useState(false);
  const requestIdentity = useRef<{ signature: string; id: string } | null>(null);
  const generation = useRef(0);
  const active = useRef(true);
  const scopeRef = useRef(scopeKey);
  scopeRef.current = scopeKey;
  const { tenantId, workspaceId } = scope;
  const read = useCallback(async (signal?: AbortSignal) => {
    const current = ++generation.current;
    const response = await fetch(`/api/v1/govern/approvals/${planId}/workflow`, {
      headers: { [BOARD_SCOPE_HEADER]: scopeKey }, credentials: "same-origin", cache: "no-store", signal,
    });
    if (!response.ok) throw new Error("The current decision and execution evidence could not be read. Refresh before taking action.");
    const body = await response.json() as { workflow?: ApprovalWorkflow };
    const value = body.workflow;
    const parsed = value ? parseApprovalWorkflow({ mode: "review_only", scope: { tenantId, workspaceId },
      review: value.review, outcome: value.outcome, inputReview: value.inputReview }, { tenantId, workspaceId, planId }) : null;
    if (!parsed || parsed.review.planHash !== planHash) throw new Error("The saved plan changed. Reload this page to review it again.");
    if (active.current && generation.current === current && scopeRef.current === scopeKey) {
      setWorkflow(parsed);
    }
    return parsed;
  }, [scopeKey, tenantId, workspaceId, planId, planHash]);

  useEffect(() => {
    active.current = true;
    const controller = new AbortController();
    setWorkflow(null); setError(""); setConfirmed(false); setDecisionBlocked(false); setReason(""); requestIdentity.current = null;
    void read(controller.signal).catch((e: unknown) => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Review unavailable."); });
    return () => { active.current = false; generation.current++; controller.abort(); };
  }, [read]);

  async function refresh() {
    setBusy(true); if (!decisionBlocked) setError("");
    try { await read(); } catch (e) { setWorkflow(null); if (!decisionBlocked) setError(e instanceof Error ? e.message : "Review unavailable."); }
    finally { if (active.current) setBusy(false); }
  }
  async function decide(decision: "approve" | "reject") {
    if (!workflow || busy || decisionBlocked) return;
    setBusy(true); setError("");
    const decisionReason = decision === "approve" && workflow.outcome.decision?.decision === "approve" ? workflow.outcome.decision.reason : reason;
    const signature = JSON.stringify([scopeKey, planId, planHash, decision, decisionReason]);
    if (requestIdentity.current?.signature !== signature) requestIdentity.current = { signature, id: crypto.randomUUID() };
    try {
      const response = await fetch(`/api/v1/govern/approvals/${planId}/decide`, {
        method: "POST", headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scopeKey }, credentials: "same-origin",
        body: JSON.stringify({ decision, plan_hash: planHash, governance_decision_id: workflow.outcome.governance_decision_id,
          idempotency_key: requestIdentity.current.id, reason: decisionReason }), signal: AbortSignal.timeout(50_000),
      });
      const raw: unknown = await response.json();
      if (!active.current || scopeRef.current !== scopeKey) return;
      const outcome = raw && typeof raw === "object" && "outcome" in raw ?
        parseApprovalOutcome(raw.outcome, { tenantId, workspaceId, planId, planHash }) : null;
      const code = raw && typeof raw === "object" && "error" in raw ? raw.error : null;
      if (!response.ok && ["plan_domain_context_required", "plan_domain_changed", "domain_contributor_required", "domain_policy_invalid", "domain_membership_required"].includes(String(code))) {
        trackEvent("approval_decision_submitted", {
          decision,
          outcome: "blocked",
          surface: "platform_console",
        });
        setDecisionBlocked(true); setConfirmed(false);
        // The catch still independently reads the owner. An unavailable read
        // must not turn this definite authorization denial into a retry hint.
        throw new Error(code === "plan_domain_context_required"
          ? "This saved plan lacks verified domain context. Approval and execution are unavailable under the current domain policy. Ask an administrator to review the plan's authority; repeating this request cannot add that context."
          : "Current domain authority does not permit this decision. Ask an administrator to review your access before taking further action.");
      }
      if (!response.ok && code === "execution_authority_denied") {
        trackEvent("approval_decision_submitted", {
          decision,
          outcome: "blocked",
          surface: "platform_console",
        });
        setDecisionBlocked(true); setConfirmed(false);
        throw new Error("Approval is saved, but execution was blocked by its current permissions or policy. Review its authority and execution evidence before taking further action. A claimed action must not be retried automatically.");
      }
      // Always read separately after the command, including a lost/rejected response.
      const current = await read();
      if (!response.ok && code === "execution_service_unavailable") throw new Error("Approval is saved, but the execution service is unavailable. Check independent execution readback before taking further action.");
      if (!response.ok || !outcome) throw new Error(current.outcome.decision ?
        "The decision is saved. Review its current execution status below before taking another action." :
        "The decision was not confirmed. Review the current status before retrying.");
      trackEvent("approval_decision_submitted", {
        decision,
        outcome: "confirmed",
        surface: "platform_console",
      });
      setConfirmed(false);
    } catch (e) {
      try { await read(); } catch { setWorkflow(null); }
      if (active.current && scopeRef.current === scopeKey) setError(e instanceof Error ? e.message : "Decision not confirmed. Refresh its status.");
    } finally { if (active.current && scopeRef.current === scopeKey) setBusy(false); }
  }
  const outcome = workflow?.outcome;
  const closed = Boolean(outcome?.execution || outcome?.decision?.decision === "reject");
  return <Panel title="Decision and execution" description="Decisions are saved against this exact plan. Completion requires independently observed effects.">
    <div className="space-y-4">
      {error && <Banner variant="warning" title="Check current status">{error}</Banner>}
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void refresh()}>Refresh decision and receipt</Button>
      {!workflow ? <p role="status" className="text-sm leading-6">{error ? "Current authority is unavailable. Decision controls are paused." : "Loading current decision authority…"}</p> : <>
        <p role="status" className="text-sm font-medium leading-6">{outcomeStatus(workflow.outcome)}</p>
        {outcome?.work_id && <p className="text-sm leading-6">Work item retained: <span className="font-mono break-all">{outcome.work_id}</span></p>}
        {outcome?.work_id && <Button asChild variant="link" className="h-auto px-0">
          <a href={twinHomeHref({ workId: outcome.work_id, planId })}>Open Twin in the Workbench</a>
        </Button>}
        {outcome?.history.map((item) => <div key={item.id} className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm">
          <p>{item.decision === "approve" ? "Approved" : "Rejected"} by {item.decided_by} · {formatAccessTime(item.decided_at)}</p>
          {item.reason && <p className="whitespace-pre-wrap">{item.reason}</p>}
          <p className="break-all font-mono text-sm leading-6">Decision receipt: {item.id}</p>
        </div>)}
        {outcome?.execution && <div className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm">
          <p>Execution: <span className="font-mono break-all">{outcome.execution.id}</span></p>
          {outcome.execution.refusal ? <>
            <p>Stopped before provider dispatch. Resolve the refusal and prepare a new plan.</p>
            <p>Refusal receipt: <span className="font-mono break-all">{outcome.execution.refusal.id}</span></p>
            <p>{outcome.execution.refusal.reason.replaceAll("_", " ")} · {formatAccessTime(outcome.execution.refusal.refusedAt)}</p>
          </> : outcome.execution.receipt ? <>
            <p>Receipt: <span className="font-mono break-all">{outcome.execution.receipt.id}</span></p>
            <p>{outcome.execution.receipt.independent_readback_count} of {outcome.execution.receipt.expected_effect_count} effects independently verified</p>
          </> : <p>A durable execution claim exists, but dispatch and completion are unconfirmed. Do not retry or create a replacement plan until the owner has inspected its execution evidence.</p>}
        </div>}
        {workflow.inputReview.available ? <details open={!closed}>
          <summary className="font-medium cursor-pointer">Complete action inputs and verification conditions</summary>
          <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-all rounded bg-muted p-3 text-xs">{JSON.stringify(workflow.inputReview.value, null, 2)}</pre>
        </details> : <Banner variant="warning" title="Full action review unavailable">This plan contains private or unsupported input. Approve it in its originating workflow; you can still reject it here.</Banner>}
        {!closed && <div className="space-y-3">
          <label className="block text-sm leading-6">{outcome?.decision?.decision === "approve" ? "Rejection note" : "Decision note"}<ConsoleTextarea maxLength={4_000} value={reason} disabled={busy} onChange={(event) => setReason(event.target.value)} /></label>
          {outcome?.decision?.decision === "approve" && <p className="text-sm leading-6 text-muted-foreground">Resuming keeps the original approval and note; it does not create a second decision.</p>}
          {workflow.inputReview.available && <label className="flex gap-2 text-sm leading-6"><input type="checkbox" checked={confirmed} disabled={busy} onChange={(event) => setConfirmed(event.target.checked)} />I reviewed the full inputs and declared effects, and authorize this exact action.</label>}
          <div className="flex gap-3">
            <Button type="button" disabled={busy || decisionBlocked || !confirmed || !workflow.inputReview.available} onClick={() => void decide("approve")}>{outcome?.decision ? "Resume approved execution" : "Approve and execute"}</Button>
            <Button type="button" variant="outline" disabled={busy || decisionBlocked} onClick={() => void decide("reject")}>Reject plan</Button>
          </div>
        </div>}
      </>}
    </div>
  </Panel>;
}

function outcomeStatus(outcome: ApprovalOutcome): string {
  if (outcome.decision?.decision === "reject") return "Rejected — execution is blocked.";
  if (outcome.execution?.refusal) return "Execution refused — no provider dispatch. A new plan is required.";
  if (outcome.complete) return "Execution verified by independent readback.";
  if (outcome.execution?.receipt) return "Execution has a receipt, but its intended effects are not fully verified.";
  if (outcome.execution) return "Execution claimed; dispatch and completion are unconfirmed.";
  if (outcome.decision?.decision === "approve") return "Approval saved; execution has not been claimed.";
  return "Awaiting an operator decision.";
}
