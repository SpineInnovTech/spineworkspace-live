import Link from "next/link";
import {
  Zap,
  CheckCircle2,
  Clock,
  XCircle,
  PlayCircle,
  PauseCircle,
  Wrench,
  Network,
  Cpu,
} from "lucide-react";
import { useConnectors } from "@/hooks/use-connectors";
import { connectors as staticConnectors } from "@/lib/data";

export const metadata = {
  title: "Activation Hub — IntegrateWise Platform",
};

// Type for activation flow
export interface ActivationFlow {
  id: string;
  connectorId: string;
  connectorName: string;
  channel: "oauth" | "mcp" | "api-key" | "manual";
  state:
    | "not_started"
    | "in_progress"
    | "pending_user_action"
    | "completed"
    | "failed"
    | "paused";
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  returnUrl?: string;
  installationId?: string;
}

const stateIcons = {
  not_started: Clock,
  in_progress: PlayCircle,
  pending_user_action: PauseCircle,
  completed: CheckCircle2,
  failed: XCircle,
  paused: PauseCircle,
};

const stateColors = {
  not_started: "text-muted-foreground bg-muted",
  in_progress: "text-primary bg-primary/10",
  pending_user_action: "text-warning bg-warning/10",
  completed: "text-success bg-success/10",
  failed: "text-destructive bg-destructive/10",
  paused: "text-muted-foreground bg-muted",
};

const channelIcons = {
  oauth: Wrench,
  mcp: Cpu,
  "api-key": Network,
  manual: Zap,
};

const channelLabels = {
  oauth: "OAuth",
  mcp: "MCP",
  "api-key": "API Key",
  manual: "Manual",
};

export default function ActivationHubPage() {
  const { connectors, isLoading, error, total, connected, refetch } = useConnectors(
    staticConnectors as any
  );

  // Mock activation flows for demonstration
  // In production, this would come from the Activation Manager service
  const activationFlows: ActivationFlow[] = [
    {
      id: "act-001",
      connectorId: "salesforce",
      connectorName: "Salesforce",
      channel: "oauth",
      state: "completed",
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      completedAt: new Date(Date.now() - 1800000).toISOString(),
      installationId: "inst_salesforce_001",
    },
    {
      id: "act-002",
      connectorId: "slack",
      connectorName: "Slack",
      channel: "oauth",
      state: "completed",
      startedAt: new Date(Date.now() - 7200000).toISOString(),
      completedAt: new Date(Date.now() - 6000000).toISOString(),
      installationId: "inst_slack_001",
    },
    {
      id: "act-003",
      connectorId: "github",
      connectorName: "GitHub",
      channel: "oauth",
      state: "in_progress",
      startedAt: new Date(Date.now() - 300000).toISOString(),
      returnUrl: "http://localhost:3002/connector-tray",
    },
    {
      id: "act-004",
      connectorId: "mcp-server-1",
      connectorName: "MCP Server",
      channel: "mcp",
      state: "completed",
      startedAt: new Date(Date.now() - 1800000).toISOString(),
      completedAt: new Date(Date.now() - 1200000).toISOString(),
      installationId: "inst_mcp_001",
    },
  ];

  const inProgressCount = activationFlows.filter((f) => f.state === "in_progress").length;
  const pendingCount = activationFlows.filter(
    (f) => f.state === "pending_user_action"
  ).length;
  const completedCount = activationFlows.filter((f) => f.state === "completed").length;
  const failedCount = activationFlows.filter((f) => f.state === "failed").length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Activation Hub</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track and manage connector activation flows across all channels.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          {
            icon: PlayCircle,
            label: "In Progress",
            value: inProgressCount,
            hint: "active flows",
          },
          {
            icon: PauseCircle,
            label: "Pending",
            value: pendingCount,
            hint: "awaiting user",
          },
          {
            icon: CheckCircle2,
            label: "Completed",
            value: completedCount,
            hint: "successful",
          },
          {
            icon: XCircle,
            label: "Failed",
            value: failedCount,
            hint: "needs retry",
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
          View Connectors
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
          Error loading activation flows: {error.message}
        </div>
      )}

      {/* Activation flows */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Activation Flows
          </h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full size-6 border-2 border-primary border-t-transparent" />
            <span className="ml-3 text-sm text-muted-foreground">Loading activation flows...</span>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {activationFlows.map((flow) => {
              const Icon = stateIcons[flow.state as keyof typeof stateIcons] || Clock;
              const ChannelIcon =
                channelIcons[flow.channel as keyof typeof channelIcons] || Zap;
              const channelLabel = channelLabels[flow.channel as keyof typeof channelLabels] || flow.channel;

              return (
                <div
                  key={flow.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <Icon
                        className={`size-4 ${
                          stateColors[flow.state as keyof typeof stateColors].split(" ")[0]
                        }`}
                      />
                      <span className="font-medium">{flow.connectorName}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${
                          stateColors[flow.state as keyof typeof stateColors]
                        }`}
                      >
                        {flow.state.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground pl-7">
                      <ChannelIcon className="size-3 inline" /> {channelLabel} • {flow.id}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {flow.startedAt && (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Started {new Date(flow.startedAt).toLocaleTimeString()}
                      </span>
                    )}
                    {flow.state === "in_progress" && (
                      <span className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-2 py-0.5 text-[9px] font-medium text-primary">
                        <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                        Live
                      </span>
                    )}
                    {flow.state === "completed" && flow.completedAt && (
                      <span className="font-mono text-[10px] text-success">
                        ✓ {new Date(flow.completedAt).toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Info section */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground mb-2">
          Activation Hub
        </h3>
        <p className="text-sm text-muted-foreground">
          The Activation Hub manages the marketplace installation flow and connector
          activation lifecycle. When a user installs a connector, the Activation
          Manager coordinates:
        </p>
        <ul className="text-sm text-muted-foreground mt-2 space-y-1">
          <li>• Validating the installation request</li>
          <li>• Initiating OAuth flow (for OAuth connectors)</li>
          <li>• Registering with Integration Manager</li>
          <li>• Configuring via Configuration Manager</li>
          <li>• Activating the binding</li>
          <li>• Returning to the configured return URL</li>
        </ul>
        <p className="text-sm text-muted-foreground mt-2">
          <strong>Channels:</strong> OAuth (interactive), MCP (AI-native), API Key
          (programmatic), Manual (custom setup)
        </p>
      </div>
    </div>
  );
}
