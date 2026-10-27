"use client";

/**
 * TwinAgentFleetTab — Adapted Platform Agent Swarm Fleet Management Surface.
 *
 * Requirements:
 * - Adapted from apps/platform/components/admin/agent-fleet.tsx
 * - Fleet deploy bar with status counters (running, tasks today, queued) and
 *   "Deploy agent" button (data-testid="deploy-agent-btn")
 * - Agent fleet list: renders agent cards filtered/gated by active user role
 *   (via resolveRoleDomainTriad or role props), showing status badge
 *   (running, paused, deploying, stopped), tasks today, queue depth, and
 *   interactive Pause / Play / Stop control buttons (data-testid="agent-action-btn")
 * - Worker nodes compute telemetry card (worker nodes, CPU utilization, memory, region)
 * - Web-native UI (@/components/ui/*) without cross-app build collisions
 */

import { useState, useMemo } from "react";
import {
  Rocket,
  Play,
  Pause,
  Square,
  Loader2,
  Server,
  Cpu,
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";
import { resolveRoleDomainTriad } from "@/lib/agents/role-domain-provisioner";

export type AgentStatus = "running" | "paused" | "deploying" | "stopped";

export interface FleetAgentItem {
  id: string;
  name: string;
  kind: "Core" | "Specialist" | "Twin";
  domain: string;
  status: AgentStatus;
  autonomy: "propose" | "execute" | "observe";
  tasksToday: number;
  successRate: number;
  queueDepth: number;
  worker: string;
  version: string;
}

export interface WorkerNode {
  id: string;
  region: string;
  status: "healthy" | "degraded";
  agents: number;
  cpu: number;
  mem: number;
  version: string;
}

const DEFAULT_WORKERS: WorkerNode[] = [
  {
    id: "wk-us-east-01",
    region: "us-east-1",
    status: "healthy",
    agents: 0,
    cpu: 0,
    mem: 0,
    version: "v2.4.1",
  },
  {
    id: "wk-us-west-01",
    region: "us-west-2",
    status: "healthy",
    agents: 0,
    cpu: 0,
    mem: 0,
    version: "v2.4.1",
  },
  {
    id: "wk-eu-west-01",
    region: "eu-west-1",
    status: "healthy",
    agents: 0,
    cpu: 0,
    mem: 0,
    version: "v2.4.1",
  },
  {
    id: "wk-ap-south-01",
    region: "ap-south-1",
    status: "healthy",
    agents: 0,
    cpu: 0,
    mem: 0,
    version: "v2.4.1",
  },
];

export interface TwinAgentFleetTabProps {
  userRole?: string;
  domain?: string;
}

export function TwinAgentFleetTab({
  userRole: propUserRole,
  domain: propDomain,
}: TwinAgentFleetTabProps) {
  const { user } = useAuthenticatedUser();
  const { slug } = useDepartment();

  const activeRole =
    propUserRole ||
    user?.workProfile?.role ||
    user?.roles?.[0] ||
    (typeof slug === "string" ? slug : "sales-rep");

  const activeDomain =
    propDomain ||
    user?.workProfile?.projectionId ||
    user?.accessibleDomains?.[0] ||
    (typeof slug === "string" ? slug : "sales");

  // Resolve role-gated triad
  const triad = useMemo(() => {
    return resolveRoleDomainTriad(activeRole, activeDomain);
  }, [activeRole, activeDomain]);

  // Initial fleet items generated from triad
  const initialAgents = useMemo<FleetAgentItem[]>(() => {
    const items: FleetAgentItem[] = [];
    const seenIds = new Set<string>();

    // 1. Primary Twin
    if (triad.agents.primaryTwin) {
      seenIds.add(triad.agents.primaryTwin.id);
      items.push({
        id: triad.agents.primaryTwin.id,
        name: triad.agents.primaryTwin.name,
        kind: "Twin",
        domain: triad.agents.primaryTwin.domain || triad.domain,
        status: "running",
        autonomy: "propose",
        tasksToday: 0,
        successRate: 0,
        queueDepth: 0,
        worker: "wk-us-east-01",
        version: "v2.4.1",
      });
    }

    // 2. Domain Specialists
    triad.agents.domainSpecialists.forEach((sp, idx) => {
      if (seenIds.has(sp.id)) return;
      seenIds.add(sp.id);
      items.push({
        id: sp.id,
        name: sp.name,
        kind: "Specialist",
        domain: sp.domain || triad.domain,
        status: idx === 0 ? "running" : idx % 2 === 0 ? "paused" : "running",
        autonomy: "propose",
        tasksToday: 0,
        successRate: 0,
        queueDepth: 0,
        worker: idx % 2 === 0 ? "wk-us-east-01" : "wk-us-west-01",
        version: "v2.4.1",
      });
    });

    // 3. Core System Agents (representative sample)
    triad.agents.core.slice(0, 3).forEach((coreAgent) => {
      if (seenIds.has(coreAgent.id)) return;
      seenIds.add(coreAgent.id);
      items.push({
        id: coreAgent.id,
        name: coreAgent.name,
        kind: "Core",
        domain: "system",
        status: "running",
        autonomy: "observe",
        tasksToday: 0,
        successRate: 0,
        queueDepth: 0,
        worker: "wk-us-east-01",
        version: "v2.4.1",
      });
    });

    return items;
  }, [triad]);

  const [statusOverrides, setStatusOverrides] = useState<Record<string, AgentStatus>>({});
  const agents = useMemo<FleetAgentItem[]>(
    () =>
      initialAgents.map((agent) =>
        statusOverrides[agent.id] ? { ...agent, status: statusOverrides[agent.id] } : agent
      ),
    [initialAgents, statusOverrides]
  );
  const [workers] = useState<WorkerNode[]>(DEFAULT_WORKERS);
  const [deployingId, setDeployingId] = useState<string | null>(null);

  const updateAgentStatus = (id: string, newStatus: AgentStatus) => {
    setStatusOverrides((prev) => ({ ...prev, [id]: newStatus }));
  };

  const handleDeployAgent = () => {
    // Find a paused or stopped agent to deploy, or the first non-running
    const candidate = agents.find((a) => a.status === "stopped" || a.status === "paused") || agents[0];
    if (candidate) {
      setDeployingId(candidate.id);
      updateAgentStatus(candidate.id, "deploying");
      setTimeout(() => {
        updateAgentStatus(candidate.id, "running");
        setDeployingId(null);
      }, 700);
    }
  };

  // Fleet statistics
  const runningCount = agents.filter((a) => a.status === "running").length;
  const totalTasksToday = agents.reduce((sum, a) => sum + a.tasksToday, 0);
  const totalQueued = agents.reduce((sum, a) => sum + a.queueDepth, 0);

  return (
    <div className="flex flex-col gap-6" data-testid="twin-agent-fleet-tab">
      {/* Fleet Deploy Bar */}
      <Card className="border-border/80 bg-card/60 p-4" data-testid="fleet-deploy-bar">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="text-foreground flex items-center gap-1.5" data-testid="stat-running">
              <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">
                {runningCount}
              </span>
              <span className="text-muted-foreground text-xs uppercase font-medium">running</span>
            </span>
            <span className="text-foreground flex items-center gap-1.5" data-testid="stat-tasks">
              <span className="font-bold text-lg">{totalTasksToday.toLocaleString()}</span>
              <span className="text-muted-foreground text-xs uppercase font-medium">tasks today</span>
            </span>
            <span className="text-foreground flex items-center gap-1.5" data-testid="stat-queued">
              <span className="font-bold text-lg text-amber-600 dark:text-amber-400">
                {totalQueued}
              </span>
              <span className="text-muted-foreground text-xs uppercase font-medium">queued</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-mono border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
              Role: {activeRole}
            </Badge>
            <Button
              type="button"
              onClick={handleDeployAgent}
              disabled={Boolean(deployingId)}
              className="gap-2 text-xs"
              data-testid="deploy-agent-btn"
            >
              <Rocket className={cn("h-4 w-4", deployingId && "animate-bounce")} />
              <span>{deployingId ? "Deploying..." : "Deploy agent"}</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Main Grid: Fleet List & Worker Telemetry */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Agent Fleet List */}
        <Card className="xl:col-span-2 border-border/80 bg-card/60" data-testid="agent-fleet-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Agent fleet</CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  Role-gated swarm active for {activeRole} · {activeDomain}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs font-mono">
                {agents.length} Agents Provisioned
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            <ul className="divide-y divide-border/60" data-testid="agent-list">
              {agents.map((agent) => {
                const isDeploying = agent.status === "deploying";

                return (
                  <li
                    key={agent.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    data-testid={`agent-card-${agent.id}`}
                  >
                    {/* Agent Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-xs text-foreground truncate">
                          {agent.name}
                        </span>
                        <Badge
                          variant={
                            agent.status === "running"
                              ? "default"
                              : agent.status === "paused"
                                ? "secondary"
                                : agent.status === "deploying"
                                  ? "outline"
                                  : "destructive"
                          }
                          className={cn(
                            "capitalize text-[10px] font-mono px-1.5 py-0",
                            agent.status === "running" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
                            agent.status === "paused" && "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
                            agent.status === "deploying" && "border-blue-500/40 text-blue-500 animate-pulse",
                            agent.status === "stopped" && "bg-muted text-muted-foreground"
                          )}
                          data-testid={`badge-status-${agent.id}`}
                        >
                          {isDeploying ? (
                            <span className="flex items-center gap-1">
                              <Loader2 className="h-2.5 w-2.5 animate-spin" />
                              deploying
                            </span>
                          ) : (
                            agent.status
                          )}
                        </Badge>
                        <Badge variant="outline" className="text-[9px] uppercase font-mono border-border/60">
                          {agent.kind}
                        </Badge>
                      </div>

                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        <span className="font-mono">{agent.worker}</span> · {agent.tasksToday} tasks today · {agent.queueDepth} queued · {agent.autonomy}
                      </p>
                    </div>

                    {/* Success Rate Bar */}
                    <div className="w-28 shrink-0">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1 font-mono">
                        <span>Success</span>
                        <span>{agent.successRate}%</span>
                      </div>
                      <Progress value={agent.successRate} className="h-1.5" />
                    </div>

                    {/* Interactive Pause / Play / Stop Control Buttons */}
                    <div className="flex items-center gap-1 shrink-0" data-testid="agent-controls">
                      {agent.status === "running" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateAgentStatus(agent.id, "paused")}
                          className="h-7 w-7 p-0"
                          title="Pause agent"
                          aria-label="Pause agent"
                          data-testid="agent-action-btn"
                        >
                          <Pause className="h-3 w-3 text-amber-500" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateAgentStatus(agent.id, "running")}
                          disabled={agent.status === "deploying"}
                          className="h-7 w-7 p-0"
                          title="Start agent"
                          aria-label="Start agent"
                          data-testid="agent-action-btn"
                        >
                          <Play className="h-3 w-3 text-emerald-500" />
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => updateAgentStatus(agent.id, "stopped")}
                        disabled={agent.status === "stopped" || agent.status === "deploying"}
                        className="h-7 w-7 p-0"
                        title="Stop agent"
                        aria-label="Stop agent"
                        data-testid="agent-action-btn"
                      >
                        <Square className="h-3 w-3 text-rose-500" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Worker Nodes Compute Telemetry */}
        <Card className="border-border/80 bg-card/60" data-testid="worker-nodes-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Server className="h-4 w-4 text-primary" />
              <span>Worker nodes</span>
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Compute infrastructure executing the swarm
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-0">
            <ul className="divide-y divide-border/60" data-testid="workers-list">
              {workers.map((w) => (
                <li key={w.id} className="py-3 first:pt-0 last:pb-0 space-y-2" data-testid={`worker-row-${w.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          w.status === "healthy" ? "bg-emerald-500" : "bg-amber-500"
                        )}
                      />
                      <span className="font-mono text-xs font-semibold text-foreground">{w.id}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground font-mono">{w.agents} agents</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>CPU</span>
                        <span className="font-mono">{w.cpu}%</span>
                      </div>
                      <Progress
                        value={w.cpu}
                        className={cn("h-1", w.cpu > 80 && "[&>div]:bg-amber-500")}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Memory</span>
                        <span className="font-mono">{w.mem}%</span>
                      </div>
                      <Progress
                        value={w.mem}
                        className={cn("h-1", w.mem > 80 && "[&>div]:bg-amber-500")}
                      />
                    </div>
                  </div>

                  <p className="text-[10px] text-muted-foreground font-mono">
                    {w.region} · {w.version}
                  </p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
