/**
 * Founder Ops Workbench — L1 decision-queue surface for founderops.spineworkspace.com.
 *
 * Decision lens over governed Work: needs-decision first, one primary
 * review action per item, governance states unambiguous (prepared →
 * awaiting approval → approved → executed → verified). Nothing renders as
 * executed or verified without its record.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowLeft, Ban, CheckCircle2, ChevronRight, CircleCheck,
  Clock, Crosshair, FileCheck, Search, Stamp, Target,
} from "lucide-react";
import { useDecisions, DECISION_STATE_LABELS, decisionBadgeClass, type DecisionRecord, type DecisionState } from "./founderops-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: DecisionState | "all" | "NEEDS_YOU"; label: string }[] = [
  { id: "all", label: "All decisions" }, { id: "NEEDS_YOU", label: "Needs your decision" },
  { id: "PREPARED", label: "Prepared" }, { id: "APPROVED", label: "Approved" },
  { id: "BLOCKED", label: "Blocked" }, { id: "VERIFIED", label: "Verified" },
];

function nextActionFor(state: DecisionState): { label: string; icon: typeof Stamp; patch: Partial<DecisionRecord>; description: string } | null {
  switch (state) {
    case "PREPARED": return { label: "Request approval", icon: Stamp, patch: { state: "AWAITING_APPROVAL" }, description: "Proposal is prepared — route it for approval." };
    case "AWAITING_APPROVAL": return { label: "Approve", icon: FileCheck, patch: { state: "APPROVED" }, description: "You hold the approval authority for this decision." };
    case "APPROVED": return { label: "Mark executed", icon: CircleCheck, patch: { state: "EXECUTED" }, description: "Execution observed and recorded — verification follows." };
    case "BLOCKED": return { label: "Unblock to prepared", icon: CheckCircle2, patch: { state: "PREPARED" }, description: "Blocker resolved — return for preparation." };
    case "EXECUTED": return { label: "Verify outcome", icon: CircleCheck, patch: { state: "VERIFIED" }, description: "Outcome reconciled against the record." };
    case "VERIFIED": return null;
  }
}

function formatDate(v?: string | null) {
  if (!v) return "No due date";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(d);
}

function formatTs(v?: string | null) {
  if (!v) return "Not recorded";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
}

export function FounderOpsWorkbench() {
  const { decisions, isLoading, pendingSync, updateDecision, logNote, notesFor, refetch } = useDecisions();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => { void refetch; }, [refetch]);
  useEffect(() => {
    publishContext({ route: "/workspace/work/founderops", viewId: "founderops", eventType: "view.opened", metadata: { workState: "decisions" } });
  }, [publishContext]);

  const stats = useMemo(() => ({
    needsYou: decisions.filter((d) => d.state === "AWAITING_APPROVAL" || d.state === "PREPARED").length,
    blocked: decisions.filter((d) => d.state === "BLOCKED").length,
    executed: decisions.filter((d) => d.state === "EXECUTED").length,
    verified: decisions.filter((d) => d.state === "VERIFIED").length,
  }), [decisions]);

  const filtered = useMemo(() => decisions.filter((d) => {
    if (filter === "NEEDS_YOU") { if (d.state !== "AWAITING_APPROVAL" && d.state !== "PREPARED") return false; }
    else if (filter !== "all" && d.state !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return d.title.toLowerCase().includes(q) || (d.goal ?? "").toLowerCase().includes(q) || (d.business_area ?? "").toLowerCase().includes(q);
  }), [decisions, search, filter]);

  const selected = decisions.find((d) => d.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) publishContext({ route: "/workspace/work/founderops", viewId: "founderops", contextType: "decision", contextId: selected.id, entityId: selected.id, entityType: "decision", eventType: "entity.focused", metadata: { entityName: selected.title, workState: selected.state } });
  }, [selected, publishContext]);

  const metrics = [
    { label: "Needs your decision", value: stats.needsYou, icon: Crosshair },
    { label: "Blocked", value: stats.blocked, icon: Ban },
    { label: "Executed", value: stats.executed, icon: CircleCheck },
    { label: "Verified", value: stats.verified, icon: CheckCircle2 },
  ];

  if (selected) {
    const action = nextActionFor(selected.state);
    const ActionIcon = action?.icon;
    const notes = notesFor(selected.id);
    return (
      <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
        <button type="button" onClick={() => setSelectedId(null)} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All decisions</button>
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-card/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-iw-serif text-2xl leading-tight text-foreground sm:text-3xl">{selected.title}</h1>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${decisionBadgeClass(selected.state)}`}>{DECISION_STATE_LABELS[selected.state]}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><Target className="h-4 w-4 shrink-0" />{selected.goal || "No linked goal"} · Owner: {selected.owner || "Unassigned"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
            {action && ActionIcon && (
              <button type="button" onClick={() => updateDecision(selected.id, action.patch)} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90">
                <ActionIcon className="h-3.5 w-3.5" />{action.label}
              </button>
            )}
            {selected.state === "AWAITING_APPROVAL" && (
              <button type="button" onClick={() => updateDecision(selected.id, { state: "BLOCKED" })} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-background/60 px-4 py-2 text-xs font-semibold hover:bg-muted">
                <Ban className="h-3.5 w-3.5" />Block
              </button>
            )}
          </div>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-card/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Decision brief</p>
              <p className="mt-2 text-sm leading-6 text-foreground">{selected.summary || "No brief recorded yet."}</p>
              {action && <p className="mt-3 text-xs leading-5 text-muted-foreground">Next: {action.description}</p>}
            </section>
            <section className="rounded-2xl border border-border bg-card/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Deliberation</p>
              <div className="mt-3 space-y-2.5">
                {notes.length === 0 && <p className="text-sm text-muted-foreground">No deliberation recorded yet.</p>}
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                    <p className="text-sm text-foreground">{n.summary}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{formatTs(n.ts)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Record deliberation…" aria-label="Record deliberation"
                  onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { logNote(selected.id, note.trim()); setNote(""); } }}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                <button type="button" disabled={!note.trim()} onClick={() => { logNote(selected.id, note.trim()); setNote(""); }} className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Add</button>
              </div>
            </section>
          </div>
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-card/75 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Accountability</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Business area</dt><dd className="font-semibold text-foreground">{selected.business_area || "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Due</dt><dd className="font-semibold text-foreground">{formatDate(selected.due_date)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Evidence</dt><dd className="font-semibold tabular-nums text-foreground">{selected.evidence_count ?? 0} attached</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Updated</dt><dd className="font-semibold text-foreground">{formatTs(selected.updated_at)}</dd></div>
              </dl>
            </section>
            <TwinPlacement surface="founderops" anchor="decision-detail" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Decisions</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">Founder overview</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Your priorities, decisions, and next steps — one primary action per item, states unambiguous.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendingSync > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-iw-gold/30 bg-iw-gold-pale/60 px-2.5 py-1 text-[11px] font-medium"><Clock className="h-3.5 w-3.5 text-iw-gold" />{pendingSync} pending sync</span>}
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{filtered.length} shown</span>
        </div>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-card/70 shadow-[var(--wb-shadow-card)]">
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
      <section className="overflow-hidden rounded-2xl border border-border bg-card/75 shadow-[var(--wb-shadow-card)]">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search decisions or goals…"
              aria-label="Search decisions"
              name="decisions-search"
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
          </div>
        </div>
        <div className="divide-y divide-border">
          {isLoading && decisions.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading your decisions</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest decision context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><Crosshair className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">Nothing awaiting you here</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different state or clear your search.</p>
            </div>
          )}
          {filtered.map((d) => (
            <button key={d.id} type="button" onClick={() => setSelectedId(d.id)} className="group grid w-full gap-3 px-4 py-4 text-left hover:bg-background/65 sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_170px_130px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Target className="h-4 w-4" /></span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{d.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{d.goal || "No linked goal"} · Owner: {d.owner || "Unassigned"}</p>
                </div>
              </div>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${decisionBadgeClass(d.state)}`}>{DECISION_STATE_LABELS[d.state]}</span>
              <span className="text-xs text-muted-foreground">Due {formatDate(d.due_date)}</span>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
