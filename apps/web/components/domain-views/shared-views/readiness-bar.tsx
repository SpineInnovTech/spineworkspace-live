"use client";

import { useProjectionPayload } from "@/lib/hooks/use-hydrate-projection";

interface ReadinessBarProps {
  department?: string;
}

export function ReadinessBar({ department: _department }: ReadinessBarProps) {
  const payload = useProjectionPayload();
  const readiness = payload?.workbench.readiness;

  if (!readiness) return null;

  const score = readiness.overall_score;
  const state = readiness.overall_state;

  const stateColors: Record<string, string> = {
    live: "bg-emerald-500",
    seeded: "bg-blue-500",
    adding: "bg-amber-500",
    off: "bg-zinc-400",
  };

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-white border-[var(--iw-border)] px-4 py-2">
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${stateColors[state] ?? "bg-zinc-400"} ${state === "live" ? "animate-pulse" : ""}`}
        />
        <span className="text-xs font-medium capitalize text-foreground">{state}</span>
      </div>
      <div className="flex-1">
        <div className="h-1.5 w-full rounded-full bg-muted">
          <div
            className={`h-1.5 rounded-full transition ${stateColors[state] ?? "bg-zinc-400"}`}
            style={{ width: `${Math.round(score * 100)}%` }}
          />
        </div>
      </div>
      <span className="text-xs text-muted-foreground">{Math.round(score * 100)}%</span>
    </div>
  );
}
