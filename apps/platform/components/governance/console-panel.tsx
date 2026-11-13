"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Banner, Button, consoleFieldLabelClass, Panel, PlatformBadge } from "@spineworkspace/design-system";
import { parseGovernanceConsoleEvidence, type GovernanceConsoleEvidence, type GovernanceConsolePolicy,
  type GovernanceConsoleRow, type GovernanceConsoleView } from "@spineworkspace/contracts";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
import { ConsoleInput, ConsoleTextarea, consoleFactMonoClass, consoleFactValueClass, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import type { GovernanceConsoleRead } from "@/lib/governance-console";

function stateLabel(row: GovernanceConsoleRow): string {
  if (row.outcome.complete) return "Independently verified";
  if (row.outcome.execution?.receipt) return row.outcome.execution.receipt.state.replaceAll("_", " ");
  if (row.outcome.execution) return "Dispatched · receipt pending";
  if (row.outcome.decision?.decision === "reject") return "Rejected";
  if (row.outcome.decision?.decision === "approve") return "Approved · not dispatched";
  return row.policyDecision === "blocked" ? "Blocked by policy" : row.policyDecision === "allowed" ? "Allowed · not dispatched" : "Awaiting review";
}
function PlanDetails({ row }: { row: GovernanceConsoleRow }) {
  return <details className={consoleRecordClass}>
    <summary className={`cursor-pointer ${consoleRecordTitleClass}`}>{row.capabilityId} · {stateLabel(row)}</summary>
    <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <div><dt className={consoleFieldLabelClass}>Plan</dt><dd className={consoleFactMonoClass}>{row.planId}</dd></div>
      <div><dt className={consoleFieldLabelClass}>Correlation</dt><dd className={consoleFactMonoClass}>{row.correlationId}</dd></div>
      <div><dt className={consoleFieldLabelClass}>Policy decision</dt><dd className={consoleFactValueClass}>{row.policyDecision.replaceAll("_", " ")}</dd></div>
      <div><dt className={consoleFieldLabelClass}>Decision record</dt><dd className={consoleFactMonoClass}>{row.outcome.governance_decision_id}</dd></div>
      <div><dt className={consoleFieldLabelClass}>Policy version record</dt><dd className={consoleFactMonoClass}>{row.policySnapshotId}</dd></div>
      <div><dt className={consoleFieldLabelClass}>Work item</dt><dd className={row.outcome.work_id ? consoleFactMonoClass : consoleFactValueClass}>{row.outcome.work_id ?? "No Work item attached"}</dd></div>
      <div><dt className={consoleFieldLabelClass}>Execution</dt><dd className={row.outcome.execution?.id ? consoleFactMonoClass : consoleFactValueClass}>{row.outcome.execution?.id ?? "No dispatch recorded"}</dd></div>
    </dl>
    <ol className="mt-4 space-y-2 border-l border-border pl-4 text-sm leading-6">
      <li>Plan saved · {formatAccessTime(row.requestedAt)}</li>
      {row.outcome.history.map(review => <li key={review.id}>{review.decision === "approve" ? "Approved" : "Rejected"} by {review.decided_by} · {formatAccessTime(review.decided_at)}<p className="text-muted-foreground">{review.reason || "No review note"}</p></li>)}
      {row.outcome.execution ? <li>Execution claimed · {formatAccessTime(row.outcome.execution.claimed_at)}</li> : null}
      {row.outcome.execution?.receipt ? <li>Receipt {row.outcome.execution.receipt.id} · {formatAccessTime(row.outcome.execution.receipt.reconciled_at)}<p className="text-muted-foreground">{row.outcome.execution.receipt.independent_readback_count} of {row.outcome.execution.receipt.expected_effect_count} expected effects independently observed.</p></li> : null}
    </ol>
  </details>;
}

type PolicyInput = { decisionTtlSeconds: number; approverRoles: string[]; blockedCapabilityIds: string[]; reason: string };
function PolicyEditor({ policy, busy, save }: { policy: GovernanceConsolePolicy; busy: boolean; save(input: PolicyInput): Promise<void> }) {
  const [ttl, setTtl] = useState(policy.decisionTtlSeconds);
  const [roles, setRoles] = useState(policy.approverRoles);
  const [blocked, setBlocked] = useState(policy.blockedCapabilityIds.join("\n"));
  const [reason, setReason] = useState("");
  const supported = policy.approverRoles.every(role => ["Owner", "Admin", "Approver", "Manager"].includes(role));
  const submit = async (event: FormEvent) => { event.preventDefault(); await save({ decisionTtlSeconds: ttl,
    approverRoles: [...new Set(["Owner", "Admin", ...roles])], blockedCapabilityIds: [...new Set(blocked.split(/[\n,]/).map(item => item.trim()).filter(Boolean))], reason: reason.trim() }); };
  return <form onSubmit={submit} className="space-y-4">
    <p className="text-sm leading-6 text-muted-foreground">This policy applies across the tenant. Changes affect new decisions; previously prepared plans must be reviewed again against the current policy.</p>
    <label className="block text-sm leading-6 font-medium">Decision validity in seconds<ConsoleInput type="number" min={30} max={3600} required value={ttl} onChange={event => setTtl(Number(event.target.value))} disabled={busy || !supported} /></label>
    <fieldset disabled={busy || !supported}><legend className="mb-2 text-sm leading-6 font-medium">Who can approve</legend><div className="flex flex-wrap gap-4">{["Owner", "Admin", "Approver", "Manager"].map(role => <label key={role} className="flex items-center gap-2 text-sm leading-6"><input type="checkbox" checked={["Owner", "Admin"].includes(role) || roles.includes(role)} disabled={["Owner", "Admin"].includes(role)} onChange={event => setRoles(current => event.target.checked ? [...current, role] : current.filter(item => item !== role))} />{role}</label>)}</div></fieldset>
    <label className="block text-sm leading-6 font-medium">Blocked capability IDs<ConsoleTextarea rows={3} value={blocked} onChange={event => setBlocked(event.target.value)} disabled={busy || !supported} placeholder="One capability ID per line" /></label>
    <label className="block text-sm leading-6 font-medium">Reason for change<ConsoleTextarea rows={2} required maxLength={2000} value={reason} onChange={event => setReason(event.target.value)} disabled={busy || !supported} /></label>
    {!supported ? <p className="text-sm leading-6 text-muted-foreground">This policy includes custom approval roles. The bounded editor cannot safely replace them.</p> : null}
    <Button type="submit" disabled={busy || !supported || !reason.trim()}>Save policy and verify</Button>
  </form>;
}

export function GovernanceConsolePanel({ view, scope, initial }: {
  view: GovernanceConsoleView; scope: GovernanceConsoleEvidence["scope"]; initial: GovernanceConsoleRead;
}) {
  const [result, setResult] = useState(initial), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const [filter, setFilter] = useState("");
  const alive = useRef(true), controller = useRef<AbortController | null>(null);
  const pending = useRef(false), currentScope = useBoardScope();
  const mutation = useRef<{ signature: string; key: string } | null>(null);
  useEffect(() => { alive.current = true; return () => { alive.current = false; controller.current?.abort(); }; }, []);
  const scopeKey = boardScopeKey({ ...scope, userId: scope.principalId });
  async function read(): Promise<GovernanceConsoleEvidence | null> {
    const response = await fetch(`/api/v1/governance-console/${view}`, { headers: { [BOARD_SCOPE_HEADER]: scopeKey }, cache: "no-store", signal: controller.current?.signal });
    if (!response.ok) { if (alive.current) setResult({ state: response.status === 401 || response.status === 403 ? "denied" : "unavailable" }); return null; }
    const body = await response.json() as { scope?: unknown; data?: unknown };
    const data = body.scope === scopeKey ? parseGovernanceConsoleEvidence(body.data, scope, view) : null;
    if (alive.current) setResult(data ? { state: "ready", data } : { state: "unavailable" });
    return data;
  }
  async function refresh() {
    if (pending.current || currentScope !== scopeKey) return;
    pending.current = true;
    setBusy(true); setMessage(""); controller.current = new AbortController();
    try { await read(); } catch { if (alive.current) setResult({ state: "unavailable" }); }
    finally { pending.current = false; if (alive.current) setBusy(false); }
  }
  async function save(input: PolicyInput) {
    if (pending.current || currentScope !== scopeKey || result.state !== "ready" || !result.data.policy) return;
    pending.current = true;
    const proposed = { ...input, expectedPolicyId: result.data.policy.id, expectedPolicyHash: result.data.policy.hash };
    const signature = JSON.stringify(proposed);
    if (mutation.current?.signature !== signature) mutation.current = { signature, key: crypto.randomUUID() };
    setBusy(true); setMessage(""); controller.current = new AbortController();
    try {
      const response = await fetch("/api/v1/governance-console/policies", { method: "PUT", headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scopeKey },
        body: JSON.stringify({ ...proposed, idempotencyKey: mutation.current.key }), signal: controller.current.signal });
      if (!response.ok) {
        if (alive.current) setMessage(response.status === 409 ? "The policy changed while you were editing. Refresh before trying again." : response.status === 400 ? "Check the policy fields and reason, then try again." : "The policy change was not confirmed. Refresh to read the current policy.");
        return;
      }
      const ack = await response.json() as { accepted?: unknown; scope?: unknown; policyId?: unknown };
      if (ack.accepted !== true || ack.scope !== scopeKey || typeof ack.policyId !== "string") throw new Error("invalid_ack");
      const verified = await read();
      if (alive.current) setMessage(verified?.policy?.id === ack.policyId ? "Policy saved and independently verified." :
        verified?.policyChanges?.some(change => change.policyId === ack.policyId) ? "Your change was recorded. A newer policy is now current." : "The saved policy could not be independently confirmed. Refresh to check its status.");
    } catch { if (alive.current) { setMessage("The change could not be confirmed. Refresh before retrying."); setResult({ state: "unavailable" }); } }
    finally { pending.current = false; if (alive.current) setBusy(false); }
  }
  const data = result.state === "ready" ? result.data : null;
  const rows = data?.rows.filter(row => `${row.capabilityId} ${row.planId} ${row.correlationId} ${row.outcome.work_id ?? ""}`.toLowerCase().includes(filter.toLowerCase())) ?? [];
  if (currentScope !== scopeKey) return <Banner variant="warning" title="Workspace changed">Previous records are hidden. Reload this page to verify the current workspace.</Banner>;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm leading-6 text-muted-foreground">{view === "activity" ? "Your governed activity in this workspace." : view === "policies" ? "The effective tenant policy and its recorded changes." : "Workspace records from the Governance owner."}</p><Button type="button" variant="outline" size="sm" onClick={() => void refresh()} disabled={busy}>{busy ? "Checking…" : "Refresh evidence"}</Button></div>
    {message ? <p role="status" className="rounded-md border border-border p-3 text-sm leading-6">{message}</p> : null}
    {!data ? <Banner variant="warning" title={result.state === "denied" ? "Access needs to be verified" : "Governance records are unavailable"}>{result.state === "denied" ? "Your current session cannot read these records. Sign in again or ask a workspace administrator." : result.state === "unbound" ? "Gateway access to the Governance owner is not configured." : "The owner could not return verified records. Refresh to try again."}</Banner> : <>
      <p className="text-sm leading-6 text-muted-foreground">Read at {formatAccessTime(data.asOf)}. {view !== "policies" ? `Counts cover these ${data.counts.sampleSize} loaded plans.` : "Policy changes apply across the tenant."} {data.truncated ? "Showing the newest 50 records; older history is not included." : ""}</p>
      {view === "observability" ? <Panel title="Recorded workflow outcomes" description="Counts of the loaded plans, not service availability or platform health."><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[["Awaiting review", data.counts.awaitingReview], ["Approved", data.counts.approved], ["Rejected", data.counts.rejected], ["Blocked by policy", data.counts.policyBlocked], ["Dispatches", data.counts.claimed], ["Receipts", data.counts.receipts], ["Receipt pending", data.counts.unreceiptedClaims], ["Independently verified", data.counts.independentlyVerified]].map(([label, count]) => <div key={label}><p className={consoleFieldLabelClass}>{label}</p><p className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">{count}</p></div>)}</div></Panel> : null}
      {view === "policies" && data.policy ? <>
        <Panel title="Current policy" description={`${data.policy.source === "default" ? "Platform default" : "Saved tenant policy"} · ${data.policy.version}`}><dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2"><div><dt className={consoleFieldLabelClass}>Review threshold</dt><dd className={consoleFactValueClass}>{data.policy.approvalRiskThreshold} risk</dd></div><div><dt className={consoleFieldLabelClass}>Required evidence</dt><dd className={consoleFactValueClass}>{data.policy.evidenceRequirements.join(", ") || "None configured"}</dd></div><div><dt className={consoleFieldLabelClass}>Always reviewed reversibility</dt><dd className={consoleFactValueClass}>{data.policy.approvalReversibilities.join(", ") || "None configured"}</dd></div><div><dt className={consoleFieldLabelClass}>Blocked risk threshold</dt><dd className={consoleFactValueClass}>{data.policy.blockedRiskThreshold ?? "No additional threshold"}</dd></div></dl><p className="mt-3 break-all font-mono text-sm leading-6 text-muted-foreground">Policy {data.policy.id} · fingerprint {data.policy.hash}</p></Panel>
        <Panel title="Change policy" description="Owner and Admin approval authority is retained. Every change stores the acting administrator and reason."><PolicyEditor key={data.policy.id} policy={data.policy} busy={busy} save={save} /></Panel>
        <Panel title="Policy change history"><AccessTable headers={["Version", "Changed", "Administrator", "Reason"]} empty="No policy changes have been recorded through this console." rows={(data.policyChanges ?? []).map(change => ({ id: change.id, cells: [change.version, formatAccessTime(change.changedAt), change.changedBy, change.reason] }))} /></Panel>
      </> : <>
        <label className="block max-w-lg text-sm leading-6 font-medium">Filter loaded plans<ConsoleInput value={filter} onChange={event => setFilter(event.target.value)} placeholder="Capability, plan, Work item, or correlation" /></label>
        <Panel title={view === "executions" ? "Execution receipts" : view === "audit" ? "Decision and execution audit" : view === "traces" ? "Recorded correlation chains" : view === "observability" ? "Inspect recorded outcomes" : "Your activity"}
          description={view === "traces" ? "These links come from saved plans and receipts. They do not imply distributed tracing coverage." : "Expand a plan to inspect its decisions, execution claim, and independently read receipt."}>
          <AccessTable headers={["Capability", "Requested", "Risk", "Recorded state", "Action"]} empty={filter ? "No loaded plans match this filter." : "No matching governed records have been saved in this workspace."}
            rows={rows.map(row => ({ id: row.planId, cells: [row.capabilityId, formatAccessTime(row.requestedAt), row.risk,
              <PlatformBadge key="state" variant={row.outcome.complete ? "success" : "neutral"}>{stateLabel(row)}</PlatformBadge>,
              view === "activity" ? "Inspect below" : <Button asChild key="review" variant="link" className="h-auto px-0"><Link href={`/govern/approvals/${encodeURIComponent(row.planId)}`} prefetch={false}>Open plan</Link></Button>] }))} />
          <div className="mt-4 space-y-3">{rows.map(row => <PlanDetails key={row.planId} row={row} />)}</div>
        </Panel>
      </>}
    </>}
  </div>;
}
