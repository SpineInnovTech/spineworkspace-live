/**
 * Technical Account Success Workbench — L1 account-health surface.
 *
 * TAM lens: technical health band, open risks and incidents, adoption
 * blockers, and the next technical action per account. Health without a
 * recorded review renders as stale — never as current.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, Building2, CheckCircle2, ChevronRight, Clock,
  Cpu, HeartPulse, Search, Siren, TriangleAlert} from "lucide-react";
import { useTechnicalAccounts, HEALTH_BAND_LABELS, healthBadgeClass,  type HealthBand } from "./tac-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: HealthBand | "all"; label: string }[] = [
  { id: "all", label: "All accounts" }, { id: "RED", label: "At risk" }, { id: "YELLOW", label: "Watch" }, { id: "GREEN", label: "Healthy" },
];

function formatDate(v?: string | null) {
  if (!v) return "Not set";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(d);
}

function ScoreBar({ score }: { score: number | null }) {
  if (score == null) return <span className="text-xs text-muted-foreground">Unscored</span>;
  const safe = Math.min(100, Math.max(0, score));
  return (
    <span className="flex items-center gap-2" aria-label={`Health score ${safe} out of 100`}>
      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${safe}%` }} /></span>
      <span className="font-iw-mono text-xs font-semibold tabular-nums text-foreground">{safe}</span>
    </span>
  );
}

export function TechnicalAccountWorkbench() {
  const { accounts, isLoading, pendingSync, updateRecord, logNote, notesFor, refetch } = useTechnicalAccounts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => { void refetch; }, [refetch]);
  useEffect(() => {
    publishContext({ route: "/workspace/work/technical-account-success", viewId: "technical-account-success", eventType: "view.opened", metadata: { workState: "health" } });
  }, [publishContext]);

  const stats = useMemo(() => ({
    atRisk: accounts.filter((a) => a.health_band === "RED").length,
    watch: accounts.filter((a) => a.health_band === "YELLOW").length,
    incidents: accounts.reduce((n, a) => n + (a.open_incidents ?? 0), 0),
    blockers: accounts.reduce((n, a) => n + (a.adoption_blockers ?? 0), 0),
  }), [accounts]);

  const filtered = useMemo(() => accounts.filter((a) => {
    if (filter !== "all" && a.health_band !== filter) return false;
    if (!search) return true;
    return a.account_name.toLowerCase().includes(search.toLowerCase());
  }), [accounts, search, filter]);

  const selected = accounts.find((a) => a.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) publishContext({ route: "/workspace/work/technical-account-success", viewId: "technical-account-success", contextType: "account_health", contextId: selected.id, entityId: selected.id, entityType: "account_health", eventType: "entity.focused", metadata: { entityName: selected.account_name, workState: selected.health_band } });
  }, [selected, publishContext]);

  const metrics = [
    { label: "At risk", value: stats.atRisk, icon: TriangleAlert },
    { label: "Watch", value: stats.watch, icon: HeartPulse },
    { label: "Open incidents", value: stats.incidents, icon: Siren },
    { label: "Adoption blockers", value: stats.blockers, icon: Cpu },
  ];

  if (selected) {
    const notes = notesFor(selected.id);
    return (
      <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
        <button type="button" onClick={() => setSelectedId(null)} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All accounts</button>
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Building2 className="h-6 w-6" /></span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">{selected.account_name}</h1>
                <span className={`rounded-md px-2 py-1 text-xs font-semibold ${healthBadgeClass(selected.health_band)}`}>{HEALTH_BAND_LABELS[selected.health_band]}</span>
              </div>
              <div className="mt-2"><ScoreBar score={selected.health_score} /></div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
            {selected.health_band !== "GREEN" ? (
              <button type="button" onClick={() => updateRecord(selected.id, { health_band: "GREEN" })} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90">
                <CheckCircle2 className="h-3.5 w-3.5" />Mark healthy
              </button>
            ) : (
              <button type="button" onClick={() => updateRecord(selected.id, { health_band: "YELLOW" })} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-background/60 px-4 py-2 text-xs font-semibold hover:bg-muted">Flag for watch</button>
            )}
          </div>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Technical log</p>
            <div className="mt-3 space-y-2.5">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No technical entries yet.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <p className="text-sm text-foreground">{n.summary}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(n.ts)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Log a technical update…" aria-label="Log a technical update"
                onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { logNote(selected.id, note.trim()); setNote(""); } }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" disabled={!note.trim()} onClick={() => { logNote(selected.id, note.trim()); setNote(""); }} className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Log</button>
            </div>
          </section>
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Posture</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Open risks</dt><dd className="font-semibold tabular-nums text-foreground">{selected.open_risks ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Open incidents</dt><dd className="font-semibold tabular-nums text-foreground">{selected.open_incidents ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Adoption blockers</dt><dd className="font-semibold tabular-nums text-foreground">{selected.adoption_blockers ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Renewal</dt><dd className="font-semibold text-foreground">{formatDate(selected.renewal_date)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Last review</dt><dd className="font-semibold text-foreground">{selected.last_review_at ? formatDate(selected.last_review_at) : "Never — treat as stale"}</dd></div>
              </dl>
            </section>
            <TwinPlacement surface="technical-account-success" anchor="account-detail" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Health</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">Technical accounts</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Technical health per account — risks, incidents, blockers, and the next technical action.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendingSync > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-iw-gold/30 bg-iw-gold-pale/60 px-2.5 py-1 text-[11px] font-medium"><Clock className="h-3.5 w-3.5 text-iw-gold" />{pendingSync} pending sync</span>}
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{filtered.length} shown</span>
        </div>
      </header>
      <section className="overflow-hidden rounded-xl border border-[var(--iw-border)] bg-white shadow-2xs">
        <div className="grid grid-cols-2 divide-x divide-y divide-[var(--iw-border)] sm:grid-cols-4 sm:divide-y-0">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--iw-primary-soft)] text-[var(--iw-primary)]"><Icon className="h-4 w-4" /></span>
              <div><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
              <p className="mt-0.5 font-iw-mono text-xl font-bold tabular-nums text-[var(--iw-text-primary)]">{value}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className="overflow-hidden rounded-xl border border-[var(--iw-border)] bg-white shadow-2xs">
        <div className="flex flex-col gap-3 border-b border-[var(--iw-border)] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search accounts…" aria-label="Search accounts"
              type="search" autoComplete="off"
              className="h-9 w-full rounded-md border border-[var(--iw-border)] bg-[var(--iw-bg-primary)] py-1.5 pl-9 pr-3 text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--iw-primary)]" />
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 lg:justify-end">
            {FILTERS.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold ${filter === item.id ? "bg-[var(--iw-navy)] text-white shadow-xs" : "text-muted-foreground hover:bg-[var(--iw-bg-primary)] hover:text-foreground"}`}>{item.label}</button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {isLoading && accounts.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading account health</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest technical context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><HeartPulse className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">No accounts in this band</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different health band or clear your search.</p>
            </div>
          )}
          {filtered.map((a) => (
            <button key={a.id} type="button" onClick={() => setSelectedId(a.id)} className="group grid w-full gap-3 px-4 py-4 text-left hover:bg-background/65 sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_170px_130px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${a.health_band === "RED" ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-primary/10 text-primary"}`}>
                  {a.health_band === "RED" ? <TriangleAlert className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{a.account_name}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.open_risks ?? 0} risks · {a.open_incidents ?? 0} incidents · Owner: {a.owner || "Unassigned"}</p>
                </div>
              </div>
              <ScoreBar score={a.health_score} />
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${healthBadgeClass(a.health_band)}`}>{HEALTH_BAND_LABELS[a.health_band]}</span>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
