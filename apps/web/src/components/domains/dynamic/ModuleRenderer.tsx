/**
 * ModuleRenderer — renders real data content for each hanging-garden module.
 *
 * When API is configured, data comes from workspace.dashboard(domain) (Spine).
 * Otherwise uses mock from getModuleData. All colors from CSS variables / design tokens.
 */

import React from "react";
import {
  CheckSquare,
  Circle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Mail,
  Phone,
  Video,
  Zap,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { getModuleData } from "./module-data";
import { StrategicHubView } from "@/components/strategic-hub/strategic-hub-view";
import { useModuleData } from "@/lib/use-module-data";
import type {
  TaskItem,
  ActivityItem,
  NoteItem,
  CalendarEvent,
  DealItem,
  PipelineStage,
  QuotaItem,
  ForecastData,
  AccountHealthItem,
  RenewalItem,
  TicketItem,
  CampaignItem,
  LeadItem,
  IntegrationItem,
  KPIItem,
  TeamMember,
  ApprovalItem,
  RevenueData,
} from "./module-data";

interface ModuleRendererProps {
  dataKey: string;
  /** When provided, real data is fetched from workspace.dashboard(domain) when API is set */
  domain?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

function StatusDot({ color }: { color: string }) {
  return <div className={`w-2 h-2 rounded-full shrink-0 ${color}`} />;
}

function ProgressBar({
  value,
  max,
  className = "",
}: {
  value: number;
  max: number;
  className?: string;
}) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className={`h-1.5 w-full bg-secondary rounded-full overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full bg-[#3F5185] transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ─── Task Tracker ────────────────────────────────────────────────────────────

function TaskTrackerView({ data }: { data?: TaskItem[] | null }) {
  const tasks = (data ?? getModuleData("tasks")) as TaskItem[];
  const statusColors: Record<string, string> = {
    todo: "bg-slate-400",
    "in-progress": "bg-[#3F5185]",
    done: "bg-emerald-500",
  };
  const priorityColors: Record<string, string> = {
    high: "text-red-400",
    medium: "text-amber-400",
    low: "text-slate-400",
  };

  return (
    <div className="space-y-1.5">
      {tasks.slice(0, 5).map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-2 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <StatusDot color={statusColors[t.status]} />
          <span className="flex-1 text-xs sm:text-[11px] truncate">{t.title}</span>
          <span className={`text-[10px] ${priorityColors[t.priority]}`}>
            {t.priority.toUpperCase()}
          </span>
          <span className="text-[10px] text-muted-foreground">{t.dueDate.slice(5)}</span>
        </div>
      ))}
      <div className="text-[10px] text-muted-foreground pt-1">
        {tasks.filter((t) => t.status === "done").length}/{tasks.length} completed
      </div>
    </div>
  );
}

// ─── Activity Feed ───────────────────────────────────────────────────────────

function ActivityFeedView({ data }: { data?: ActivityItem[] | null }) {
  const items = (data ?? getModuleData("activity")) as ActivityItem[];
  const typeIcons: Record<string, React.ReactNode> = {
    email: <Mail className="w-3 h-3" />,
    call: <Phone className="w-3 h-3" />,
    meeting: <Video className="w-3 h-3" />,
    deal: <TrendingUp className="w-3 h-3" />,
    ticket: <AlertTriangle className="w-3 h-3" />,
    system: <Zap className="w-3 h-3" />,
  };

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-start gap-2 py-1">
          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-muted-foreground shrink-0 mt-0.5">
            {typeIcons[item.type] || <Circle className="w-3 h-3" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs truncate">{item.title}</p>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span>{item.actor}</span>
              <span>·</span>
              <span>{item.timestamp}</span>
              <span>·</span>
              <span className="text-[#5A6FA0]/70">{item.source}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Quick Notes ─────────────────────────────────────────────────────────────

function QuickNotesView({ data }: { data?: NoteItem[] | null }) {
  const notes = (data ?? getModuleData("notes")) as NoteItem[];
  return (
    <div className="space-y-3">
      {notes.map((n) => (
        <div
          key={n.id}
          className="p-2.5 bg-secondary/50 rounded-lg hover:bg-secondary/80 transition-colors cursor-pointer"
        >
          <div className="flex justify-between items-start mb-1">
            <h4 className="text-xs font-medium">{n.title}</h4>
            <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{n.updatedAt}</span>
          </div>
          <p className="text-[11px] text-muted-foreground line-clamp-2">{n.excerpt}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Calendar At-a-Glance ────────────────────────────────────────────────────

function CalendarGlanceView({ data }: { data?: CalendarEvent[] | null }) {
  const events = (data ?? getModuleData("calendar")) as CalendarEvent[];
  const typeColors: Record<string, string> = {
    meeting: "border-l-[#3F5185]",
    call: "border-l-amber-500",
    webinar: "border-l-purple-500",
    internal: "border-l-[#14B8A6]",
  };

  return (
    <div className="space-y-1.5">
      <div className="text-[10px] text-muted-foreground mb-2">Today — {events.length} events</div>
      {events.map((ev) => (
        <div
          key={ev.id}
          className={`flex items-center gap-2 py-1.5 px-2 rounded bg-secondary/30 border-l-2 ${typeColors[ev.type]}`}
        >
          <div className="text-[11px] text-muted-foreground w-16 shrink-0">{ev.time}</div>
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{ev.title}</div>
          </div>
          <div className="text-[10px] text-muted-foreground shrink-0">{ev.duration}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Revenue Overview ────────────────────────────────────────────────────────

function RevenueOverviewView({ data: revenueData }: { data?: RevenueData[] | null }) {
  const data = (revenueData ?? getModuleData("revenue")) as RevenueData[];
  const latest = data[data.length - 1];
  const prev = data[data.length - 2];
  const maxArr = Math.max(...data.map((d) => d.arr));

  return (
    <div>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Current ARR
          </div>
          <div className="text-lg text-[#5A6FA0]">{formatCurrency(latest.arr)}</div>
          <div className="text-[10px] text-emerald-400 flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" />
            {(((latest.arr - prev.arr) / prev.arr) * 100).toFixed(1)}% MoM
          </div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">MRR</div>
          <div className="text-lg text-[#F54476]">{formatCurrency(latest.mrr)}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Net New Q1
          </div>
          <div className="text-lg text-[#5A6FA0]">
            {formatCurrency(
              data.slice(-3).reduce((sum, d) => sum + d.newBiz + d.expansion + d.churn, 0)
            )}
          </div>
        </div>
      </div>
      {/* Mini bar chart */}
      <div className="flex items-end gap-1.5 h-16">
        {data.map((d, i) => (
          <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-t bg-[#3F5185]/70 hover:bg-[#3F5185] transition-colors"
              style={{ height: `${(d.arr / maxArr) * 100}%` }}
            />
            <span className="text-[9px] text-muted-foreground">{d.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Recent Deals ────────────────────────────────────────────────────────────

function RecentDealsView({ data }: { data?: DealItem[] | null }) {
  const deals = (data ?? getModuleData("deals")) as DealItem[];
  const stageColors: Record<string, string> = {
    Prospect: "bg-slate-500",
    Qualify: "bg-amber-500",
    Proposal: "bg-[#3F5185]",
    Negotiate: "bg-purple-500",
  };

  return (
    <div className="space-y-2">
      {deals.map((d) => (
        <div
          key={d.id}
          className="flex items-center gap-3 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <StatusDot color={stageColors[d.stage] || "bg-[#3F5185]"} />
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{d.name}</div>
            <div className="text-[10px] text-muted-foreground">
              {d.account} · {d.owner}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs">{formatCurrency(d.amount)}</div>
            <div className="text-[10px] text-muted-foreground">{d.probability}%</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Pipeline Snapshot ───────────────────────────────────────────────────────

function PipelineSnapshotView({ data }: { data?: PipelineStage[] | null }) {
  const stages = (data ?? getModuleData("pipeline")) as PipelineStage[];
  const total = stages.reduce((s, st) => s + st.value, 0);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
        <span>Total Pipeline</span>
        <span className="text-foreground">{formatCurrency(total)}</span>
      </div>
      {stages.map((s) => (
        <div key={s.stage}>
          <div className="flex justify-between text-[11px] mb-0.5">
            <span>
              {s.stage} ({s.count})
            </span>
            <span className="text-muted-foreground">{formatCurrency(s.value)}</span>
          </div>
          <ProgressBar value={s.value} max={total} />
        </div>
      ))}
    </div>
  );
}

// ─── Quota Tracker ───────────────────────────────────────────────────────────

function QuotaTrackerView({ data }: { data?: QuotaItem[] | null }) {
  const quotas = (data ?? getModuleData("quotas")) as QuotaItem[];

  return (
    <div className="space-y-3">
      {quotas.map((q) => (
        <div key={q.rep}>
          <div className="flex justify-between text-xs mb-1">
            <span>{q.rep}</span>
            <span
              className={
                q.attainment >= 40
                  ? "text-emerald-400"
                  : q.attainment > 0
                    ? "text-amber-400"
                    : "text-muted-foreground"
              }
            >
              {q.attainment}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-[#3F5185] transition-all"
              style={{ width: `${Math.min(q.attainment, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
            <span>Closed: {formatCurrency(q.closed)}</span>
            <span>Quota: {formatCurrency(q.quota)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Forecast Summary ────────────────────────────────────────────────────────

function ForecastSummaryView({ data }: { data?: ForecastData | null }) {
  const f = (data ?? getModuleData("forecast")) as ForecastData;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{f.period}</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#3F5185]/15 text-[#5A6FA0]">
          {f.confidence}% confidence
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-[10px] text-muted-foreground">Commit</div>
          <div className="text-sm">{formatCurrency(f.commit)}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground">Best Case</div>
          <div className="text-sm">{formatCurrency(f.bestCase)}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground">Closed Won</div>
          <div className="text-sm text-emerald-400">{formatCurrency(f.closedWon)}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground">Target</div>
          <div className="text-sm">{formatCurrency(f.target)}</div>
        </div>
      </div>
      <div>
        <div className="flex justify-between text-[10px] mb-1">
          <span className="text-muted-foreground">Target Attainment</span>
          <span>{((f.closedWon / f.target) * 100).toFixed(0)}%</span>
        </div>
        <ProgressBar value={f.closedWon} max={f.target} />
      </div>
    </div>
  );
}

// ─── Account Health ──────────────────────────────────────────────────────────

function AccountHealthView({ data }: { data?: AccountHealthItem[] | null }) {
  const accounts = (data ?? getModuleData("accountHealth")) as AccountHealthItem[];
  const riskColors: Record<string, string> = {
    low: "text-emerald-400",
    medium: "text-amber-400",
    high: "text-orange-400",
    critical: "text-red-400",
  };
  const trendIcons: Record<string, React.ReactNode> = {
    up: <ArrowUpRight className="w-3 h-3 text-emerald-400" />,
    down: <ArrowDownRight className="w-3 h-3 text-red-400" />,
    stable: <Minus className="w-3 h-3 text-muted-foreground" />,
  };

  return (
    <div className="space-y-2">
      {accounts.map((a) => (
        <div
          key={a.id}
          className="flex items-center gap-3 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <div className={`text-sm w-8 text-center ${riskColors[a.riskLevel]}`}>
            {a.healthScore}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{a.name}</div>
            <div className="text-[10px] text-muted-foreground">
              {formatCurrency(a.arr)} ARR · {a.csm}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">{trendIcons[a.trend]}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Renewal Radar ───────────────────────────────────────────────────────────

function RenewalRadarView({ data }: { data?: RenewalItem[] | null }) {
  const renewals = (data ?? getModuleData("renewals")) as RenewalItem[];
  const riskColors: Record<string, string> = {
    low: "bg-emerald-500",
    medium: "bg-amber-500",
    high: "bg-red-500",
  };

  return (
    <div className="space-y-2">
      {renewals.map((r) => (
        <div
          key={r.id}
          className="flex items-center gap-3 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <StatusDot color={riskColors[r.risk]} />
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{r.account}</div>
            <div className="text-[10px] text-muted-foreground">
              {formatCurrency(r.arr)} · {r.daysUntilRenewal}d
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground shrink-0">{r.likelihood}%</div>
        </div>
      ))}
    </div>
  );
}

// ─── Ticket Queue ────────────────────────────────────────────────────────────

function TicketQueueView({ data }: { data?: TicketItem[] | null }) {
  const tickets = (data ?? getModuleData("tickets")) as TicketItem[];
  const priorityColors: Record<string, string> = {
    P1: "bg-red-500",
    P2: "bg-amber-500",
    P3: "bg-[#3F5185]",
    P4: "bg-slate-500",
  };

  return (
    <div className="space-y-1.5">
      {tickets.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-2 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <span
            className={`text-[9px] px-1.5 py-0.5 rounded text-white ${priorityColors[t.priority]}`}
          >
            {t.priority}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{t.title}</div>
            <div className="text-[10px] text-muted-foreground">{t.account}</div>
          </div>
          <div className="text-[10px] text-muted-foreground shrink-0">SLA: {t.slaRemaining}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Campaign Performance ────────────────────────────────────────────────────

function CampaignPerformanceView({ data }: { data?: CampaignItem[] | null }) {
  const campaigns = (data ?? getModuleData("campaigns")) as CampaignItem[];
  const statusColors: Record<string, string> = {
    active: "bg-emerald-500",
    completed: "bg-[#3F5185]",
    paused: "bg-slate-500",
  };

  return (
    <div className="space-y-3">
      {campaigns.map((c) => (
        <div key={c.id} className="p-2 bg-secondary/30 rounded-lg">
          <div className="flex justify-between items-start mb-1.5">
            <div className="flex-1 min-w-0">
              <div className="text-xs truncate">{c.name}</div>
              <div className="text-[10px] text-muted-foreground flex items-center gap-1.5">
                <StatusDot color={statusColors[c.status]} />
                {c.type}
              </div>
            </div>
            <span className="text-xs shrink-0">{formatCurrency(c.revenue)}</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
            <span>{c.conversions} conv.</span>
            <span>{c.conversionRate}% rate</span>
            {c.sent > 0 && <span>{(c.sent / 1000).toFixed(1)}K sent</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Lead Funnel ─────────────────────────────────────────────────────────────

function LeadFunnelView({ data }: { data?: LeadItem[] | null }) {
  const leads = (data ?? getModuleData("leads")) as LeadItem[];
  const statusLabels: Record<string, string> = {
    new: "New",
    contacted: "Contacted",
    qualified: "Qualified",
    sql: "SQL",
  };

  return (
    <div className="space-y-2">
      {leads.map((l) => (
        <div
          key={l.id}
          className="flex items-center gap-3 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[10px]">
            {l.score}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{l.name}</div>
            <div className="text-[10px] text-muted-foreground">
              {l.company} · {l.source}
            </div>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
            {statusLabels[l.status]}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Integration Status ──────────────────────────────────────────────────────

function IntegrationStatusView({ data }: { data?: IntegrationItem[] | null }) {
  const integrations = (data ?? getModuleData("integrations")) as IntegrationItem[];
  const statusIcons: Record<string, React.ReactNode> = {
    healthy: <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />,
    warning: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />,
    error: <XCircle className="w-3.5 h-3.5 text-red-400" />,
    offline: <Circle className="w-3.5 h-3.5 text-slate-500" />,
  };

  return (
    <div className="space-y-1.5">
      {integrations.map((i) => (
        <div
          key={i.id}
          className="flex items-center gap-2 py-1.5 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          {statusIcons[i.status]}
          <div className="flex-1 min-w-0">
            <div className="text-xs">{i.name}</div>
            <div className="text-[10px] text-muted-foreground">{i.category}</div>
          </div>
          <div className="text-[10px] text-muted-foreground shrink-0">{i.lastSync}</div>
        </div>
      ))}
    </div>
  );
}

// ─── KPI Scorecard ───────────────────────────────────────────────────────────

function KPIScorecardView({ data }: { data?: KPIItem[] | null }) {
  const kpis = (data ?? getModuleData("kpis")) as KPIItem[];
  const statusColors: Record<string, string> = {
    "on-track": "text-emerald-400",
    "at-risk": "text-amber-400",
    behind: "text-red-400",
    improving: "text-[#5A6FA0]",
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {kpis.map((k) => (
        <div key={k.id} className="p-3 bg-secondary/30 rounded-lg">
          <div className="text-[10px] text-muted-foreground mb-1">{k.name}</div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg">{k.value}</span>
            <span className="text-[10px] text-muted-foreground">{k.unit}</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-muted-foreground">
              Target: {k.target}
              {k.unit}
            </span>
            <span className={`text-[10px] flex items-center gap-0.5 ${statusColors[k.status]}`}>
              {k.trend > 0 ? (
                <ArrowUpRight className="w-2.5 h-2.5" />
              ) : (
                <ArrowDownRight className="w-2.5 h-2.5" />
              )}
              {Math.abs(k.trend)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Team Overview ───────────────────────────────────────────────────────────

function TeamOverviewView({ data }: { data?: TeamMember[] | null }) {
  const members = (data ?? getModuleData("team")) as TeamMember[];
  const statusColors: Record<string, string> = {
    active: "bg-emerald-500",
    away: "bg-amber-500",
    offline: "bg-slate-500",
  };

  return (
    <div className="space-y-1.5">
      {members.slice(0, 6).map((m) => (
        <div
          key={m.id}
          className="flex items-center gap-2 py-1 px-1 rounded hover:bg-secondary/50 transition-colors"
        >
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[10px]">
              {m.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card ${statusColors[m.status]}`}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs truncate">{m.name}</div>
            <div className="text-[10px] text-muted-foreground">
              {m.role} · {m.location}
            </div>
          </div>
        </div>
      ))}
      {members.length > 6 && (
        <div className="text-[10px] text-muted-foreground text-center pt-1">
          +{members.length - 6} more
        </div>
      )}
    </div>
  );
}

// ─── Approval Queue ──────────────────────────────────────────────────────────

function ApprovalQueueView({ data }: { data?: ApprovalItem[] | null }) {
  const approvals = (data ?? getModuleData("approvals")) as ApprovalItem[];
  const statusColors: Record<string, string> = {
    pending: "bg-amber-500/15 text-amber-400",
    approved: "bg-emerald-500/15 text-emerald-400",
    denied: "bg-red-500/15 text-red-400",
  };

  return (
    <div className="space-y-2">
      {approvals.map((a) => (
        <div key={a.id} className="p-2.5 bg-secondary/30 rounded-lg">
          <div className="flex justify-between items-start mb-1">
            <div className="text-xs truncate flex-1">{a.title}</div>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded ${statusColors[a.status]} shrink-0 ml-2`}
            >
              {a.status}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span>{a.requestor}</span>
            {a.amount && <span>· {formatCurrency(a.amount)}</span>}
            <span>· {a.type}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN RENDERER — dispatches by dataKey
// ═══════════════════════════════════════════════════════════════════════════════

const RENDERERS: Record<string, React.FC<any>> = {
  tasks: TaskTrackerView,
  activity: ActivityFeedView,
  notes: QuickNotesView,
  calendar: CalendarGlanceView,
  revenue: RevenueOverviewView,
  deals: RecentDealsView,
  pipeline: PipelineSnapshotView,
  quotas: QuotaTrackerView,
  forecast: ForecastSummaryView,
  accountHealth: AccountHealthView,
  renewals: RenewalRadarView,
  tickets: TicketQueueView,
  campaigns: CampaignPerformanceView,
  leads: LeadFunnelView,
  integrations: IntegrationStatusView,
  kpis: KPIScorecardView,
  team: TeamOverviewView,
  approvals: ApprovalQueueView,
};

function ModuleSkeleton() {
  return (
    <div className="animate-pulse space-y-2 p-2">
      <div className="h-3 w-3/4 rounded bg-muted" />
      <div className="h-3 w-2/3 rounded bg-muted" />
      <div className="h-3 w-4/5 rounded bg-muted" />
    </div>
  );
}

export function ModuleRenderer({ dataKey, domain }: ModuleRendererProps) {
  const { data, loading, error, isReal } = useModuleData(dataKey, domain);
  const Renderer = RENDERERS[dataKey];
  if (!Renderer) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground/50 text-xs">
        No renderer for "{dataKey}"
      </div>
    );
  }
  if (dataKey === "strategic-hub") return <StrategicHubView />;
  if (loading) return <ModuleSkeleton />;
  return (
    <>
      {error && (
        <p className="text-destructive text-[10px] px-1 pb-0.5" title={error}>
          Using demo data
        </p>
      )}
      <Renderer data={data} />
    </>
  );
}
