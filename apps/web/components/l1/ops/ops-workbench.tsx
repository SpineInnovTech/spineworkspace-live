/**
 * Ops Workbench — L1 incident-command surface for ops.spineworkspace.com.
 *
 * Severity-first lens: SEV1/SEV2 command posture, acknowledgement state,
 * and the mitigation trail stay dominant. Silence renders as unknown —
 * never as healthy.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, CheckCircle2, ChevronRight, Clock, Megaphone,
  Search, Server, ShieldAlert, Siren, Wrench,
} from "lucide-react";
import { useIncidents, INCIDENT_STATE_LABELS, incidentBadgeClass, severityBadgeClass, type IncidentRecord, type IncidentState, type Severity } from "./ops-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: IncidentState | "all" | "SEV12"; label: string }[] = [
  { id: "all", label: "All incidents" }, { id: "SEV12", label: "SEV1 / SEV2" }, { id: "OPEN", label: "Open" },
  { id: "ACKNOWLEDGED", label: "Acknowledged" }, { id: "MITIGATING", label: "Mitigating" }, { id: "RESOLVED", label: "Resolved" },
];

function nextActionFor(state: IncidentState): { label: string; icon: typeof Megaphone; patch: Partial<IncidentRecord>; description: string } | null {
  switch (state) {
    case "OPEN": return { label: "Acknowledge", icon: Megaphone, patch: { state: "ACKNOWLEDGED" }, description: "A commander owns it and the clock is running." };
    case "ACKNOWLEDGED": return { label: "Begin mitigation", icon: Wrench, patch: { state: "MITIGATING" }, description: "Move from triage to active mitigation." };
    case "MITIGATING": return { label: "Mark resolved", icon: CheckCircle2, patch: { state: "RESOLVED" }, description: "Impact stopped. Verification follows." };
    case "RESOLVED": return { label: "Close incident", icon: CheckCircle2, patch: { state: "CLOSED" }, description: "Post-incident review captured. Close out." };
    case "CLOSED": return null;
  }
}

function formatTs(v?: string | null) {
  if (!v) return "Not recorded";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
}

export function OpsWorkbench() {
  const { incidents, isLoading, pendingSync, updateIncident, logNote, notesFor, refetch } = useIncidents();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [sev, setSev] = useState<"all" | Severity>("all");
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => { void refetch; }, [refetch]);
  useEffect(() => {
    publishContext({ route: "/workspace/work/ops", viewId: "ops", eventType: "view.opened", metadata: { workState: "command" } });
  }, [publishContext]);

  const stats = useMemo(() => {
    const live = incidents.filter((i) => i.state !== "CLOSED" && i.state !== "RESOLVED");
    return {
      sev12: live.filter((i) => i.severity === "SEV1" || i.severity === "SEV2").length,
      open: incidents.filter((i) => i.state === "OPEN").length,
      mitigating: incidents.filter((i) => i.state === "MITIGATING").length,
      resolved: incidents.filter((i) => i.state === "RESOLVED" || i.state === "CLOSED").length,
    };
  }, [incidents]);

  const filtered = useMemo(() => incidents.filter((i) => {
    if (filter === "SEV12") { if (i.severity !== "SEV1" && i.severity !== "SEV2") return false; }
    else if (filter !== "all" && i.state !== filter) return false;
    if (sev !== "all" && i.severity !== sev) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return i.title.toLowerCase().includes(q) || (i.service ?? "").toLowerCase().includes(q);
  }), [incidents, search, filter, sev]);

  const selected = incidents.find((i) => i.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) publishContext({ route: "/workspace/work/ops", viewId: "ops", contextType: "incident", contextId: selected.id, entityId: selected.id, entityType: "incident", eventType: "entity.focused", metadata: { entityName: selected.title, workState: selected.state, severity: selected.severity } });
  }, [selected, publishContext]);

  const metrics = [
    { label: "SEV1 / SEV2 live", value: stats.sev12, icon: Siren },
    { label: "Open", value: stats.open, icon: ShieldAlert },
    { label: "Mitigating", value: stats.mitigating, icon: Wrench },
    { label: "Resolved", value: stats.resolved, icon: CheckCircle2 },
  ];

  if (selected) {
    const action = nextActionFor(selected.state);
    const ActionIcon = action?.icon;
    const notes = notesFor(selected.id);
    return (
      <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
        <button type="button" onClick={() => setSelectedId(null)} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All incidents</button>
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-iw-serif text-2xl leading-tight text-foreground sm:text-3xl">{selected.title}</h1>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${severityBadgeClass(selected.severity)}`}>{selected.severity}</span>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${incidentBadgeClass(selected.state)}`}>{INCIDENT_STATE_LABELS[selected.state]}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><Server className="h-4 w-4 shrink-0" />{selected.service || "Service not tagged"} · Commander: {selected.commander || "Unassigned"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
            {action && ActionIcon && (
              <button type="button" onClick={() => updateIncident(selected.id, action.patch)} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90">
                <ActionIcon className="h-3.5 w-3.5" />{action.label}
              </button>
            )}
          </div>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Mitigation trail</p>
            {selected.impact && <p className="mt-2 text-sm leading-6 text-foreground">{selected.impact}</p>}
            <div className="mt-3 space-y-2.5">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No trail entries yet. Log the first update below.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <p className="text-sm text-foreground">{n.summary}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatTs(n.ts)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Log a mitigation update…" aria-label="Log a mitigation update"
                onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { logNote(selected.id, note.trim()); setNote(""); } }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" disabled={!note.trim()} onClick={() => { logNote(selected.id, note.trim()); setNote(""); }} className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Log</button>
            </div>
            {action && <p className="mt-3 text-xs leading-5 text-muted-foreground">Next: {action.description}</p>}
          </section>
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Command</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Started</dt><dd className="font-semibold text-foreground">{formatTs(selected.started_at)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Commander</dt><dd className="font-semibold text-foreground">{selected.commander || "Unassigned"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Updated</dt><dd className="font-semibold text-foreground">{formatTs(selected.updated_at)}</dd></div>
              </dl>
            </section>
            <TwinPlacement surface="ops" anchor="incident-detail" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Command</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">Operations</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Severity first, acknowledgement always — the live incident picture with its mitigation trail.</p>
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
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or service…"
              aria-label="Search incidents"
              name="incidents-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 lg:justify-end">
            {FILTERS.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${filter === item.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{item.label}</button>
            ))}
            <select value={sev} onChange={(e) => setSev(e.target.value as typeof sev)} aria-label="Filter by severity"
              className="h-9 shrink-0 rounded-lg border border-border bg-background/70 px-2 text-xs font-semibold text-foreground">
              <option value="all">All severities</option><option value="SEV1">SEV1</option><option value="SEV2">SEV2</option><option value="SEV3">SEV3</option><option value="SEV4">SEV4</option>
            </select>
          </div>
        </div>
        <div className="divide-y divide-border">
          {isLoading && incidents.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading command view</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest operations context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><Server className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">No incidents in this view</p>
              <p className="mt-1 text-sm text-muted-foreground">Silence here means no reported incidents — not verified health. Check monitors for coverage.</p>
            </div>
          )}
          {filtered.map((i) => (
            <button key={i.id} type="button" onClick={() => setSelectedId(i.id)} className="group grid w-full gap-3 px-4 py-4 text-left hover:bg-background/65 sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_100px_150px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${i.severity === "SEV1" || i.severity === "SEV2" ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-primary/10 text-primary"}`}>
                  <Siren className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{i.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{i.service || "Service not tagged"} · {i.commander || "No commander"}</p>
                </div>
              </div>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${severityBadgeClass(i.severity)}`}>{i.severity}</span>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${incidentBadgeClass(i.state)}`}>{INCIDENT_STATE_LABELS[i.state] ?? i.state}</span>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
