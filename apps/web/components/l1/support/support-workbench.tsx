/**
 * Support Workbench — L1 ticket-queue surface.
 *
 * Ticket-queue-first lens over Spine ticket entities: breach posture, the
 * next valid status transition, and account context stay dominant. Twin
 * guidance appears only when the active ticket carries meaningful context.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  LifeBuoy,
  PauseCircle,
  PlayCircle,
  Search,
  ShieldAlert,
  Timer,
  UserCheck,
} from "lucide-react";
import {
  useSupportTickets,
  TICKET_STATUS_LABELS,
  ticketBadgeClass,
  priorityBadgeClass,
  type SupportTicketRecord,
  type TicketStatus,
} from "./support-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: TicketStatus | "all" | "BREACHED"; label: string }[] = [
  { id: "all", label: "All tickets" },
  { id: "NEW", label: "New" },
  { id: "OPEN", label: "Open" },
  { id: "PENDING", label: "Pending" },
  { id: "ON_HOLD", label: "On hold" },
  { id: "BREACHED", label: "SLA breached" },
  { id: "RESOLVED", label: "Resolved" },
];

function nextActionFor(status: TicketStatus): { label: string; icon: typeof PlayCircle; patch: Partial<SupportTicketRecord>; description: string } | null {
  switch (status) {
    case "NEW":
      return { label: "Start work", icon: PlayCircle, patch: { status: "OPEN" }, description: "Acknowledge the ticket and begin investigation." };
    case "OPEN":
      return { label: "Mark pending", icon: PauseCircle, patch: { status: "PENDING" }, description: "Waiting on the customer or a third party." };
    case "PENDING":
    case "ON_HOLD":
      return { label: "Resume", icon: PlayCircle, patch: { status: "OPEN" }, description: "Blocker cleared — resume active work." };
    case "RESOLVED":
      return { label: "Close ticket", icon: CheckCircle2, patch: { status: "CLOSED" }, description: "Resolution confirmed. Close the loop." };
    case "CLOSED":
      return { label: "Reopen", icon: PlayCircle, patch: { status: "OPEN" }, description: "New information — return to the active queue." };
  }
}

function formatTs(value?: string) {
  if (!value) return "Not recorded";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
}

function TicketMetricStrip({ tickets }: { tickets: SupportTicketRecord[] }) {
  const stats = useMemo(() => ({
    open: tickets.filter((t) => t.status === "OPEN" || t.status === "NEW").length,
    breached: tickets.filter((t) => t.sla_breached && t.status !== "CLOSED" && t.status !== "RESOLVED").length,
    urgent: tickets.filter((t) => t.priority === "URGENT" && t.status !== "CLOSED").length,
    resolved: tickets.filter((t) => t.status === "RESOLVED" || t.status === "CLOSED").length,
  }), [tickets]);
  const metrics = [
    { label: "Active queue", value: stats.open, icon: LifeBuoy },
    { label: "SLA breached", value: stats.breached, icon: Timer },
    { label: "Urgent", value: stats.urgent, icon: ShieldAlert },
    { label: "Resolved", value: stats.resolved, icon: CheckCircle2 },
  ];
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/70 shadow-[var(--wb-shadow-card)]">
      <div className="grid grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3 px-4 py-4 sm:px-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
              <p className="mt-0.5 font-iw-mono text-xl font-semibold tabular-nums text-foreground">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TicketQueue({ tickets, isLoading, loadStatus, pendingSync, onSelect }: {
  tickets: SupportTicketRecord[];
  isLoading: boolean;
  loadStatus: "loading" | "ready" | "empty" | "denied" | "unavailable";
  pendingSync: number;
  onSelect: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const { publishContext } = useActiveContext();

  useEffect(() => {
    publishContext({ route: "/workspace/work/support", viewId: "support", eventType: "view.opened", metadata: { workState: "queue" } });
  }, [publishContext]);

  const filtered = useMemo(() => tickets.filter((t) => {
    if (filter === "BREACHED") {
      if (!t.sla_breached) return false;
    } else if (filter !== "all" && t.status !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return t.subject.toLowerCase().includes(q) || t.ticket_number.toLowerCase().includes(q) || (t.account_name ?? "").toLowerCase().includes(q);
  }), [tickets, search, filter]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Queue</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">Support</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Breach posture first, then the next valid transition — every ticket anchored to its account.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendingSync > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-iw-gold/30 bg-iw-gold-pale/60 px-2.5 py-1 text-[11px] font-medium text-iw-slate">
              <Clock className="h-3.5 w-3.5 text-iw-gold" />{pendingSync} change{pendingSync === 1 ? "" : "s"} pending sync
            </span>
          )}
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{filtered.length} shown</span>
        </div>
      </header>

      <TicketMetricStrip tickets={tickets} />

      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 shadow-[var(--wb-shadow-card)]">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search subject, ticket number, or account…"
              aria-label="Search tickets"
              type="search" autoComplete="off"
              className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 lg:justify-end">
            {FILTERS.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${filter === item.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-border">
          {isLoading && tickets.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading the queue</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest ticket context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><LifeBuoy className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">
                {loadStatus === "denied"
                  ? "You are not permitted to read these tickets."
                  : loadStatus === "unavailable"
                    ? "Spine tickets are unavailable. No tickets were invented."
                    : "Queue is clear for this view"}
              </p>
              {loadStatus !== "denied" && loadStatus !== "unavailable" && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different status or clear your search. New tickets arrive via connected channels.
                </p>
              )}
            </div>
          )}
          {filtered.map((t) => (
            <button key={t.id} type="button" onClick={() => onSelect(t.id)}
              className="group grid w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-background/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_130px_120px_130px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${t.sla_breached ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-primary/10 text-primary"}`}>
                  {t.sla_breached ? <AlertTriangle className="h-4 w-4" /> : <LifeBuoy className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{t.subject}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />{t.ticket_number} · {t.account_name || "Account not linked"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 xl:block">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground xl:hidden">Priority</span>
                <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${priorityBadgeClass(t.priority)}`}>{t.priority}</span>
              </div>
              <div className="flex items-center justify-between gap-2 xl:block">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground xl:hidden">Status</span>
                <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${ticketBadgeClass(t.status)}`}>{TICKET_STATUS_LABELS[t.status] ?? t.status}</span>
              </div>
              <div className="flex items-center justify-between gap-2 xl:block">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground xl:hidden">Owner</span>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><UserCheck className="h-3.5 w-3.5" />{t.assigned_to || "Unassigned"}</span>
              </div>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function TicketDetail({ ticket, pendingSync, notes, onBack, onUpdate, onLog }: {
  ticket: SupportTicketRecord; pendingSync: number; notes: { id: string; ts: string; summary: string }[];
  onBack: () => void; onUpdate: (patch: Partial<SupportTicketRecord>) => void; onLog: (summary: string) => void;
}) {
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();
  const action = nextActionFor(ticket.status);
  const ActionIcon = action?.icon;

  useEffect(() => {
    publishContext({ route: "/workspace/work/support", viewId: "support", contextType: "ticket", contextId: ticket.id, entityId: ticket.id, entityType: "ticket", eventType: "entity.focused",
      metadata: { entityName: ticket.subject, workState: ticket.status, slaBreached: ticket.sla_breached } });
  }, [ticket.id, ticket.subject, ticket.status, ticket.sla_breached, publishContext]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <button type="button" onClick={onBack} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ArrowLeft className="h-4 w-4" />All tickets
      </button>

      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-iw-serif text-2xl leading-tight text-foreground sm:text-3xl">{ticket.subject}</h1>
            <span className={`rounded-md px-2 py-1 text-xs font-semibold ${ticketBadgeClass(ticket.status)}`}>{TICKET_STATUS_LABELS[ticket.status]}</span>
            {ticket.sla_breached && <span className="inline-flex items-center gap-1 rounded-md bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-600 dark:text-red-400"><Timer className="h-3.5 w-3.5" />SLA breached</span>}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Building2 className="h-4 w-4 shrink-0" />{ticket.ticket_number} · {ticket.account_name || "Account not linked"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
          {action && ActionIcon && (
            <button type="button" onClick={() => onUpdate(action.patch)}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:opacity-90">
              <ActionIcon className="h-3.5 w-3.5" />{action.label}
            </button>
          )}
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
        <div className="space-y-5">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">What the customer reported</p>
            <p className="mt-2 text-sm leading-6 text-foreground">{ticket.description || "No description recorded yet."}</p>
            {action && <p className="mt-3 text-xs leading-5 text-muted-foreground">Next: {action.description}</p>}
          </section>
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Work log</p>
            <div className="mt-3 space-y-2.5">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No entries yet. Log the first touch below.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <p className="text-sm text-foreground">{n.summary}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatTs(n.ts)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Log an update…" aria-label="Log a work note"
                onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { onLog(note.trim()); setNote(""); } }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" disabled={!note.trim()} onClick={() => { onLog(note.trim()); setNote(""); }}
                className="inline-flex h-10 shrink-0 items-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Log</button>
            </div>
          </section>
        </div>
        <div className="space-y-5">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Handling</p>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Priority</dt><dd className="font-semibold text-foreground">{ticket.priority}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Severity</dt><dd className="font-semibold text-foreground">{ticket.severity || "—"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Owner</dt><dd className="font-semibold text-foreground">{ticket.assigned_to || "Unassigned"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Sentiment</dt><dd className="font-semibold text-foreground">{ticket.sentiment || "—"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Updated</dt><dd className="font-semibold text-foreground">{formatTs(ticket.updated_at)}</dd></div>
            </dl>
          </section>
          <TwinPlacement surface="support" anchor="ticket-detail" />
        </div>
      </div>
    </div>
  );
}

export function SupportWorkbench() {
  const { tickets, isLoading, loadStatus, pendingSync, updateTicket, logNote, notesFor, refetch } =
    useSupportTickets();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = tickets.find((t) => t.id === selectedId) ?? null;

  useEffect(() => { void refetch; }, [refetch]);

  if (selected) {
    return <TicketDetail ticket={selected} pendingSync={pendingSync} notes={notesFor(selected.id)}
      onBack={() => setSelectedId(null)} onUpdate={(patch) => updateTicket(selected.id, patch)} onLog={(s) => logNote(selected.id, s)} />;
  }
  return (
    <TicketQueue
      tickets={tickets}
      isLoading={isLoading}
      loadStatus={loadStatus}
      pendingSync={pendingSync}
      onSelect={setSelectedId}
    />
  );
}
