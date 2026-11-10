"use client";

import { cn } from "@/lib/utils";
import type { TwinWorkStatus, TwinWorkSummary } from "@/lib/twin/surface-contract";

export const STATUS_LABEL: Record<TwinWorkStatus, string> = {
  pending: "Pending",
  running: "Running",
  awaiting_approval: "Needs approval",
  blocked: "Blocked",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
  unknown: "Status unknown",
};

export function StatusPill({ status }: { status: TwinWorkStatus }) {
  const tone =
    status === "completed"
      ? "text-success"
      : status === "failed" || status === "blocked"
        ? "text-destructive"
        : "text-muted-foreground";
  return (
    <span className={cn("rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider", tone)}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function WorkList({
  works,
  selectedId,
  onSelect,
}: {
  works: TwinWorkSummary[];
  selectedId: string | null;
  onSelect: (workId: string | null) => void;
}) {
  return (
    <nav aria-label="Twin Work" className="flex min-h-0 flex-col gap-2 overflow-y-auto p-3">
      <button
        type="button"
        onClick={() => onSelect(null)}
        aria-pressed={selectedId === null}
        className={cn(
          "rounded-md border border-border px-3 py-2 text-left text-xs font-medium hover:bg-muted",
          selectedId === null && "bg-accent text-accent-foreground"
        )}
      >
        New intent
      </button>
      {works.length === 0 ? (
        <p className="px-1 text-xs text-muted-foreground">No Work yet.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {works.map((w) => (
            <li key={w.workId}>
              <button
                type="button"
                onClick={() => onSelect(w.workId)}
                aria-current={selectedId === w.workId ? "true" : undefined}
                className={cn(
                  "flex w-full flex-col gap-1 rounded-md border border-border bg-card px-3 py-2 text-left hover:bg-muted",
                  selectedId === w.workId && "border-primary"
                )}
              >
                <span className="line-clamp-2 text-xs font-medium text-pretty">{w.goal}</span>
                <span className="flex items-center justify-between gap-2">
                  <StatusPill status={w.status} />
                  <time className="text-[10px] text-muted-foreground" dateTime={w.updatedAt}>
                    {new Date(w.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </time>
                </span>
                {w.waitingOn ? (
                  <span className="text-[11px] text-muted-foreground">{w.waitingOn}</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
