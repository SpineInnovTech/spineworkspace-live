/**
 * HR Workbench — L1 people-directory surface for humanresources.spineworkspace.com.
 *
 * People lens: headcount posture, department coverage, and the individual
 * record stay dominant. Employment transitions render as governed state
 * changes with a pending-sync trail — never silent edits.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, BriefcaseBusiness, CalendarDays, ChevronRight, Clock,
  MapPin, Search, UserRound, UsersRound} from "lucide-react";
import { useEmployees, EMPLOYMENT_STATUS_LABELS, employmentBadgeClass, employeeName, employeeInitials,  type EmploymentStatus } from "./hr-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: EmploymentStatus | "all"; label: string }[] = [
  { id: "all", label: "Everyone" }, { id: "ACTIVE", label: "Active" }, { id: "ON_LEAVE", label: "On leave" }, { id: "TERMINATED", label: "Terminated" },
];

function formatDate(v?: string | null) {
  if (!v) return "Not set";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(d);
}

export function HRWorkbench() {
  const { employees, isLoading, pendingSync, updateEmployee, logNote, notesFor, refetch } = useEmployees();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [dept, setDept] = useState("all");
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => { void refetch; }, [refetch]);
  useEffect(() => {
    publishContext({ route: "/workspace/work/humanresources", viewId: "humanresources", eventType: "view.opened", metadata: { workState: "directory" } });
  }, [publishContext]);

  const departments = useMemo(() => [...new Set(employees.map((e) => e.department).filter(Boolean))].sort(), [employees]);

  const stats = useMemo(() => ({
    active: employees.filter((e) => e.employment_status === "ACTIVE").length,
    leave: employees.filter((e) => e.employment_status === "ON_LEAVE").length,
    depts: departments.length,
    total: employees.length,
  }), [employees, departments]);

  const filtered = useMemo(() => employees.filter((e) => {
    if (filter !== "all" && e.employment_status !== filter) return false;
    if (dept !== "all" && e.department !== dept) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return employeeName(e).toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.title.toLowerCase().includes(q);
  }), [employees, search, filter, dept]);

  const selected = employees.find((e) => e.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) publishContext({ route: "/workspace/work/humanresources", viewId: "humanresources", contextType: "employee", contextId: selected.id, entityId: selected.id, entityType: "employee", eventType: "entity.focused", metadata: { entityName: employeeName(selected), workState: selected.employment_status } });
  }, [selected, publishContext]);

  const metrics = [
    { label: "Headcount", value: stats.total, icon: UsersRound },
    { label: "Active", value: stats.active, icon: UserRound },
    { label: "On leave", value: stats.leave, icon: CalendarDays },
    { label: "Departments", value: stats.depts, icon: BriefcaseBusiness },
  ];

  if (selected) {
    const notes = notesFor(selected.id);
    return (
      <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
        <button type="button" onClick={() => setSelectedId(null)} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Directory</button>
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm">{employeeInitials(selected)}</span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">{employeeName(selected)}</h1>
                <span className={`rounded-md px-2 py-1 text-xs font-semibold ${employmentBadgeClass(selected.employment_status)}`}>{EMPLOYMENT_STATUS_LABELS[selected.employment_status]}</span>
              </div>
              <p className="mt-2 truncate text-sm text-muted-foreground">{selected.title} · {selected.department}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
            {selected.employment_status === "ACTIVE" ? (
              <button type="button" onClick={() => updateEmployee(selected.id, { employment_status: "ON_LEAVE" })} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-background/60 px-4 py-2 text-xs font-semibold hover:bg-muted">Mark on leave</button>
            ) : selected.employment_status === "ON_LEAVE" ? (
              <button type="button" onClick={() => updateEmployee(selected.id, { employment_status: "ACTIVE" })} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90">Mark active</button>
            ) : null}
          </div>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">People notes</p>
            <div className="mt-3 space-y-2.5">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No notes yet.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <p className="text-sm text-foreground">{n.summary}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(n.ts)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note…" aria-label="Add a people note"
                onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { logNote(selected.id, note.trim()); setNote(""); } }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" disabled={!note.trim()} onClick={() => { logNote(selected.id, note.trim()); setNote(""); }} className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Add</button>
            </div>
          </section>
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Record</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Email</dt><dd className="truncate font-semibold text-foreground">{selected.email}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Type</dt><dd className="font-semibold text-foreground">{selected.employment_type}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Manager</dt><dd className="font-semibold text-foreground">{selected.manager_name || "Not assigned"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Location</dt><dd className="font-semibold text-foreground">{selected.location || "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Start date</dt><dd className="font-semibold text-foreground">{formatDate(selected.start_date)}</dd></div>
              </dl>
            </section>
            <TwinPlacement surface="humanresources" anchor="employee-detail" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Directory</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">People</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Headcount posture and the individual record — status changes stay visible with a sync trail.</p>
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
              placeholder="Search name, email, or title…"
              aria-label="Search people"
              name="people-search"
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
            {departments.length > 0 && (
              <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department"
                className="h-9 shrink-0 rounded-lg border border-border bg-background/70 px-2 text-xs font-semibold text-foreground">
                <option value="all">All departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            )}
          </div>
        </div>
        <div className="divide-y divide-border">
          {isLoading && employees.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading the directory</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest people context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><UsersRound className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">Nobody matches this view</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different status, department, or clear your search.</p>
            </div>
          )}
          {filtered.map((e) => (
            <button key={e.id} type="button" onClick={() => setSelectedId(e.id)} className="group grid w-full gap-3 px-4 py-4 text-left hover:bg-background/65 sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_150px_130px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">{employeeInitials(e)}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{employeeName(e)}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{e.title} · {e.department}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{e.location || "—"}</span>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${employmentBadgeClass(e.employment_status)}`}>{EMPLOYMENT_STATUS_LABELS[e.employment_status]}</span>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
