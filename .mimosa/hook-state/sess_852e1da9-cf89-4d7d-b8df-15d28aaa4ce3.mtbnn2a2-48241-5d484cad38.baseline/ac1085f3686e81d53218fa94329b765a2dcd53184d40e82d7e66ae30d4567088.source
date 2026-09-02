"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Filter,
  Plus,
  Calendar,
  CheckCircle2,
  Circle,
  AlertCircle,
  Clock,
  ArrowRight,
  User,
  GitPullRequest,
  MessageSquare,
  Flame,
  Rocket,
} from "lucide-react";

export function ProductSprintsView() {
  const { data: proj, loading } = useHydrateProjection<any>("product-engineering");
  const [search, setSearch] = useState("");

  const activeSprint = {
    name: "Sprint 42 - Projection Engine",
    startDate: "Oct 24, 2025",
    endDate: "Nov 06, 2025",
    completion: 68,
    pointsTotal: 124,
    pointsCompleted: 84,
    health: "on-track",
    goal: "Complete L1 domain view wiring and eliminate direct DB reads.",
  };

  const tasks = [
    {
      id: "PE-4021",
      type: "story",
      title: "Migrate SalesOps to useHydrateProjection",
      status: "done",
      points: 8,
      assignee: "Alex K.",
      pr: "#1442",
      priority: "high",
    },
    {
      id: "PE-4022",
      type: "story",
      title: "Implement Twin Intent Commands via Gateway",
      status: "in-progress",
      points: 13,
      assignee: "Sarah J.",
      pr: "#1445",
      priority: "critical",
    },
    {
      id: "PE-4025",
      type: "bug",
      title: "Canvas state resets on WS reconnect",
      status: "in-progress",
      points: 5,
      assignee: "Mike T.",
      pr: null,
      priority: "high",
    },
    {
      id: "PE-4028",
      type: "task",
      title: "Update routing manifest for RevOps",
      status: "done",
      points: 3,
      assignee: "Alex K.",
      pr: "#1443",
      priority: "medium",
    },
    {
      id: "PE-4030",
      type: "story",
      title: "Finance Dashboard rich KPIs",
      status: "todo",
      points: 8,
      assignee: "Unassigned",
      pr: null,
      priority: "medium",
    },
    {
      id: "PE-4035",
      type: "bug",
      title: "Hydration jitter in Chrome Safari",
      status: "todo",
      points: 5,
      assignee: "Sarah J.",
      pr: null,
      priority: "low",
    },
  ];

  const columns = [
    { id: "todo", label: "To Do", items: tasks.filter((t) => t.status === "todo") },
    {
      id: "in-progress",
      label: "In Progress",
      items: tasks.filter((t) => t.status === "in-progress"),
    },
    { id: "review", label: "In Review", items: tasks.filter((t) => t.status === "review") },
    { id: "done", label: "Done", items: tasks.filter((t) => t.status === "done") },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex-shrink-0 border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Active Sprint</h1>
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{activeSprint.name}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" /> {activeSprint.startDate} - {activeSprint.endDate}
            </span>
            <span>•</span>
            <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-200">
              On Track
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">Complete Sprint</Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Create Issue
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
              <div className="text-sm font-semibold mb-1">Sprint Goal</div>
              <p className="text-sm text-muted-foreground">{activeSprint.goal}</p>
            </div>
            <div className="flex-1 w-full max-w-md space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>Progress</span>
                <span>
                  {activeSprint.pointsCompleted} / {activeSprint.pointsTotal} pts (
                  {activeSprint.completion}%)
                </span>
              </div>
              <Progress value={activeSprint.completion} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search issues..."
              className="w-[300px] pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2 mr-4">
              {["S", "M", "A"].map((i) => (
                <div
                  key={i}
                  className="h-8 w-8 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs font-medium"
                >
                  {i}
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" /> Filters
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[calc(100vh-300px)] min-h-[500px]">
          {columns.map((col) => (
            <div key={col.id} className="flex flex-col h-full bg-muted/30 rounded-xl p-3">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="font-semibold text-sm">{col.label}</h3>
                <Badge variant="secondary" className="text-xs">
                  {col.items.length}
                </Badge>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {col.items.map((task) => (
                  <Card
                    key={task.id}
                    className="cursor-grab hover:border-primary/50 transition-colors shadow-sm"
                  >
                    <CardContent className="p-3 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-medium leading-tight">{task.title}</div>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono text-muted-foreground">{task.id}</span>
                        {task.type === "bug" && (
                          <Badge variant="destructive" className="h-4 px-1 text-[9px]">
                            BUG
                          </Badge>
                        )}
                        {task.priority === "critical" && <Flame className="h-3 w-3 text-red-500" />}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border/50">
                        <div className="flex items-center gap-2">
                          {task.pr && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                              <GitPullRequest className="h-3 w-3" /> {task.pr}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs font-semibold bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
                            {task.points}
                          </div>
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                            {task.assignee !== "Unassigned" ? task.assignee.charAt(0) : "?"}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {col.items.length === 0 && (
                  <div className="h-24 border-2 border-dashed border-border rounded-lg flex items-center justify-center text-muted-foreground text-sm">
                    Drop issues here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
