"use client";

import { useEffect, useState } from "react";

interface SystemMetric {
  label: string;
  value: string;
  status: "excellent" | "good" | "fair" | "poor" | "critical";
}

interface Alert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  message: string;
  timestamp: string;
}

interface RecentChange {
  id: string;
  type: string;
  title: string;
  user: string;
  timestamp: string;
}

function StatusBadge({ status }: { status: "excellent" | "good" | "fair" | "poor" | "critical" }) {
  const statusConfig = {
    excellent: {
      bg: "bg-[var(--iw-status-success)]/10",
      text: "text-[var(--iw-status-success)]",
      label: "Excellent",
    },
    good: { bg: "bg-[#84cc16]/10", text: "text-[#84cc16]", label: "Good" },
    fair: {
      bg: "bg-[var(--iw-status-warning)]/10",
      text: "text-[var(--iw-status-warning)]",
      label: "Fair",
    },
    poor: { bg: "bg-[#f97316]/10", text: "text-[#f97316]", label: "Poor" },
    critical: {
      bg: "bg-[var(--iw-status-danger)]/10",
      text: "text-[var(--iw-status-danger)]",
      label: "Critical",
    },
  };
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${status === "excellent" ? "bg-[var(--iw-status-success)]" : status === "good" ? "bg-[#84cc16]" : status === "fair" ? "bg-[var(--iw-status-warning)]" : status === "poor" ? "bg-[#f97316]" : "bg-[var(--iw-status-danger)]"}`}
      />
      {config.label}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: "critical" | "warning" | "info" }) {
  const config = {
    critical: {
      bg: "bg-[var(--iw-status-danger)]/10",
      text: "text-[var(--iw-status-danger)]",
      label: "critical",
    },
    warning: {
      bg: "bg-[var(--iw-status-warning)]/10",
      text: "text-[var(--iw-status-warning)]",
      label: "warning",
    },
    info: {
      bg: "bg-[var(--iw-status-info)]/10",
      text: "text-[var(--iw-status-info)]",
      label: "info",
    },
  };
  const c = config[severity];
  return (
    <span className={`${c.bg} ${c.text} px-2 py-1 rounded text-xs font-semibold uppercase`}>
      {c.label}
    </span>
  );
}

export default function PlatformConsolePage() {
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [changes, setChanges] = useState<RecentChange[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [healthRes, changesRes] = await Promise.all([
          fetch("/api/v1/console/health"),
          fetch("/api/v1/console/changes"),
        ]);

        if (healthRes.ok) {
          const healthData = await healthRes.json();
          setMetrics(healthData.metrics ?? []);
        }

        if (changesRes.ok) {
          const changesData = await changesRes.json();
          const activities = changesData.data ?? [];
          setChanges(
            activities.map((a: Record<string, string>) => ({
              id: a.id,
              type: a.type ?? "activity",
              title: a.title ?? a.description ?? "Activity",
              user: a.assignedTo ?? a.source ?? "system",
              timestamp: a.createdAt ?? "",
            }))
          );
          setAlerts(
            activities
              .filter((a: Record<string, string>) => a.priority === "high" || a.priority === "critical")
              .map((a: Record<string, string>) => ({
                id: a.id,
                severity: a.priority === "critical" ? "critical" : "warning" as const,
                title: a.title,
                message: a.description ?? "",
                timestamp: a.createdAt ?? "",
              }))
          );
        }
      } catch {
        // Gateway not reachable — empty state is shown
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="page-container max-w-7xl">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-text-accent)]">
            Platform Operations
          </p>
          <h1 className="text-3xl font-bold text-[var(--iw-text-strong)] mt-2">
            Platform Overview
          </h1>
          <p className="text-[var(--iw-text-muted)] mt-2">
            Real-time operational status and key metrics
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 text-sm text-[var(--iw-text-muted)]">Loading platform health...</div>
      ) : (
        <>
          {/* System Metrics Grid */}
          <div className="mt-8">
            <h2 className="section-title mb-4">System Health</h2>
            {metrics.length === 0 ? (
              <div className="card text-center text-sm text-[var(--iw-text-muted)] py-8">
                No health metrics available. Connect the Gateway to see live platform status.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {metrics.map((metric) => (
                  <div key={metric.label} className="card">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm text-[var(--iw-text-muted)]">{metric.label}</span>
                      <StatusBadge status={metric.status} />
                    </div>
                    <div className="text-2xl font-bold text-[var(--iw-text-strong)]">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Alerts Section */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Active Alerts</h2>
            </div>
            {alerts.length === 0 ? (
              <div className="card text-center text-sm text-[var(--iw-text-muted)] py-6">
                No active alerts.
              </div>
            ) : (
              <div className="space-y-2">
                {alerts.map((alert) => (
                  <div key={alert.id} className="card flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <SeverityBadge severity={alert.severity} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-[var(--iw-text-strong)]">
                            {alert.title}
                          </h3>
                          <p className="text-sm text-[var(--iw-text-muted)] mt-1">
                            {alert.message}
                          </p>
                        </div>
                        <span className="text-xs text-[var(--iw-text-faint)] whitespace-nowrap">
                          {alert.timestamp}
                        </span>
                      </div>
                    </div>
                    <button className="flex-shrink-0 px-3 py-1 text-xs border border-[var(--iw-border-subtle)] rounded hover:bg-[var(--iw-surface-subtle)] transition-colors">
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Changes Section */}
          <div className="mt-8 pb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Recent Changes</h2>
            </div>
            {changes.length === 0 ? (
              <div className="card text-center text-sm text-[var(--iw-text-muted)] py-6">
                No recent changes recorded.
              </div>
            ) : (
              <div className="space-y-2">
                {changes.map((change) => (
                  <div key={change.id} className="card flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[var(--iw-text-strong)]">
                          {change.title}
                        </h3>
                        <p className="text-xs text-[var(--iw-text-muted)]">
                          {change.user} &middot; {change.type}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-[var(--iw-text-faint)] ml-4 whitespace-nowrap">
                      {change.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
