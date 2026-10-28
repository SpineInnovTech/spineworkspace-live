"use client";
import { sourceMeasurement, measurement, currencyMeasurement } from "../dashboard-measurements";

/**
 * RevOps Dashboard — Revenue intelligence: pipeline, forecast, quota, waterfall
 * Data from Spine Sales projection.
 */
import {
  DollarSign,
  TrendingUp,
  Target,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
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
  Cell,
} from "recharts";
import { useHydrateProjection } from "@/lib/hooks/use-hydrate-projection";

export function RevOpsDashboard() {
  const { data: projection, loading } = useHydrateProjection<any>("revops");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const pipelineByStage = projection?.pipelineByStage || [];
  const leaderboard = projection?.leaderboard || [];
  const deals = projection?.deals || [];

  const quotaAttainment = sourceMeasurement(projection, "quotaAttainment", "quota_attainment");
  const forecastAttainment = sourceMeasurement(
    projection,
    "forecastAttainment",
    "forecast_attainment"
  );

  // Revenue waterfall — from projection or empty
  const waterfall = projection?.waterfall || [];

  const stageColors = [
    "var(--iw-success)",
    "var(--iw-primary)",
    "var(--iw-primary)",
    "var(--iw-primary)",
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI
          title="Total Pipeline"
          value={currencyMeasurement(sourceMeasurement(projection, "pipelineValue"))}
          change={`${pipelineByStage.length} stages`}
          positive
          icon={<DollarSign className="w-4 h-4" />}
          color="var(--iw-forest-bright)"
        />
        <KPI
          title="Weighted Forecast"
          value={currencyMeasurement(sourceMeasurement(projection, "forecastQ1"))}
          change={forecastAttainment === null ? "" : `${forecastAttainment}% of quota`}
          positive={forecastAttainment !== null && forecastAttainment >= 80}
          icon={<TrendingUp className="w-4 h-4" />}
          color="var(--iw-success)"
        />
        <KPI
          title="Quota Attainment"
          value={measurement(quotaAttainment, "%")}
          change={
            sourceMeasurement(projection, "closedWonQ1") === null
              ? ""
              : `${currencyMeasurement(sourceMeasurement(projection, "closedWonQ1"))} closed`
          }
          positive={quotaAttainment !== null && quotaAttainment >= 50}
          icon={<Target className="w-4 h-4" />}
          color="var(--iw-gold)"
        />
        <KPI
          title="Win Rate"
          value={measurement(sourceMeasurement(projection, "winRate"), "%")}
          change=""
          positive
          icon={<Activity className="w-4 h-4" />}
          color="var(--iw-warning)"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Waterfall */}
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-4">
          <h3 className="mb-4">Revenue Waterfall</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterfall}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(val: number) => `$${(Math.abs(val) / 1000).toFixed(0)}K`}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                  {waterfall.map((entry: any, i: number) => (
                    <Cell
                      key={i}
                      fill={
                        entry.value >= 0
                          ? i === 0 || i === waterfall.length - 1
                            ? "var(--iw-forest-bright)"
                            : "var(--iw-success)"
                          : "var(--iw-danger)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline by Stage */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="mb-4">Pipeline by Stage</h3>
          <div className="space-y-3">
            {pipelineByStage.map((stage: any, i: number) => {
              const totalPipeline = pipelineByStage.every(
                (item: any) => typeof item.value === "number" && Number.isFinite(item.value)
              )
                ? pipelineByStage.reduce((sum: number, item: any) => sum + item.value, 0)
                : null;
              const pct =
                totalPipeline !== null && totalPipeline > 0 && Number.isFinite(stage.value)
                  ? Math.round((stage.value / totalPipeline) * 100)
                  : 0;
              return (
                <div key={stage.stage}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span style={{ fontWeight: 500 }}>{stage.stage}</span>
                    <span className="text-muted-foreground">
                      {currencyMeasurement(stage.value)} ({measurement(stage.count)})
                    </span>
                  </div>
                  <div className="w-full h-3 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition"
                      style={{
                        width: `${measurement(pct, "%")}`,
                        backgroundColor: stageColors[i] || "var(--muted-foreground)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {pipelineByStage.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Connect a CRM to see pipeline data
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quota Tracking */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="mb-4">Quota Tracking</h3>
          <div className="space-y-4">
            {leaderboard.map((rep: any, _i: number) => {
              const repQuota = typeof rep.quota === "number" ? rep.quota : null;
              const pct =
                repQuota !== null &&
                Number.isFinite(repQuota) &&
                repQuota > 0 &&
                typeof rep.revenue === "number" &&
                Number.isFinite(rep.revenue)
                  ? Math.round((rep.revenue / repQuota) * 100)
                  : null;
              return (
                <div key={rep.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full bg-[var(--iw-forest-bright)] flex items-center justify-center text-white text-[8px]"
                        style={{ fontWeight: 600 }}
                      >
                        {rep.initials}
                      </div>
                      <span style={{ fontWeight: 500 }}>{rep.name}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {currencyMeasurement(rep.revenue)} / {currencyMeasurement(repQuota)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition"
                      style={{
                        width: `${Math.min(100, pct ?? 0)}%`,
                        backgroundColor:
                          pct === null
                            ? "var(--muted-foreground)"
                            : pct >= 80
                              ? "var(--iw-success)"
                              : pct >= 50
                                ? "var(--iw-warning)"
                                : "var(--iw-danger)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Deals */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="mb-3">Top Open Deals</h3>
          <div className="space-y-2">
            {deals
              .filter((d: any) => !["closed-won", "closed-lost"].includes(d.stage))
              .sort((a: any, b: any) => b.amount - a.amount)
              .slice(0, 5)
              .map((deal: any) => (
                <div
                  key={deal.id}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-secondary/50 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--iw-forest-bright)]/10 flex items-center justify-center text-xs font-semibold text-[var(--iw-forest-bright)]">
                    {deal.owner?.initials || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate" style={{ fontWeight: 500 }}>
                      {deal.name}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {deal.accountName} · {deal.stage} · {measurement(deal.probability, "%")}
                    </div>
                  </div>
                  <span className="text-sm" style={{ fontWeight: 600 }}>
                    {currencyMeasurement(deal.amount)}
                  </span>
                </div>
              ))}
            {deals.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No deal data in SSOT</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KPI({
  title,
  value,
  change,
  positive,
  icon,
  color,
}: {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">{title}</span>
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center"
          style={{ backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`, color }}
        >
          {icon}
        </div>
      </div>
      <div className="text-2xl mb-0.5" style={{ fontWeight: 600, color }}>
        {value}
      </div>
      <div
        className={`text-[11px] flex items-center gap-0.5 ${positive ? "text-[var(--iw-success)]" : "text-[var(--iw-warning)]"}`}
      >
        {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        {change}
      </div>
    </div>
  );
}
