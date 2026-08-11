"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Clock, AlertCircle, Zap, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyBriefItem {
  id: string;
  type: "task" | "approval" | "signal" | "event";
  title: string;
  description?: string;
  status?: "pending" | "urgent" | "completed";
  dueDate?: string;
  linkedEntity?: {
    type: string;
    name: string;
  };
}

interface HomeIAViewProps {
  /**
   * Data would come from Spine projections via context API
   * For now, using placeholder structure
   */
  userId?: string;
}

export function HomeIAView({ userId }: HomeIAViewProps) {
  // Placeholder data - would be replaced with Spine context API
  const [briefItems] = useState<DailyBriefItem[]>([
    {
      id: "1",
      type: "approval",
      title: "Approve quarterly budget allocation",
      description: "Finance requested approval for Q3 budget distribution",
      status: "urgent",
      linkedEntity: { type: "Department", name: "Engineering" },
    },
    {
      id: "2",
      type: "task",
      title: "Review client proposal for Project Sphinx",
      status: "pending",
      dueDate: "Today",
      linkedEntity: { type: "Deal", name: "Sphinx Implementation" },
    },
    {
      id: "3",
      type: "signal",
      title: "SLA breach detected - Support queue exceeding thresholds",
      description: "Current queue: 24 tickets (limit: 20)",
      status: "urgent",
      linkedEntity: { type: "Team", name: "Support" },
    },
    {
      id: "4",
      type: "event",
      title: "Strategy session with Product",
      dueDate: "2pm today",
      linkedEntity: { type: "Team", name: "Product" },
    },
  ]);

  const [kpis] = useState([
    { label: "Open Tasks", value: "12", trend: "up", color: "bg-blue-500/20 text-blue-600" },
    {
      label: "Pending Approvals",
      value: "3",
      trend: "up",
      color: "bg-orange-500/20 text-orange-600",
    },
    { label: "Unread Signals", value: "7", trend: "down", color: "bg-green-500/20 text-green-600" },
    {
      label: "Today's Events",
      value: "5",
      trend: "neutral",
      color: "bg-purple-500/20 text-purple-600",
    },
  ]);

  const typeIcon = {
    task: <CheckCircle2 className="h-4 w-4" />,
    approval: <AlertCircle className="h-4 w-4" />,
    signal: <Zap className="h-4 w-4" />,
    event: <Clock className="h-4 w-4" />,
  };

  const statusColor = {
    urgent: "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900",
    pending: "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-900",
    completed: "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-900",
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Daily Brief</h1>
        <p className="text-muted-foreground">
          Your operational command centre — assembled by Twin every session
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="bg-card border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div
                  className={cn("inline-block px-2 py-1 rounded text-sm font-semibold", kpi.color)}
                >
                  {kpi.value}
                </div>
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                {kpi.trend !== "neutral" && (
                  <div className="flex items-center gap-1 text-xs">
                    <TrendingUp
                      className={cn(
                        "h-3 w-3",
                        kpi.trend === "up" ? "text-orange-500" : "text-green-500"
                      )}
                    />
                    <span className={kpi.trend === "up" ? "text-orange-600" : "text-green-600"}>
                      {kpi.trend === "up" ? "Increasing" : "Decreasing"}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Twin's Daily Brief */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Twin's Priorities
          </CardTitle>
          <CardDescription>Actions Twin recommends you handle first today</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {briefItems.map((item) => (
            <div
              key={item.id}
              className={cn(
                "p-4 rounded-lg border-l-4 transition-all hover:shadow-sm",
                item.status ? statusColor[item.status] : "bg-muted/50 border-muted-foreground/30"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{typeIcon[item.type]}</span>
                    <h3 className="font-medium text-foreground">{item.title}</h3>
                    {item.status && (
                      <Badge
                        variant="outline"
                        className={
                          item.status === "urgent"
                            ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
                            : item.status === "pending"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200"
                              : "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200"
                        }
                      >
                        {item.status}
                      </Badge>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  )}
                  {item.linkedEntity && (
                    <div className="text-xs text-muted-foreground pt-1">
                      <span className="font-medium">{item.linkedEntity.type}:</span>{" "}
                      {item.linkedEntity.name}
                    </div>
                  )}
                </div>
                {item.dueDate && (
                  <div className="text-right">
                    <div className="text-sm font-medium text-muted-foreground">{item.dueDate}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Continuity Threads */}
      <Card>
        <CardHeader>
          <CardTitle>Interrupted Threads</CardTitle>
          <CardDescription>Work that was paused since your last session</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="p-3 bg-muted/50 rounded border border-muted-foreground/30">
              <p className="font-medium">Client proposal review on Zenith deal</p>
              <p className="text-xs text-muted-foreground mt-1">
                Last worked on: 2 days ago • Changes: +3 documents
              </p>
              <Button variant="ghost" size="sm" className="mt-2 h-7">
                Resume
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overnight Degradation Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-orange-500" />
            System Alerts
          </CardTitle>
          <CardDescription>Issues detected since last session</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-orange-500"></span>
              <span>Connector: Salesforce sync delayed (1 hour behind)</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-green-500"></span>
              <span>All systems nominal</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
