"use client";

/**
 * CSM Home Dashboard — Today Summary, Quick Actions, Activity Feed, Hydration
 * L1 Workspace — Clean, work-focused. All data from Spine SSOT.
 * Now powered by the 16-table CSM Intelligence data model.
 */
import { useRouter, useSearchParams } from "next/navigation";
import { EMPTY_ACCOUNT_SUCCESS_HOME, HOST_DISCOVERY_PROMPT } from "@/lib/account-success/signup-to-continuity";
import Link from "next/link";
import {
  HeartPulse,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Users,
  Calendar,
  Target,
  Plus,
  Loader2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useHydrateProjection } from "@/lib/hooks/use-hydrate-projection";
import {
  customerSuccessRows,
  customerSuccessViewHref,
  suppliedNumber,
} from "@/components/domain-views/account-success/csm-projection-data";
import {
  healthColor,
  getIndustryIcon,
  getAccountName,
  getDaysUntilDue,
  formatCurrency,
  type AccountMaster,
  type TechnicalRisk,
  type TaskItem,
  type EngagementLog,
} from "@/components/l1/account-success/csm-intelligence-data";

export function AccountSuccessDashboard({
  className,
}: { domain?: string; className?: string } = {}) {
  const router = useRouter();
  const search = useSearchParams();
  const { data, loading } = useHydrateProjection<Record<string, any>>("account-success");
  const accounts = customerSuccessRows<AccountMaster>(
    data,
    ["account_master", "account_masters", "accounts"],
    "accountId",
    "accountName"
  );
  const tasks = customerSuccessRows<TaskItem>(
    data,
    ["task_item", "task_items", "tasks"],
    "taskId",
    "taskTitle"
  );
  const engagements = customerSuccessRows<EngagementLog>(
    data,
    ["engagement_log", "engagement_logs", "engagements"],
    "engagementId",
    "engagementType"
  );
  const risks = customerSuccessRows<TechnicalRisk>(data, ["risk", "risks"], "riskId", "riskTitle");
  const hasCollection = (keys: string[]) => keys.some(key => Array.isArray(data?.[key]));
  const engagementsKnown = hasCollection(["engagement_log", "engagement_logs", "engagements"]) && engagements.every(item => typeof item.engagementDate === "string" && item.engagementDate.length > 0);
  const tasksKnown = hasCollection(["task_item", "task_items", "tasks"]) && tasks.every(item => typeof item.dueDate === "string" && Number.isFinite(Date.parse(item.dueDate)));
  const overdueKnown = hasCollection(["task_item", "task_items", "tasks"]) && tasks.every(item => typeof item.status === "string" && item.status.length > 0);
  const risksKnown = hasCollection(["risk", "risks"]) && risks.every(item => typeof item.riskLevel === "string" && item.riskLevel.length > 0);
  const renewalsKnown = accounts.length > 0 && hasCollection(["account_master", "account_masters", "accounts"]) && accounts.every(item => Number.isFinite(item.daysToRenewal));
  const href = (view: string) => customerSuccessViewHref(view, search);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--iw-success)]" />
      </div>
    );
  }

  if (!accounts.length && !tasks.length && !engagements.length && !risks.length) {
    const reviewingHost = search.get("stage") === "host-discovery";
    const home = new URLSearchParams(search.toString());
    home.delete("stage");
    const discovery = new URLSearchParams(search.toString());
    discovery.set("stage", "host-discovery");
    const homeHref = `/workspace/work/account-success/dashboard${home.size ? `?${home}` : ""}`;
    const discoveryHref = `/workspace/work/account-success/dashboard?${discovery}`;
    return <section className={`p-4 sm:p-6 ${className ?? ""}`} data-testid="account-success-dashboard">
      <div className="rounded-xl border border-dashed border-border bg-card p-6 sm:p-8">
        <h2 className="text-xl font-semibold">{reviewingHost ? HOST_DISCOVERY_PROMPT.title : EMPTY_ACCOUNT_SUCCESS_HOME.title}</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{reviewingHost ? HOST_DISCOVERY_PROMPT.body : EMPTY_ACCOUNT_SUCCESS_HOME.body}</p>
        <Link href={reviewingHost ? homeHref : discoveryHref} className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">{reviewingHost ? "Back to Account Success" : "Review host connections"}</Link>
        {reviewingHost ? <p className="mt-4 text-xs text-muted-foreground">The active host has not reported tools. Nothing is connected until you review and consent.</p> : null}
      </div>
    </section>;
  }

  const healthy = accounts.filter((a) => a.healthScore >= 80);
  const atRisk = accounts.filter((a) => a.healthScore >= 60 && a.healthScore < 80);
  const critical = accounts.filter((a) => a.healthScore < 60);
  const renewingSoon = accounts.filter(
    (a) => Number.isFinite(a.daysToRenewal) && a.daysToRenewal >= 0 && a.daysToRenewal <= 60
  );
  const scoredAccounts = accounts.filter((account) => Number.isFinite(account.healthScore));
  const totalARR = suppliedNumber(data, ["totalARR", "total_arr", "arr"]);
  const avgHealth = suppliedNumber(data, [
    "averageHealth",
    "avgHealth",
    "average_health",
    "healthScore",
  ]);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEngagements = engagements.filter((e) => (e.engagementDate || "").startsWith(todayStr));
  // Overdue and due-today tasks
  const overdueTasks = tasks.filter((t) => t.status === "Overdue");
  const todayTasks = tasks.filter((t) => {
    const dueDays = getDaysUntilDue(t.dueDate);
    return dueDays === 0 || dueDays === 1;
  });
  // High-priority risks
  const criticalRisks = risks.filter((r) => r.riskLevel === "Critical" || r.riskLevel === "High");

  const healthDistribution = [
    {
      range: "90-100",
      count: accounts.filter((a) => a.healthScore >= 90).length,
      fill: "var(--iw-success)",
    },
    {
      range: "70-89",
      count: accounts.filter((a) => a.healthScore >= 70 && a.healthScore < 90).length,
      fill: "var(--iw-forest-mid)",
    },
    {
      range: "50-69",
      count: accounts.filter((a) => a.healthScore >= 50 && a.healthScore < 70).length,
      fill: "var(--iw-warning)",
    },
    {
      range: "0-49",
      count: accounts.filter((a) => a.healthScore < 50).length,
      fill: "var(--iw-danger)",
    },
  ];

  const now = new Date();
  const healthTrend = Array.isArray(data?.healthTrend) ? data.healthTrend : [];

  const pieData = [
    { name: "Healthy", value: healthy.length, color: "var(--iw-success)" },
    { name: "At Risk", value: atRisk.length, color: "var(--iw-warning)" },
    { name: "Critical", value: critical.length, color: "var(--iw-danger)" },
  ];

  return (
    <div
      className={`p-4 sm:p-6 space-y-6 overflow-y-auto h-full ${className ?? ""}`}
      data-testid="account-success-dashboard"
      data-recovered-from="2d99d9858"
    >
      {/* Today Summary */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-[var(--iw-success)]" />
          <h3 className="text-sm" style={{ fontWeight: 600 }}>
            Today —{" "}
            {now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <TodayCard
            icon={<Calendar className="w-4 h-4" />}
            label="Engagements"
            value={engagementsKnown ? `${todayEngagements.length}` : "—"}
            sub={
              !engagementsKnown ? "Engagement data unavailable" : todayEngagements.length > 0 ? todayEngagements[0].engagementType : "No engagements"
            }
            color="var(--iw-forest-mid)"
          />
          <TodayCard
            icon={<CheckCircle className="w-4 h-4" />}
            label="Tasks Due"
            value={tasksKnown ? `${todayTasks.length}` : "—"}
            sub={overdueKnown ? `${overdueTasks.length} overdue` : "Task data unavailable"}
            color={overdueTasks.length > 0 ? "var(--iw-danger)" : "var(--iw-success)"}
          />
          <TodayCard
            icon={<AlertTriangle className="w-4 h-4" />}
            label="Risk Alerts"
            value={risksKnown ? `${criticalRisks.length}` : "—"}
            sub={risksKnown ? "Needs attention" : "Risk data unavailable"}
            color="var(--iw-danger)"
          />
          <TodayCard
            icon={<RefreshCw className="w-4 h-4" />}
            label="Renewals (30d)"
            value={renewalsKnown ? `${accounts.filter((a) => a.daysToRenewal >= 0 && a.daysToRenewal <= 30).length}` : "—"}
            sub={renewalsKnown ? "Renewals in the current scope" : "Renewal data unavailable"}
            color="var(--iw-warning)"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { label: "View activities", icon: <Plus className="w-3.5 h-3.5" />, path: "touchpoints" },
          {
            label: "View meetings",
            icon: <Calendar className="w-3.5 h-3.5" />,
            path: "meetings",
          },
          { label: "View tasks", icon: <CheckCircle className="w-3.5 h-3.5" />, path: "tasks" },
          { label: "View accounts", icon: <Users className="w-3.5 h-3.5" />, path: "accounts" },
          { label: "View Reports", icon: <Target className="w-3.5 h-3.5" />, path: "analytics" },
        ].map((a) => (
          <button
            key={a.label}
            onClick={() => router.push(href(a.path))}
            className="flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors whitespace-nowrap"
            style={{ fontWeight: 500 }}
          >
            {a.icon} {a.label}
          </button>
        ))}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI
          title="Avg. Health Score"
          value={avgHealth === null ? "—" : `${avgHealth}`}
          subtitle={`${scoredAccounts.length} of ${accounts.length} accounts have a health score`}
          icon={<HeartPulse className="w-4 h-4" />}
          color="var(--iw-success)"
        />
        <KPI
          title="Total ARR"
          value={totalARR === null ? "—" : formatCurrency(totalARR)}
          subtitle={`${accounts.length} accounts`}
          icon={<TrendingUp className="w-4 h-4" />}
          color="var(--iw-forest-mid)"
        />
        <KPI
          title="Renewals (60d)"
          value={renewalsKnown ? `${renewingSoon.length}` : "—"}
          subtitle={renewalsKnown ? "Renewals in the current scope" : "Renewal data unavailable"}
          icon={<RefreshCw className="w-4 h-4" />}
          color="var(--iw-warning)"
        />
        <KPI
          title="At-Risk Accounts"
          value={scoredAccounts.length === 0 ? "—" : `${atRisk.length + critical.length}`}
          subtitle={`${critical.length} critical, ${atRisk.length} at-risk`}
          icon={<AlertTriangle className="w-4 h-4" />}
          color="var(--iw-danger)"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Distribution */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm mb-4" style={{ fontWeight: 600 }}>
            Health Distribution
          </h3>
          <div className="h-[180px]">
            {scoredAccounts.length === 0 ? <p className="py-8 text-sm text-muted-foreground">Account health scores are not available yet.</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={36}>
                  {healthDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Health Trend */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm mb-1" style={{ fontWeight: 600 }}>
            Health Trend
          </h3>
          <p className="text-[10px] text-muted-foreground mb-3">
            Only source-provided health snapshots appear here.
          </p>
          <div className="h-[180px]">
            {healthTrend.length === 0 ? (
              <p className="py-8 text-sm text-muted-foreground">
                Health history unavailable for this scope.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={healthTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <YAxis
                    domain={[60, 100]}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="var(--iw-success)"
                    fill="var(--iw-success)"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Portfolio Breakdown */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm mb-4" style={{ fontWeight: 600 }}>
            Portfolio Breakdown
          </h3>
          <div className="h-[140px] flex items-center justify-center">
            {scoredAccounts.length === 0 ? <p className="text-sm text-muted-foreground">Account health scores are not available yet.</p> : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  dataKey="value"
                  paddingAngle={4}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            )}
          </div>
          {scoredAccounts.length > 0 && <div className="flex justify-center gap-4 mt-2">
            {pieData.map((p) => (
              <span
                key={p.name}
                className="flex items-center gap-1.5 text-[10px] text-muted-foreground"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                {p.name} ({p.value})
              </span>
            ))}
          </div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account Health Overview */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm" style={{ fontWeight: 600 }}>
              Top Accounts by ARR
            </h3>
            <span className="text-[10px] text-muted-foreground">{accounts.length} accounts</span>
          </div>
          <div className="space-y-1.5">
            {[...accounts]
              .sort((a, b) => b.arr - a.arr)
              .slice(0, 6)
              .map((acc) => (
                <div
                  key={acc.accountId}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
                >
                  <span className="text-base">{getIndustryIcon(acc.industryVertical)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate" style={{ fontWeight: 500 }}>
                      {acc.accountName}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {acc.contractType} · {acc.industryVertical}
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <span className="text-xs" style={{ fontWeight: 600 }}>
                      {Number.isFinite(acc.arr) ? formatCurrency(acc.arr) : "—"}
                    </span>
                    <span
                      className={`block text-[10px] ${!Number.isFinite(acc.healthScoreChange) ? "text-muted-foreground" : acc.healthScoreChange >= 0 ? "text-[var(--iw-success)]" : "text-[var(--iw-danger)]"}`}
                    >
                      {Number.isFinite(acc.healthScoreChange)
                        ? `${acc.healthScoreChange >= 0 ? "+" : ""}${acc.healthScoreChange} pts`
                        : "—"}
                    </span>
                  </div>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[10px]"
                    style={{
                      backgroundColor: Number.isFinite(acc.healthScore)
                        ? healthColor(acc.healthScore)
                        : "var(--iw-text-muted)",
                      fontWeight: 700,
                    }}
                  >
                    {Number.isFinite(acc.healthScore) ? acc.healthScore : "—"}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Activity Feed + Risk Alerts */}
        <div className="space-y-6">
          {/* Risk Alerts from Risk Register */}
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm" style={{ fontWeight: 600 }}>
                Active Risk Alerts
              </h3>
              <AlertTriangle className="w-4 h-4 text-[var(--iw-danger)]" />
            </div>
            <div className="space-y-2">
              {criticalRisks.length === 0 && <p className="text-sm text-muted-foreground">{risksKnown ? "No high-priority risks in the available records." : "Risk information is not available yet."}</p>}
              {risks
                .filter((r) => r.riskLevel === "Critical" || r.riskLevel === "High")
                .slice(0, 4)
                .map((risk) => {
                  const severity = risk.riskLevel === "Critical" ? "high" : "medium";
                  return (
                    <div
                      key={risk.riskId}
                      className="p-3 rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                      style={{
                        backgroundColor:
                          severity === "high" ? "rgba(244,67,54,0.05)" : "rgba(255,152,0,0.05)",
                        border: `1px solid ${severity === "high" ? "rgba(244,67,54,0.15)" : "rgba(255,152,0,0.15)"}`,
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded uppercase"
                          style={{
                            backgroundColor:
                              severity === "high" ? "rgba(244,67,54,0.15)" : "rgba(255,152,0,0.15)",
                            color: severity === "high" ? "var(--iw-danger)" : "var(--iw-warning)",
                            fontWeight: 700,
                          }}
                        >
                          {risk.riskLevel}
                        </span>
                        <span className="text-xs" style={{ fontWeight: 500 }}>
                          {getAccountName(risk.account)}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-1">
                        {risk.riskTitle}
                      </p>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Upcoming Renewals */}
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm" style={{ fontWeight: 600 }}>
                Upcoming Renewals
              </h3>
              <span className="text-[10px] text-muted-foreground">
                {renewingSoon.length} within 60 days
              </span>
            </div>
            <div className="space-y-1.5">
              {[...accounts]
                .sort((a, b) => a.daysToRenewal - b.daysToRenewal)
                .slice(0, 5)
                .map((acc) => (
                  <div
                    key={acc.accountId}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
                  >
                    <span className="text-base">{getIndustryIcon(acc.industryVertical)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm truncate" style={{ fontWeight: 500 }}>
                        {acc.accountName}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {Number.isFinite(acc.arr) ? formatCurrency(acc.arr) : "—"} ARR
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${acc.daysToRenewal <= 30 ? "bg-[var(--iw-danger)]/10 text-[var(--iw-danger)]" : acc.daysToRenewal <= 60 ? "bg-[var(--iw-warning)]/10 text-[var(--iw-warning)]" : "bg-secondary text-muted-foreground"}`}
                      style={{ fontWeight: 600 }}
                    >
                      {acc.daysToRenewal}d
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPI({
  title,
  value,
  subtitle,
  icon,
  color,
  trend,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">{title}</span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`, color }}
        >
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-2 mb-0.5">
        <div className="text-2xl" style={{ fontWeight: 700, color }}>
          {value}
        </div>
        {trend !== undefined && (
          <span
            className={`text-[11px] flex items-center gap-0.5 mb-1 ${trend >= 0 ? "text-[var(--iw-success)]" : "text-[var(--iw-danger)]"}`}
            style={{ fontWeight: 500 }}
          >
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend >= 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
      <div className="text-[11px] text-muted-foreground">{subtitle}</div>
    </div>
  );
}

function TodayCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`, color }}
      >
        {icon}
      </div>
      <div>
        <p className="text-lg" style={{ fontWeight: 700 }}>
          {value}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {label} · {sub}
        </p>
      </div>
    </div>
  );
}

export default AccountSuccessDashboard;
