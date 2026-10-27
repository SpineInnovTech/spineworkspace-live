"use client";

import { useState, useTransition } from "react";
import { Badge, Banner, Button, Panel } from "@spineworkspace/design-system";
import { ConnectorSubpage } from "../../components/subpage";
import { DISCOVERED_RESOURCES, DISCOVERY_RUNS, type DiscoveredResource } from "../../lib/fixtures";
import { CheckCircle2, Loader2, Play, Zap } from "lucide-react";

const RUN_TONE: Record<string, "success" | "info" | "destructive"> = {
  complete: "success",
  running: "info",
  failed: "destructive",
};

const RESOURCE_TONE: Record<string, "success" | "info" | "warning" | "neutral"> = {
  imported: "success",
  pending: "info",
  conflict: "warning",
  duplicate: "neutral",
};

export default function DiscoveryPage() {
  const [runs, setRuns] = useState(DISCOVERY_RUNS);
  const [resources, setResources] = useState<DiscoveredResource[]>(DISCOVERED_RESOURCES);
  const [isPending, startTransition] = useTransition();

  function runDiscovery() {
    startTransition(() => {
      setRuns((prev) => [
        {
          id: `run_${Date.now()}`,
          source: "Full workspace scan",
          status: "complete" as const,
          found: 26,
          started: new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }),
          duration: "8s",
        },
        ...prev,
      ]);
    });
  }

  function importResource(id: string) {
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "imported" as const } : r))
    );
  }

  const pending = resources.filter((r) => r.status === "pending");

  return (
    <ConnectorSubpage
      active="discovery"
      title="Discovery"
      description="The discovery engine scans canonical hosts and workspace connections to identify and unify available capabilities."
      actions={
        <Button variant="primary" onClick={runDiscovery} disabled={isPending}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Play className="h-4 w-4" aria-hidden />
          )}
          Run discovery
        </Button>
      }
    >
      {/* Cascade model explanation */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-foreground">Host-aware cascade discovery</p>
            <p className="mt-0.5 text-muted-foreground">
              If ChatGPT is connected with 50 tools, those become the{" "}
              <strong>canonical source</strong>. The integration manager shares those connections
              with ChatGPT and also surfaces the remaining workspace connections — unifying all
              sources into a single capability layer.
            </p>
          </div>
        </div>
      </div>

      {pending.length > 0 && (
        <Banner
          variant="info"
          title={`${pending.length} resource${pending.length > 1 ? "s" : ""} pending import`}
        >
          Review and approve to add them to the capability registry.
        </Banner>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Discovery runs" description="Recent scans across hosts and registries.">
          <ul className="space-y-2">
            {runs.map((run) => (
              <li
                key={run.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{run.source}</p>
                  <p className="text-xs text-muted-foreground">
                    Started {run.started} · {run.duration}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="neutral">{run.found} found</Badge>
                  <Badge variant={RUN_TONE[run.status]}>
                    {run.status === "running" ? (
                      <span className="flex items-center gap-1">
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                        running
                      </span>
                    ) : run.status === "complete" ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" aria-hidden />
                        complete
                      </span>
                    ) : (
                      run.status
                    )}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Discovered resources"
          description="Capabilities found, before and after unification."
        >
          <ul className="space-y-2">
            {resources.map((res) => (
              <li
                key={res.id}
                className="rounded-lg border border-border bg-background px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs font-medium text-foreground">{res.name}</p>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={RESOURCE_TONE[res.status]}>{res.status}</Badge>
                    {res.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => importResource(res.id)}
                        className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/20 transition-colors"
                      >
                        Import
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {res.kind} · via {res.source} · {Math.round(res.confidence * 100)}% confidence
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </ConnectorSubpage>
  );
}
