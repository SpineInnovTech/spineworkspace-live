"use client";

import { Panel, Badge, Progress, HealthBadge } from "@spineworkspace/design-system/primitives";

export interface AccountHealthShape {
  overall: number;
  trend: "up" | "down" | "stable";
  adoption: number;
  featureUsage: { used: number; total: number };
  lastActivity: string;
  thresholds: { critical: number; warning: number; healthy: number };
}

function trendMark(trend: AccountHealthShape["trend"]): string {
  if (trend === "up") return "↑";
  if (trend === "down") return "↓";
  return "→";
}

function healthStatus(score: number): "healthy" | "degraded" | "unknown" {
  if (score >= 80) return "healthy";
  if (score >= 60) return "degraded";
  return "unknown";
}

/** Health card for Account Success — pure presentational; data comes from the caller. */
export function AccountHealthCard({ health }: { health: AccountHealthShape }) {
  return (
    <Panel
      title="Account health"
      description={`${health.overall}/100 ${trendMark(health.trend)} · adoption ${health.adoption}%`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">Overall score</p>
            <p className="text-3xl font-semibold tabular-nums">{health.overall}/100</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Product adoption</p>
            <p className="text-3xl font-semibold tabular-nums">{health.adoption}%</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Feature usage</p>
            <p className="text-3xl font-semibold tabular-nums">
              {health.featureUsage.used}/{health.featureUsage.total}
            </p>
          </div>
        </div>

        <Progress value={health.overall} aria-label="Overall health score" />

        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Last activity</p>
            <p>{health.lastActivity}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Thresholds</p>
            <p>
              Critical ≤{health.thresholds.critical} · Warning ≤{health.thresholds.warning} · Healthy ≥
              {health.thresholds.healthy}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <HealthBadge status={healthStatus(health.overall)} />
          <Badge variant="info">Trend {health.trend}</Badge>
        </div>
      </div>
    </Panel>
  );
}
