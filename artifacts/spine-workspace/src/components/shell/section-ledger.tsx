"use client";

import { Plug, RefreshCw, Search } from "lucide-react";

/**
 * Section ledger — one column for a Platform or Administration module.
 * The list is the page. Counts come from the rows on screen.
 */

export interface LedgerRow {
  id: string;
  title: string;
  description: string;
  status: string;
  meta?: string;
}

const HEALTHY_STATUSES = new Set(["healthy", "connected", "active"]);

function StatusPill({ status }: { status: string }) {
  const healthy = HEALTHY_STATUSES.has(status.toLowerCase());
  return (
    <span
      className={
        healthy
          ? "inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium capitalize text-primary"
          : "inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground"
      }
    >
      <span
        aria-hidden
        className={healthy ? "h-1.5 w-1.5 rounded-full bg-primary" : "h-1.5 w-1.5 rounded-full bg-muted-foreground/60"}
      />
      {status}
    </span>
  );
}

export function SectionLedger({
  title,
  summary,
  freshness,
  rows,
  query,
  onQuery,
  onRefresh,
  onInspect,
  empty,
  notice = null,
}: {
  title: string;
  summary: string;
  freshness: string;
  rows: LedgerRow[];
  query: string;
  onQuery: (value: string) => void;
  onRefresh?: () => void;
  onInspect: (row: LedgerRow) => void;
  empty: string;
  notice?: string | null;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-6 py-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">Platform</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">{title}</h1>
          <p className="max-w-[66ch] text-sm leading-6 text-muted-foreground text-pretty">{summary}</p>
        </div>
        {onRefresh ? (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Refresh
          </button>
        ) : null}
      </header>

      <div className="relative">
        <label htmlFor="section-ledger-search" className="sr-only">
          Find in {title}
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          id="section-ledger-search"
          type="search"
          value={query}
          placeholder={`Find in ${title}`}
          onChange={(event) => onQuery(event.target.value)}
          className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <section aria-labelledby="section-ledger-heading" className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <h2 id="section-ledger-heading" className="text-base font-semibold text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground">{freshness}</p>
        </div>

        {notice ? (
          <p className="border-b border-border bg-primary/5 px-5 py-3 text-sm text-primary" role="status">
            {notice}
          </p>
        ) : null}

        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Plug className="h-5 w-5" aria-hidden />
            </span>
            <p className="max-w-[48ch] text-sm leading-6 text-muted-foreground">{empty}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold uppercase text-primary">
                    {row.title.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-foreground">{row.title}</h3>
                    <p className="mt-0.5 max-w-[62ch] text-sm leading-6 text-muted-foreground">{row.description}</p>
                    {row.meta ? <p className="mt-1 text-xs text-muted-foreground">{row.meta}</p> : null}
                  </div>
                </div>
                <div className="flex items-center gap-3 pl-[3.25rem] sm:shrink-0 sm:pl-0">
                  <StatusPill status={row.status} />
                  <button
                    type="button"
                    onClick={() => onInspect(row)}
                    className="inline-flex min-h-9 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Inspect
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
