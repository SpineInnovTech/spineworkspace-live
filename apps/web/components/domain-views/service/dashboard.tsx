"use client";
import { sourceMeasurement, measurement } from "../dashboard-measurements";

/**
 * Service Dashboard — Open tickets, response time, CSAT, first contact resolution
 * Data from Spine Service projection.
 */
import {
  Ticket,
  Clock,
  Heart,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useHydrateProjection } from "@/lib/hooks/use-hydrate-projection";

export function ServiceDashboard() {
  const { data: projection, loading } = useHydrateProjection<any>("service");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const _tickets = projection?.tickets || [];

  const openTickets = sourceMeasurement(projection, "openTickets");
  const avgResponseTime = sourceMeasurement(projection, "avgResponseTime");
  const csatScore = sourceMeasurement(projection, "csatScore");
  const fcrRate = sourceMeasurement(projection, "firstContactResolution");

  // Daily ticket volume — from projection or empty
  const dailyVolume = projection?.dailyVolume || [];

  // Response time trend — from projection or empty
  const responseTrend = projection?.responseTrend || [];

  // Ticket status breakdown — from projection or empty
  const statusBreakdown = projection?.statusBreakdown || [];

  return (
    <div className="p-4 sm:p-6 space-y-6 overflow-y-auto h-full">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI
          title="Open Tickets"
          value={measurement(openTickets)}
          change=""
          positive={openTickets !== null && openTickets < 30}
          icon={<Ticket className="w-4 h-4" />}
          color="var(--iw-forest-mid)"
        />
        <KPI
          title="Avg Response Time"
          value={measurement(avgResponseTime, "m")}
          change=""
          positive
          icon={<Clock className="w-4 h-4" />}
          color="var(--iw-success)"
        />
        <KPI
          title="CSAT Score"
          value={measurement(csatScore, "%")}
          change=""
          positive
          icon={<Heart className="w-4 h-4" />}
          color="var(--iw-pink)"
        />
        <KPI
          title="First Contact Resolution"
          value={measurement(fcrRate, "%")}
          change=""
          positive
          icon={<CheckCircle className="w-4 h-4" />}
          color="var(--iw-teal)"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Ticket Volume */}
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-4">
          <h3 className="mb-4">Daily Ticket Volume</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="opened"
                  fill="var(--iw-forest-mid)"
                  radius={[4, 4, 0, 0]}
                  name="Opened"
                />
                <Bar
                  dataKey="closed"
                  fill="var(--iw-success)"
                  radius={[4, 4, 0, 0]}
                  name="Closed"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ticket Status */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="mb-4">Ticket Status</h3>
          <div className="space-y-3">
            {statusBreakdown.map((stat: any) => {
              const total = statusBreakdown.reduce((s: any, st: any) => s + st.count, 0);
              const pct = total > 0 ? Math.round((stat.count / total) * 100) : 0;
              return (
                <div key={stat.status}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span style={{ fontWeight: 500 }}>{stat.status}</span>
                    <span className="text-muted-foreground">
                      {stat.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-secondary relative">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: stat.fill }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Response Time Trend */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="mb-4">Response Time Trend</h3>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={responseTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickFormatter={(v) => `${v}m`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(val: number) => `${val}m`}
              />
              <Area
                type="monotone"
                dataKey="avgTime"
                stroke="var(--iw-success)"
                fill="var(--iw-success)"
                fillOpacity={0.1}
              />
            </AreaChart>
          </ResponsiveContainer>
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
  positive?: boolean;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-1">{title}</p>
          <p className="text-xl" style={{ fontWeight: 700, color }}>
            {value}
          </p>
          <div className="flex items-center gap-1 mt-2">
            {positive ? (
              <ArrowUpRight className="w-3 h-3 text-[var(--iw-success)]" />
            ) : (
              <ArrowDownRight className="w-3 h-3 text-[var(--iw-danger)]" />
            )}
            <p className="text-xs text-muted-foreground">{change}</p>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-secondary" style={{ color }}>
          {icon}
        </div>
      </div>
    </div>
  );
}
