"use client";

import { AlertTriangle, Lock } from "lucide-react";

import {
  degradedSources,
  type TwinEnvelope,
  type TwinSourceKey,
  type TwinSourceStatus,
} from "@/lib/twin/surface-contract";

const LABELS: Record<TwinSourceKey, string> = {
  actor: "Identity",
  model: "Model",
  context: "Context",
  work: "Work",
  plan: "Plan",
  execution: "Execution",
  continuity: "Continuity",
};

function describe(status: TwinSourceStatus): string {
  switch (status.state) {
    case "unavailable":
      return `${status.dependency} is unavailable: ${status.reason}.`;
    case "error":
      return `${status.message} (${status.code}).`;
    case "stale":
      return `Showing data as of ${new Date(status.asOf).toLocaleString()}.`;
    case "forbidden":
      return "You do not have access to this source.";
    default:
      return "";
  }
}

/** Surfaces every non-ok source. A missing source is never rendered as empty. */
export function SourceBanner({
  sources,
  traceId,
}: {
  sources: TwinEnvelope<unknown>["sources"] | undefined;
  traceId?: string;
}) {
  if (!sources) return null;
  const degraded = degradedSources(sources);
  if (degraded.length === 0) return null;

  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-md border border-border bg-muted px-3 py-2 text-xs"
    >
      {degraded.map(({ key, status }) => (
        <p key={key} className="flex items-start gap-2 text-foreground">
          {status.state === "forbidden" ? (
            <Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
          ) : (
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-destructive" aria-hidden />
          )}
          <span>
            <span className="font-medium">{LABELS[key]}.</span> {describe(status)}
          </span>
        </p>
      ))}
      {traceId ? (
        <p className="font-mono text-[10px] text-muted-foreground">trace {traceId}</p>
      ) : null}
    </div>
  );
}
