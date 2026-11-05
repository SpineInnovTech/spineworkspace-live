"use client";

import { useRef, useState } from "react";
import { Pause, Play, XCircle } from "lucide-react";

import { PlanReview } from "@/components/twin/plan-review";
import { SourceBanner } from "@/components/twin/source-banner";
import { StatusPill } from "@/components/twin/work-list";
import {
  intervene,
  newIdempotencyKey,
  resumeWork,
  type TwinClientOptions,
} from "@/lib/twin/surface-client";
import type {
  TwinCommandResult,
  TwinConfirmation,
  TwinInterventionAction,
  TwinTimelineOwner,
} from "@/lib/twin/surface-contract";
import { useTwinWork } from "@/lib/twin/use-twin-surface";

const OWNER_LABEL: Record<TwinTimelineOwner, string> = {
  twin: "Twin",
  govern: "Govern",
  hermes: "Hermes",
  work: "Work",
  spine: "Spine",
  human: "You",
};

const CONFIRMATION_LABEL: Record<TwinConfirmation, string> = {
  reported: "Reported, not confirmed",
  confirmed: "Confirmed by owner",
  unknown: "Unknown",
  failed: "Failed",
};

export function WorkDetail({
  workId,
  client,
}: {
  workId: string;
  client?: TwinClientOptions;
}) {
  const { data, isLoading, error, mutate } = useTwinWork(workId, client);
  const [result, setResult] = useState<TwinCommandResult | null>(null);
  const [busy, setBusy] = useState(false);
  const keys = useRef<Record<string, string>>({});

  const detail = data?.data;

  const run = async (kind: TwinInterventionAction | "resume") => {
    if (!detail || busy) return;
    const scope = `${kind}:${detail.summary.version}`;
    keys.current[scope] ??= newIdempotencyKey();
    setBusy(true);
    const outcome =
      kind === "resume"
        ? await resumeWork(
            { workId, expectedVersion: detail.summary.version, idempotencyKey: keys.current[scope] },
            client
          )
        : await intervene(
            {
              workId,
              action: kind,
              expectedVersion: detail.summary.version,
              idempotencyKey: keys.current[scope],
            },
            client
          );
    setResult(outcome);
    setBusy(false);
    void mutate();
  };

  if (isLoading) return <p className="p-4 text-sm text-muted-foreground">Loading Work...</p>;
  if (error) {
    return (
      <p role="alert" className="p-4 text-sm text-destructive">
        Work could not be loaded.
      </p>
    );
  }

  if (!detail) {
    return (
      <div className="flex flex-col gap-3 p-4">
        <SourceBanner sources={data?.sources} traceId={data?.traceId} />
      </div>
    );
  }

  const { summary } = detail;
  const canPause = detail.allowedInterventions.includes("pause");
  const canCancel = detail.allowedInterventions.includes("cancel");
  const canResume = summary.status === "blocked" || summary.status === "unknown";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <SourceBanner sources={data?.sources} traceId={data?.traceId} />

      <header className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-medium text-balance">{summary.goal}</h2>
          <StatusPill status={summary.status} />
        </div>
        {summary.waitingOn ? <p className="text-xs text-muted-foreground">{summary.waitingOn}</p> : null}
        <p className="font-mono text-[10px] text-muted-foreground">
          {summary.workId} v{summary.version} updated {new Date(summary.updatedAt).toLocaleString()}
        </p>
        <div className="flex flex-wrap gap-2">
          {canPause ? (
            <button type="button" disabled={busy} onClick={() => void run("pause")} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50">
              <Pause className="size-3" aria-hidden /> Pause
            </button>
          ) : null}
          {canResume ? (
            <button type="button" disabled={busy} onClick={() => void run("resume")} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50">
              <Play className="size-3" aria-hidden /> Resume
            </button>
          ) : null}
          {canCancel ? (
            <button type="button" disabled={busy} onClick={() => void run("cancel")} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-destructive hover:bg-muted disabled:opacity-50">
              <XCircle className="size-3" aria-hidden /> Cancel
            </button>
          ) : null}
        </div>
        {result ? (
          <p role={result.outcome === "accepted" ? "status" : "alert"} className={result.outcome === "accepted" ? "text-xs text-muted-foreground" : "text-xs text-destructive"}>
            {result.message}
          </p>
        ) : null}
      </header>

      {detail.plan ? (
        <PlanReview workId={workId} plan={detail.plan} client={client} onDecided={() => void mutate()} />
      ) : null}

      {detail.tasks.length > 0 ? (
        <section aria-label="Tasks">
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Tasks</h3>
          <ul className="flex flex-col gap-1.5">
            {detail.tasks.map((t) => (
              <li key={t.taskId} className="rounded-md border border-border p-2 text-xs">
                <p className="font-medium">{t.objective}</p>
                <p className="text-muted-foreground">
                  {t.assignedAgentRole} / {t.status.replace(/_/g, " ")}
                  {t.retryCount ? ` / retry ${t.retryCount}` : ""}
                </p>
                {t.error ? <p className="text-destructive">{t.error}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-label="Timeline">
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Timeline</h3>
        {detail.timeline.length === 0 ? (
          <p className="text-xs text-muted-foreground">No recorded events yet.</p>
        ) : (
          <ol className="flex flex-col gap-2 border-l border-border pl-3">
            {detail.timeline.map((e) => (
              <li key={e.id} className="text-xs">
                <p className="flex flex-wrap items-center gap-x-2">
                  <span className="font-medium">{OWNER_LABEL[e.owner]}</span>
                  <span className="text-muted-foreground">{e.kind.replace(/_/g, " ")}</span>
                  <span className={e.confirmation === "confirmed" ? "text-success" : e.confirmation === "failed" ? "text-destructive" : "text-muted-foreground"}>
                    {CONFIRMATION_LABEL[e.confirmation]}
                  </span>
                </p>
                <p>{e.summary}</p>
                <p className="font-mono text-[10px] text-muted-foreground">
                  <time dateTime={e.at}>{new Date(e.at).toLocaleString()}</time>
                  {e.receiptId ? ` receipt ${e.receiptId}` : ""}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
