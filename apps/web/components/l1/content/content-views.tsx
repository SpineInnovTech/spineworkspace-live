/**
 * Content domain — first-class Articles + Calendar views.
 * Dashboard remains ContentWorkbench (pipeline KPIs + stage board).
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, FileText, Search } from "lucide-react";
import {
  ASSET_STAGE_LABELS,
  assetBadgeClass,
  useContentAssets,
  type AssetStage,
} from "./content-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

function formatTs(v?: string | null) {
  if (!v) return "Not set";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? v
    : new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(d);
}

export function ContentArticlesView() {
  const { assets, isLoading, refetch } = useContentAssets();
  const [search, setSearch] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => {
    void refetch;
  }, [refetch]);
  useEffect(() => {
    publishContext({
      route: "/workspace/work/content/articles",
      viewId: "articles",
      eventType: "view.opened",
      metadata: { workState: "articles" },
    });
  }, [publishContext]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return assets.filter((a) => {
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        (a.channel ?? "").toLowerCase().includes(q) ||
        (a.campaign ?? "").toLowerCase().includes(q)
      );
    });
  }, [assets, search]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Library
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground text-pretty">Articles</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
          Content assets as a working library — title, stage, channel, campaign.
        </p>
      </header>
      <div className="relative max-w-md">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="content-articles-search"
          autoComplete="off"
          spellCheck={false}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search articles…"
          aria-label="Search articles"
          className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75">
        {isLoading && assets.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground" aria-live="polite">
            Loading articles from Spine…
          </p>
        ) : filtered.length === 0 ? (
          <div role="status" className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
            <FileText aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-semibold text-pretty">No articles in this slice</p>
            <p className="text-sm text-muted-foreground text-pretty">
              Assets arrive through connected channels — empty is honest.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.asset_type} · {a.channel || "Channel not set"}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${assetBadgeClass(a.stage as AssetStage)}`}
                >
                  {ASSET_STAGE_LABELS[a.stage as AssetStage] ?? a.stage}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <TwinPlacement surface="content" anchor="articles" />
    </div>
  );
}

export function ContentCalendarView() {
  const { assets, isLoading, refetch } = useContentAssets();
  const { publishContext } = useActiveContext();

  useEffect(() => {
    void refetch;
  }, [refetch]);
  useEffect(() => {
    publishContext({
      route: "/workspace/work/content/calendar",
      viewId: "calendar",
      eventType: "view.opened",
      metadata: { workState: "calendar" },
    });
  }, [publishContext]);

  const scheduled = useMemo(
    () =>
      assets
        .filter((a) => a.stage === "SCHEDULED" || a.scheduled_for)
        .slice()
        .sort((a, b) => String(a.scheduled_for ?? "").localeCompare(String(b.scheduled_for ?? ""))),
    [assets]
  );

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Schedule
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground text-pretty">Content calendar</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
          Publish slots from authorized assets — no invented dates.
        </p>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75">
        {isLoading && assets.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground" aria-live="polite">
            Loading calendar…
          </p>
        ) : scheduled.length === 0 ? (
          <div role="status" className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
            <CalendarDays aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-semibold text-pretty">No scheduled publish slots</p>
            <p className="text-sm text-muted-foreground text-pretty">
              Schedule appears when assets carry a publish time from Spine.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {scheduled.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.channel || "Channel not set"}</p>
                </div>
                <time className="text-xs font-medium text-foreground" dateTime={a.scheduled_for ?? undefined}>
                  {formatTs(a.scheduled_for)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
      <TwinPlacement surface="content" anchor="calendar" />
    </div>
  );
}
