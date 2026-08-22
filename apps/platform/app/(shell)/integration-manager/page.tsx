import Link from "next/link";
import { Wrench, Plus, Zap, Cpu, Network, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useConnectors } from "@/hooks/use-connectors";
import { connectors as staticConnectors } from "@/lib/data";

export const metadata = {
  title: "Integration Manager — IntegrateWise Platform",
};

// Type for connector with integration status
export interface IntegrationConnector {
  id: string;
  name: string;
  category: string;
  type: "managed" | "mcp" | "oauth" | "api_key" | "custom";
  state: "connected" | "available" | "degraded" | "unavailable";
  origin: "iw_direct" | "host_delegated" | "host_composed" | null;
  mcp: boolean;
  // Integration-specific fields
  integrationId?: string;
  connectionStatus: "connected" | "disconnected" | "pending" | "error";
  lastSyncedAt?: string;
  errorMessage?: string;
}

const stateColors = {
  connected: "text-success bg-success/10",
  available: "text-primary bg-primary/10",
  degraded: "text-warning bg-warning/10",
  unavailable: "text-muted-foreground bg-muted",
};

const connectionStatusColors = {
  connected: "text-success bg-success/10",
  disconnected: "text-muted-foreground bg-muted",
  pending: "text-primary bg-primary/10",
  error: "text-destructive bg-destructive/10",
};

export default function IntegrationManagerPage() {
  const { connectors, isLoading, error, total, connected, degraded, refetch } = useConnectors(
    staticConnectors as any
  );

  // For now, map connectors to integration status
  // In production, this would come from the Integration Manager service
  const integrationConnectors: IntegrationConnector[] = connectors.map((c) => ({
    ...c,
    connectionStatus: c.state === "connected" ? "connected" : "disconnected",
    lastSyncedAt: c.state === "connected" ? new Date().toISOString() : undefined,
  }));

  const pendingCount = integrationConnectors.filter(
    (c) => c.connectionStatus === "pending"
  ).length;
  const errorCount = integrationConnectors.filter(
    (c) => c.connectionStatus === "error"
  ).length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Integration Manager</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage connector integrations, OAuth flows, and connection lifecycle.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          {
            icon: Wrench,
            label: "Total",
            value: total,
            hint: "connectors available",
          },
          {
            icon: CheckCircle2,
            label: "Connected",
            value: connected,
            hint: "active integrations",
          },
          {
            icon: Clock,
            label: "Pending",
            value: pendingCount,
            hint: "awaiting setup",
          },
          {
            icon: XCircle,
            label: "Errors",
            value: errorCount,
            hint: "needs attention",
          },
        ].map(({ icon: Icon, label, value, hint }) => (
          <div
            key={label}
            className="flex flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3"
          >
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Icon className="size-3.5" />
              <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
            </div>
            <span className="text-xl font-semibold tabular-nums">{value}</span>
            <p className="font-mono text-[10px] text-muted-foreground/60">{hint}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/network"
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        >
          <Network className="size-4" />
          View Connector Catalog
        </Link>
        <Link
          href="/network/mcp"
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
        >
          <Cpu className="size-4" />
          MCP Connection Hub
        </Link>
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50"
        >
          <Zap className="size-4" />
          {isLoading ? "Refreshing..." : "Refresh Status"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Error loading integrations: {error.message}
        </div>
      )}

      {/* Connector list */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Integration Status
          </h2>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full size-6 border-2 border-primary border-t-transparent" />
            <span className="ml-3 text-sm text-muted-foreground">Loading integrations...</span>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {integrationConnectors.map((connector) => (
              <div
                key={connector.id}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-accent/50 transition-colors"
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
                        stateColors[connector.state as keyof typeof stateColors]
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          connector.state === "connected"
                            ? "bg-success"
                            : connector.state === "degraded"
                              ? "bg-warning"
                              : "bg-muted-foreground"
                        }`}
                        aria-hidden
                      />
                      {connector.state}
                    </span>
                    <span className="font-medium">{connector.name}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {connector.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground pl-7">
                    {connector.id}
                    {connector.mcp && (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-1.5 py-0.5 font-mono text-[8px] uppercase text-primary">
                        <Cpu className="size-2.5" aria-hidden />
                        MCP
                      </span>
                    )}
                  </p>
                </div>
                
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
                      connectionStatusColors[connector.connectionStatus as keyof typeof connectionStatusColors]
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        connector.connectionStatus === "connected"
                          ? "bg-success"
                          : connector.connectionStatus === "error"
                            ? "bg-destructive"
                            : "bg-muted-foreground"
                      }`}
                      aria-hidden
                    />
                    {connector.connectionStatus}
                  </span>
                  
                  {connector.connectionStatus === "connected" && connector.lastSyncedAt && (
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Synced {new Date(connector.lastSyncedAt).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info section */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-2">
          Integration Manager
        </h3>
        <p className="text-sm text-muted-foreground">
          The Integration Manager coordinates connector lifecycle: OAuth handshakes,
          token refresh, connection validation, and health monitoring. This page shows
          the current state of all configured integrations.
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          <strong>OAuth Flow:</strong> User initiates → Redirect to provider → Grant
          received → Token stored securely → Connection active
        </p>
        <p className="text-sm text-muted-foreground">
          <strong>MCP Integration:</strong> Connect once in MCP Hub → Available to all
          AI tools → No per-app configuration needed
        </p>
      </div>
    </div>
  );
}
