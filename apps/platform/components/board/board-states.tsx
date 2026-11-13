"use client";

import Link from "next/link";

import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  EmptyState,
  StatusPill,
  cn,
  type StatusTone,
} from "@spineworkspace/design-system";

import type { BoardColumn, BoardRow, BoardSurface, BoardSurfaceState } from "@/lib/board-client";

/**
 * Shared rendering for Board surfaces.
 *
 * The state vocabulary is the point: a surface that is `unavailable`,
 * `not_configured`, `denied` or `unverified` renders a notice with the reason
 * the server gave. Nothing here upgrades a non-ready state into a green one.
 */

const STATE_TONE: Record<BoardSurfaceState, StatusTone> = {
  ready: "success",
  partial: "warning",
  empty: "neutral",
  unavailable: "danger",
  not_configured: "warning",
  denied: "danger",
  unverified: "warning",
};

const STATE_LABEL: Record<BoardSurfaceState, string> = {
  ready: "Ready",
  partial: "Partial",
  empty: "No records",
  unavailable: "Unavailable",
  not_configured: "Not configured",
  denied: "Denied",
  unverified: "Unverified",
};

const STATE_BANNER: Record<
  Exclude<BoardSurfaceState, "ready" | "empty">,
  "info" | "warning" | "destructive" | "policy"
> = {
  partial: "warning",
  unavailable: "destructive",
  not_configured: "warning",
  denied: "destructive",
  unverified: "warning",
};

export function stateTone(state: BoardSurfaceState): StatusTone {
  return STATE_TONE[state];
}

export function stateLabel(state: BoardSurfaceState): string {
  return STATE_LABEL[state];
}

/** Deterministic UTC stamp so server and client render the same string. */
export function formatStamp(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(
    date.getUTCHours()
  )}:${pad(date.getUTCMinutes())} UTC`;
}

export function AsOfStamp({ value, source }: { value: string; source?: string }) {
  return (
    <p className="font-mono text-[11px] text-muted-foreground">
      as of {formatStamp(value)}
      {source ? ` · ${source}` : ""}
    </p>
  );
}

export function SurfaceStateNotice({ surface }: { surface: BoardSurface }) {
  if (surface.state === "ready") return null;
  if (surface.state === "empty") {
    return (
      <EmptyState
        title="No records yet"
        description={surface.reason ?? "The authority returned no entries for this tenant."}
      />
    );
  }
  return (
    <Banner variant={STATE_BANNER[surface.state]} title={STATE_LABEL[surface.state]}>
      {surface.reason ?? "This surface cannot be evidenced right now."}
    </Banner>
  );
}

function Cell({
  column,
  value,
  tone,
}: {
  column: BoardColumn;
  value: string;
  tone?: BoardRow["tone"];
}) {
  if (column.format === "status") {
    return <StatusPill tone={tone ?? "neutral"}>{value || "unknown"}</StatusPill>;
  }
  if (column.format === "mono") {
    return <span className="font-mono text-xs text-foreground">{value || "—"}</span>;
  }
  if (column.format === "timestamp") {
    return (
      <time className="font-mono text-xs text-muted-foreground" dateTime={value}>
        {formatStamp(value)}
      </time>
    );
  }
  return <span className="text-foreground">{value || "—"}</span>;
}

export function SurfaceTable({ surface }: { surface: BoardSurface }) {
  if (surface.rows.length === 0) return null;
  return (
    <CoreTable>
      <CoreTableHeader>
        <CoreTableRow>
          {surface.columns.map((column) => (
            <CoreTableHead key={column.key} scope="col">
              {column.label}
            </CoreTableHead>
          ))}
        </CoreTableRow>
      </CoreTableHeader>
      <CoreTableBody>
        {surface.rows.map((row) => (
          <CoreTableRow key={row.id}>
            {surface.columns.map((column, index) => (
              <CoreTableCell key={column.key} className={cn(index === 0 && "font-medium")}>
                {index === 0 && row.href ? (
                  <Button asChild variant="link" className="h-auto px-0">
                    <Link href={row.href}>
                      <Cell column={column} value={row.cells[column.key] ?? ""} tone={row.tone} />
                    </Link>
                  </Button>
                ) : (
                  <Cell column={column} value={row.cells[column.key] ?? ""} tone={row.tone} />
                )}
              </CoreTableCell>
            ))}
          </CoreTableRow>
        ))}
      </CoreTableBody>
    </CoreTable>
  );
}

export function SurfaceFacts({ surface }: { surface: BoardSurface }) {
  if (!surface.facts || surface.facts.length === 0) return null;
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-2">
      {surface.facts.map((fact) => (
        <div key={fact.label} className="min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{fact.label}</dt>
          <dd className="font-mono text-sm text-foreground">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const RESOLUTION_LABELS = [
  ["role", "Role"],
  ["department", "Department"],
  ["industry", "Industry"],
  ["connectorCategory", "Connector category"],
  ["activeContext", "Active context"],
  ["policy", "Policy"],
] as const;

/**
 * Shows how the surface was resolved and which snapshot backs it. An
 * unresolved input is stated as unresolved, and an expired snapshot is called
 * out, so the reader never mistakes a cache for current truth.
 */
export function ProjectionProvenance({ surface }: { surface: BoardSurface }) {
  const projection = surface.projection;
  if (!projection) return null;
  const { snapshot, resolution } = projection;
  return (
    <section aria-label="Projection provenance" className="space-y-3 rounded-md border border-border bg-muted/40 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-xs font-medium text-foreground">Projection provenance</h3>
        <StatusPill tone={snapshot.expired ? "danger" : "neutral"}>
          {snapshot.expired ? "Snapshot expired" : "Rebuildable snapshot"}
        </StatusPill>
      </div>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {RESOLUTION_LABELS.map(([key, label]) => {
          const input = resolution[key];
          return (
            <div key={key} className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</dt>
              <dd
                className={cn(
                  "font-mono text-xs",
                  input.status === "resolved" ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {input.status === "resolved" ? input.value : "unresolved"}
              </dd>
            </div>
          );
        })}
        <div className="min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Context hash</dt>
          <dd className="truncate font-mono text-xs text-foreground">{snapshot.contextHash ?? "not reported"}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Freshness at</dt>
          <dd className="font-mono text-xs text-foreground">
            {snapshot.freshnessAt ? formatStamp(snapshot.freshnessAt) : "not reported"}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Expires at</dt>
          <dd className="font-mono text-xs text-foreground">
            {snapshot.expiresAt ? formatStamp(snapshot.expiresAt) : "not reported"}
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function SurfaceSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-9 animate-pulse rounded-md bg-muted" />
      ))}
    </div>
  );
}
