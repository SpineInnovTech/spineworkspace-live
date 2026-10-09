"use client";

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
    <div className="mx-auto max-w-3xl px-6 py-8">
      <header className="border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-3 max-w-[66ch] text-base leading-7 text-muted-foreground">{summary}</p>
        <p className="mt-4 text-sm text-foreground">{freshness}</p>
        {notice ? (
          <p className="mt-3 text-sm text-foreground" role="status">
            {notice}
          </p>
        ) : null}
        {onRefresh ? (
          <button
            type="button"
            onClick={onRefresh}
            className="mt-4 min-h-10 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Refresh
          </button>
        ) : null}
      </header>

      <div className="mt-6">
        <label htmlFor="section-ledger-search" className="text-sm font-medium text-foreground">
          Find in {title}
        </label>
        <input
          id="section-ledger-search"
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          className="mt-2 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {rows.length === 0 ? (
        <p className="mt-8 text-sm leading-6 text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="text-base font-semibold text-foreground">{row.title}</h2>
                  <span className="text-sm text-muted-foreground">{row.status}</span>
                </div>
                <p className="mt-1 max-w-[62ch] text-sm leading-6 text-muted-foreground">{row.description}</p>
                {row.meta ? <p className="mt-2 text-sm text-foreground">{row.meta}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => onInspect(row)}
                className="min-h-10 shrink-0 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Inspect
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
