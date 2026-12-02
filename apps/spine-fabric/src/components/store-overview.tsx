import { moduleHref } from "@/lib/modules";
import {
  CONSUMPTION_ROWS,
  FRESHNESS_ROWS,
  PROCESSING_TILES,
  QUALITY_METRICS,
  QUICK_LINK_SLUGS,
  STORE_ARCHITECTURE,
  STORAGE_MODULES,
  STORE_STATUS_NOT_CONNECTED,
  moduleBySlug,
  storageModuleSummary,
} from "@/lib/store-catalogue";

/**
 * Fabric Home: the Spine Fabric Store overview (UX Pilot PLT-SFS-001).
 *
 * Structure, order, copy and groupings are the design's. Its figures are sample data and no session is wired, so
 * every count, share, sync time and health status renders as unknown and every store reads "Not connected".
 * Storage backends follow the physical storage authority (ADR-2026-09-15-01 §2), not the design's retired
 * CouchDB and Redis labels.
 */

const PANEL = "min-w-0 rounded-lg border border-border bg-card";
const PANEL_HEAD = "flex h-10 items-center justify-between gap-2 border-b border-border px-4";
const PANEL_TITLE = "font-semibold text-foreground";
const PANEL_NOTE = "text-[11px] text-muted-foreground";
const CHIP = "inline-flex h-5 items-center rounded border border-border bg-muted px-1.5 text-[10px] font-medium text-muted-foreground whitespace-nowrap";
const ROW = "flex items-center justify-between gap-3 py-2 text-xs";
const TRACK = "h-1.5 w-full rounded bg-muted";

/** A figure the page cannot know without a verified session. Never a plausible-looking placeholder number. */
function Unknown({ what, className }: { what: string; className?: string }) {
  return (
    <span className={className} title={`${what}: not connected`}>
      <span aria-hidden="true">—</span>
      <span className="sr-only">{what} not connected</span>
    </span>
  );
}

const PRINCIPLES: { lead: string; body: string }[] = [
  { lead: "Access through Gateway.", body: " Every read and write uses canonical capabilities, One Access and governance." },
  { lead: "Tenant-scoped.", body: " Only your organization's records appear here. No direct database or storage credentials in the browser." },
  { lead: "Not connected.", body: " Counts, freshness and health fill in from the Gateway once you sign in; nothing is estimated before then." },
];

function StatusChip() {
  return <span className={CHIP}>{STORE_STATUS_NOT_CONNECTED}</span>;
}

function StorageModules() {
  return (
    <section aria-labelledby="storage-modules" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="storage-modules" className="font-semibold text-foreground">
          Storage modules
        </h2>
        <span className={PANEL_NOTE}>{storageModuleSummary()}</span>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {STORAGE_MODULES.map((store) => {
          const module = moduleBySlug(store.moduleSlug);
          return (
            <li key={store.name}>
              <a href={moduleHref(module)} className="flex h-full flex-col rounded-lg border border-border bg-card p-3 hover:border-primary/50">
                <span className="flex items-center gap-2">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-foreground">{store.name}</span>
                    <span className="block truncate text-[10px] text-muted-foreground">{store.backend}</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-[10px] text-muted-foreground">
                    →
                  </span>
                </span>
                <Unknown what={`${store.name} total`} className="mt-2 block text-xl font-semibold text-foreground" />
                <span className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">{store.unit}</span>
                  <StatusChip />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Consumption() {
  return (
    <section id="consumption" className={PANEL}>
      <div className={PANEL_HEAD}>
        <h2 className={PANEL_TITLE}>Storage consumption</h2>
        <span className={PANEL_NOTE}>Tenant quota</span>
      </div>
      <div className="px-4 py-3">
        {CONSUMPTION_ROWS.map((row) => (
          <div key={row.label} className={`${ROW} border-t border-border/60 first:border-t-0`}>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex justify-between gap-2">
                <span className="truncate">{row.label}</span>
                <Unknown what={row.label} className="text-muted-foreground" />
              </div>
              <div className={TRACK} aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Freshness() {
  return (
    <section id="freshness" className={PANEL}>
      <div className={PANEL_HEAD}>
        <h2 className={PANEL_TITLE}>Data freshness</h2>
        <span className={PANEL_NOTE}>Per store</span>
      </div>
      <div className="px-4 py-3">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <caption className="sr-only">Last sync, freshness and status for each store</caption>
            <thead>
              <tr className="text-left text-muted-foreground">
                <th scope="col" className="h-8 pr-3 font-medium whitespace-nowrap">Store</th>
                <th scope="col" className="h-8 pr-3 font-medium whitespace-nowrap">Last sync</th>
                <th scope="col" className="h-8 pr-3 font-medium whitespace-nowrap">Freshness</th>
                <th scope="col" className="h-8 font-medium whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {FRESHNESS_ROWS.map((row) => {
                const module = moduleBySlug(row.moduleSlug);
                return (
                  <tr key={row.store} className="border-t border-border/60">
                    <th scope="row" className="py-2 pr-3 text-left font-medium whitespace-nowrap text-foreground">
                      <a href={moduleHref(module)} className="hover:underline">
                        {row.store}
                      </a>
                    </th>
                    <td className="py-2 pr-3 whitespace-nowrap"><Unknown what={`${row.store} last sync`} /></td>
                    <td className="w-24 py-2 pr-3"><div className={TRACK} aria-hidden="true" /></td>
                    <td className="py-2"><StatusChip /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ProcessingHealth() {
  return (
    <section id="health" className={PANEL}>
      <div className={PANEL_HEAD}>
        <h2 className={PANEL_TITLE}>Processing health</h2>
        <span className={PANEL_NOTE} />
      </div>
      <div className="px-4 py-3">
        <dl className="grid grid-cols-3 gap-2 text-center">
          {PROCESSING_TILES.map((tile) => (
            <div key={tile} className="flex flex-col-reverse rounded bg-muted/60 p-2">
              <dt className="text-[10px] text-muted-foreground">{tile}</dt>
              <dd className="text-base font-semibold text-foreground">
                <Unknown what={tile} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Latency appears with the event backbone. Physical pipelines are administered in the Admin Console.
        </p>
      </div>
    </section>
  );
}

function DataQuality() {
  return (
    <section id="quality" className={PANEL}>
      <div className={PANEL_HEAD}>
        <h2 className={PANEL_TITLE}>Data quality</h2>
        <span className={PANEL_NOTE} />
      </div>
      <div className="px-4 py-3">
        <div className="flex items-center gap-4">
          <div className="relative size-16 shrink-0">
            <svg viewBox="0 0 36 36" className="size-16 -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--border)" strokeWidth="4" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-semibold text-foreground">
              <Unknown what="Quality score" />
            </span>
          </div>
          <ul className="space-y-1 text-xs">
            {QUALITY_METRICS.map((metric) => (
              <li key={metric} className="flex items-center gap-1">
                <span>{metric}</span>
                <Unknown what={metric} className="font-medium text-foreground" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function StoreInspector() {
  return (
    <aside id="inspector" aria-labelledby="inspector-title" className={`${PANEL} hidden self-start xl:block`}>
      <div className={PANEL_HEAD}>
        <h2 id="inspector-title" className={PANEL_TITLE}>Inspector</h2>
      </div>
      <div className="flex flex-col gap-4 px-4 py-3">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded bg-shell text-xs font-semibold text-shell-foreground">S</span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-foreground">Spine Fabric Store</span>
            <span className="block truncate text-[11px] text-muted-foreground">Logical storage architecture</span>
          </span>
        </div>
        <dl className="space-y-1.5 text-xs">
          {STORE_ARCHITECTURE.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="text-right text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-border pt-3">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Quick links</p>
          <ul className="space-y-1 text-xs">
            {QUICK_LINK_SLUGS.map((slug) => {
              const module = moduleBySlug(slug);
              return (
                <li key={slug}>
                  <a href={moduleHref(module)} className="text-link hover:underline">{module.name}</a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </aside>
  );
}

export function StoreOverview() {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] text-muted-foreground">Spine Fabric Store / Store Overview</p>
            <h1 className="text-xl font-semibold text-foreground">Spine Fabric Store Overview</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled
              title="Refresh needs a signed-in session"
              className="h-8 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground"
            >
              Refresh
            </button>
            <a href="/storage" className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground">
              Open Usage &amp; Health
            </a>
          </div>
        </div>

        <ul className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          {PRINCIPLES.map((principle) => (
            <li key={principle.lead} className="flex gap-3 rounded-lg border border-border bg-card p-3">
              <p>
                <strong className="font-semibold text-foreground">{principle.lead}</strong>
                {principle.body}
              </p>
            </li>
          ))}
        </ul>

        <StorageModules />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Consumption />
          <Freshness />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ProcessingHealth />
          <DataQuality />
        </div>
      </div>
      <StoreInspector />
    </div>
  );
}
