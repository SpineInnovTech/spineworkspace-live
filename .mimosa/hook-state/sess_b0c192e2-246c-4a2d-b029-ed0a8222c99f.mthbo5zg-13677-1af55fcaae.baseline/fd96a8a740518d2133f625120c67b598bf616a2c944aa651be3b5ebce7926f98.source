"use client";

import { useState } from "react";
import { CircleAlert, Loader2, Pause, Play, Rocket, Square } from "lucide-react";
import type { Agent, AgentStatus, Worker } from "@/lib/admin-data";
import { Bar, Badge, Card, CardHeader, StatusDot } from "@/components/admin/primitives";

const STATUS_BADGE: Record<
  AgentStatus,
  { tone: "success" | "warning" | "danger" | "neutral" | "info"; label: string }
> = {
  running: { tone: "success", label: "Running" },
  paused: { tone: "warning", label: "Paused" },
  deploying: { tone: "info", label: "Deploying" },
  error: { tone: "danger", label: "Error" },
  stopped: { tone: "neutral", label: "Stopped" },
};

const KIND_TONE: Record<Agent["kind"], string> = {
  Triage: "text-[var(--success)]",
  Twin: "text-[var(--primary)]",
  "Co-worker": "text-foreground",
};

export function AgentFleet({
  initialAgents,
  workers,
}: {
  initialAgents: Agent[];
  workers: Worker[];
}) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);

  function setStatus(id: string, status: AgentStatus) {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  function deployNext() {
    const target = agents.find((a) => a.status === "stopped" || a.status === "error");
    if (target) {
      setStatus(target.id, "deploying");
      setTimeout(() => setStatus(target.id, "running"), 1200);
    }
  }

  const running = agents.filter((a) => a.status === "running").length;
  const totalTasks = agents.reduce((sum, a) => sum + a.tasksToday, 0);
  const totalQueue = agents.reduce((sum, a) => sum + a.queueDepth, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Deploy bar */}
      <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <span className="text-foreground">
            <span className="font-semibold">{running}</span>{" "}
            <span className="text-muted-foreground">running</span>
          </span>
          <span className="text-foreground">
            <span className="font-semibold">{totalTasks.toLocaleString()}</span>{" "}
            <span className="text-muted-foreground">tasks today</span>
          </span>
          <span className="text-foreground">
            <span className="font-semibold">{totalQueue}</span>{" "}
            <span className="text-muted-foreground">queued</span>
          </span>
        </div>
        <button
          type="button"
          onClick={deployNext}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
        >
          <Rocket className="h-4 w-4" aria-hidden />
          Deploy agent
        </button>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Agents */}
        <Card className="xl:col-span-2">
          <CardHeader title="Agent fleet" sub="Deploy, pause, and stop agents across all tenants" />
          <ul className="divide-y divide-border">
            {agents.map((a) => {
              const badge = STATUS_BADGE[a.status];
              return (
                <li
                  key={a.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">{a.name}</p>
                      <Badge tone={badge.tone}>
                        {a.status === "deploying" ? (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
                        ) : null}
                        {a.status === "error" ? (
                          <CircleAlert className="h-3 w-3" aria-hidden />
                        ) : null}
                        {badge.label}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      <span className={KIND_TONE[a.kind]}>{a.kind}</span> · {a.tenant} ·{" "}
                      <span className="font-mono">{a.worker}</span> · {a.version} · {a.autonomy}
                    </p>
                  </div>

                  <div className="flex w-40 shrink-0 items-center gap-3">
                    <div className="flex-1">
                      <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                        <span>Success</span>
                        <span>{a.successRate}%</span>
                      </div>
                      <Bar value={a.successRate} tone={a.successRate < 80 ? "danger" : "success"} />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {a.status === "running" ? (
                      <ControlButton label="Pause" onClick={() => setStatus(a.id, "paused")}>
                        <Pause className="h-3.5 w-3.5" aria-hidden />
                      </ControlButton>
                    ) : (
                      <ControlButton
                        label="Start"
                        tone="primary"
                        disabled={a.status === "deploying"}
                        onClick={() => setStatus(a.id, "running")}
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden />
                      </ControlButton>
                    )}
                    <ControlButton
                      label="Stop"
                      disabled={a.status === "stopped" || a.status === "deploying"}
                      onClick={() => setStatus(a.id, "stopped")}
                    >
                      <Square className="h-3.5 w-3.5" aria-hidden />
                    </ControlButton>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Workers */}
        <Card>
          <CardHeader title="Worker nodes" sub="Compute running the fleet" />
          <ul className="divide-y divide-border">
            {workers.map((w) => (
              <li key={w.id} className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <StatusDot health={w.status} />
                  <p className="flex-1 font-mono text-sm text-foreground">{w.id}</p>
                  <span className="text-[11px] text-muted-foreground">{w.agents} agents</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <Metric label="CPU" value={w.cpu} />
                  <Metric label="Mem" value={w.mem} />
                </div>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  {w.region} · {w.version}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function ControlButton({
  children,
  label,
  onClick,
  disabled,
  tone = "neutral",
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: "neutral" | "primary";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        tone === "primary"
          ? "border-[var(--primary)]/40 bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)]/20"
          : "border-border bg-secondary text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <Bar value={value} tone={value > 85 ? "danger" : "primary"} />
    </div>
  );
}
