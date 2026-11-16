"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { ConsoleSelect, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { PIPELINE_STAGES, parsePipelineConsoleEvidence, type PipelineConsoleEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";

type Mode = "overview" | "runs" | "workflows";
class PipelineReadError extends Error { constructor(readonly status: number) { super("Pipeline evidence unavailable"); } }
async function readEvidence([path, scope]: [string, string]): Promise<PipelineConsoleEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok) throw new PipelineReadError(response.status);
  const body: unknown = await response.json(), decoded: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(decoded)) throw new PipelineReadError(503);
  const [tenantId, workspaceId, principalId]: unknown[] = decoded;
  if (!body || typeof body !== "object" || !("scope" in body) || body.scope !== scope || !("data" in body) ||
      typeof tenantId !== "string" || typeof workspaceId !== "string" || typeof principalId !== "string") throw new PipelineReadError(503);
  const parsed = parsePipelineConsoleEvidence(body.data, { tenantId, workspaceId, principalId });
  if (!parsed) throw new PipelineReadError(503);
  return parsed;
}
const when = (value: string) => new Date(value).toLocaleString();
function observation(value: string) { return value.replaceAll("_", " "); }
function PipelineSession({ scope, mode, canManage }: { scope: string; mode: Mode; canManage: boolean }) {
  const [stage, setStage] = useState<string>("all"), [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const read = useSWR(["/api/v1/pipeline-console", scope], readEvidence, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true, refreshInterval: 30_000 });
  const detail = useSWR(selected ? [`/api/v1/pipeline-console/runs/${selected}`, scope] : null, readEvidence, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true });
  const data = read.error ? undefined : read.data;
  const selectedData = data && !detail.error ? detail.data : undefined;
  const runs = data?.runs.filter(run => stage === "all" || run.latestStage === stage) ?? [];
  const changeWorkflow = async () => {
    if (!data || submitting.current || !canManage) return;
    submitting.current = true; setBusy(true); setMessage(null);
    const revision = data.workflow.revision, enabled = !data.workflow.enabled;
    try {
      const response = await fetch("/api/v1/pipeline-console/workflow", { method: "PUT", cache: "no-store",
        headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
        body: JSON.stringify({ revision, enabled, requestKey: crypto.randomUUID() }) });
      if (!response.ok) throw new PipelineReadError(response.status);
      // Never display success from a mutation acknowledgement. This is a separate owner read.
      const verified = await read.mutate();
      if (!verified || verified.workflow.revision !== revision + 1 || verified.workflow.enabled !== enabled) throw new PipelineReadError(503);
      setMessage(enabled ? "Intake is enabled. Retained records resume through the delivery queue; check the run checkpoints below." : "Intake is paused. New admitted records are retained; already-started runs continue.");
    } catch (error) {
      await read.mutate().catch(() => undefined);
      setMessage(error instanceof PipelineReadError && error.status === 409
        ? "The workflow changed during this review. Check its current setting before submitting again."
        : "The requested change could not be confirmed. Review the refreshed workflow before trying again.");
    } finally { submitting.current = false; setBusy(false); }
  };
  return <div className="space-y-4">
    <nav aria-label="Pipeline views" className="flex flex-wrap items-center gap-1 border-b border-border pb-3">
      {([
        ["overview", "/pipelines", "Stage observations"],
        ["runs", "/pipelines/runs", "Run history"],
        ["workflows", "/pipelines/workflows", "Workflow controls"],
      ] as const).map(([id, href, label]) => (
        <Button key={id} asChild variant={mode === id ? "default" : "ghost"} size="sm">
          <Link href={href} aria-current={mode === id ? "page" : undefined}>{label}</Link>
        </Button>
      ))}
      <Button asChild variant="ghost" size="sm">
        <Link href="/pipelines/reconciliation">Reconciliation</Link>
      </Button>
    </nav>
    <div className="flex items-center justify-between gap-3"><p className="text-sm leading-6 text-muted-foreground">Workspace-scoped evidence from Pipeline. Checkpoints do not prove canonical acceptance or provider readback.</p>
      <Button variant="outline" disabled={read.isValidating || busy} onClick={() => { setMessage(null); void read.mutate().catch(() => undefined); void detail.mutate().catch(() => undefined); }}>Refresh</Button></div>
    {read.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading pipeline evidence…</p> : null}
    {read.error ? <Banner variant="warning" title={read.error instanceof PipelineReadError && [401, 403].includes(read.error.status) ? "Pipeline access unavailable" : "Pipeline evidence unavailable"}>The current workspace could not be verified. Refresh to retry; previous records are hidden.</Banner> : null}
    {message ? <p role="status" className={`${consoleRecordClass} text-sm leading-6`}>{message}</p> : null}
    {data ? <>
      <p className="text-sm leading-6 text-muted-foreground">Source: Pipeline observation ledger · checked {when(data.observedAt)} · {data.truncated ? "latest 100 runs; older records not shown" : `${data.runs.length} recorded runs`}</p>
      {mode === "workflows" ? <Panel title="Event-driven normalization" description="The built-in workflow processes admitted source events through the eight normalization stages. This is not a general business automation builder.">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4"><StatusPill tone={data.workflow.enabled ? "info" : "warning"}>{data.workflow.enabled ? "Intake enabled" : "Intake paused"}</StatusPill>
            <span className="text-sm leading-6">Revision {data.workflow.revision}</span><span className="text-sm leading-6">{data.workflow.pendingIntakeCount} retained intake records awaiting confirmed delivery</span></div>
          {data.workflow.deliveryUnconfirmedCount > 0 ? <p role="status" className="text-sm leading-6">Delivery remains unconfirmed for {data.workflow.deliveryUnconfirmedCount} retained records. Pipeline retries these records after the active delivery lease expires.</p> : null}
          <p className="text-sm leading-6">Trigger: admitted source event. Runs as the source authorization recorded at ingress; user attribution appears only when the event carries it.</p>
          <p className="text-sm leading-6 text-muted-foreground">{data.workflow.updatedAt ? `Last changed ${when(data.workflow.updatedAt)} by ${data.workflow.updatedBy}` : "No workspace override. The built-in intake policy is enabled."}</p>
          <p className="text-sm leading-6">Pausing affects only new intake in this workspace. Records stay in private Pipeline custody without an expiry until resumed; in-flight stages continue.</p>
          {canManage ? <Button disabled={busy || read.isValidating} onClick={() => void changeWorkflow()}>{busy ? "Verifying change…" : data.workflow.enabled ? "Pause new intake" : "Resume intake"}</Button>
            : <p className="text-sm leading-6 text-muted-foreground">A workspace owner or administrator can change intake.</p>}
        </div>
      </Panel> : null}
      {mode === "overview" ? <Panel title="Observed normalization stages" description="Choose a stage to inspect its most recent recorded runs. No observation is shown as healthy by default.">
        <div className="grid gap-2 sm:grid-cols-4 xl:grid-cols-8">{PIPELINE_STAGES.map((id, index) => {
          const observations = data.runs.filter(run => run.latestStage === id);
          return <button key={id} type="button" aria-pressed={stage === id} onClick={() => setStage(stage === id ? "all" : id)} className="group rounded-lg border border-border bg-card p-4 text-left shadow-sm focus-visible:outline focus-visible:outline-2 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">
            <span className={`${consoleFieldLabelClass} block group-aria-pressed:text-background/75`}>Stage {index + 1}</span><strong className={`mt-1 block capitalize ${consoleRecordTitleClass} group-aria-pressed:text-background`}>{id}</strong>
            <span className="mt-1 block text-sm leading-6 text-muted-foreground group-aria-pressed:text-background/75">{observations.length ? `${observations.length} latest run checkpoints` : "No recorded observation"}</span>
          </button>;
        })}</div>
      </Panel> : null}
      <Panel title="Recorded runs" description="Each row follows one source record and trace in the current workspace. Input payloads remain private.">
        <div className="mb-3 flex items-center gap-3"><label htmlFor="pipeline-stage-filter" className="text-sm leading-6">Latest stage</label><ConsoleSelect id="pipeline-stage-filter" className="mt-0 w-auto min-w-48" value={stage} onChange={event => setStage(event.target.value)}><option value="all">All stages</option>{PIPELINE_STAGES.map(id => <option key={id} value={id}>{id}</option>)}</ConsoleSelect></div>
        {!runs.length ? <p className="py-4 text-sm leading-6">{data.runs.length ? "No recorded runs match this stage." : "No workspace-scoped pipeline runs have been recorded yet. Connect a source and admit data to start collecting evidence."}</p> : <CoreTable><CoreTableHeader><CoreTableRow>{["Trace / source", "Trigger / runs as", "Latest checkpoint", "Processed / errors", "Last observed", "Inspect"].map(label => <CoreTableHead scope="col" key={label}>{label}</CoreTableHead>)}</CoreTableRow></CoreTableHeader>
          <CoreTableBody>{runs.map(run => <CoreTableRow key={run.id}><CoreTableCell><span className="font-mono text-sm leading-6">{run.traceId}</span><div>{run.source}</div></CoreTableCell><CoreTableCell>{run.sourceType}<div className="text-sm leading-6 text-muted-foreground">{run.runsAs ?? "No user attribution recorded"}</div></CoreTableCell><CoreTableCell>{run.latestStage}<div>{observation(run.latestObservation)}</div></CoreTableCell><CoreTableCell>{run.checkpointCount} / {run.errorCount}</CoreTableCell><CoreTableCell>{when(run.lastObservedAt)}</CoreTableCell><CoreTableCell><Button variant="outline" onClick={() => setSelected(run.id)}>Inspect run</Button></CoreTableCell></CoreTableRow>)}</CoreTableBody></CoreTable>}
      </Panel>
      {selected ? <Panel title="Run checkpoints" description="Observed attempts and durations from the Pipeline owner.">
        <div className="mb-3"><Button variant="outline" onClick={() => setSelected(null)}>Close run</Button></div>
        {detail.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading checkpoints…</p> : null}
        {detail.error ? <p role="alert" className="text-sm leading-6">This run could not be read for the current workspace. Previous checkpoints are hidden.</p> : null}
        {selectedData ? <><p className="mb-3 text-sm leading-6 text-muted-foreground">{selectedData.runs[0]?.id} · checked {when(selectedData.observedAt)}{selectedData.truncated ? " · first 500 observations only" : ""}</p><CoreTable><CoreTableHeader><CoreTableRow>{["Stage", "Attempt", "Observation", "Duration", "Observed at"].map(label => <CoreTableHead scope="col" key={label}>{label}</CoreTableHead>)}</CoreTableRow></CoreTableHeader><CoreTableBody>{selectedData.steps.map(step => <CoreTableRow key={step.id}><CoreTableCell>{step.stage}</CoreTableCell><CoreTableCell>{step.attempt}</CoreTableCell><CoreTableCell>{observation(step.observation)}</CoreTableCell><CoreTableCell>{step.durationMs === null ? "Not completed" : `${step.durationMs} ms`}</CoreTableCell><CoreTableCell>{when(step.observedAt)}</CoreTableCell></CoreTableRow>)}</CoreTableBody></CoreTable></> : null}
      </Panel> : null}
    </> : null}
  </div>;
}
export function PipelineConsole({ mode, canManage }: { mode: Mode; canManage: boolean }) {
  const scope = useBoardScope();
  return scope ? <PipelineSession key={scope} scope={scope} mode={mode} canManage={canManage} />
    : <Banner variant="warning" title="Workspace required">Sign in and select a workspace to inspect pipelines.</Banner>;
}
