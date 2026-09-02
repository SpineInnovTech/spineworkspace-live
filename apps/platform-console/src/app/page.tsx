"use client";

import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";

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

const SYSTEM_METRICS: SystemMetric[] = [
  { label: "API Availability", value: "99.98%", status: "excellent" },
  { label: "Connector Health", value: "2,847 / 2,851", status: "good" },
  { label: "Queue Backlog", value: "1.2s", status: "fair" },
  { label: "Error Rate", value: "0.02%", status: "excellent" },
  { label: "MCP Pool Utilization", value: "67%", status: "good" },
  { label: "Database Performance", value: "P95: 45ms", status: "excellent" },
];

const ALERTS: Alert[] = [
  {
    id: "1",
    severity: "critical",
    title: "Stripe connector degradation",
    message: "Connection health below threshold for 8 minutes",
    timestamp: "2 minutes ago",
  },
  {
    id: "2",
    severity: "warning",
    title: "High memory usage detected",
    message: "MCP pool memory usage at 85%",
    timestamp: "15 minutes ago",
  },
  {
    id: "3",
    severity: "info",
    title: "Scheduled maintenance completed",
    message: "Infrastructure update deployed successfully",
    timestamp: "1 hour ago",
  },
];

const RECENT_CHANGES: RecentChange[] = [
  {
    id: "1",
    type: "deployment",
    title: "Released v2.1.3 to Production",
    user: "platform-bot",
    timestamp: "2 hours ago",
  },
  {
    id: "2",
    type: "policy",
    title: "Updated rate limiting policy",
    user: "ops-team",
    timestamp: "4 hours ago",
  },
  {
    id: "3",
    type: "connector",
    title: "Activated Salesforce v2 adapter",
    user: "connector-admin",
    timestamp: "6 hours ago",
  },
];

function StatusBadge({ status }: { status: "excellent" | "good" | "fair" | "poor" | "critical" }) {
  // Semantic grammar (§3.1): healthy=green, degraded=amber, blocked=red — one green for excellent/good.
  const statusConfig = {
    excellent: {
      bg: "bg-[var(--iw-success-soft)]",
      text: "text-[var(--iw-success)]",
      dot: "bg-[var(--iw-success)]",
      label: "Excellent",
    },
    good: {
      bg: "bg-[var(--iw-success-soft)]",
      text: "text-[var(--iw-success)]",
      dot: "bg-[var(--iw-success)]",
      label: "Good",
    },
    fair: {
      bg: "bg-[var(--iw-warning-soft)]",
      text: "text-[var(--iw-warning)]",
      dot: "bg-[var(--iw-warning)]",
      label: "Fair",
    },
    poor: {
      bg: "bg-[var(--iw-warning-soft)]",
      text: "text-[var(--iw-warning)]",
      dot: "bg-[var(--iw-warning)]",
      label: "Poor",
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
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}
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
  return (
    <div className="flex h-screen bg-[var(--iw-bg-primary)]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="page-container max-w-7xl">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]">
                  Platform Operations
                </p>
                <h1 className="text-3xl font-bold text-[var(--iw-text-primary)] mt-2">
                  Platform Overview
                </h1>
                <p className="text-[var(--iw-text-muted)] mt-2">
                  Real-time operational status and key metrics
                </p>
              </div>
              <button className="px-4 py-2 bg-[var(--iw-primary)] text-[var(--iw-primary-foreground)] rounded-lg font-semibold hover:bg-[var(--iw-primary-hover)] transition-colors">
                Refresh
              </button>
            </div>

            {/* System Metrics Grid */}
            <div className="mt-8">
              <h2 className="section-title mb-4">System Health</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SYSTEM_METRICS.map((metric) => (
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
                <h2 className="section-title">Active Alerts</h2>
                <button className="text-sm text-[var(--iw-info)] hover:text-[var(--iw-primary)] transition-colors">
                  View All
                </button>
              </div>
              <div className="space-y-2">
                {ALERTS.map((alert) => (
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
                            {alert.message}
                          </p>
                        </div>
                        <span className="text-xs text-[var(--iw-text-muted)] whitespace-nowrap">
                          {alert.timestamp}
                        </span>
                      </div>
                    </div>
                    <button className="flex-shrink-0 px-3 py-1 text-xs border border-[var(--iw-border)] rounded hover:bg-[var(--iw-bg-hover)] transition-colors">
                      Review
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Changes Section */}
            <div className="mt-8 pb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="section-title">Recent Changes</h2>
                <button className="text-sm text-[var(--iw-info)] hover:text-[var(--iw-primary)] transition-colors">
                  View Audit Log
                </button>
              </div>
              <div className="space-y-2">
                {RECENT_CHANGES.map((change) => (
                  <div key={change.id} className="card flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-lg">
                        {change.type === "deployment"
                          ? "📦"
                          : change.type === "policy"
                            ? "📋"
                            : "🔗"}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[var(--iw-text-primary)]">
                          {change.title}
                        </h3>
                        <p className="text-xs text-[var(--iw-text-muted)]">{change.user}</p>
                      </div>
                    </div>
                    <span className="text-xs text-[var(--iw-text-muted)] ml-4 whitespace-nowrap">
                      {change.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
