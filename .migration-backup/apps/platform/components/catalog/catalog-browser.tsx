"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Input, PlatformBadge } from "@spineworkspace/design-system";
import { SCOPE_LABEL, type CatalogItem, type CatalogRoute, type CatalogScope } from "@/lib/catalog/catalog-items";
import { HostSetupAction } from "./host-setup-action";

const PAGE = 24;

/** The app's published mark from a public CDN; its initial when the image does not load. */
function Mark({ item }: { item: CatalogItem }) {
  const [failed, setFailed] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  // A server-rendered image can fail before hydration attaches onError.
  useEffect(() => {
    const element = image.current;
    if (element?.complete && element.naturalWidth === 0) setFailed(true);
  }, [item.logo]);
  return (
    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background text-sm font-semibold text-link" aria-hidden="true">
      {item.logo && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- third-party CDN marks, sized and lazy
        <img ref={image} src={item.logo} alt="" width={24} height={24} loading="lazy" decoding="async" referrerPolicy="no-referrer" className={`size-6 object-contain ${item.logo.includes("simple-icons") ? "dark:invert" : ""}`} onError={() => setFailed(true)} />
      ) : (
        item.title.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}

const routeFilters: { key: "all" | CatalogRoute["key"]; label: string }[] = [
  { key: "all", label: "All" },
  { key: "host", label: "Through your AI host" },
  { key: "personal-managed", label: "Personal · one-click" },
  { key: "personal-key", label: "Personal · your API key" },
  { key: "spine", label: "Spine" },
];

/**
 * Browses a provisioned catalog. Items arrive complete from the release, so the list renders
 * without waiting on the Gateway; connection state is read elsewhere and never inferred here.
 */
export function CatalogBrowser({
  items,
  noun,
  facetLabel = "Category",
  placeholder,
  routeFilter = true,
  hostEndpoint,
}: {
  items: readonly CatalogItem[];
  noun: string;
  facetLabel?: string;
  placeholder: string;
  routeFilter?: boolean;
  hostEndpoint?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [facet, setFacet] = useState("all");
  const [route, setRoute] = useState<(typeof routeFilters)[number]["key"]>("all");
  const [scope, setScope] = useState<"all" | CatalogScope>("all");
  const scopes = useMemo(() => [...new Set(items.map((item) => item.scope).filter((value): value is CatalogScope => Boolean(value)))], [items]);
  const [limit, setLimit] = useState(PAGE);
  const facets = useMemo(() => [...new Set(items.map((item) => item.facet))].sort(), [items]);
  const available = useMemo(() => new Set(items.flatMap((item) => item.routes.map((entry) => entry.key))), [items]);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        (!needle || item.search.includes(needle)) &&
        (facet === "all" || item.facet === facet) &&
        (route === "all" || item.routes.some((entry) => entry.key === route)) &&
        (scope === "all" || item.scope === scope)
    );
  }, [items, query, facet, route, scope]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">{placeholder}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(PAGE); }} placeholder={placeholder} className="pl-9" />
        </label>
        <label className="flex min-w-48 flex-col gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {facetLabel}
          <select value={facet} onChange={(event) => { setFacet(event.target.value); setLimit(PAGE); }} className="h-9 rounded-md border border-border bg-card px-2 text-sm font-normal normal-case tracking-normal text-foreground">
            <option value="all">All ({items.length})</option>
            {facets.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        {scopes.length > 1 ? (
          <label className="flex min-w-44 flex-col gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Who it belongs to
            <select value={scope} onChange={(event) => { setScope(event.target.value as "all" | CatalogScope); setLimit(PAGE); }} className="h-9 rounded-md border border-border bg-card px-2 text-sm font-normal normal-case tracking-normal text-foreground">
              <option value="all">Anyone</option>
              {scopes.map((value) => <option key={value} value={value}>{SCOPE_LABEL[value]}</option>)}
            </select>
          </label>
        ) : null}
      </div>
      {routeFilter ? (
        <div role="group" aria-label="How it connects" className="flex flex-wrap gap-1.5">
          {routeFilters.filter((entry) => entry.key === "all" || available.has(entry.key)).map((entry) => (
            <button key={entry.key} type="button" aria-pressed={route === entry.key} onClick={() => { setRoute(entry.key); setLimit(PAGE); }}
              className={`h-8 rounded-sm border px-3 text-xs font-medium ${route === entry.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"}`}>
              {entry.label}
            </button>
          ))}
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {visible.length === items.length ? `${items.length} ${noun}` : `${visible.length} of ${items.length} ${noun}`}
      </p>
      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">No {noun} match these filters.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.slice(0, limit).map((item) => (
            <li key={item.id} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
              <div className="flex items-start gap-3">
                <Mark item={item} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                  {item.scope ? <p className="mt-1 text-[11px] font-medium text-muted-foreground">{SCOPE_LABEL[item.scope]}</p> : null}
                </div>
                {item.badges.length ? <div className="flex shrink-0 flex-col items-end gap-1">{item.badges.map((badge) => <PlatformBadge key={badge.label} variant={badge.tone}>{badge.label}</PlatformBadge>)}</div> : null}
              </div>
              <ul className="flex flex-col gap-1.5" aria-label="How it connects">
                {item.routes.map((entry) => (
                  <li key={`${entry.key}:${entry.label}`} className="flex min-w-0 items-center gap-2 text-xs">
                    <span className={`size-1.5 shrink-0 rounded-full ${entry.tone === "success" ? "bg-success" : entry.tone === "info" ? "bg-info" : entry.tone === "primary" ? "bg-primary" : entry.tone === "warning" ? "bg-warning" : "bg-muted-foreground/50"}`} aria-hidden="true" />
                    <span className="shrink-0 font-medium text-foreground">{entry.label}</span>
                    {entry.detail ? <span className="min-w-0 truncate text-muted-foreground">{entry.detail}</span> : null}
                  </li>
                ))}
              </ul>
              {hostEndpoint !== undefined ? <HostSetupAction id={item.id} title={item.title} endpoint={hostEndpoint} /> : item.action ? (
                <Link href={item.action.href} className="mt-auto inline-flex h-8 items-center justify-between rounded-sm border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-accent">
                  {item.action.label}<ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {visible.length > limit ? (
        <button type="button" onClick={() => setLimit((value) => value + PAGE * 2)} className="self-center rounded-sm border border-border bg-card px-4 py-2 text-sm hover:bg-accent">
          Show more ({visible.length - limit} left)
        </button>
      ) : null}
    </div>
  );
}
