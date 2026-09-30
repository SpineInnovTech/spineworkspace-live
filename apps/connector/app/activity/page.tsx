"use client";

import { useMemo, useState } from "react";
import { Badge, Panel } from "@spineworkspace/design-system";
import { ConnectorSubpage } from "../../components/subpage";
import { ACTIVITY } from "../../lib/fixtures";
import { Activity, Download, Filter } from "lucide-react";

const KIND_TONE: Record<
  string,
  "success" | "info" | "warning" | "destructive" | "neutral" | "primary"
> = {
  invocation: "primary",
  grant: "success",
  discovery: "info",
  connection: "warning",
  approval: "info",
  denial: "destructive",
  publication: "success",
  projection: "neutral",
};

const KIND_DOT: Record<string, string> = {
  invocation: "bg-primary",
  grant: "bg-[color:var(--oa-success)]",
  discovery: "bg-[color:var(--oa-info)]",
  connection: "bg-[color:var(--oa-warning)]",
  approval: "bg-[color:var(--oa-info)]",
  denial: "bg-[color:var(--oa-destructive)]",
  publication: "bg-[color:var(--oa-success)]",
  projection: "bg-border",
};

const ALL_KINDS = ["all", ...Array.from(new Set(ACTIVITY.map((e) => e.kind)))];

export default function ActivityPage() {
  const [kindFilter, setKindFilter] = useState("all");

  const events = useMemo(
    () => (kindFilter === "all" ? ACTIVITY : ACTIVITY.filter((e) => e.kind === kindFilter)),
    [kindFilter]
  );

  return (
    <ConnectorSubpage
      active="activity"
      title="Activity"
      description="Audit trail of grants, invocations, discovery runs, and publications across the One Access network."
    >
      {/* Kind filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Filter className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
        {ALL_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKindFilter(k)}
            aria-pressed={kindFilter === k}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              kindFilter === k
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-accent/50"
            }`}
          >
            {k}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          {events.length} event{events.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Event feed */}
      <Panel className="p-0">
        <div className="divide-y divide-border">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-4 px-5 py-3.5 hover:bg-muted/20 transition-colors"
            >
              {/* Timeline dot */}
              <div className="relative mt-1.5 flex shrink-0 flex-col items-center">
                <span
                  className={`h-2 w-2 rounded-full ${KIND_DOT[event.kind] ?? "bg-border"}`}
                  aria-hidden
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={KIND_TONE[event.kind] ?? "neutral"}>{event.kind}</Badge>
                  <p className="text-sm text-foreground">{event.message}</p>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{event.actor}</p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {event.at}
              </span>
            </div>
          ))}
          {events.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <Activity className="h-8 w-8 text-muted-foreground/40" aria-hidden />
              <p className="text-sm text-muted-foreground">No {kindFilter} events</p>
            </div>
          )}
        </div>
      </Panel>
    </ConnectorSubpage>
  );
}
