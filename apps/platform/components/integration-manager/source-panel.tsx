"use client";

import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";

import { AsOfStamp, SurfaceSkeleton, SurfaceStateNotice, SurfaceTable } from "@/components/board/board-states";
import { useBoardSurface, type BoardApiError } from "@/lib/board-client";

export function SourcePanel({ surfaceId, title, scope, rowId, description }: {
  surfaceId: string;
  title: string;
  scope: string;
  rowId?: string;
  description?: string;
}) {
  const { data, error, isLoading, isValidating, mutate } = useBoardSurface(surfaceId, scope);
  const apiError = error as BoardApiError | undefined;
  const rows = rowId ? data?.rows.filter((row) => row.id === rowId) : data?.rows;

  return (
    <Panel
      title={title}
      description={description ?? data?.description}
      actions={
        <Button variant="outline" size="sm" onClick={() => void mutate().catch(() => undefined)} disabled={isValidating}
          aria-label={`Refresh ${title.toLowerCase()}`}>
          Refresh
        </Button>
      }
    >
      <div className="space-y-3">
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 401 ? "Session expired" : apiError.status === 403 ? "Access denied" : "Source unavailable"}
          >
            {apiError.message}
          </Banner>
        ) : null}
        {isLoading && !data ? (
          <>
            <p role="status" className="sr-only">Loading {title.toLowerCase()}…</p>
            <SurfaceSkeleton rows={2} />
          </>
        ) : null}
        {data && rows && !apiError ? (
          <>
            <AsOfStamp value={data.asOf} source={data.source} />
            <SurfaceStateNotice surface={data} />
            {rowId && rows.length === 0 && (data.state === "ready" || data.state === "partial") ? (
              <p className="text-sm leading-6 text-muted-foreground">The source reports no workspace sync binding with this exact reference ID.</p>
            ) : null}
            <SurfaceTable surface={{ ...data, rows }} />
          </>
        ) : null}
      </div>
    </Panel>
  );
}
