"use client";

import { useEffect, useState } from "react";
import { getEstateOverview, type EstateOverviewData } from "@/app/(workspace)/platform/console/_lib/estate-api";

function StatusBadge({ status }: { status: "excellent" | "good" | "fair" | "poor" | "critical" }) {
  const statusConfig = {
    excellent: {
      bg: "bg-[var(--iw-success-soft)]",
      text: "text-[var(--iw-success)]",
      dot: "bg-[var(--iw-success)]",
      label: "Operational",
    },
    good: {
      bg: "bg-[var(--iw-success-soft)]",
      text: "text-[var(--iw-success)]",
      dot: "bg-[var(--iw-success)]",
      label: "Active",
    },
    fair: {
      bg: "bg-[var(--iw-warning-soft)]",
      text: "text-[var(--iw-warning)]",
      dot: "bg-[var(--iw-warning)]",
      label: "Degraded",
    },
    poor: {
      bg: "bg-[var(--iw-warning-soft)]",
      text: "text-[var(--iw-warning)]",
      dot: "bg-[var(--iw-warning)]",
      label: "Warning",
    },
    critical: {
      bg: "bg-[var(--iw-danger-soft)]",
      text: "text-[var(--iw-danger)]",
      dot: "bg-[var(--iw-danger)]",
      label: "Critical",
    },
  };
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: "critical" | "warning" | "info" }) {
  const config = {
    critical: {
      bg: "bg-[var(--iw-danger-soft)]",
      text: "text-[var(--iw-danger)]",
      label: "🚨",
    },
    warning: {
      bg: "bg-[var(--iw-warning-soft)]",
      text: "text-[var(--iw-warning)]",
      label: "⚠️",
    },
    info: {
      bg: "bg-[var(--iw-info-soft)]",
      text: "text-[var(--iw-info)]",
      label: "ℹ️",
    },
  };
  const c = config[severity];
  return (
    <span className={`${c.bg} ${c.text} px-2 py-1 rounded text-xs font-semibold`}>{c.label}</span>
  );
}

export default function PlatformConsolePage() {
  const [data, setData] = useState<EstateOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEstateOverview()
      .then((overview) => {
        setData(overview);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : "Console service unavailable.");
        setLoading(false);
      });
  }, []);

  const refresh = () => {
    setLoading(true);
    setError(null);
    getEstateOverview().then((overview) => {
      setData(overview);
      setLoading(false);
    }).catch((cause: unknown) => {
      setData(null);
      setError(cause instanceof Error ? cause.message : "Console service unavailable.");
      setLoading(false);
    });
  };

  return (
    <div className="flex min-h-full bg-[var(--iw-bg-primary)]">
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          {error && <p role="alert" className="m-6 rounded border p-4">{error}</p>}
          <div className="page-container max-w-7xl">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                  Founder Command & Control
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Estate Overview & Health
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Live operational authority, platform metrics, and estate governance status
                </p>
              </div>
              <button
                onClick={refresh}
                disabled={loading}
                className="px-4 py-2 bg-[var(--iw-primary)] text-[var(--iw-primary-foreground)] rounded-lg font-semibold hover:bg-[var(--iw-primary-hover)] transition-colors disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {/* System Metrics Grid */}
            <div className="mt-8">
              <h2 className="section-title mb-4">Estate Status & Substrates</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data?.metrics.map((metric) => (
                  <div key={metric.label} className="card">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm text-[var(--iw-text-muted)]">{metric.label}</span>
                      <StatusBadge status={metric.status} />
                    </div>
                    <div className="text-2xl font-bold text-[var(--iw-text-primary)]">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alerts Section */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">Active Security & Operational Alerts</h2>
                <span className="text-xs text-[var(--iw-text-muted)] font-mono">
                  {data ? `${data.alerts.length} active` : "Unavailable"}
                </span>
              </div>
              <div className="space-y-2">
                {data?.alerts.length === 0 ? (
                  <div className="card text-center py-6 text-sm text-[var(--iw-text-muted)]">
                    No active security or operational alerts.
                  </div>
                ) : (
                  data?.alerts.map((alert) => (
                    <div key={alert.id} className="card flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <SeverityBadge severity={alert.severity} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-[var(--iw-text-primary)]">
                              {alert.title}
                            </h3>
                            <p className="text-sm text-[var(--iw-text-muted)] mt-1">
                              {alert.description}
                            </p>
                          </div>
                          <span className="text-xs text-[var(--iw-text-muted)] whitespace-nowrap">
                            {alert.triggeredAt}
                          </span>
                        </div>
                      </div>
                      <span className="flex-shrink-0 px-2 py-0.5 text-[10px] font-mono bg-[var(--iw-bg-sunken)] text-[var(--iw-text-secondary)] rounded">
                        {alert.service}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Recent Changes Section */}
            <div className="mt-8 pb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">Governed Estate Changes & Deploys</h2>
                <span className="text-xs text-[var(--iw-text-muted)]">
                  {data?.recentChanges ? `${data.recentChanges.length} returned` : "Unavailable"}
                </span>
              </div>
              <div className="space-y-2">
                {!data?.recentChanges ? (
                  <div className="card text-center py-6 text-sm text-[var(--iw-text-muted)]">
                    Governed change history is unavailable until its service integration is connected.
                  </div>
                ) : data.recentChanges.length === 0 ? (
                  <div className="card text-center py-6 text-sm text-[var(--iw-text-muted)]">
                    No recent governed changes or deploys recorded.
                  </div>
                ) : (
                  data.recentChanges.map((change) => (
                    <div key={change.id} className="card flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-lg">
                          {change.kind === "deploy"
                            ? "📦"
                            : change.kind === "config"
                              ? "📋"
                              : "🔒"}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-[var(--iw-text-primary)]">
                            {change.summary}
                          </h3>
                          <p className="text-xs text-[var(--iw-text-muted)] font-mono">
                            {change.actor} • {change.resource}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-[var(--iw-text-muted)] ml-4 whitespace-nowrap">
                        {change.timestamp}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
