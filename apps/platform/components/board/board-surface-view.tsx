"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Banner, Button, PageHeader, Panel, StatusPill } from "@spineworkspace/design-system";

import { useBoardSurface, type BoardApiError } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import {
  AsOfStamp,
  ProjectionProvenance,
  SurfaceFacts,
  SurfaceSkeleton,
  SurfaceStateNotice,
  SurfaceTable,
  stateLabel,
  stateTone,
} from "./board-states";

/**
 * Renders one Board surface from the server.
 *
 * The page supplies the heading so the view has an accessible title before the
 * request resolves; once the surface arrives the server's own title and
 * description take over, so the copy has a single authority.
 */
export function BoardSurfaceView({
  surfaceId,
  title,
  description,
  drilldowns,
  framed = false,
}: {
  surfaceId: string;
  title: string;
  description: string;
  drilldowns?: { href: string; label: string }[];
  /** The page already supplies ConsolePage chrome. Skip the second header. */
  framed?: boolean;
}) {
  const scope = useBoardScope();
  const { data: cached, error, isLoading, mutate } = useBoardSurface(surfaceId, scope);
  const data = scope && !error ? cached : undefined;
  const canShowEvidence = data && !["denied", "unavailable", "not_configured"].includes(data.state);
  const apiError = error as BoardApiError | undefined;

  const refresh = (
    <Button
      variant="outline"
      size="sm"
      onClick={() => void mutate()}
      disabled={!scope || isLoading}
    >
      <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
      Refresh
    </Button>
  );

  const evidence = (
    <>
      {framed ? <div className="flex justify-end">{refresh}</div> : null}
        {!scope ? <Banner variant="warning" title="Workspace scope unavailable">Reload this page to verify your workspace before reading its records.</Banner> : null}
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 403 ? "Denied" : "This surface could not be read"}
          >
            {apiError.message}
          </Banner>
        ) : null}

        {isLoading && !data ? (
          <Panel title="Loading">
            <SurfaceSkeleton />
          </Panel>
        ) : null}

        {data ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <StatusPill tone={stateTone(data.state)}>{stateLabel(data.state)}</StatusPill>
                <span className="text-xs text-muted-foreground">{data.source}</span>
              </div>
              <AsOfStamp value={data.asOf} />
            </div>

            <SurfaceStateNotice surface={data} />

            {canShowEvidence ? <ProjectionProvenance surface={data} /> : null}

            {canShowEvidence && data.rows.length > 0 ? (
              <Panel title={data.title} description={data.description}>
                <div className="space-y-4">
                  <SurfaceFacts surface={data} />
                  <SurfaceTable surface={data} />
                </div>
              </Panel>
            ) : null}

            {drilldowns && drilldowns.length > 0 ? (
              <nav aria-label="Related views" className="flex flex-wrap gap-2">
                {drilldowns.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent"
                  >
                    {item.label}
                    <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
                  </Link>
                ))}
              </nav>
            ) : null}

            <p className="font-mono text-[11px] text-muted-foreground">trace {data.traceId}</p>
          </>
        ) : null}
    </>
  );

  if (framed) return <div className="space-y-4">{evidence}</div>;

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={data?.title ?? title}
        description={data?.description ?? description}
        actions={refresh}
      />
      <div className="flex-1 space-y-4 p-4 lg:p-6">{evidence}</div>
    </div>
  );
}
