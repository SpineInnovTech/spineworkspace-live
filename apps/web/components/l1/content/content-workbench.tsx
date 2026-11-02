/**
 * Content Workbench — L1 asset-pipeline surface for content.spineworkspace.com.
 *
 * Content-asset lens: stage pipeline, channel readiness, and the next
 * publish transition stay dominant. No fabricated assets — an empty Spine
 * slice renders as an empty pipeline with the permitted next step.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, CalendarDays, CheckCircle2, ChevronRight, Clock,
  FileText, Megaphone, PenLine, Rocket, Search, Send,
} from "lucide-react";
import { useContentAssets, ASSET_STAGE_LABELS, assetBadgeClass, type ContentAsset, type AssetStage } from "./content-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: AssetStage | "all"; label: string }[] = [
  { id: "all", label: "All assets" }, { id: "DRAFT", label: "Draft" }, { id: "IN_REVIEW", label: "In review" },
  { id: "SCHEDULED", label: "Scheduled" }, { id: "PUBLISHED", label: "Published" }, { id: "ARCHIVED", label: "Archived" },
];

function nextActionFor(stage: AssetStage): { label: string; icon: typeof Send; patch: Partial<ContentAsset>; description: string } | null {
  switch (stage) {
    case "DRAFT": return { label: "Send for review", icon: Send, patch: { stage: "IN_REVIEW" }, description: "Draft is complete enough for editorial review." };
    case "IN_REVIEW": return { label: "Approve & schedule", icon: CalendarDays, patch: { stage: "SCHEDULED" }, description: "Review passed — set the publish slot." };
    case "SCHEDULED": return { label: "Mark published", icon: Rocket, patch: { stage: "PUBLISHED" }, description: "Asset is live on its channel." };
    case "PUBLISHED": return { label: "Archive", icon: CheckCircle2, patch: { stage: "ARCHIVED" }, description: "Retire from the active pipeline." };
    case "ARCHIVED": return { label: "Reopen as draft", icon: PenLine, patch: { stage: "DRAFT" }, description: "Refresh and re-enter the pipeline." };
  }
}

function formatTs(v?: string | null) {
  if (!v) return "Not set";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
}

export function ContentWorkbench() {
  const { assets, isLoading, pendingSync, updateAsset, logNote, notesFor, refetch } = useContentAssets();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => { void refetch; }, [refetch]);
  useEffect(() => {
    publishContext({ route: "/workspace/work/content", viewId: "content", eventType: "view.opened", metadata: { workState: "pipeline" } });
  }, [publishContext]);

  const stats = useMemo(() => ({
    draft: assets.filter((a) => a.stage === "DRAFT").length,
    review: assets.filter((a) => a.stage === "IN_REVIEW").length,
    scheduled: assets.filter((a) => a.stage === "SCHEDULED").length,
    published: assets.filter((a) => a.stage === "PUBLISHED").length,
  }), [assets]);

  const filtered = useMemo(() => assets.filter((a) => {
    if (filter !== "all" && a.stage !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return a.title.toLowerCase().includes(q) || (a.channel ?? "").toLowerCase().includes(q) || (a.campaign ?? "").toLowerCase().includes(q);
  }), [assets, search, filter]);

  const selected = assets.find((a) => a.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) publishContext({ route: "/workspace/work/content", viewId: "content", contextType: "content_asset", contextId: selected.id, entityId: selected.id, entityType: "content_asset", eventType: "entity.focused", metadata: { entityName: selected.title, workState: selected.stage } });
  }, [selected, publishContext]);

  const metrics = [
    { label: "Drafts", value: stats.draft, icon: PenLine },
    { label: "In review", value: stats.review, icon: FileText },
    { label: "Scheduled", value: stats.scheduled, icon: CalendarDays },
    { label: "Published", value: stats.published, icon: Rocket },
  ];

  if (selected) {
    const action = nextActionFor(selected.stage);
    const ActionIcon = action?.icon;
    const notes = notesFor(selected.id);
    return (
      <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
        <button type="button" onClick={() => setSelectedId(null)} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All assets</button>
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-iw-serif text-2xl leading-tight text-foreground sm:text-3xl">{selected.title}</h1>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${assetBadgeClass(selected.stage)}`}>{ASSET_STAGE_LABELS[selected.stage]}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><Megaphone className="h-4 w-4 shrink-0" />{selected.asset_type} · {selected.channel || "Channel not set"}{selected.campaign ? ` · ${selected.campaign}` : ""}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
            {action && ActionIcon && (
              <button type="button" onClick={() => updateAsset(selected.id, action.patch)} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90">
                <ActionIcon className="h-3.5 w-3.5" />{action.label}
              </button>
            )}
          </div>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Editorial notes</p>
            <div className="mt-3 space-y-2.5">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No notes yet.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <p className="text-sm text-foreground">{n.summary}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatTs(n.ts)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an editorial note…" aria-label="Add an editorial note"
                onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { logNote(selected.id, note.trim()); setNote(""); } }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" disabled={!note.trim()} onClick={() => { logNote(selected.id, note.trim()); setNote(""); }} className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Add</button>
            </div>
            {action && <p className="mt-3 text-xs leading-5 text-muted-foreground">Next: {action.description}</p>}
          </section>
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Scheduling</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Owner</dt><dd className="font-semibold text-foreground">{selected.owner || "Unassigned"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Publish slot</dt><dd className="font-semibold text-foreground">{formatTs(selected.scheduled_for)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Updated</dt><dd className="font-semibold text-foreground">{formatTs(selected.updated_at)}</dd></div>
              </dl>
            </section>
            <TwinPlacement surface="content" anchor="asset-detail" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Pipeline</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">Content</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Every asset from draft to published — stage, channel, and the next transition in one flow.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendingSync > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-iw-gold/30 bg-iw-gold-pale/60 px-2.5 py-1 text-[11px] font-medium"><Clock className="h-3.5 w-3.5 text-iw-gold" />{pendingSync} pending sync</span>}
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{filtered.length} shown</span>
        </div>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/70 shadow-[var(--wb-shadow-card)]">
        <div className="grid grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 px-4 py-4 sm:px-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
              <div><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
              <p className="mt-0.5 font-iw-mono text-xl font-semibold tabular-nums text-foreground">{value}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 shadow-[var(--wb-shadow-card)]">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, channel, or campaign…" aria-label="Search assets"
              type="search" autoComplete="off"
              className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 lg:justify-end">
            {FILTERS.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${filter === item.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{item.label}</button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {isLoading && assets.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading the pipeline</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest content context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><FileText className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">No assets in this stage</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different stage or clear your search. Assets arrive via connected channels.</p>
            </div>
          )}
          {filtered.map((a) => (
            <button key={a.id} type="button" onClick={() => setSelectedId(a.id)} className="group grid w-full gap-3 px-4 py-4 text-left hover:bg-background/65 sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_140px_150px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileText className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{a.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.asset_type} · {a.channel || "Channel not set"}</p>
                </div>
              </div>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${assetBadgeClass(a.stage)}`}>{ASSET_STAGE_LABELS[a.stage] ?? a.stage}</span>
              <span className="text-xs text-muted-foreground">{a.campaign || "No campaign"}</span>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
