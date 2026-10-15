"use client";

/**
 * Agent Activity Telemetry
 *
 * Displays live operational telemetry for background specialized agents
 * operating within the shared Agent Workbench Runtime.
 * All agents report through Spine Twin; no independent chat interfaces.
 */

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Cpu, ShieldCheck, Activity, CheckCircle2, Clock } from "lucide-react";
import type { TwinSpecializedAgent } from "@spineworkspace/contracts";

export interface AgentActivityProps {
  agents: TwinSpecializedAgent[];
  className?: string;
}

export function AgentActivity({ agents, className }: AgentActivityProps) {
  return (
    <div className={cn("space-y-4", className)} data-testid="agent-activity">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-foreground">Governed Sub-Agent Mesh</h3>
        </div>
        <span className="text-xs text-muted-foreground">{agents.length} Registered Agents</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {agents.map((agent) => (
          <Card
            key={agent.id}
            className="border border-border/80 bg-card/60 rounded-xl overflow-hidden shadow-xs hover:border-indigo-500/30 transition-colors"
          >
            <CardContent className="p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">{agent.name}</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[10px] py-0 px-1.5 capitalize font-medium",
                    agent.status === "running" && "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
                    agent.status === "completed" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                    agent.status === "waiting_approval" && "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}
                >
                  {agent.status.replace("_", " ")}
                </Badge>
              </div>

              {agent.currentTask && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {agent.currentTask}
                </p>
              )}

              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[10px] text-muted-foreground">
                <span className="truncate max-w-[10rem]">Scope: {agent.governanceBoundary}</span>
                <span>{agent.lastActive}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
