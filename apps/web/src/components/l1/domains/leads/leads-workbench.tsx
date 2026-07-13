/**
 * Leads Workbench — L1 Work Surface (human-first)
 *
 * Screen 1: Leads list — stat cards, search, stage filters, scored rows.
 * Screen 2: Lead detail — header, score, primary actions (Mark Contacted,
 *           Qualify, Convert), activity log. Human work only.
 *
 * Twin: no panel, no drawer. Four verbs on the detail screen — Ask Your
 * Twin, Assign Your Twin, Get Twin Assistance, Get the Twin Report — each
 * hands off to the native Twin workbench (/work/twin) with entity context
 * and a distinct mode. The Twin window is where OODA output lives.
 *
 * Writes are local-first (see leads-data.ts): instant UI, async sync-out.
 */
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Handshake,
  Mail,
  MessageCircleQuestion,
  Phone,
  Plus,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { openTwinWorkbench, type TwinMode } from "@/lib/twin-handoff";
import {
  useLeads,
  STAGE_LABELS,
  stageBadgeClass,
  initials,
  type Lead,
  type LeadStage,
} from "./leads-data";

// ─── Shared bits ────────────────────────────────────────────────────────────

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-24 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
      <span className="text-sm font-medium text-foreground tabular-nums">{score}</span>
    </div>
  );
}

function PendingSyncNotice({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Clock className="w-3.5 h-3.5" />
      <span>
        {count} change{count === 1 ? "" : "s"} pending sync
      </span>
    </div>
  );
}

// ─── Screen 1: Leads list ───────────────────────────────────────────────────

const FILTERS: { id: LeadStage | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "qualified", label: "Qualified" },
  { id: "lost", label: "Unqualified" },
];

function LeadsList({
  leads,
  isLoading,
  pendingSync,
  onSelect,
}: {
  leads: Lead[];
  isLoading: boolean;
  pendingSync: number;
  onSelect: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<LeadStage | "all">("all");

  const stats = useMemo(
    () => ({
      total: leads.length,
      newCount: leads.filter((l) => l.stage === "new").length,
      qualified: leads.filter((l) => l.stage === "qualified").length,
      converted: leads.filter((l) => l.stage === "converted").length,
    }),
    [leads]
  );

  const filtered = useMemo(
    () =>
      leads.filter((l) => {
        if (filter !== "all" && l.stage !== filter) return false;
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          l.name.toLowerCase().includes(q) ||
          (l.company ?? "").toLowerCase().includes(q) ||
          (l.email ?? "").toLowerCase().includes(q)
        );
      }),
    [leads, search, filter]
  );

  const statCards = [
    { label: "Total Leads", value: stats.total, icon: Users },
    { label: "New", value: stats.newCount, icon: Star },
    { label: "Qualified", value: stats.qualified, icon: TrendingUp },
    { label: "Converted", value: stats.converted, icon: ArrowUpRight },
  ];

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground text-balance">Leads</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Capture, qualify, and convert — your real pipeline
          </p>
        </div>
        <div className="flex items-center gap-4">
          <PendingSyncNotice count={pendingSync} />
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className="rounded-lg bg-primary/10 p-2 text-primary">
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads..."
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground border border-border hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {isLoading && leads.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Loading leads from Spine...
          </div>
        )}
        {!isLoading && filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No leads match. Adjust filters or add your first lead.
          </div>
        )}
        {filtered.map((lead) => (
          <button
            key={lead.id}
            type="button"
            onClick={() => onSelect(lead.id)}
            className="w-full rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {initials(lead.name)}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground truncate">{lead.name}</p>
                  <p className="text-sm text-muted-foreground truncate flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    {lead.company || "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <ScoreBar score={lead.score ?? 0} />
                {lead.source && (
                  <span className="hidden rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground sm:inline">
                    {lead.source}
                  </span>
                )}
                <span
                  className={`rounded-md px-2 py-1 text-xs font-medium ${stageBadgeClass(lead.stage)}`}
                >
                  {STAGE_LABELS[lead.stage] ?? lead.stage}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Screen 2: Lead detail (human work) ─────────────────────────────────────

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

  const submitNote = () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    onLog(trimmed);
    setNote("");
  };

  return (
    <div className="p-6 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Leads
      </button>

      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
            {initials(lead.name)}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground truncate">{lead.name}</h1>
              <span
                className={`rounded-md px-2 py-1 text-xs font-medium ${stageBadgeClass(lead.stage)}`}
              >
                {STAGE_LABELS[lead.stage] ?? lead.stage}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground truncate">
              <Building2 className="w-4 h-4 shrink-0" />
              {lead.company || "—"}
              {lead.email && (
                <>
                  <span aria-hidden>•</span>
                  <span className="truncate">{lead.email}</span>
                </>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PendingSyncNotice count={pendingSync} />
          {lead.email && (
            <a
              href={`mailto:${lead.email}`}
              className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground"
              aria-label="Email lead"
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
          <button
            type="button"
            className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground"
            aria-label="Call lead"
          >
            <Phone className="w-4 h-4" />
          </button>
        </div>
      </header>

      <section className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-2 w-40 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, Math.max(0, lead.score ?? 0))}%` }}
              />
            </div>
            <span className="text-sm font-medium text-foreground tabular-nums">
              {lead.score ?? 0} score
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdate({ stage: "contacted" })}
              disabled={lead.stage !== "new"}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-40"
            >
              <UserCheck className="w-4 h-4" />
              Mark Contacted
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ stage: "qualified" })}
              disabled={lead.stage === "qualified" || lead.stage === "converted"}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-40"
            >
              <CheckCircle2 className="w-4 h-4" />
              Qualify
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ stage: "converted" })}
              disabled={lead.stage === "converted"}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              <ArrowUpRight className="w-4 h-4" />
              Convert to Client
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4 space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Clock className="w-4 h-4" />
          Activity
        </h2>
        <div className="flex gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                submitNote();
              }
            }}
            placeholder="Log a note or interaction..."
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            onClick={submitNote}
            disabled={!note.trim()}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-40"
          >
            Log
          </button>
        </div>
        {(lead.activities ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No activity yet. Log the first touch above.
          </p>
        ) : (
          <ul className="space-y-3">
            {(lead.activities ?? []).map((a) => (
              <li key={a.id} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 rounded-md bg-muted p-1.5 text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                </span>
                <div>
                  <p className="text-foreground">{a.summary}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {a.user} · {new Date(a.timestamp).toLocaleString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Twin handoff — four verbs, each opens the Twin window with a distinct intent */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Sparkles className="w-4 h-4 text-primary" />
          Your Twin
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {TWIN_VERBS.map((verb) => (
            <button
              key={verb.mode}
              type="button"
              onClick={() =>
                openTwinWorkbench({
                  mode: verb.mode,
                  entityId: lead.id,
                  entityType: "lead",
                  entityName: lead.name,
                  domain: "bizops",
                  source: "l1",
                  prompt: verb.prompt(lead),
                })
              }
              className="flex items-start gap-3 rounded-lg border border-border bg-background p-3 text-left hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              <span className="mt-0.5 rounded-md bg-primary/10 p-1.5 text-primary">
                <verb.icon className="w-4 h-4" />
              </span>
              <span>
                <span className="block text-sm font-medium text-foreground">{verb.label}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground text-pretty">
                  {verb.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─── Twin verbs — the four interaction contracts with the Twin ──────────────

const TWIN_VERBS: Array<{
  mode: TwinMode;
  label: string;
  description: string;
  icon: typeof Sparkles;
  prompt: (lead: Lead) => string;
}> = [
  {
    mode: "ask",
    label: "Ask Your Twin",
    description: "Get answers about this lead from live context.",
    icon: MessageCircleQuestion,
    prompt: (lead) =>
      `I have a question about lead ${lead.name} (${lead.company || "unknown company"}).`,
  },
  {
    mode: "assign",
    label: "Assign Your Twin",
    description: "Delegate a task — enrich, draft outreach, follow up.",
    icon: ClipboardList,
    prompt: (lead) =>
      `Take a task for lead ${lead.name} (${lead.company || "unknown company"}): `,
  },
  {
    mode: "assist",
    label: "Get Twin Assistance",
    description: "Work together on what you're doing right now.",
    icon: Handshake,
    prompt: (lead) =>
      `Assist me while I work on lead ${lead.name} (${lead.company || "unknown company"}). Current stage: ${STAGE_LABELS[lead.stage]}.`,
  },
  {
    mode: "report",
    label: "Get the Twin Report",
    description: "Full briefing — verdict, fit, problem, current solution.",
    icon: FileText,
    prompt: (lead) =>
      `Produce the full Twin report for lead ${lead.name} (${lead.company || "unknown company"}): qualification verdict, why a first-fit, what problem they face, how they solve it now, and the next best action.`,
  },
];

// ─── Workbench root (list ↔ detail) ─────────────────────────────────────────

export function LeadsWorkbench() {
  const { leads, isLoading, error, pendingSync, updateLead, logActivity } = useLeads();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => (selectedId ? (leads.find((l) => l.id === selectedId) ?? null) : null),
    [leads, selectedId]
  );

  if (error && leads.length === 0) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm font-medium text-foreground">Could not load leads from Spine</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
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
      pendingSync={pendingSync}
      onSelect={setSelectedId}
    />
  );
}

export default LeadsWorkbench;
