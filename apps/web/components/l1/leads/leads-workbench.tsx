/**
 * Leads Workbench — L1 work surface
 *
 * The surface is intentionally human-first: pipeline state, the next valid
 * action, and work history stay visually dominant. Twin guidance appears in
 * the same canvas only when the active lead has meaningful context.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Mail,
  Search,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import {
  useLeads,
  STAGE_LABELS,
  stageBadgeClass,
  initials,
  type Lead,
  type LeadStage,
} from "./leads-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: LeadStage | "all"; label: string }[] = [
  { id: "all", label: "All leads" },
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "qualified", label: "Qualified" },
  { id: "lost", label: "Unqualified" },
];

const STAGE_FLOW: LeadStage[] = ["new", "contacted", "qualified", "converted"];

function formatTimestamp(value?: string) {
  if (!value) return "No activity recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function displaySource(source?: string) {
  if (!source) return "Unattributed";
  return source.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ScoreBar({ score, compact = false }: { score: number; compact?: boolean }) {
  const safeScore = Math.min(100, Math.max(0, score));

  return (
    <div className="flex items-center gap-2" aria-label={`Lead score ${safeScore} out of 100`}>
      <div
        className={`${compact ? "w-16" : "w-32 sm:w-40"} h-1.5 overflow-hidden rounded-full bg-muted`}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${safeScore}%` }} />
      </div>
      <span className="font-iw-mono text-xs font-semibold tabular-nums text-foreground">
        {safeScore}
      </span>
    </div>
  );
}

function PendingSyncNotice({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-iw-gold/30 bg-iw-gold-pale/60 px-2.5 py-1 text-[11px] font-medium text-iw-slate">
      <Clock className="h-3.5 w-3.5 text-iw-gold" />
      {count} change{count === 1 ? "" : "s"} pending sync
    </div>
  );
}

function StageProgress({ stage }: { stage: LeadStage }) {
  const currentIndex = STAGE_FLOW.indexOf(stage);

  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      aria-label={`Lead is ${STAGE_LABELS[stage]}`}
    >
      {STAGE_FLOW.map((item, index) => {
        const completed = currentIndex >= index && stage !== "lost";
        const active = item === stage;
        return (
          <div key={item} className="flex items-center gap-1.5">
            {index > 0 && <span className="h-px w-3 bg-border sm:w-5" aria-hidden />}
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                active
                  ? "text-primary"
                  : completed
                    ? "text-iw-forest-mid"
                    : "text-muted-foreground/70"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active || completed ? "bg-primary" : "bg-border"
                }`}
              />
              {STAGE_LABELS[item]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function primaryActionFor(stage: LeadStage): {
  label: string;
  icon: typeof UserCheck;
  patch: Partial<Lead>;
  description: string;
} | null {
  switch (stage) {
    case "new":
      return {
        label: "Mark contacted",
        icon: UserCheck,
        patch: { stage: "contacted" },
        description: "Record the first touch before moving this lead forward.",
      };
    case "contacted":
      return {
        label: "Qualify lead",
        icon: CheckCircle2,
        patch: { stage: "qualified" },
        description: "Confirm fit and intent before moving to conversion.",
      };
    case "qualified":
      return {
        label: "Convert to client",
        icon: ArrowUpRight,
        patch: { stage: "converted" },
        description: "This lead has passed qualification and is ready for conversion.",
      };
    case "lost":
      return {
        label: "Reopen lead",
        icon: ArrowUpRight,
        patch: { stage: "new" },
        description: "Return this lead to the pipeline when new information arrives.",
      };
    case "converted":
      return null;
  }
}

function LeadMetricStrip({ leads }: { leads: Lead[] }) {
  const stats = useMemo(
    () => ({
      total: leads.length,
      newCount: leads.filter((lead) => lead.stage === "new").length,
      qualified: leads.filter((lead) => lead.stage === "qualified").length,
      converted: leads.filter((lead) => lead.stage === "converted").length,
    }),
    [leads]
  );

  const metrics = [
    { label: "Total leads", value: stats.total, icon: Users },
    { label: "New", value: stats.newCount, icon: Star },
    { label: "Qualified", value: stats.qualified, icon: TrendingUp },
    { label: "Converted", value: stats.converted, icon: ArrowUpRight },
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
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                {label}
              </p>
              <p className="mt-0.5 font-iw-mono text-xl font-semibold tabular-nums text-foreground">
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Screen 1: lead collection ─────────────────────────────────────────────

function LeadsList({
  leads,
  isLoading,
  loadStatus,
  pendingSync,
  onSelect,
}: {
  leads: Lead[];
  isLoading: boolean;
  loadStatus: "loading" | "ready" | "empty" | "denied" | "unavailable";
  pendingSync: number;
  onSelect: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LeadStage | "all">("all");
  const { publishContext } = useActiveContext();

  useEffect(() => {
    publishContext({
      route: "/workspace/work/leads",
      viewId: "leads",
      eventType: "view.opened",
      metadata: { workState: "collection" },
    });
  }, [publishContext]);

  const filtered = useMemo(
    () =>
      leads.filter((lead) => {
        if (filter !== "all" && lead.stage !== filter) return false;
        if (!search) return true;
        const query = search.toLowerCase();
        return (
          lead.name.toLowerCase().includes(query) ||
          (lead.company ?? "").toLowerCase().includes(query) ||
          (lead.email ?? "").toLowerCase().includes(query)
        );
      }),
    [leads, search, filter]
  );

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Pipeline</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">
            Leads
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Keep the next conversation, qualification, and conversion decision in one clear flow.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PendingSyncNotice count={pendingSync} />
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            {filtered.length} shown
          </span>
        </div>
      </header>

      <LeadMetricStrip leads={leads} />

      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 shadow-[var(--wb-shadow-card)]">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, company, or email…"
              aria-label="Search leads"
              type="search"
              autoComplete="off"
              className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 lg:justify-end">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  filter === item.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden grid-cols-[minmax(0,1.7fr)_120px_150px_120px_18px] gap-4 border-b border-border bg-muted/35 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground xl:grid">
          <span>Lead</span>
          <span>Source</span>
          <span>Fit score</span>
          <span>Stage</span>
          <span aria-hidden />
        </div>

        <div className="divide-y divide-border">
          {isLoading && leads.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Activity className="h-5 w-5 animate-pulse" />
              </span>
              <p className="text-sm font-semibold text-foreground">Loading your pipeline</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Bringing in the latest lead context from Spine.
              </p>
            </div>
          )}

          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Users className="h-5 w-5" />
              </span>
              <p className="text-sm font-semibold text-foreground">
                {loadStatus === "denied"
                  ? "You are not permitted to read these leads."
                  : loadStatus === "unavailable"
                    ? "Spine leads are unavailable. No leads were invented."
                    : "No leads match this view"}
              </p>
              {loadStatus !== "denied" && loadStatus !== "unavailable" && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different stage or clear your search.
                </p>
              )}
            </div>
          )}

          {filtered.map((lead) => (
            <button
              key={lead.id}
              type="button"
              onClick={() => onSelect(lead.id)}
              className="group grid w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-background/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5 xl:grid-cols-[minmax(0,1.7fr)_120px_150px_120px_18px] xl:items-center xl:gap-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                  {initials(lead.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{lead.name}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    {lead.company || lead.email || "Company not recorded"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 xl:block">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground xl:hidden">
                  Source
                </span>
                <span className="text-xs text-muted-foreground">{displaySource(lead.source)}</span>
              </div>

              <div className="flex items-center justify-between gap-2 xl:block">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground xl:hidden">
                  Fit score
                </span>
                <ScoreBar score={lead.score ?? 0} compact />
              </div>

              <div className="flex items-center justify-between gap-2 xl:block">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground xl:hidden">
                  Stage
                </span>
                <span
                  className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${stageBadgeClass(lead.stage)}`}
                >
                  {STAGE_LABELS[lead.stage] ?? lead.stage}
                </span>
              </div>

              <ChevronRight className="hidden h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── Screen 2: lead detail ─────────────────────────────────────────────────

function LeadDetail({
  lead,
  pendingSync,
  onBack,
  onUpdate,
  onLog,
}: {
  lead: Lead;
  pendingSync: number;
  onBack: () => void;
  onUpdate: (patch: Partial<Lead>) => void;
  onLog: (summary: string) => void;
}) {
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();
  const primaryAction = primaryActionFor(lead.stage);
  const PrimaryActionIcon = primaryAction?.icon;

  useEffect(() => {
    publishContext({
      route: "/workspace/work/leads",
      viewId: "leads",
      contextType: "lead",
      contextId: lead.id,
      entityId: lead.id,
      entityType: "lead",
      eventType: "entity.focused",
      metadata: {
        entityName: lead.name,
        workState: lead.stage,
        source: lead.source,
        fitScore: lead.score,
      },
    });
  }, [lead.id, lead.name, lead.stage, lead.score, lead.source, lead.lastActivity, publishContext]);

  const submitNote = () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    onLog(trimmed);
    publishContext({
      route: "/workspace/work/leads",
      viewId: "leads",
      contextType: "lead",
      contextId: lead.id,
      entityType: "lead",
      entityId: lead.id,
      eventType: "evidence.attached",
      metadata: { entityName: lead.name, evidenceKind: "activity-note" },
    });
    setNote("");
  };

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" />
        All leads
      </button>

      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm">
            {initials(lead.name)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">
                {lead.name}
              </h1>
              <span
                className={`rounded-md px-2 py-1 text-xs font-semibold ${stageBadgeClass(lead.stage)}`}
              >
                {STAGE_LABELS[lead.stage] ?? lead.stage}
              </span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <Building2 className="h-4 w-4 shrink-0" />
              {lead.company || "Company not recorded"}
              {lead.email && <span className="hidden truncate sm:inline">· {lead.email}</span>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <PendingSyncNotice count={pendingSync} />
          {lead.email && (
            <a
              href={`mailto:${lead.email}`}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </a>
          )}
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
        <div className="space-y-5">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Pipeline position
                </p>
                <div className="mt-2">
                  <StageProgress stage={lead.stage} />
                </div>
              </div>
              <div className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                  Fit score
                </p>
                <div className="mt-2">
                  <ScoreBar score={lead.score ?? 0} />
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {primaryAction ? "Move the lead forward" : "This lead is now a client"}
                </p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  {primaryAction
                    ? primaryAction.description
                    : "The pipeline conversion is complete; continue the relationship from the client workspace."}
                </p>
              </div>
              {primaryAction && PrimaryActionIcon && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdate(primaryAction.patch);
                    publishContext({
                      route: "/workspace/work/leads",
                      viewId: "leads",
                      contextType: "lead",
                      contextId: lead.id,
                      entityType: "lead",
                      entityId: lead.id,
                      eventType: "entity.changed",
                      metadata: {
                        entityName: lead.name,
                        field: "stage",
                        source: "lead-workbench",
                      },
                    });
                  }}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <PrimaryActionIcon className="h-4 w-4" />
                  {primaryAction.label}
                </button>
              )}
            </div>
          </section>

          <TwinPlacement surface="leads.detail" anchor={lead.id} maxItems={1} />

          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Work history</h2>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.nativeEvent.isComposing) submitNote();
                }}
                placeholder="Log a note or interaction…"
                aria-label="Log a note or interaction"
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                onClick={submitNote}
                disabled={!note.trim()}
                className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Log
              </button>
            </div>

            {(lead.activities ?? []).length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-border px-4 py-6 text-center">
                <Clock className="mx-auto h-4 w-4 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No activity yet. Log the first touch above.
                </p>
              </div>
            ) : (
              <ol className="mt-5 space-y-4">
                {(lead.activities ?? []).map((activity) => (
                  <li key={activity.id} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm leading-5 text-foreground">{activity.summary}</p>
                      <p className="mt-1 font-iw-mono text-[11px] text-muted-foreground">
                        {activity.user} · {formatTimestamp(activity.timestamp)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Lead context
          </p>
          <dl className="mt-4 divide-y divide-border">
            <div className="py-3 first:pt-0">
              <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Source
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {displaySource(lead.source)}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Owner
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {lead.assignedTo || "Unassigned"}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Last activity
              </dt>
              <dd className="mt-1 text-sm font-medium leading-5 text-foreground">
                {formatTimestamp(lead.lastActivity)}
              </dd>
            </div>
            <div className="py-3 last:pb-0">
              <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Contact
              </dt>
              <dd className="mt-1 break-all text-sm font-medium text-foreground">
                {lead.email || "No email recorded"}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

// ─── Workbench root ─────────────────────────────────────────────────────────

export function LeadsWorkbench() {
  const { leads, isLoading, loadStatus, error, pendingSync, updateLead, logActivity } = useLeads();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => (selectedId ? (leads.find((lead) => lead.id === selectedId) ?? null) : null),
    [leads, selectedId]
  );

  if (loadStatus === "denied" && leads.length === 0) {
    return (
      <LeadsList
        leads={[]}
        isLoading={false}
        loadStatus="denied"
        pendingSync={pendingSync}
        onSelect={() => {}}
      />
    );
  }

  if (loadStatus === "unavailable" && leads.length === 0 && error) {
    return (
      <div className="mx-auto flex min-h-72 w-full max-w-[var(--wb-max-width)] items-center justify-center py-8">
        <div className="max-w-md rounded-2xl border border-border bg-white border-[var(--iw-border)] p-7 text-center shadow-[var(--wb-shadow-card)]">
          <p className="text-sm font-semibold text-foreground">Could not load leads from Spine</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (selected) {
    return (
      <LeadDetail
        lead={selected}
        pendingSync={pendingSync}
        onBack={() => setSelectedId(null)}
        onUpdate={(patch) => updateLead(selected.id, patch)}
        onLog={(summary) => logActivity(selected.id, summary)}
      />
    );
  }

  return (
    <LeadsList
      leads={leads}
      isLoading={isLoading}
      loadStatus={loadStatus}
      pendingSync={pendingSync}
      onSelect={setSelectedId}
    />
  );
}

export default LeadsWorkbench;
