/**
 * SalesOps Views — Pipeline Kanban, Deals, Contacts, Activities, Sequences, Analytics
 * Cherry-picked from IntegrateWise Business Operations Design
 * Data from Spine SSOT sales projection.
 */
import { useState, useMemo } from "react";
import {
  DollarSign,
  Users,
  Phone,
  Mail,
  Calendar,
  TrendingUp,
  Clock,
  Search,
  Filter,
  Plus,
  ChevronRight,
  MoreHorizontal,
  X,
  ExternalLink,
  MessageSquare,
  ArrowUpRight,
  Star,
  CheckCircle,
  Circle,
  Play,
  Pause,
  Zap,
  BarChart3,
  Eye,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Skeleton } from "../../ui/skeleton";
import { cn } from "../../ui/utils";

// Mock data for sales operations
const mockDeals = [
  {
    id: "d1",
    name: "Acme Corp Enterprise",
    accountName: "Acme Corp",
    stage: "negotiate",
    amount: 150000,
    probability: 80,
    closeDate: "2026-03-15",
    owner: { name: "Sarah Kim", initials: "SK" },
    daysSinceLastActivity: 2,
    nextStep: "Contract review",
  },
  {
    id: "d2",
    name: "TechStart Pro License",
    accountName: "TechStart Inc",
    stage: "proposal",
    amount: 45000,
    probability: 60,
    closeDate: "2026-02-28",
    owner: { name: "Mike Chen", initials: "MC" },
    daysSinceLastActivity: 5,
    nextStep: "Demo scheduled",
  },
  {
    id: "d3",
    name: "Global Industries Renewal",
    accountName: "Global Industries",
    stage: "qualify",
    amount: 280000,
    probability: 40,
    closeDate: "2026-04-01",
    owner: { name: "Sarah Kim", initials: "SK" },
    daysSinceLastActivity: 12,
    nextStep: "Discovery call",
  },
  {
    id: "d4",
    name: "StartupXYZ Expansion",
    accountName: "StartupXYZ",
    stage: "prospect",
    amount: 25000,
    probability: 20,
    closeDate: "2026-03-30",
    owner: { name: "Ana Rodriguez", initials: "AR" },
    daysSinceLastActivity: 8,
    nextStep: "Initial outreach",
  },
  {
    id: "d5",
    name: "Nexlify Mobile API",
    accountName: "Nexlify",
    stage: "negotiate",
    amount: 80000,
    probability: 90,
    closeDate: "2026-02-20",
    owner: { name: "Sarah Kim", initials: "SK" },
    daysSinceLastActivity: 1,
    nextStep: "Final pricing",
  },
];

const mockContacts = [
  {
    id: "c1",
    name: "John Smith",
    title: "CTO",
    accountName: "Acme Corp",
    leadScore: 85,
    lifecycle: "opportunity",
    lastActivity: "2 days ago",
  },
  {
    id: "c2",
    name: "Jane Doe",
    title: "VP Engineering",
    accountName: "TechStart Inc",
    leadScore: 72,
    lifecycle: "qualified",
    lastActivity: "5 days ago",
  },
  {
    id: "c3",
    name: "Bob Wilson",
    title: "Director IT",
    accountName: "Global Industries",
    leadScore: 65,
    lifecycle: "lead",
    lastActivity: "1 week ago",
  },
  {
    id: "c4",
    name: "Alice Brown",
    title: "CEO",
    accountName: "StartupXYZ",
    leadScore: 45,
    lifecycle: "lead",
    lastActivity: "2 weeks ago",
  },
  {
    id: "c5",
    name: "Mark Johnson",
    title: "VP Product",
    accountName: "Nexlify",
    leadScore: 92,
    lifecycle: "customer",
    lastActivity: "Yesterday",
  },
];

const mockActivities = [
  {
    id: "a1",
    type: "call",
    subject: "Discovery call with Acme",
    accountId: "acc1",
    owner: "Sarah Kim",
    date: "2 hours ago",
  },
  {
    id: "a2",
    type: "email",
    subject: "Proposal sent to TechStart",
    accountId: "acc2",
    owner: "Mike Chen",
    date: "5 hours ago",
  },
  {
    id: "a3",
    type: "meeting",
    subject: "Demo with Global Industries",
    accountId: "acc3",
    owner: "Sarah Kim",
    date: "Yesterday",
  },
  {
    id: "a4",
    type: "email",
    subject: "Follow-up to StartupXYZ",
    accountId: "acc4",
    owner: "Ana Rodriguez",
    date: "2 days ago",
  },
  {
    id: "a5",
    type: "call",
    subject: "Contract discussion with Nexlify",
    accountId: "acc5",
    owner: "Sarah Kim",
    date: "3 days ago",
  },
];

const activityByDay = [
  { day: "Mon", calls: 8, emails: 24, meetings: 3 },
  { day: "Tue", calls: 12, emails: 32, meetings: 5 },
  { day: "Wed", calls: 6, emails: 18, meetings: 2 },
  { day: "Thu", calls: 15, emails: 28, meetings: 4 },
  { day: "Fri", calls: 10, emails: 20, meetings: 3 },
];

const dealStageConfig: Record<string, { label: string; color: string }> = {
  prospect: { label: "Prospect", color: "#0066FF" },
  qualify: { label: "Qualify", color: "#7C4DFF" },
  proposal: { label: "Proposal", color: "#FF9800" },
  negotiate: { label: "Negotiate", color: "#FF4081" },
  "closed-won": { label: "Closed Won", color: "#22c55e" },
  "closed-lost": { label: "Closed Lost", color: "#ef4444" },
};

const activityTypeConfig: Record<string, { label: string; color: string; icon: string }> = {
  call: { label: "Call", color: "#22c55e", icon: "📞" },
  email: { label: "Email", color: "#3b82f6", icon: "✉️" },
  meeting: { label: "Meeting", color: "#8b5cf6", icon: "📅" },
  note: { label: "Note", color: "#f59e0b", icon: "📝" },
};

const formatCurrency = (val: number, compact = false) => {
  if (compact) return `$${(val / 1000).toFixed(0)}K`;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(val);
};

/* ═══════════ Pipeline Kanban ═══════════ */
export function PipelineKanban() {
  const [selectedDeal, setSelectedDeal] = useState<any>(null);

  const stages = [
    { id: "prospect", label: "Prospect", color: "#0066FF" },
    { id: "qualify", label: "Qualify", color: "#7C4DFF" },
    { id: "proposal", label: "Proposal", color: "#FF9800" },
    { id: "negotiate", label: "Negotiate", color: "#FF4081" },
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Pipeline</h2>
          <Button size="sm">
            <Plus className="w-3.5 h-3.5 mr-1" /> New Deal
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4 h-full min-w-[900px]">
          {stages.map((stage) => {
            const stageDeals = mockDeals.filter((d) => d.stage === stage.id);
            const total = stageDeals.reduce((s, d) => s + d.amount, 0);
            return (
              <div key={stage.id} className="flex-1 flex flex-col min-w-[220px]">
                <div className="flex items-center justify-between px-2 py-2 mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="text-sm font-semibold">{stage.label}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {stageDeals.length}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {formatCurrency(total, true)}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto space-y-2">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      onClick={() => setSelectedDeal(deal)}
                      className="bg-card border rounded-lg p-3 hover:shadow-md transition-all cursor-pointer"
                    >
                      <p className="text-sm font-medium truncate">{deal.name}</p>
                      <p className="text-[10px] text-muted-foreground mb-2">{deal.accountName}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">
                          {formatCurrency(deal.amount, true)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-semibold">
                            {deal.owner.initials}
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {deal.probability}%
                          </span>
                        </div>
                      </div>
                      {deal.daysSinceLastActivity > 5 && (
                        <div className="mt-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 inline-flex items-center gap-1 font-medium">
                          <Clock className="w-3 h-3" /> Stale ({deal.daysSinceLastActivity}d)
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {selectedDeal && <DealDrawer deal={selectedDeal} onClose={() => setSelectedDeal(null)} />}
    </div>
  );
}

/* ═══════════ Deals List ═══════════ */
export function DealsView() {
  const [filter, setFilter] = useState("open");
  const [selectedDeal, setSelectedDeal] = useState<any>(null);

  const filtered = useMemo(() => {
    if (filter === "open")
      return mockDeals.filter((d) => !["closed-won", "closed-lost"].includes(d.stage));
    if (filter === "won") return mockDeals.filter((d) => d.stage === "closed-won");
    if (filter === "lost") return mockDeals.filter((d) => d.stage === "closed-lost");
    return mockDeals;
  }, [filter]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">Deals</h2>
            {["all", "open", "won", "lost"].map((f) => (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)} (
                {
                  mockDeals.filter((d) =>
                    f === "all"
                      ? true
                      : f === "open"
                        ? !["closed-won", "closed-lost"].includes(d.stage)
                        : f === "won"
                          ? d.stage === "closed-won"
                          : d.stage === "closed-lost"
                  ).length
                }
                )
              </Button>
            ))}
          </div>
          <Button size="sm">
            <Plus className="w-3.5 h-3.5 mr-1" /> New Deal
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <Card>
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-2.5 border-b text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
            <span>Deal</span>
            <span>Stage</span>
            <span>Amount</span>
            <span>Probability</span>
            <span>Owner</span>
            <span>Close Date</span>
          </div>
          {filtered.map((d) => {
            const cfg = dealStageConfig[d.stage] || {};
            return (
              <div
                key={d.id}
                onClick={() => setSelectedDeal(d)}
                className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 cursor-pointer items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{d.name}</p>
                  <p className="text-[10px] text-muted-foreground">{d.accountName}</p>
                </div>
                <Badge style={{ backgroundColor: `${cfg.color}20`, color: cfg.color }}>
                  {cfg.label || d.stage}
                </Badge>
                <span className="text-sm font-semibold">{formatCurrency(d.amount, true)}</span>
                <span className="text-sm">{d.probability}%</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[8px] font-semibold">
                    {d.owner.initials}
                  </div>
                  <span className="text-xs text-muted-foreground truncate">{d.owner.name}</span>
                </div>
                <span className="text-xs text-muted-foreground">{d.closeDate}</span>
              </div>
            );
          })}
        </Card>
      </div>
      {selectedDeal && <DealDrawer deal={selectedDeal} onClose={() => setSelectedDeal(null)} />}
    </div>
  );
}

/* ═══════════ Contacts ═══════════ */
export function ContactsView() {
  const [search, setSearch] = useState("");

  const filtered = mockContacts.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.accountName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <h2 className="text-lg font-semibold">Contacts</h2>
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-secondary border-none outline-none placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <Button size="sm">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Contact
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <Card key={c.id} className="p-4 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                  {c.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold truncate">{c.name}</h4>
                  <p className="text-[11px] text-muted-foreground">{c.title}</p>
                  <p className="text-[11px] text-muted-foreground">{c.accountName}</p>
                </div>
                <Badge
                  variant={
                    c.leadScore >= 80 ? "default" : c.leadScore >= 60 ? "secondary" : "outline"
                  }
                >
                  {c.leadScore}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <span className="capitalize">{c.lifecycle}</span>
                <span>·</span>
                <span>{c.lastActivity}</span>
              </div>
            </Card>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-12">No contacts found</p>
        )}
      </div>
    </div>
  );
}

/* ═══════════ Activities ═══════════ */
export function ActivitiesView() {
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered =
    typeFilter === "all" ? mockActivities : mockActivities.filter((a) => a.type === typeFilter);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-shrink-0 border-b px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">Activities</h2>
            {["all", "call", "email", "meeting", "note"].map((t) => (
              <Button
                key={t}
                variant={typeFilter === t ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter(t)}
              >
                {t === "all" ? "All" : activityTypeConfig[t]?.label || t}
              </Button>
            ))}
          </div>
          <Button size="sm">
            <Plus className="w-3.5 h-3.5 mr-1" /> Log Activity
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Activity Chart */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold mb-3">This Week</h3>
          <div className="h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityByDay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="calls" fill="#22c55e" radius={[3, 3, 0, 0]} barSize={8} />
                <Bar dataKey="emails" fill="#3b82f6" radius={[3, 3, 0, 0]} barSize={8} />
                <Bar dataKey="meetings" fill="#8b5cf6" radius={[3, 3, 0, 0]} barSize={8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Activity Timeline */}
        <div className="space-y-2">
          {filtered.slice(0, 15).map((a) => {
            const cfg = activityTypeConfig[a.type] || { label: a.type, color: "#999", icon: "📌" };
            return (
              <div
                key={a.id}
                className="flex items-start gap-3 p-3 bg-card border rounded-lg hover:shadow-sm transition-all"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
                  style={{ backgroundColor: `${cfg.color}15` }}
                >
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{a.subject}</p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                    <span>{cfg.label}</span>
                    {a.accountId && <span>· Account</span>}
                    <span>· {a.owner}</span>
                    <span className="ml-auto">{a.date}</span>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No activities recorded</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════ Sequences ═══════════ */
export function SequencesView() {
  const sequences = [
    {
      id: "s1",
      name: "Enterprise Outbound",
      status: "active",
      enrolled: 45,
      replied: 12,
      converted: 5,
      steps: 5,
      avgOpen: 34,
    },
    {
      id: "s2",
      name: "Mid-Market Follow-up",
      status: "active",
      enrolled: 78,
      replied: 22,
      converted: 8,
      steps: 4,
      avgOpen: 28,
    },
    {
      id: "s3",
      name: "Renewal Nurture",
      status: "active",
      enrolled: 32,
      replied: 18,
      converted: 14,
      steps: 3,
      avgOpen: 52,
    },
    {
      id: "s4",
      name: "Cold Outreach — APAC",
      status: "paused",
      enrolled: 120,
      replied: 15,
      converted: 3,
      steps: 6,
      avgOpen: 18,
    },
    {
      id: "s5",
      name: "Event Follow-up",
      status: "draft",
      enrolled: 0,
      replied: 0,
      converted: 0,
      steps: 3,
      avgOpen: 0,
    },
  ];

  const statusColor: Record<string, string> = {
    active: "#22c55e",
    paused: "#f59e0b",
    draft: "#6b7280",
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Sequences</h2>
        <Button>
          <Plus className="w-3.5 h-3.5 mr-1" /> New Sequence
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <MetricCard
          label="Active Sequences"
          value={`${sequences.filter((s) => s.status === "active").length}`}
          color="#22c55e"
        />
        <MetricCard
          label="Total Enrolled"
          value={`${sequences.reduce((s, sq) => s + sq.enrolled, 0)}`}
          color="#3b82f6"
        />
        <MetricCard
          label="Avg Reply Rate"
          value={`${Math.round(sequences.filter((s) => s.enrolled > 0).reduce((s, sq) => s + (sq.replied / sq.enrolled) * 100, 0) / sequences.filter((s) => s.enrolled > 0).length)}%`}
          color="#8b5cf6"
        />
      </div>

      <Card>
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_0.5fr] gap-3 px-4 py-2.5 border-b text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
          <span>Sequence</span>
          <span>Status</span>
          <span>Enrolled</span>
          <span>Replied</span>
          <span>Converted</span>
          <span>Open Rate</span>
          <span />
        </div>
        {sequences.map((s) => (
          <div
            key={s.id}
            className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr_0.5fr] gap-3 px-4 py-3 border-b last:border-0 hover:bg-muted/50 cursor-pointer items-center"
          >
            <div>
              <p className="text-sm font-medium">{s.name}</p>
              <p className="text-[10px] text-muted-foreground">{s.steps} steps</p>
            </div>
            <Badge
              style={{
                backgroundColor: `${statusColor[s.status]}15`,
                color: statusColor[s.status],
              }}
              className="capitalize"
            >
              {s.status}
            </Badge>
            <span className="text-sm">{s.enrolled}</span>
            <span className="text-sm">{s.replied}</span>
            <span className="text-sm font-semibold text-green-500">{s.converted}</span>
            <span className="text-sm">{s.avgOpen}%</span>
            <button className="p-1 rounded hover:bg-muted">
              {s.status === "active" ? (
                <Pause className="w-3.5 h-3.5 text-muted-foreground" />
              ) : (
                <Play className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </button>
          </div>
        ))}
      </Card>
    </div>
  );
}

/* ═══════════ Sales Analytics ═══════════ */
export function SalesAnalyticsView() {
  const weeklyTrend = [
    { week: "W1", created: 4, closed: 2, lost: 1 },
    { week: "W2", created: 6, closed: 3, lost: 0 },
    { week: "W3", created: 3, closed: 1, lost: 2 },
    { week: "W4", created: 7, closed: 4, lost: 1 },
    { week: "W5", created: 5, closed: 2, lost: 0 },
    { week: "W6", created: 8, closed: 3, lost: 1 },
  ];

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <h2 className="text-lg font-semibold">Sales Analytics</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Win Rate" value="38%" color="#22c55e" sub="+5% vs Q4" />
        <MetricCard label="Avg Deal Cycle" value="34 days" color="#3b82f6" />
        <MetricCard label="Activity Score" value="8.2/10" color="#8b5cf6" />
        <MetricCard label="Pipeline Velocity" value="$48K/wk" color="#f59e0b" />
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-4">Deal Flow (Weekly)</h3>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="created" fill="#3b82f6" radius={[3, 3, 0, 0]} barSize={14} />
              <Bar dataKey="closed" fill="#22c55e" radius={[3, 3, 0, 0]} barSize={14} />
              <Bar dataKey="lost" fill="#ef4444" radius={[3, 3, 0, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          {[
            { l: "Created", c: "#3b82f6" },
            { l: "Closed Won", c: "#22c55e" },
            { l: "Lost", c: "#ef4444" },
          ].map((i) => (
            <span key={i.l} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: i.c }} />
              {i.l}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ─── Deal Drawer ─── */
function DealDrawer({ deal, onClose }: { deal: any; onClose: () => void }) {
  const cfg = dealStageConfig[deal.stage] || {};
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card border-l h-full overflow-y-auto animate-in slide-in-from-right">
        <div className="sticky top-0 bg-card border-b px-6 py-4 z-10">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold">{deal.name}</h3>
              <p className="text-xs text-muted-foreground">{deal.accountName}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Amount</p>
              <p className="text-lg font-bold">{formatCurrency(deal.amount, true)}</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Stage</p>
              <p className="text-sm font-semibold" style={{ color: cfg.color }}>
                {cfg.label || deal.stage}
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <Row label="Probability" value={`${deal.probability}%`} />
            <Row label="Close Date" value={deal.closeDate} />
            <Row label="Owner" value={deal.owner?.name || "—"} />
            <Row label="Next Step" value={deal.nextStep || "No next step defined"} />
            <Row label="Days Since Activity" value={`${deal.daysSinceLastActivity} days`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
  sub,
}: {
  label: string;
  value: string;
  color: string;
  sub?: string;
}) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-xl font-bold" style={{ color }}>
        {value}
      </p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </Card>
  );
}
