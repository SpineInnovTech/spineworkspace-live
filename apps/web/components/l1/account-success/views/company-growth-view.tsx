/**
 * Company Growth & Operations View
 * Executive Lens 2: "How is MY company doing? Revenue, growth categories, team ops, market position."
 *
 * Aggregates: Account Master, People & Team, Tasks, Engagement Log, Risk Register,
 *             Initiatives, Insights, Capabilities, Platform Health
 */
import { useState, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Globe,
  Shield,
  Clock,
  CheckCircle, 
  ArrowUpRight, 
  BarChart3,  
  MessageSquare,
  Briefcase,
  Star,
  Building2,
  Minus} from "lucide-react";
import {
  formatCurrency, 
  getAccountName,
  type AccountMaster,
  type PeopleTeam,
  type TaskItem,
  type EngagementLog,
  type TechnicalRisk,
  type Initiative,
  type GeneratedInsight,
  type MuleSoftCapability,
  type PlatformHealthMetric,
  type ValueStream} from "../csm-intelligence-data";
import { useWorkspaceEntitiesBatch } from "@/hooks/use-workspace-entities";

// ─── Revenue & growth calculations ──────────────────────────────────────────

function useCompanyMetrics() {
  const { data: batch } = useWorkspaceEntitiesBatch([
    "account_master",
    "people_team",
    "task_item",
    "engagement_log",
    "risk",
    "initiative",
    "insight",
    "capability",
    "platform_health",
    "value_stream",
  ]);
  const accountMasterData = (batch.account_master ?? []) as AccountMaster[];
  const teamData = (batch.people_team ?? []) as PeopleTeam[];
  const taskManagerData = (batch.task_item ?? []) as TaskItem[];
  const engagementLogData = (batch.engagement_log ?? []) as EngagementLog[];
  const riskRegisterData = (batch.risk ?? []) as TechnicalRisk[];
  const initiativesData = (batch.initiative ?? []) as Initiative[];
  const generatedInsightsData = (batch.insight ?? []) as GeneratedInsight[];
  const capabilitiesData = (batch.capability ?? []) as MuleSoftCapability[];
  const platformHealthData = (batch.platform_health ?? []) as PlatformHealthMetric[];
  const valueStreamsData = (batch.value_stream ?? []) as ValueStream[];

  return useMemo(() => {
    const accounts = accountMasterData;
    const totalARR = accounts.reduce((s, a) => s + a.arr, 0);
    const totalACV = accounts.reduce((s, a) => s + a.acv, 0);
    const activeAccounts = accounts.filter((a) => a.accountStatus === "Active").length;
    const atRiskAccounts = accounts.filter((a) => a.accountStatus === "At Risk").length;
    const avgHealthScore =
      accounts.length > 0
        ? Math.round(accounts.reduce((s, a) => s + a.healthScore, 0) / accounts.length)
        : 0;

    // Segment by tier
    const byTier: Record<string, { count: number; arr: number; avgHealth: number }> = {};
    accounts.forEach((a) => {
      if (!byTier[a.contractType]) byTier[a.contractType] = { count: 0, arr: 0, avgHealth: 0 };
      byTier[a.contractType].count++;
      byTier[a.contractType].arr += a.arr;
      byTier[a.contractType].avgHealth += a.healthScore;
    });
    Object.values(byTier).forEach((t) => {
      t.avgHealth = Math.round(t.avgHealth / t.count);
    });

    // Segment by vertical
    const byVertical: Record<string, { count: number; arr: number; avgHealth: number }> = {};
    accounts.forEach((a) => {
      if (!byVertical[a.industryVertical])
        byVertical[a.industryVertical] = { count: 0, arr: 0, avgHealth: 0 };
      byVertical[a.industryVertical].count++;
      byVertical[a.industryVertical].arr += a.arr;
      byVertical[a.industryVertical].avgHealth += a.healthScore;
    });
    Object.values(byVertical).forEach((v) => {
      v.avgHealth = Math.round(v.avgHealth / v.count);
    });

    // Segment by geography
    const byGeo: Record<string, { count: number; arr: number }> = {};
    accounts.forEach((a) => {
      if (!byGeo[a.geography]) byGeo[a.geography] = { count: 0, arr: 0 };
      byGeo[a.geography].count++;
      byGeo[a.geography].arr += a.arr;
    });

    // Renewal pipeline
    const renewalsNext30 = accounts.filter((a) => a.daysToRenewal <= 30);
    const renewalsNext90 = accounts.filter((a) => a.daysToRenewal <= 90);
    const renewalARRNext30 = renewalsNext30.reduce((s, a) => s + a.arr, 0);
    const renewalARRNext90 = renewalsNext90.reduce((s, a) => s + a.arr, 0);
    const criticalRenewals = renewalsNext30.filter((a) => a.renewalRiskLevel === "Critical");

    // Tasks
    const totalTasks = taskManagerData.length;
    const overdueTasks = taskManagerData.filter((t) => t.status === "Overdue").length;
    const criticalTasks = taskManagerData.filter((t) => t.priority === "Critical").length;
    const completedTasks = taskManagerData.filter((t) => t.status === "Done").length;

    // Engagements
    const totalEngagements = engagementLogData.length;
    const avgSentiment =
      engagementLogData.length > 0
        ? engagementLogData.reduce((s, e) => {
            const scores: Record<string, number> = {
              "Very Positive": 5,
              Positive: 4,
              Neutral: 3,
              Negative: 2,
              Concerning: 1,
            };
            return s + (scores[e.sentiment] || 3);
          }, 0) / engagementLogData.length
        : 0;

    // Risks
    const openRisks = riskRegisterData.filter((r) => r.status !== "Resolved").length;
    const criticalRisks = riskRegisterData.filter((r) => r.riskLevel === "Critical").length;

    // Initiatives
    const totalInitiatives = initiativesData.length;
    const onTrackInit = initiativesData.filter((i) => i.status === "On Track").length;
    const blockedInit = initiativesData.filter((i) => i.status === "Blocked").length;
    const totalInvestment = initiativesData.reduce((s, i) => s + i.investmentAmountUsd, 0);
    const totalExpectedBenefit = initiativesData.reduce(
      (s, i) => s + i.expectedAnnualBenefitUsd,
      0
    );
    const totalRealizedBenefit = initiativesData.reduce(
      (s, i) => s + i.realizedAnnualBenefitUsd,
      0
    );

    // Insights
    const newInsights = generatedInsightsData.filter((i) => i.status === "New").length;
    const actionedInsights = generatedInsightsData.filter((i) => i.status === "Actioned").length;

    // Team
    const activeCSMs = teamData.filter(
      (t) => t.activeStatus === "Active" && t.accountCount > 0
    ).length;
    const avgAccPerCSM = Math.round(accounts.length / Math.max(activeCSMs, 1));
    const avgARRPerCSM = Math.round(totalARR / Math.max(activeCSMs, 1));

    // Value delivered
    const totalValueDelivered = valueStreamsData.reduce((s, v) => s + v.totalBusinessValueUsd, 0);

    return {
      totalARR,
      totalACV,
      activeAccounts,
      atRiskAccounts,
      avgHealthScore,
      byTier,
      byVertical,
      byGeo,
      renewalsNext30,
      renewalsNext90,
      renewalARRNext30,
      renewalARRNext90,
      criticalRenewals,
      totalTasks,
      overdueTasks,
      criticalTasks,
      completedTasks,
      totalEngagements,
      avgSentiment,
      openRisks,
      criticalRisks,
      totalInitiatives,
      onTrackInit,
      blockedInit,
      totalInvestment,
      totalExpectedBenefit,
      totalRealizedBenefit,
      newInsights,
      actionedInsights,
      activeCSMs,
      avgAccPerCSM,
      avgARRPerCSM,
      totalValueDelivered,
      accounts,
      taskManagerData,
      engagementLogData,
      riskRegisterData,
      initiativesData,
      generatedInsightsData,
      teamData,
      capabilitiesData,
      platformHealthData,
      valueStreamsData,
    };
  }, [
    accountMasterData,
    teamData,
    taskManagerData,
    engagementLogData,
    riskRegisterData,
    initiativesData,
    generatedInsightsData,
    capabilitiesData,
    platformHealthData,
    valueStreamsData,
  ]);
}

// ─── Color helpers ─────────────────────────────────────────────────────────

const tierColors: Record<string, string> = {
  Enterprise: "var(--iw-success)",
  Growth: "var(--iw-success)",
  Standard: "var(--iw-primary)",
};
const vertColors = ["var(--iw-success)", "var(--iw-primary)", "var(--iw-success)", "var(--iw-success)", "var(--iw-primary)", "var(--iw-danger)", "var(--iw-primary)"];

// ─── Component ─────────────────────────────────────────────────────────────

export function CompanyGrowthView() {
  const m = useCompanyMetrics();
  const [activeTab, setActiveTab] = useState<"overview" | "revenue" | "operations" | "team">(
    "overview"
  );

  const tabs = [
    { id: "overview" as const, label: "Overview", icon: <BarChart3 className="w-3.5 h-3.5" /> },
    {
      id: "revenue" as const,
      label: "Revenue & Clients",
      icon: <DollarSign className="w-3.5 h-3.5" />,
    },
    {
      id: "operations" as const,
      label: "Daily Operations",
      icon: <Clock className="w-3.5 h-3.5" />,
    },
    { id: "team" as const, label: "Team & Capacity", icon: <Users className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="h-full overflow-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl text-foreground flex items-center gap-2" style={{ fontWeight: 700 }}>
          <Building2 className="w-5 h-5 text-iw-forest-bright" /> Company Growth & Operations
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Revenue health, client portfolio, category growth, team productivity, and daily operations
          pulse
        </p>
      </div>

      {/* Tab Nav */}
      <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
              activeTab === t.id
                ? "bg-white border-[var(--iw-border)] shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            style={{ fontWeight: activeTab === t.id ? 600 : 400 }}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && <OverviewTab m={m} />}
      {activeTab === "revenue" && <RevenueTab m={m} />}
      {activeTab === "operations" && <OperationsTab m={m} />}
      {activeTab === "team" && <TeamTab m={m} />}
    </div>
  );
}

// ─── Overview Tab ──────────────────────────────────────────────────────────

function OverviewTab({ m }: { m: ReturnType<typeof useCompanyMetrics> }) {
  return (
    <div className="space-y-6">
      {/* Hero KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Total ARR",
            value: formatCurrency(m.totalARR),
            icon: <DollarSign className="w-4 h-4" />,
            color: "var(--iw-success)",
            sub: `${m.accounts.length} accounts`,
          },
          {
            label: "Avg Health",
            value: m.avgHealthScore.toString(),
            icon: <Star className="w-4 h-4" />,
            color: m.avgHealthScore >= 75 ? "var(--iw-success)" : "var(--iw-primary)",
            sub: `${m.atRiskAccounts} at risk`,
          },
          {
            label: "Value Delivered",
            value: formatCurrency(m.totalValueDelivered),
            icon: <TrendingUp className="w-4 h-4" />,
            color: "var(--iw-success)",
            sub: "To all clients",
          },
          {
            label: "ROI Realized",
            value: formatCurrency(m.totalRealizedBenefit),
            icon: <ArrowUpRight className="w-4 h-4" />,
            color: "var(--iw-primary)",
            sub: `of ${formatCurrency(m.totalExpectedBenefit)} expected`,
          },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              {k.icon}
              <span className="text-[10px] uppercase tracking-wider">{k.label}</span>
            </div>
            <p className="text-2xl" style={{ fontWeight: 700, color: k.color }}>
              {k.value}
            </p>
            <p className="text-[10px] text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Renewal Pipeline + Risk Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Renewal Pipeline */}
        <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
          <h3 className="text-sm text-foreground" style={{ fontWeight: 600 }}>
            Renewal Pipeline
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 rounded-lg bg-iw-red/5 border border-iw-red/20">
              <p className="text-lg" style={{ fontWeight: 700, color: "var(--iw-danger)" }}>
                {m.criticalRenewals.length}
              </p>
              <p className="text-[9px] text-muted-foreground uppercase">Critical</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-iw-gold/5 border border-iw-gold/20">
              <p className="text-lg" style={{ fontWeight: 700, color: "var(--iw-primary)" }}>
                {formatCurrency(m.renewalARRNext30)}
              </p>
              <p className="text-[9px] text-muted-foreground uppercase">ARR due 30d</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-iw-slate-mid/5 border border-iw-slate-mid/20">
              <p className="text-lg" style={{ fontWeight: 700, color: "var(--iw-success)" }}>
                {formatCurrency(m.renewalARRNext90)}
              </p>
              <p className="text-[9px] text-muted-foreground uppercase">ARR due 90d</p>
            </div>
          </div>
          {m.renewalsNext30.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-border">
              <p
                className="text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ fontWeight: 600 }}
              >
                Next 30 Days
              </p>
              {m.renewalsNext30.map((a) => (
                <div key={a.accountId} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        background:
                          a.renewalRiskLevel === "Critical"
                            ? "var(--iw-danger)"
                            : a.renewalRiskLevel === "Medium"
                              ? "var(--iw-primary)"
                              : "var(--iw-success)",
                      }}
                    />
                    <span style={{ fontWeight: 500 }}>{a.accountName}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span>{a.daysToRenewal}d</span>
                    <span style={{ fontWeight: 600 }}>{formatCurrency(a.arr)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Risk & Initiatives Summary */}
        <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
          <h3 className="text-sm text-foreground" style={{ fontWeight: 600 }}>
            Risk & Execution Posture
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <p
                className="text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ fontWeight: 600 }}
              >
                Risks
              </p>
              <div className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-iw-red/60" />
                <div>
                  <p className="text-lg" style={{ fontWeight: 700, color: "var(--iw-danger)" }}>
                    {m.criticalRisks}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Critical / {m.openRisks} open</p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <p
                className="text-[10px] uppercase tracking-wider text-muted-foreground"
                style={{ fontWeight: 600 }}
              >
                Initiatives
              </p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-8 h-8 text-iw-forest-bright/60" />
                <div>
                  <p className="text-lg" style={{ fontWeight: 700, color: "var(--iw-success)" }}>
                    {m.onTrackInit}/{m.totalInitiatives}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    On Track · {m.blockedInit} blocked
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="pt-2 border-t border-border">
            <p
              className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2"
              style={{ fontWeight: 600 }}
            >
              Investment vs Return
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-muted-foreground">Invested</span>
                  <span style={{ fontWeight: 600 }}>{formatCurrency(m.totalInvestment)}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-iw-slate-mid" style={{ width: "100%" }} />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-muted-foreground">Realized</span>
                  <span style={{ fontWeight: 600, color: "var(--iw-success)" }}>
                    {formatCurrency(m.totalRealizedBenefit)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-iw-forest-bright"
                    style={{
                      width: `${Math.round((m.totalRealizedBenefit / m.totalExpectedBenefit) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground pt-1">
            <Briefcase className="w-3.5 h-3.5" />
            <span>
              {m.newInsights} new AI insights · {m.actionedInsights} actioned
            </span>
          </div>
        </div>
      </div>

      {/* Category Growth */}
      <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
        <h3 className="text-sm text-foreground" style={{ fontWeight: 600 }}>
          Category & Vertical Growth
        </h3>
        <p className="text-[10px] text-muted-foreground">
          Which verticals and contract tiers are driving company growth?
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* By Vertical */}
          <div>
            <p
              className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2"
              style={{ fontWeight: 600 }}
            >
              By Industry Vertical
            </p>
            <div className="space-y-2">
              {Object.entries(m.byVertical)
                .sort(([, a], [, b]) => b.arr - a.arr)
                .map(([vert, data], i) => (
                  <div key={vert} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ background: vertColors[i % vertColors.length] }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span
                          className="text-xs text-foreground truncate"
                          style={{ fontWeight: 500 }}
                        >
                          {vert}
                        </span>
                        <span className="text-xs flex-shrink-0" style={{ fontWeight: 600 }}>
                          {formatCurrency(data.arr)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(data.arr / m.totalARR) * 100}%`,
                            background: vertColors[i % vertColors.length],
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
                        <span>
                          {data.count} account{data.count > 1 ? "s" : ""}
                        </span>
                        <span>Avg health: {data.avgHealth}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* By Tier */}
          <div>
            <p
              className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2"
              style={{ fontWeight: 600 }}
            >
              By Contract Tier
            </p>
            <div className="space-y-2">
              {Object.entries(m.byTier)
                .sort(([, a], [, b]) => b.arr - a.arr)
                .map(([tier, data]) => (
                  <div key={tier} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ background: tierColors[tier] || "var(--iw-text-secondary)" }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-foreground" style={{ fontWeight: 500 }}>
                          {tier}
                        </span>
                        <span className="text-xs" style={{ fontWeight: 600 }}>
                          {formatCurrency(data.arr)}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(data.arr / m.totalARR) * 100}%`,
                            background: tierColors[tier] || "var(--iw-text-secondary)",
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
                        <span>
                          {data.count} account{data.count > 1 ? "s" : ""} ·{" "}
                          {Math.round((data.arr / m.totalARR) * 100)}% of ARR
                        </span>
                        <span>Avg health: {data.avgHealth}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Geo Distribution */}
            <p
              className="text-[10px] uppercase tracking-wider text-muted-foreground mt-4 mb-2"
              style={{ fontWeight: 600 }}
            >
              By Geography
            </p>
            <div className="space-y-1.5">
              {Object.entries(m.byGeo)
                .sort(([, a], [, b]) => b.arr - a.arr)
                .map(([geo, data]) => (
                  <div key={geo} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3 h-3 text-muted-foreground" />
                      <span style={{ fontWeight: 500 }}>{geo}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>
                        {data.count} acct{data.count > 1 ? "s" : ""}
                      </span>
                      <span style={{ fontWeight: 600, color: "var(--iw-success)" }}>
                        {formatCurrency(data.arr)}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Revenue Tab ───────────────────────────────────────────────────────────

function RevenueTab({ m }: { m: ReturnType<typeof useCompanyMetrics> }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total ARR", value: formatCurrency(m.totalARR), color: "var(--iw-success)" },
          { label: "Total ACV", value: formatCurrency(m.totalACV), color: "var(--iw-primary)" },
          { label: "Active Accounts", value: m.activeAccounts.toString(), color: "var(--iw-success)" },
          { label: "At Risk", value: m.atRiskAccounts.toString(), color: "var(--iw-danger)" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.label}</p>
            <p className="text-xl mt-1" style={{ fontWeight: 700, color: k.color }}>
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Full Account Table */}
      <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                {[
                  "Account",
                  "Industry",
                  "Contract",
                  "ARR",
                  "ACV",
                  "Health",
                  "Trend",
                  "SP Rating",
                  "Renewal",
                  "Risk",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-3 py-2.5 text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap"
                    style={{ fontWeight: 600 }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.accounts
                .sort((a, b) => b.arr - a.arr)
                .map((a) => (
                  <tr
                    key={a.accountId}
                    className="border-b border-border/50 hover:bg-secondary/20 transition-colors"
                  >
                    <td className="px-3 py-2.5">
                      <span className="text-foreground" style={{ fontWeight: 600 }}>
                        {a.accountName}
                      </span>
                      <p className="text-[10px] text-muted-foreground">{a.country}</p>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">{a.industryVertical}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className="px-1.5 py-0.5 rounded text-[9px] text-white"
                        style={{
                          fontWeight: 600,
                          background: tierColors[a.contractType] || "var(--iw-text-secondary)",
                        }}
                      >
                        {a.contractType}
                      </span>
                    </td>
                    <td className="px-3 py-2.5" style={{ fontWeight: 600 }}>
                      {formatCurrency(a.arr)}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">{formatCurrency(a.acv)}</td>
                    <td
                      className="px-3 py-2.5"
                      style={{
                        fontWeight: 700,
                        color:
                          a.healthScore >= 80
                            ? "var(--iw-success)"
                            : a.healthScore >= 60
                              ? "var(--iw-primary)"
                              : "var(--iw-danger)",
                      }}
                    >
                      {a.healthScore}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        {a.healthScoreTrend3M === "Improving" ? (
                          <TrendingUp className="w-3 h-3 text-iw-forest-bright" />
                        ) : a.healthScoreTrend3M === "Declining" ? (
                          <TrendingDown className="w-3 h-3 text-iw-red" />
                        ) : (
                          <Minus className="w-3 h-3 text-muted-foreground" />
                        )}
                        <span
                          className="text-[10px]"
                          style={{
                            color:
                              a.healthScoreChange > 0
                                ? "var(--iw-success)"
                                : a.healthScoreChange < 0
                                  ? "var(--iw-danger)"
                                  : undefined,
                          }}
                        >
                          {a.healthScoreChange > 0 ? "+" : ""}
                          {a.healthScoreChange}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5" style={{ fontWeight: 600 }}>
                      {a.spRating}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        style={{
                          fontWeight: 600,
                          color:
                            a.daysToRenewal <= 30
                              ? "var(--iw-danger)"
                              : a.daysToRenewal <= 90
                                ? "var(--iw-primary)"
                                : "var(--iw-success)",
                        }}
                      >
                        {a.daysToRenewal}d
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded"
                        style={{
                          fontWeight: 600,
                          background:
                            a.renewalRiskLevel === "Critical"
                              ? "color-mix(in srgb, var(--iw-danger) 10%, transparent)"
                              : a.renewalRiskLevel === "Medium"
                                ? "color-mix(in srgb, var(--iw-warning) 10%, transparent)"
                                : "rgba(34,197,94,0.1)",
                          color:
                            a.renewalRiskLevel === "Critical"
                              ? "var(--iw-danger)"
                              : a.renewalRiskLevel === "Medium"
                                ? "var(--iw-primary)"
                                : "var(--iw-success)",
                        }}
                      >
                        {a.renewalRiskLevel}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded"
                        style={{
                          fontWeight: 600,
                          background:
                            a.accountStatus === "Active"
                              ? "rgba(34,197,94,0.1)"
                              : "color-mix(in srgb, var(--iw-danger) 10%, transparent)",
                          color: a.accountStatus === "Active" ? "var(--iw-success)" : "var(--iw-danger)",
                        }}
                      >
                        {a.accountStatus}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Operations Tab ────────────────────────────────────────────────────────

function OperationsTab({ m }: { m: ReturnType<typeof useCompanyMetrics> }) {
  return (
    <div className="space-y-4">
      {/* Ops KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Total Tasks",
            value: m.totalTasks.toString(),
            color: "var(--iw-success)",
            sub: `${m.completedTasks} done`,
          },
          {
            label: "Overdue",
            value: m.overdueTasks.toString(),
            color: "var(--iw-danger)",
            sub: `${m.criticalTasks} critical`,
          },
          {
            label: "Engagements",
            value: m.totalEngagements.toString(),
            color: "var(--iw-primary)",
            sub:
              m.totalEngagements > 0
                ? `Avg sentiment ${m.avgSentiment.toFixed(1)}/5`
                : "No engagements recorded",
          },
          {
            label: "Open Risks",
            value: m.openRisks.toString(),
            color: "var(--iw-primary)",
            sub: `${m.criticalRisks} critical`,
          },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.label}</p>
            <p className="text-xl mt-1" style={{ fontWeight: 700, color: k.color }}>
              {k.value}
            </p>
            <p className="text-[10px] text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Task Feed */}
        <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
          <h3 className="text-sm text-foreground" style={{ fontWeight: 600 }}>
            Active Task Stream
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {[...m.taskManagerData]
              .sort((a, b) => {
                const priorityOrder: Record<string, number> = {
                  Critical: 0,
                  High: 1,
                  Medium: 2,
                  Low: 3,
                };
                return (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3);
              })
              .map((t) => (
                <div
                  key={t.taskId}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-secondary/20 transition-colors"
                >
                  <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{
                      background:
                        t.status === "Overdue"
                          ? "var(--iw-danger)"
                          : t.status === "In Progress"
                            ? "var(--iw-success)"
                            : t.status === "Done"
                              ? "var(--iw-success)"
                              : "var(--iw-text-secondary)",
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground" style={{ fontWeight: 500 }}>
                      {t.taskName}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                      <span>{t.owner}</span>
                      <span>·</span>
                      <span>{getAccountName(t.account)}</span>
                      <span>·</span>
                      <span
                        style={{
                          color: t.status === "Overdue" ? "var(--iw-danger)" : undefined,
                          fontWeight: t.status === "Overdue" ? 600 : 400,
                        }}
                      >
                        {t.status}
                      </span>
                    </div>
                    <div className="flex gap-1 mt-1">
                      <span
                        className="text-[8px] px-1 py-0.5 rounded"
                        style={{
                          fontWeight: 600,
                          background:
                            t.priority === "Critical"
                              ? "color-mix(in srgb, var(--iw-danger) 10%, transparent)"
                              : t.priority === "High"
                                ? "color-mix(in srgb, var(--iw-warning) 10%, transparent)"
                                : "color-mix(in srgb, var(--iw-success) 10%, transparent)",
                          color:
                            t.priority === "Critical"
                              ? "var(--iw-danger)"
                              : t.priority === "High"
                                ? "var(--iw-primary)"
                                : "var(--iw-success)",
                        }}
                      >
                        {t.priority}
                      </span>
                      {t.linkedObjective && (
                        <span
                          className="text-[8px] px-1 py-0.5 rounded bg-iw-forest-bright/10 text-iw-forest-mid"
                          style={{ fontWeight: 500 }}
                        >
                          {t.linkedObjective}
                        </span>
                      )}
                      {t.linkedMetric && (
                        <span
                          className="text-[8px] px-1 py-0.5 rounded bg-iw-forest-bright/10 text-iw-forest-mid"
                          style={{ fontWeight: 500 }}
                        >
                          {t.linkedMetric}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">
                    {t.dueDate}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Engagement Feed */}
        <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
          <h3 className="text-sm text-foreground" style={{ fontWeight: 600 }}>
            Recent Engagements
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {[...m.engagementLogData]
              .sort((a, b) => b.engagementDate.localeCompare(a.engagementDate))
              .map((e) => {
                const sentimentColors: Record<string, string> = {
                  "Very Positive": "var(--iw-success)",
                  Positive: "var(--iw-success)",
                  Neutral: "var(--iw-text-secondary)",
                  Negative: "var(--iw-primary)",
                  Concerning: "var(--iw-danger)",
                };
                return (
                  <div
                    key={e.engagementId}
                    className="p-3 rounded-lg border border-border/50 hover:bg-secondary/20 transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs text-foreground" style={{ fontWeight: 600 }}>
                          {getAccountName(e.account)}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{e.engagementDate}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {e.engagementType} · {e.customerSeniority}
                    </p>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded"
                        style={{
                          fontWeight: 600,
                          background: `${sentimentColors[e.sentiment]}15`,
                          color: sentimentColors[e.sentiment],
                        }}
                      >
                        {e.sentiment}
                      </span>
                      <span className="text-[9px] text-muted-foreground">
                        Score: {e.relationshipDepthScore}/10
                      </span>
                      {e.linkedStrategicObjectives.map((s) => (
                        <span
                          key={s}
                          className="text-[8px] px-1 py-0.5 rounded bg-iw-forest-bright/10 text-iw-forest-mid"
                          style={{ fontWeight: 500 }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    {e.actionItems.length > 0 && (
                      <p className="text-[9px] text-muted-foreground italic">
                        {e.actionItems.length} action items · Next: {e.nextEngagementDate}
                      </p>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
        <h3 className="text-sm text-foreground" style={{ fontWeight: 600 }}>
          AI-Generated Insights
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {m.generatedInsightsData.map((ins) => {
            const statusColors: Record<string, string> = {
              New: "var(--iw-success)",
              Acknowledged: "var(--iw-primary)",
              Actioned: "var(--iw-success)",
              Dismissed: "var(--iw-text-secondary)",
            };
            return (
              <div
                key={ins.insightId}
                className="p-3 rounded-lg border border-border/50 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px]" style={{ fontWeight: 600 }}>
                    {getAccountName(ins.account)}
                  </span>
                  <span
                    className="text-[9px] px-1.5 py-0.5 rounded"
                    style={{
                      fontWeight: 600,
                      background: `${statusColors[ins.status]}15`,
                      color: statusColors[ins.status],
                    }}
                  >
                    {ins.status}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground line-clamp-2">{ins.insightText}</p>
                <div className="flex gap-1 flex-wrap">
                  {ins.linkedObjective && (
                    <span
                      className="text-[8px] px-1 py-0.5 rounded bg-iw-forest-bright/10 text-iw-forest-mid"
                      style={{ fontWeight: 500 }}
                    >
                      {ins.linkedObjective}
                    </span>
                  )}
                  {ins.linkedMetric && (
                    <span
                      className="text-[8px] px-1 py-0.5 rounded bg-iw-forest-bright/10 text-iw-forest-mid"
                      style={{ fontWeight: 500 }}
                    >
                      {ins.linkedMetric}
                    </span>
                  )}
                  {ins.linkedRisk && (
                    <span
                      className="text-[8px] px-1 py-0.5 rounded bg-iw-red/10 text-iw-red"
                      style={{ fontWeight: 500 }}
                    >
                      {ins.linkedRisk}
                    </span>
                  )}
                  {ins.linkedInitiative && (
                    <span
                      className="text-[8px] px-1 py-0.5 rounded bg-iw-gold/10 text-iw-gold"
                      style={{ fontWeight: 500 }}
                    >
                      {ins.linkedInitiative}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Team Tab ──────────────────────────────────────────────────────────────

function TeamTab({ m }: { m: ReturnType<typeof useCompanyMetrics> }) {
  // CSM workload analysis
  const csmWorkload = useMemo(() => {
    return m.teamData
      .filter((t: any) => t.activeStatus === "Active" && t.accountCount > 0)
      .map((csm: any) => {
        const tasks = m.taskManagerData.filter((t: any) => t.owner === csm.fullName);
        const overdue = tasks.filter((t: any) => t.status === "Overdue").length;
        const engagements = m.engagementLogData.filter((e: any) =>
          e.attendeesMuleSoft.includes(csm.fullName)
        );
        const risks = m.riskRegisterData.filter((r: any) => r.mitigationOwner === csm.fullName);
        return {
          ...csm,
          taskCount: tasks.length,
          overdueCount: overdue,
          engagementCount: engagements.length,
          riskCount: risks.length,
          workloadScore: tasks.length * 10 + overdue * 20 + risks.length * 15,
        };
      })
      .sort((a, b) => b.workloadScore - a.workloadScore);
  }, [m]);

  return (
    <div className="space-y-4">
      {/* Team KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Active CSMs", value: m.activeCSMs.toString(), color: "var(--iw-success)" },
          { label: "Avg Accounts/CSM", value: m.avgAccPerCSM.toString(), color: "var(--iw-primary)" },
          { label: "Avg ARR/CSM", value: formatCurrency(m.avgARRPerCSM), color: "var(--iw-success)" },
          {
            label: "Portfolio Health",
            value: m.avgHealthScore.toString(),
            color: m.avgHealthScore >= 75 ? "var(--iw-success)" : "var(--iw-primary)",
          },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.label}</p>
            <p className="text-xl mt-1" style={{ fontWeight: 700, color: k.color }}>
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* CSM Workload Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {csmWorkload.map((csm) => (
          <div key={csm.personId} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground" style={{ fontWeight: 600 }}>
                  {csm.fullName}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {csm.role} · {csm.region}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs" style={{ fontWeight: 600 }}>
                  {csm.accountCount} accounts
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {formatCurrency(csm.totalArrManaged)} ARR
                </p>
              </div>
            </div>

            {/* Workload bar */}
            <div>
              <div className="flex justify-between text-[9px] text-muted-foreground mb-1">
                <span>Workload Score</span>
                <span
                  style={{
                    fontWeight: 600,
                    color:
                      csm.workloadScore > 80
                        ? "var(--iw-danger)"
                        : csm.workloadScore > 50
                          ? "var(--iw-primary)"
                          : "var(--iw-success)",
                  }}
                >
                  {csm.workloadScore}
                </span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, csm.workloadScore)}%`,
                    background:
                      csm.workloadScore > 80
                        ? "var(--iw-danger)"
                        : csm.workloadScore > 50
                          ? "var(--iw-primary)"
                          : "var(--iw-success)",
                  }}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-2">
              <div className="text-center">
                <p className="text-sm" style={{ fontWeight: 700 }}>
                  {csm.taskCount}
                </p>
                <p className="text-[8px] text-muted-foreground uppercase">Tasks</p>
              </div>
              <div className="text-center">
                <p
                  className="text-sm"
                  style={{ fontWeight: 700, color: csm.overdueCount > 0 ? "var(--iw-danger)" : "var(--iw-success)" }}
                >
                  {csm.overdueCount}
                </p>
                <p className="text-[8px] text-muted-foreground uppercase">Overdue</p>
              </div>
              <div className="text-center">
                <p className="text-sm" style={{ fontWeight: 700 }}>
                  {csm.engagementCount}
                </p>
                <p className="text-[8px] text-muted-foreground uppercase">Meetings</p>
              </div>
              <div className="text-center">
                <p
                  className="text-sm"
                  style={{ fontWeight: 700, color: csm.riskCount > 0 ? "var(--iw-primary)" : "var(--iw-success)" }}
                >
                  {csm.riskCount}
                </p>
                <p className="text-[8px] text-muted-foreground uppercase">Risks</p>
              </div>
            </div>

            {/* Account health */}
            <div className="pt-2 border-t border-border">
              <p className="text-[9px] text-muted-foreground mb-1.5" style={{ fontWeight: 600 }}>
                Account Health
              </p>
              <div className="flex items-center gap-1.5 flex-wrap">
                {csm.accountsAssigned.map((accId: string) => {
                  const acc = m.accounts.find((a: any) => a.accountId === accId);
                  if (!acc) return null;
                  return (
                    <div
                      key={accId}
                      className="flex items-center gap-1 px-2 py-1 rounded-md border border-border/50 text-[10px]"
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          background:
                            acc.healthScore >= 80
                              ? "var(--iw-success)"
                              : acc.healthScore >= 60
                                ? "var(--iw-primary)"
                                : "var(--iw-danger)",
                        }}
                      />
                      <span style={{ fontWeight: 500 }}>{acc.accountName.split(" ")[0]}</span>
                      <span
                        style={{
                          fontWeight: 700,
                          color:
                            acc.healthScore >= 80
                              ? "var(--iw-success)"
                              : acc.healthScore >= 60
                                ? "var(--iw-primary)"
                                : "var(--iw-danger)",
                        }}
                      >
                        {acc.healthScore}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
