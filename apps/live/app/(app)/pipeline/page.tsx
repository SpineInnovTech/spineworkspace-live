"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlayCircle, Waypoints } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { PipelineStageTracker } from "@/components/patterns/pipeline-stage-tracker";
import { StatusBadge } from "@/components/patterns/status-badge";
import { seedConnectors } from "@/lib/data/seed/connectors";
import { seedPipelineRuns } from "@/lib/data/seed/pipeline";
import type { PipelineRun } from "@/lib/data/types";

const overallStatusTone = {
  running: "brand",
  complete: "success",
  error: "error",
  paused: "neutral",
} as const;

function advanceRun(run: PipelineRun): PipelineRun {
  if (run.overallStatus !== "running") return run;
  const activeIndex = run.stages.findIndex((s) => s.status === "active");
  if (activeIndex === -1) return run;

  const stages = run.stages.map((s, i) => {
    if (i === activeIndex) return { ...s, status: "complete" as const, completedAt: new Date().toISOString() };
    if (i === activeIndex + 1) return { ...s, status: "active" as const, startedAt: new Date().toISOString() };
    return s;
  });
  const isComplete = activeIndex + 1 >= stages.length;
  return { ...run, stages, overallStatus: isComplete ? "complete" : "running" };
}

export default function PipelinePage() {
  const [runs, setRuns] = useState<PipelineRun[]>(seedPipelineRuns);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!live) return;
    const interval = setInterval(() => {
      setRuns((prev) => prev.map(advanceRun));
    }, 1800);
    return () => clearInterval(interval);
  }, [live]);

  const runningCount = runs.filter((r) => r.overallStatus === "running").length;

  return (
    <PageShell>
      <PageHeader
        eyebrow="Operate"
        title="Data Pipeline"
        description="Every connection flows through the same governed sequence: Connect → Authorize → Discover → Ingest → Normalize → Resolve → Promote → Hydrate."
        actions={
          <Button variant={live ? "secondary" : "default"} className="gap-2" onClick={() => setLive((v) => !v)}>
            <PlayCircle className="size-4" />
            {live ? "Pause simulation" : "Simulate hydration"}
          </Button>
        }
      />

      <p className="text-sm text-muted-foreground">{runningCount} pipeline{runningCount === 1 ? "" : "s"} currently running</p>

      <div className="space-y-5">
        {runs.map((run) => {
          const connector = seedConnectors.find((c) => c.id === run.connectorId);
          if (!connector) return null;
          return (
            <Card key={run.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ConnectorIcon token={connector.logoToken} />
                  <div>
                    <h2 className="font-semibold text-foreground">{connector.name}</h2>
                    <p className="text-xs text-muted-foreground">Run {run.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge label={run.overallStatus} tone={overallStatusTone[run.overallStatus]} />
                  <Link href={`/integrations/${connector.id}`} className="text-xs font-medium text-primary hover:underline">
                    View connection
                  </Link>
                </div>
              </div>
              <div className="mt-6 overflow-x-auto pb-2">
                <div className="min-w-[640px]">
                  <PipelineStageTracker stages={run.stages} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="flex items-center gap-3 p-5 text-sm text-muted-foreground">
        <Waypoints className="size-4 shrink-0 text-primary" />
        Ingestion, canonicalization, and Spine writes execute behind platform contracts. This surface only visualizes stage
        progress reported back to the frontend.
      </Card>
    </PageShell>
  );
}
