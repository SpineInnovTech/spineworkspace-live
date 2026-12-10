"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import {
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  StatusPill,
  cn,
} from "@spineworkspace/design-system/primitives";
import { useBoardSurface, type BoardColumn, type BoardRow, type BoardSurface } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import { formatStamp, SurfaceSkeleton, SurfaceStateNotice } from "@/components/board/board-states";

/**
 * A Platform Console module panel from the UX Pilot overview (design 14): a title, the module
 * that owns the data as a tag, a link into that module, then the body.
 */
export function ModulePanel({ title, module, href, linkLabel, children, footer, className }: {
  title: string;
  module?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col rounded-lg border border-border bg-card text-card-foreground shadow-sm", className)}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold leading-6 text-foreground">{title}</h2>
        {module ? (
          <span className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium uppercase leading-4 tracking-wide text-muted-foreground">{module}</span>
        ) : null}
        {href && linkLabel ? (
          <Link href={href} className="ml-auto inline-flex items-center gap-1 rounded text-[13px] font-medium text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {linkLabel}<ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </header>
      <div className="min-w-0 flex-1 p-4">{children}</div>
      {footer ? <footer className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">{footer}</footer> : null}
    </section>
  );
}

function cellText(row: BoardRow, column: BoardColumn): ReactNode {
  const value = row.cells[column.key] ?? "";
  if (column.format === "status") return <StatusPill tone={row.tone ?? "neutral"}>{value || "unknown"}</StatusPill>;
  if (column.format === "timestamp") return <time className="font-mono text-xs text-muted-foreground" dateTime={value}>{formatStamp(value)}</time>;
  if (column.format === "mono") return <span className="font-mono text-xs">{value || "—"}</span>;
  return value || "—";
}

/** Rows a module panel shows: the first `limit`, in the order the authority returned them. */
export function panelRows(surface: BoardSurface, limit: number): BoardRow[] {
  return surface.rows.slice(0, Math.max(0, limit));
}

/**
 * A module panel backed by one Board surface (one Gateway read). Every non-ready state renders
 * the reason the server gave; the panel never fills in a value the read did not return.
 */
export function SurfaceModulePanel({ surfaceId, title, module, href, linkLabel, columns, limit = 6, empty, render, className }: {
  surfaceId: string;
  title: string;
  module: string;
  href: string;
  linkLabel: string;
  /** Column keys to show, in order; defaults to the surface's first four columns. */
  columns?: string[];
  limit?: number;
  /** Shown when the read succeeded and returned no records. */
  empty?: ReactNode;
  /** Replaces the default compact table for a ready surface. */
  render?: (surface: BoardSurface) => ReactNode;
  className?: string;
}) {
  const scope = useBoardScope();
  const { data: surface, error, isLoading } = useBoardSurface(surfaceId, scope);
  const shown = surface ? panelRows(surface, limit) : [];
  const footer = surface && !error ? (
    <span>
      {surface.rows.length > shown.length ? `Showing ${shown.length} of ${surface.rows.length} · ` : ""}
      as of {formatStamp(surface.asOf)} · {surface.source}
    </span>
  ) : null;

  let body: ReactNode;
  if (error) {
    body = <Banner variant="warning" title={`${title} could not be read`}>{error instanceof Error ? error.message : "Refresh to read it again."}</Banner>;
  } else if (!surface) {
    body = isLoading || !scope ? <SurfaceSkeleton rows={3} /> : null;
  } else if (surface.state === "empty" || (surface.rows.length === 0 && (surface.state === "ready" || surface.state === "partial"))) {
    body = empty ?? <SurfaceStateNotice surface={{ ...surface, state: "empty" }} />;
  } else if (surface.state !== "ready" && surface.state !== "partial") {
    body = <SurfaceStateNotice surface={surface} />;
  } else {
    const keys = columns ?? surface.columns.slice(0, 4).map((column) => column.key);
    const visible = keys.map((key) => surface.columns.find((column) => column.key === key)).filter((column): column is BoardColumn => Boolean(column));
    body = (
      <div className="space-y-3">
        {surface.state === "partial" ? <SurfaceStateNotice surface={surface} /> : null}
        {render ? render({ ...surface, rows: shown }) : (
          <div className="-mx-4 overflow-x-auto">
            <CoreTable>
              <CoreTableHeader>
                <CoreTableRow>
                  {visible.map((column) => <CoreTableHead key={column.key} scope="col" className="h-9 text-[11px] uppercase tracking-wide">{column.label}</CoreTableHead>)}
                </CoreTableRow>
              </CoreTableHeader>
              <CoreTableBody>
                {shown.map((row) => (
                  <CoreTableRow key={row.id}>
                    {visible.map((column, index) => (
                      <CoreTableCell key={column.key} className={cn("py-2 text-[13px]", index === 0 && "font-medium")}>
                        {index === 0 && row.href ? <Link href={row.href} className="text-link hover:underline">{cellText(row, column)}</Link> : cellText(row, column)}
                      </CoreTableCell>
                    ))}
                  </CoreTableRow>
                ))}
              </CoreTableBody>
            </CoreTable>
          </div>
        )}
      </div>
    );
  }

  return <ModulePanel title={title} module={module} href={href} linkLabel={linkLabel} footer={footer} className={className}>{body}</ModulePanel>;
}
