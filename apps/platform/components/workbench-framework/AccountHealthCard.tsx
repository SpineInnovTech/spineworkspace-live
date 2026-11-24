"use client";

import { Panel, Badge, Progress } from "@spineworkspace/design-system/primitives";

export interface AccountHealthShape {
  overall: number;
  trend: "up" | "down" | "stable";
  adoption: number;
  featureUsage: { used: number; total: number };
  lastActivity: string;
  thresholds: { critical: number; warning: number; healthy: number };
}

export function AccountHealthCard({ health }: { health: AccountHealthShape }) {
  const getStatusColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getTrendIcon = (trend: "up" | "down" | "stable") => {
    if (trend === "up") return "↑";
    if (trend === "down") return "↓";
    return "→";
  };

  return (
    <Panel title="Account Health" description={`${health.overall}/100 ${getTrendIcon(health.trend)}`}>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Overall Score</p>
            <p className={`text-3xl font-bold ${getStatusColor(health.overall)}`}>
              {health.overall}/100
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Product Adoption</p>
            <p className="text-3xl font-bold">{health.adoption}%</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Feature Usage</p>
            <p className="text-3xl font-bold">{health.featureUsage.used}/{health.featureUsage.total}</p>
          </div>
        </div>

        <Progress value={health.overall} max={100} className="h-3" />

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Last Activity</p>
            <p>{health.lastActivity}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Thresholds</p>
            <p>Critical: {health.thresholds.critical} | Warning: {health.thresholds.warning} | Healthy: {health.thresholds.healthy}+</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={health.overall >= 80 ? "primary" : health.overall >= 60 ? "secondary" : "destructive"}>
            {health.overall >= 80 ? "Healthy" : health.overall >= 60 ? "At Risk" : "Critical"}
          </Badge>
          <Badge variant="outline">Trend: {health.trend}</Badge>
        </div>
      </div>
    );
}