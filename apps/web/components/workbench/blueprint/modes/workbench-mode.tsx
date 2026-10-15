"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  CheckSquare,
  Clock,
  Mail,
  FileText,
  AlertCircle,
  Calendar,
  Plus,
  SlidersHorizontal,
  TrendingUp,
  Activity,
  ArrowRight,
} from "lucide-react";

export interface WorkbenchModeProps {
  onOpenCanvas?: () => void;
  className?: string;
}

export function WorkbenchMode({ onOpenCanvas, className }: WorkbenchModeProps) {
  const [taskTab, setTaskTab] = useState<"Today" | "Week" | "Overdue">("Today");
  const [tasks, setTasks] = useState([
    { id: "t1", text: "Review Acme renewal plan", done: false, priority: "high" },
    { id: "t2", text: "Approve contract clause", done: false, priority: "medium" },
    { id: "t3", text: "Prepare QBR deck", done: false, priority: "high" },
    { id: "t4", text: "Follow up with Globex", done: false, priority: "low" },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="workbench-mode">
      {/* ── Subheader ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            My Workbench
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Operational dashboard with live data, priorities, and actions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
            <SlidersHorizontal className="size-3" />
            <span>Customize</span>
          </Button>
          <Button size="sm" className="h-7 text-xs gap-1 bg-primary text-primary-foreground">
            <Plus className="size-3" />
            <span>Add Block</span>
          </Button>
        </div>
      </div>

      {/* ── Two Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: My Tasks + Recent Communications */}
        <div className="space-y-6">
          {/* My Tasks */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <CheckSquare className="size-4 text-primary" />
                <span>My Tasks</span>
              </h3>
              <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-md border border-border text-[11px]">
                <button
                  type="button"
                  onClick={() => setTaskTab("Today")}
                  className={cn(
                    "px-2 py-0.5 rounded font-medium",
                    taskTab === "Today" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
                  )}
                >
                  Today (4)
                </button>
                <button
                  type="button"
                  onClick={() => setTaskTab("Week")}
                  className={cn(
                    "px-2 py-0.5 rounded font-medium",
                    taskTab === "Week" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
                  )}
                >
                  Week (12)
                </button>
                <button
                  type="button"
                  onClick={() => setTaskTab("Overdue")}
                  className={cn(
                    "px-2 py-0.5 rounded font-medium",
                    taskTab === "Overdue" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground"
                  )}
                >
                  Overdue (2)
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg border border-border/60 bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <Checkbox
                    checked={task.done}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="size-4 rounded"
                  />
                  <span
                    className={cn(
                      "text-xs font-medium flex-1 cursor-pointer",
                      task.done ? "line-through text-muted-foreground" : "text-foreground"
                    )}
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.text}
                  </span>
                  {task.text.includes("Acme") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[11px] text-primary"
                      onClick={onOpenCanvas}
                    >
                      Open
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Communications */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
              <Mail className="size-4 text-blue-500" />
              <span>Recent Communications</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Mail className="size-3.5 text-blue-500" />
                  <div>
                    <p className="font-semibold text-foreground">Acme Corp QBR follow-up</p>
                    <p className="text-[11px] text-muted-foreground">Sarah Chen confirmed availability</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground">2 hours ago</span>
              </div>

              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="size-3.5 text-indigo-500" />
                  <div>
                    <p className="font-semibold text-foreground">Renewal contract draft</p>
                    <p className="text-[11px] text-muted-foreground">Clause 14.2 updated with legal counsel</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground">4 hours ago</span>
              </div>

              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="size-3.5 text-amber-500" />
                  <div>
                    <p className="font-semibold text-foreground">Customer escalation</p>
                    <p className="text-[11px] text-muted-foreground">Support ticket #4081 flagged high severity</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground">Yesterday</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Key Metrics + Upcoming Meetings */}
        <div className="space-y-6">
          {/* Key Metrics */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
              <Activity className="size-4 text-primary" />
              <span>Key Metrics</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-border/60 bg-muted/30">
                <span className="text-[11px] text-muted-foreground">ARR</span>
                <p className="text-xl font-bold text-foreground mt-1">$12.4M</p>
              </div>

              <div className="p-3 rounded-lg border border-border/60 bg-muted/30">
                <span className="text-[11px] text-muted-foreground">Health Score</span>
                <p className="text-xl font-bold text-foreground mt-1">82</p>
              </div>

              <div className="p-3 rounded-lg border border-border/60 bg-muted/30">
                <span className="text-[11px] text-muted-foreground">At Risk</span>
                <p className="text-xl font-bold text-amber-600 mt-1">12</p>
              </div>

              <div className="p-3 rounded-lg border border-border/60 bg-muted/30">
                <span className="text-[11px] text-muted-foreground">Days to Renewal</span>
                <p className="text-xl font-bold text-foreground mt-1">45</p>
              </div>
            </div>
          </Card>

          {/* Upcoming Meetings */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
              <Calendar className="size-4 text-emerald-500" />
              <span>Upcoming Meetings</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Acme Corp - Renewal Planning</p>
                  <p className="text-[11px] text-muted-foreground">With Sarah Chen & Michael Torres</p>
                </div>
                <span className="text-[11px] font-semibold text-primary">10:00 AM</span>
              </div>

              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Team Standup</p>
                  <p className="text-[11px] text-muted-foreground">Daily operations sync</p>
                </div>
                <span className="text-[11px] font-semibold text-primary">11:00 AM</span>
              </div>

              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Globex Corp - Review</p>
                  <p className="text-[11px] text-muted-foreground">Intervention alignment call</p>
                </div>
                <span className="text-[11px] font-semibold text-primary">2:00 PM</span>
              </div>

              <div className="p-2.5 rounded-lg border border-border/60 bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">QBR Preparation</p>
                  <p className="text-[11px] text-muted-foreground">Review quarterly business metrics</p>
                </div>
                <span className="text-[11px] font-semibold text-primary">4:00 PM</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
