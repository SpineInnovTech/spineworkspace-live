"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import {
  Banner,
  Button,
  PageHeader,
  Panel,
  StatusPill,
  cn,
} from "@spineworkspace/design-system";

import { useBoardOverview, type BoardApiError, type BoardSummary } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import { AsOfStamp, SurfaceSkeleton, formatStamp, stateLabel, stateTone } from "./board-states";

/**
 * The Overview: six summaries, each with its own as-of stamp and drilldown.
 *
 * A summary whose authority could not be read shows a dash and the reason.
 * It never shows a zero, because a zero reads as "nothing to do" when the
 * truth is "we could not look".
 */
function SummaryCard({ summary }: { summary: BoardSummary }) {
  const unreadable = summary.value === "—";
  return (
    <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {summary.label}
          </p>
          <StatusPill tone={stateTone(summary.state)}>{stateLabel(summary.state)}</StatusPill>
        </div>
        <p
          className={cn(
            "text-2xl font-semibold tracking-tight",
            unreadable ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {summary.value}
        </p>
        <p className="text-pretty text-xs leading-5 text-muted-foreground">{summary.detail}</p>
      </div>
      <div className="space-y-2">
        <AsOfStamp value={summary.asOf} source={summary.source} />
        <Button asChild variant="link" className="h-auto px-0">
          <Link href={summary.drilldown.href}>
            {summary.drilldown.label}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function OverviewCenter() {
  const scope = useBoardScope();
  const { data: cached, error, isLoading, mutate } = useBoardOverview(scope);
  const data = scope && !error ? cached : undefined;
  const apiError = error as BoardApiError | undefined;

  return (
    <section aria-label="Workspace overview" className="space-y-4">
      <div className="flex items-center justify-end">
        <Button variant="outline" size="sm" onClick={() => void mutate()} disabled={!scope || isLoading}>
          <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
          Refresh
        </Button>
      </div>
      {!scope ? <Banner variant="warning" title="Workspace scope unavailable">Reload this page to verify your workspace before reading its overview.</Banner> : null}
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 403 ? "Denied" : "The overview could not be read"}
          >
            {apiError.message}
          </Banner>
        ) : null}

        {isLoading && !data ? (
          <Panel title="Loading overview">
            <SurfaceSkeleton rows={6} />
          </Panel>
        ) : null}

        {data ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-sm">
              <dl className="flex flex-wrap gap-x-6 gap-y-1">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Tenant
                  </dt>
                  <dd className="font-mono text-xs text-foreground">{data.tenantId}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Workspace
                  </dt>
                  <dd className="font-mono text-xs text-foreground">{data.workspaceId}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Your role
                  </dt>
                  <dd className="font-mono text-xs text-foreground">{data.role}</dd>
                </div>
              </dl>
              <AsOfStamp value={data.asOf} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.summaries.map((summary) => (
                <SummaryCard key={summary.id} summary={summary} />
              ))}
            </div>

            <p className="font-mono text-[11px] text-muted-foreground">
              trace {data.traceId} · generated {formatStamp(data.asOf)}
            </p>
          </>
        ) : null}
    </section>
  );
}

export function OverviewBoard() {
  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Overview"
        description="Workspace metadata, connections, capabilities, business context, decisions and usage for this workspace."
      />
      <div className="flex-1 p-4 lg:p-6">
        <OverviewCenter />
      </div>
    </div>
  );
}
