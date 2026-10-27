"use client";

/**
 * TwinBrainTab — Adapted Platform Knowledge & Brain Control Plane.
 *
 * Requirements:
 * - Knowledge control plane ("Platform Brain") header with "Reindex failed" trigger button (data-testid="reindex-btn")
 * - 4 metric cards: Indexed Vectors, Memory Collections, Recall Latency, Context Hit Rate
 * - Model routing section: share of routed inference traffic across active models
 *   reported by authenticated model discovery; no predefined models or traffic shares
 * - Indexing pipeline ingestion jobs table (data-testid="indexing-jobs-table") showing source, progress bar,
 *   and state badge (completed, indexing, failed)
 * - Web-native UI (@/components/ui/*) without cross-app build collisions
 */

import { useEffect, useState } from "react";
import { BrainCircuit, Database, Gauge, Network, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface BrainMetric {
  id: string;
  label: string;
  value: string;
  sub: string;
  icon: typeof Database;
}

export interface ActiveBrainModel {
  id: string;
  name: string;
  role: string;
  routedPct?: number;
  reportedStatus?: string;
  status: "healthy" | "degraded" | "down";
}

export interface IndexingJob {
  id: string;
  tenant: string;
  source: string;
  progress: number;
  status: "completed" | "indexing" | "failed" | "queued";
}

export const DEFAULT_METRICS: BrainMetric[] = [
  { id: "vectors", label: "Indexed Vectors", value: "—", sub: "Spine Vectorize index", icon: Database },
  { id: "collections", label: "Memory Collections", value: "—", sub: "namespaced per tenant", icon: Network },
  { id: "recall", label: "Recall Latency", value: "—", sub: "p95 retrieval target", icon: Gauge },
  { id: "hitrate", label: "Context Hit Rate", value: "—", sub: "retrieval relevance", icon: BrainCircuit },
];

export const DEFAULT_MODELS: ActiveBrainModel[] = [];

export const DEFAULT_JOBS: IndexingJob[] = [];

function StatusDot({ status }: { status: "healthy" | "degraded" | "down" }) {
  const colorClass =
    status === "healthy"
      ? "bg-emerald-500"
      : status === "degraded"
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <span
      className={cn("h-2.5 w-2.5 rounded-full shrink-0", colorClass)}
      data-testid={`status-dot-${status}`}
      aria-label={`Status: ${status}`}
    />
  );
}

export interface TwinBrainTabProps {
  initialJobs?: IndexingJob[];
  initialMetrics?: BrainMetric[];
  initialModels?: ActiveBrainModel[];
  onReindex?: () => Promise<IndexingJob[]>;
}

export function TwinBrainTab({
  initialJobs = DEFAULT_JOBS,
  initialMetrics = DEFAULT_METRICS,
  initialModels,
  onReindex,
}: TwinBrainTabProps = {}) {
  const [jobs, setJobs] = useState<IndexingJob[]>(initialJobs);
  const [metrics] = useState<BrainMetric[]>(initialMetrics);
  const [models, setModels] = useState<ActiveBrainModel[]>(initialModels ?? []);
  const [modelsUnavailable, setModelsUnavailable] = useState(false);
  useEffect(() => {
    if (initialModels !== undefined) { setModels(initialModels); return; }
    let active = true;
    fetch("/api/ai/models", { credentials: "same-origin" }).then(async (response) => {
      if (!response.ok) throw new Error("models_unavailable");
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !("models" in data) || !Array.isArray(data.models)) throw new Error("models_invalid");
      const rows: ActiveBrainModel[] = data.models.flatMap((route: unknown) => {
        if (!route || typeof route !== "object" || !("route_id" in route) || typeof route.route_id !== "string" ||
            !("model_id" in route) || typeof route.model_id !== "string" || !("status" in route) || typeof route.status !== "string") return [];
        return [{ id: route.route_id, name: route.model_id, role: "Connected model", reportedStatus: route.status,
          status: route.status === "ready" ? "healthy" : "degraded" }];
      });
      if (active) { setModels(rows); setModelsUnavailable(false); }
    }).catch(() => { if (active) { setModels([]); setModelsUnavailable(true); } });
    return () => { active = false; };
  }, [initialModels]);

  const [isReindexing, setIsReindexing] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const handleReindexFailed = async () => {
    if (!onReindex || isReindexing) return;
    setIsReindexing(true);
    setFeedbackMessage(null);
    try {
      const observedJobs = await onReindex();
      if (!Array.isArray(observedJobs)) throw new Error("The indexing result is unavailable.");
      setJobs(observedJobs);
      setFeedbackMessage("Indexing status refreshed.");
    } catch { setFeedbackMessage("Indexing could not be updated. Try again."); }
    finally { setIsReindexing(false); }
  };

  return (
    <div className="flex flex-col gap-6" data-testid="twin-brain-tab">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-primary font-semibold">
            Knowledge control plane
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Platform Brain
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Monitor tenant-isolated memory, indexing, retrieval, and model routing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {feedbackMessage && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedbackMessage}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleReindexFailed()}
            disabled={!onReindex || isReindexing || !jobs.some((job) => job.status === "failed")}
            className="gap-2"
            data-testid="reindex-btn"
          >
            <RefreshCw className={cn("h-4 w-4", isReindexing && "animate-spin")} />
            <span>{isReindexing ? "Reindexing..." : "Reindex failed"}</span>
          </Button>
        </div>
      </header>

      {/* 4 Metric Cards */}
      <section
        aria-label="Brain metrics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
        data-testid="brain-metrics-grid"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.id} className="border-border/80 bg-card/60" data-testid="brain-metric-card">
              <CardContent className="p-4 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{metric.value}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{metric.sub}</p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Model Routing & Indexing Pipeline */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Model Routing */}
        <Card className="xl:col-span-2 border-border/80 bg-card/60" data-testid="model-routing-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Model routing</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Models reported by your connected hosts
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {models.length === 0 && <p role="status" className="text-sm text-muted-foreground">{modelsUnavailable ? "Model discovery is unavailable." : "No connected models reported yet."}</p>}
            <ul className="divide-y divide-border/60">
              {models.map((model) => (
                <li key={model.id} className="py-3 first:pt-0 last:pb-0" data-testid={`model-row-${model.id}`}>
                  <div className="flex items-center gap-3">
                    <StatusDot status={model.status} />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-semibold text-foreground">{model.name}</p>
                      <p className="text-[11px] text-muted-foreground">{model.role}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{model.reportedStatus ?? model.status}</span>
                  </div>
                  {model.routedPct !== undefined && <div className="mt-2">
                    <Progress
                      value={model.routedPct}
                      className={cn(
                        "h-1.5",
                        model.status === "degraded" ? "[&>div]:bg-amber-500" : "[&>div]:bg-primary"
                      )}
                    />
                  </div>}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Indexing Pipeline Table */}
        <Card className="xl:col-span-3 border-border/80 bg-card/60" data-testid="indexing-pipeline-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Indexing pipeline</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Current ingestion into tenant-scoped memory
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Table data-testid="indexing-jobs-table">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Tenant / source</TableHead>
                  <TableHead className="text-xs w-48">Progress</TableHead>
                  <TableHead className="text-xs text-right">State</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="py-8 text-center text-xs text-muted-foreground">
                      {initialJobs === DEFAULT_JOBS ? "Indexing status is unavailable." : "No indexing jobs reported."}
                    </TableCell>
                  </TableRow>
                ) : (
                  jobs.map((job) => (
                    <TableRow key={job.id} data-testid={`job-row-${job.id}`}>
                      <TableCell className="py-2.5">
                        <p className="font-medium text-xs text-foreground">{job.tenant}</p>
                        <p className="text-[11px] text-muted-foreground">{job.source}</p>
                      </TableCell>
                      <TableCell className="py-2.5">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={job.progress}
                            className={cn(
                              "h-1.5 flex-1",
                              job.status === "failed" ? "[&>div]:bg-rose-500" : "[&>div]:bg-primary"
                            )}
                          />
                          <span className="w-8 font-mono text-[11px] text-muted-foreground text-right">
                            {job.progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-2.5 text-right">
                        <Badge
                          variant={job.status === "failed" ? "destructive" : "secondary"}
                          className={cn(
                            "capitalize text-[10px] font-mono",
                            job.status === "completed" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
                            job.status === "indexing" && "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20",
                            job.status === "queued" && "bg-muted text-muted-foreground"
                          )}
                          data-testid={`badge-status-${job.id}`}
                        >
                          {job.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
