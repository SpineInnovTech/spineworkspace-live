"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, consoleEmptyClass, consoleFactMonoClass, consoleFactValueClass, consoleRecordClass } from "@/components/console/console-fields";
import { parseContinuityConsoleEvidence, type ContinuityConsoleEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
type Mode = "summary" | "continuity" | "reconciliation";
type Run = ContinuityConsoleEvidence["runs"][number];

class ContinuityReadError extends Error {
  constructor(readonly status: number) {
    super("continuity_unavailable");
  }
}

async function read([path, scope]: [string, string]): Promise<ContinuityConsoleEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" }); if (!response.ok) throw new ContinuityReadError(response.status);
  const body: unknown = await response.json(), decoded: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(decoded) || !body || typeof body !== "object" || !("scope" in body) || body.scope !== scope || !("data" in body)) throw new Error("continuity_scope_changed");
  const [tenantId, workspaceId, principalId]: unknown[] = decoded;
  if (typeof tenantId !== "string" || typeof workspaceId !== "string" || typeof principalId !== "string") throw new Error("continuity_scope_invalid");
  const data = parseContinuityConsoleEvidence(body.data, { tenantId, workspaceId, principalId }); if (!data) throw new Error("continuity_evidence_invalid"); return data;
}
const time = (value: string | null) => value ? new Date(value).toLocaleString() : "Not recorded";

function useContinuityEvidence(scope: string) {
  return useSWR(["/api/v1/continuity-console", scope], read, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true, refreshInterval: 30_000 });
}

function RecordedTime({ value }: { value: string | null }) {
  return value ? <time dateTime={value}>{time(value)}</time> : "Not recorded";
}

function CheckpointFact({ label, children, mono }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className={consoleFieldLabelClass}>{label}</dt>
      <dd className={mono ? consoleFactMonoClass : consoleFactValueClass}>{children}</dd>
    </div>
  );
}

function CheckpointInspector({ id, run, prompt }: { id: string; run: Run | undefined; prompt: string }) {
  return (
    <aside id={id} aria-labelledby={`${id}-title`} tabIndex={-1} className="min-w-0 space-y-4 rounded-lg border border-border bg-card p-4 shadow-sm sm:p-5">
      <h2 id={`${id}-title`} className="text-lg font-semibold">Checkpoint inspector</h2>
      <p className="break-words text-sm leading-6 text-muted-foreground" role="status">
        {run ? `${run.workTitle}: recorded run` : prompt}
      </p>
      {run ? <>
        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4">
          <CheckpointFact label="Work reference" mono>{run.workId}</CheckpointFact>
          <CheckpointFact label="Run reference" mono>{run.runId}</CheckpointFact>
          <CheckpointFact label="Execution" mono={Boolean(run.executionId)}>{run.executionId ?? "Not recorded"}</CheckpointFact>
          <CheckpointFact label="Reconciliation receipt" mono={Boolean(run.receiptId)}>{run.receiptId ?? "Not recorded"}</CheckpointFact>
          <CheckpointFact label="Current stage">{run.currentStage}</CheckpointFact>
          <CheckpointFact label="Run status">{run.status}</CheckpointFact>
          <CheckpointFact label="Started"><RecordedTime value={run.startedAt} /></CheckpointFact>
          <CheckpointFact label="Completed"><RecordedTime value={run.completedAt} /></CheckpointFact>
          <CheckpointFact label="Canonical refresh"><RecordedTime value={run.canonicalRefreshAt} /></CheckpointFact>
        </dl>
        <div className="grid gap-3 sm:grid-cols-2">
          <section className="min-w-0 rounded-md border border-border bg-muted/30 p-3">
            <h3 className="text-sm font-semibold">Verification</h3>
            <dl className="mt-2 space-y-2">
              <CheckpointFact label="Status">{run.verificationState ?? "Not recorded"}</CheckpointFact>
              <CheckpointFact label="Verified at"><RecordedTime value={run.verifiedAt} /></CheckpointFact>
            </dl>
          </section>
          <section className="min-w-0 rounded-md border border-border bg-muted/30 p-3">
            <h3 className="text-sm font-semibold">Reconciliation</h3>
            <dl className="mt-2 space-y-2">
              <CheckpointFact label="Status">{run.reconciliationState ?? "Not recorded"}</CheckpointFact>
              <CheckpointFact label="Reconciled at"><RecordedTime value={run.reconciledAt} /></CheckpointFact>
            </dl>
          </section>
        </div>
        <section className="space-y-2 border-t border-border pt-4">
          <h3 className="text-sm font-semibold">Persisted stage timeline</h3>
          {run.stages.length ? (
            <ol className="ms-1.5 space-y-3 border-s border-border ps-4">
              {run.stages.map((stage, index) => (
                <li key={`${stage.stage}:${stage.enteredAt}:${index}`} className="relative before:absolute before:-start-5 before:top-4 before:size-2 before:rounded-full before:bg-primary">
                  <p className={`${consoleRecordClass} break-words text-sm leading-6`}>
                    <strong className="block font-semibold">{stage.stage}</strong>
                    <span className="text-muted-foreground"><RecordedTime value={stage.enteredAt} />{stage.outcome ? ` · ${stage.outcome}` : ""}</span>
                  </p>
                </li>
              ))}
            </ol>
          ) : <p className="text-sm leading-6 text-muted-foreground">No stage history was recorded.</p>}
          {run.stagesTruncated ? <p className="text-sm leading-6 text-muted-foreground">The first 48 recorded transitions are shown.</p> : null}
        </section>
        {run.planId ? (
          <Button asChild variant="outline" className="min-h-11">
            <Link href={`/govern/approvals/${encodeURIComponent(run.planId)}`} prefetch={false}>Open governed plan review</Link>
          </Button>
        ) : <p className="text-sm leading-6 text-muted-foreground">No governed plan reference was recorded for this run.</p>}
      </> : null}
    </aside>
  );
}

function CheckpointScreen({ scope }: { scope: string }) {
  const { data, error, isValidating, mutate } = useContinuityEvidence(scope);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filterInput = useRef<HTMLInputElement>(null);
  const id = useId();
  const inspectorId = `${id}-inspector`;
  const status = error instanceof ContinuityReadError ? error.status : undefined;
  const denied = status === 401 || status === 403;
  const workspaceChanged = status === 409;
  const authorized = error ? undefined : data;
  const search = query.trim().toLowerCase();
  const runs = authorized?.runs.filter(run => [run.workTitle, run.workId, run.runId, run.currentStage, run.status, run.verificationState, run.reconciliationState]
    .some(value => value?.toLowerCase().includes(search))) ?? [];
  const selected = runs.find(run => run.runId === selectedId);

  return (
    <div className="@container">
      <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby={`${id}-runs`} className="min-w-0 space-y-4 rounded-lg border border-border border-t-4 border-t-primary bg-card p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={consoleFieldLabelClass}>Workspace receipts</p>
              <h2 id={`${id}-runs`} className="mt-1 text-lg font-semibold">Continuity runs</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">Your Work in this workspace. Up to 50 runs from the pipeline owner.</p>
            </div>
            {!denied && !workspaceChanged ? (
              <Button type="button" variant="outline" className="min-h-11" disabled={isValidating} onClick={() => void mutate().catch(() => undefined)}>
                {error ? "Retry run evidence" : "Refresh run evidence"}
              </Button>
            ) : null}
          </div>
          <p role="status" className="text-sm leading-6 text-muted-foreground empty:sr-only">
            {isValidating ? (authorized ? "Refreshing run evidence…" : "Reading workspace continuity…") : null}
          </p>
          {denied ? (
            <Banner variant="policy" title="Continuity access denied">
              {status === 401 ? "Sign in to the Console again to verify your session." : "You don't have access to continuity evidence in this workspace. Select a workspace you can access."}
            </Banner>
          ) : workspaceChanged ? (
            <Banner variant="warning" title="Workspace changed">Select your current workspace before reading continuity evidence.</Banner>
          ) : error ? (
            <Banner variant="warning" title="Continuity evidence unavailable">The owner could not confirm your workspace records. Retry the read to check again.</Banner>
          ) : null}
          {authorized ? <>
            {authorized.runs.length ? (
              <label className="block max-w-md text-sm font-medium leading-6">
                Filter your records
                <ConsoleInput ref={filterInput} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Work, run, stage, or recorded status" />
              </label>
            ) : null}
            <p role="status" className="text-sm leading-6 text-muted-foreground">
              Showing {runs.length} of {authorized.runs.length} recorded runs. Checked <RecordedTime value={authorized.observedAt} />.
              {authorized.truncated ? " More records exist outside this window." : ""}
            </p>
            {!authorized.runs.length ? (
              <p className={consoleEmptyClass}>No recorded runs were found for your Work in this verified workspace.</p>
            ) : !runs.length ? (
              <div className={consoleEmptyClass}>
                <p>No shown records match this filter.</p>
                <Button type="button" variant="link" className="h-auto px-0" onClick={() => { setQuery(""); filterInput.current?.focus(); }}>Clear filter</Button>
              </div>
            ) : <>
              {selected ? <a href={`#${inspectorId}`} className="inline-flex min-h-7 items-center text-sm font-medium text-link underline underline-offset-4 @4xl:sr-only @4xl:focus:not-sr-only">Jump to selected checkpoint</a> : null}
              <div role="region" aria-label="Run results" tabIndex={0} className="max-h-[28rem] overflow-auto rounded-md border border-border focus-visible:outline-2 focus-visible:outline-ring">
                <table className="w-full min-w-[29rem] table-fixed text-left text-sm">
                  <caption className="sr-only">Continuity run evidence</caption>
                  <CoreTableHeader className="sticky top-0 z-10 bg-muted">
                    <CoreTableRow>
                      <CoreTableHead scope="col" className="w-[34%]">Work / run</CoreTableHead>
                      <CoreTableHead scope="col" className="w-[24%]">Stage / status</CoreTableHead>
                      <CoreTableHead scope="col" className="w-[22%]">Verification</CoreTableHead>
                      <CoreTableHead scope="col">Updated</CoreTableHead>
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {runs.map(run => (
                      <CoreTableRow key={run.runId} data-state={selected?.runId === run.runId ? "selected" : undefined} className="data-[state=selected]:bg-primary/10 [&>td]:align-top">
                        <CoreTableCell className="p-0">
                          <button type="button" aria-pressed={selected?.runId === run.runId} aria-controls={inspectorId} onClick={() => setSelectedId(run.runId)} className="block min-h-11 w-full rounded-sm px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                             <span className="block break-words font-semibold text-link underline underline-offset-2">{run.workTitle}</span>
                            <span className="block break-all font-mono text-sm leading-6 text-muted-foreground">{run.runId}</span>
                          </button>
                        </CoreTableCell>
                        <CoreTableCell className="break-words">{run.currentStage}<div className="text-muted-foreground">{run.status}</div></CoreTableCell>
                        <CoreTableCell className="break-words">{run.verificationState ?? "Not recorded"}</CoreTableCell>
                        <CoreTableCell className="tabular-nums"><RecordedTime value={run.updatedAt} /></CoreTableCell>
                      </CoreTableRow>
                    ))}
                  </CoreTableBody>
                </table>
              </div>
            </>}
          </> : null}
        </section>
        <CheckpointInspector id={inspectorId} run={selected} prompt={
          !authorized ? "Checkpoint details appear after an authorized read." :
          !runs.length ? "No run is available to inspect in these results." : "Select a recorded run to see its evidence."
        } />
      </div>
    </div>
  );
}

function ContinuitySession({ scope, mode }: { scope: string; mode: Exclude<Mode, "continuity"> }) {
  const evidence = useContinuityEvidence(scope);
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
export function ContinuityConsole({ mode = "continuity" }: { mode?: Mode }) {
  const scope = useBoardScope();
  if (!scope) return <Banner variant="warning" title="Workspace required">Select your workspace to inspect continuity.</Banner>;
  return mode === "continuity" ? <CheckpointScreen key={scope} scope={scope} /> : <ContinuitySession key={scope} scope={scope} mode={mode} />;
}
