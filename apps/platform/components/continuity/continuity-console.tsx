"use client";
import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, consoleFactMonoClass, consoleFactValueClass, consoleRecordClass } from "@/components/console/console-fields";
import { parseContinuityConsoleEvidence, type ContinuityConsoleEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
type Mode = "summary" | "continuity" | "reconciliation";
async function read([path, scope]: [string, string]): Promise<ContinuityConsoleEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" }); if (!response.ok) throw new Error("continuity_unavailable");
  const body: unknown = await response.json(), decoded: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(decoded) || !body || typeof body !== "object" || !("scope" in body) || body.scope !== scope || !("data" in body)) throw new Error("continuity_scope_changed");
  const [tenantId, workspaceId, principalId]: unknown[] = decoded;
  if (typeof tenantId !== "string" || typeof workspaceId !== "string" || typeof principalId !== "string") throw new Error("continuity_scope_invalid");
  const data = parseContinuityConsoleEvidence(body.data, { tenantId, workspaceId, principalId }); if (!data) throw new Error("continuity_evidence_invalid"); return data;
}
const time = (value: string | null) => value ? new Date(value).toLocaleString() : "Not recorded";
function ContinuitySession({ scope, mode }: { scope: string; mode: Mode }) {
  const evidence = useSWR(["/api/v1/continuity-console", scope], read, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true, refreshInterval: 30_000 });
  const data = evidence.error ? undefined : evidence.data;
  const [query, setQuery] = useState(""), [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = data?.runs.find(run => run.runId === selectedId);
  const runs = data?.runs.filter(run => `${run.runId} ${run.workId} ${run.workTitle} ${run.status} ${run.verificationState} ${run.reconciliationState}`.toLowerCase().includes(query.toLowerCase())) ?? [];
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm leading-6 text-muted-foreground">Your Work in this workspace · up to 50 current owned continuity records</p><Button variant="outline" disabled={evidence.isValidating} onClick={() => void evidence.mutate().catch(() => undefined)}>Refresh continuity</Button></div>
    {evidence.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading your workspace continuity…</p> : null}
    {evidence.error ? <Banner variant="warning" title="Continuity evidence unavailable">The owner could not confirm your current workspace records. Previous data and counts are hidden.</Banner> : null}
    {data ? <>
      <p className="text-sm leading-6 text-muted-foreground">Pipeline owner · checked {time(data.observedAt)} · {data.runs.length} records shown{data.truncated ? " · more records exist outside this window" : ""}</p>
      {mode === "summary" ? <Panel title="Your Work continuity" description="Counts describe only the bounded records shown for your Work in this workspace."><div className="grid gap-3 sm:grid-cols-3">
        <div><p className={consoleFieldLabelClass}>Recorded runs shown</p><strong className="mt-1 block font-mono text-lg font-semibold tabular-nums text-foreground">{data.runs.length}</strong></div><div><p className={consoleFieldLabelClass}>Recorded failed runs</p><strong className="mt-1 block font-mono text-lg font-semibold tabular-nums text-foreground">{data.runs.filter(run => run.status === "failed").length}</strong></div><div><p className={consoleFieldLabelClass}>Recorded mismatches</p><strong className="mt-1 block font-mono text-lg font-semibold tabular-nums text-foreground">{data.runs.filter(run => run.reconciliationState === "mismatch").length}</strong></div>
      </div><div className="mt-4 flex flex-wrap gap-4"><Button asChild variant="link" className="h-auto px-0"><Link href="/context/continuity">Inspect continuity</Link></Button><Button asChild variant="link" className="h-auto px-0"><Link href="/pipelines/reconciliation">Review reconciliation</Link></Button></div></Panel> : null}
      <Panel title={mode === "reconciliation" ? "Recorded verification and reconciliation" : "Continuity runs"} description="These are persisted owner observations. Reconciliation alone does not prove current Work readiness or approve an action.">
        {data.runs.length === 0 ? <p className="text-sm leading-6">No continuity records with current ownership and workspace evidence were found for your Work.</p> : <>
          <label className="block max-w-lg text-sm leading-6">Filter your records<ConsoleInput value={query} onChange={event => setQuery(event.target.value)} placeholder="Work, run or recorded state" /></label>
          <div className="mt-3"><CoreTable><CoreTableHeader><CoreTableRow><CoreTableHead scope="col">Work / run</CoreTableHead><CoreTableHead scope="col">Stage / status</CoreTableHead><CoreTableHead scope="col">Verification</CoreTableHead><CoreTableHead scope="col">Reconciliation</CoreTableHead><CoreTableHead scope="col">Updated</CoreTableHead></CoreTableRow></CoreTableHeader><CoreTableBody>{runs.map(run => <CoreTableRow key={run.runId}><CoreTableCell><Button variant="link" className="h-auto px-0 text-left" onClick={() => setSelectedId(run.runId)}>{run.workTitle}</Button><p className="break-all font-mono text-sm leading-6 text-muted-foreground">{run.runId}</p></CoreTableCell><CoreTableCell>{run.currentStage}<div>{run.status}</div></CoreTableCell><CoreTableCell>{run.verificationState ?? "Not recorded"}</CoreTableCell><CoreTableCell>{run.reconciliationState ?? "Not recorded"}</CoreTableCell><CoreTableCell>{time(run.updatedAt)}</CoreTableCell></CoreTableRow>)}</CoreTableBody></CoreTable></div>
          {!runs.length ? <p className="mt-3 text-sm leading-6">No shown records match this filter.</p> : null}
        </>}
      </Panel>
      {selected ? <Panel title={`${selected.workTitle}: recorded run`} description="Inspect the persisted chain and open its governed review when available."><dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <div><dt className={consoleFieldLabelClass}>Work</dt><dd className={consoleFactMonoClass}>{selected.workId}</dd></div><div><dt className={consoleFieldLabelClass}>Run</dt><dd className={consoleFactMonoClass}>{selected.runId}</dd></div>
        <div><dt className={consoleFieldLabelClass}>Execution</dt><dd className={selected.executionId ? consoleFactMonoClass : consoleFactValueClass}>{selected.executionId ?? "Not recorded"}</dd></div><div><dt className={consoleFieldLabelClass}>Reconciliation receipt</dt><dd className={selected.receiptId ? consoleFactMonoClass : consoleFactValueClass}>{selected.receiptId ?? "Not recorded"}</dd></div>
        <div><dt className={consoleFieldLabelClass}>Started</dt><dd className={consoleFactValueClass}>{time(selected.startedAt)}</dd></div><div><dt className={consoleFieldLabelClass}>Completed</dt><dd className={consoleFactValueClass}>{time(selected.completedAt)}</dd></div><div><dt className={consoleFieldLabelClass}>Verified</dt><dd className={consoleFactValueClass}>{time(selected.verifiedAt)}</dd></div><div><dt className={consoleFieldLabelClass}>Reconciled</dt><dd className={consoleFactValueClass}>{time(selected.reconciledAt)}</dd></div><div><dt className={consoleFieldLabelClass}>Canonical refresh</dt><dd className={consoleFactValueClass}>{time(selected.canonicalRefreshAt)}</dd></div>
      </dl><div className="mt-4 space-y-2">{selected.stages.length ? selected.stages.map((stage, index) => <p className={`${consoleRecordClass} text-sm leading-6`} key={`${stage.stage}:${stage.enteredAt}:${index}`}>{stage.stage} · {time(stage.enteredAt)}{stage.outcome ? ` · ${stage.outcome}` : ""}</p>) : <p className="text-sm leading-6">No stage history was recorded.</p>}{selected.stagesTruncated ? <p className="text-sm leading-6">The first 48 recorded transitions are shown.</p> : null}</div>
        {selected.planId ? <Button asChild variant="link" className="mt-4 h-auto px-0"><Link href={`/govern/approvals/${encodeURIComponent(selected.planId)}`}>Open governed plan review</Link></Button> : <p className="mt-4 text-sm leading-6">No governed plan reference was recorded for this run.</p>}
      </Panel> : null}
    </> : null}
  </div>;
}
export function ContinuityConsole({ mode = "continuity" }: { mode?: Mode }) { const scope = useBoardScope(); return scope ? <ContinuitySession key={scope} scope={scope} mode={mode} /> : <Banner variant="warning" title="Workspace required">Select your workspace to inspect continuity.</Banner>; }
