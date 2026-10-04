"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  CheckSquare,
  Clock,
  DollarSign,
  FolderKanban,
  GitBranch,
  Settings,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CognitiveTwinChat } from "@/components/cognitive-twin-chat";

function EmptySection({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground py-4">{message}</p>;
}

function LiveKPI({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="hover:border-primary/50 transition-colors h-full">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <span className="text-xl font-bold">{value}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function CockpitView() {
  const [activeTab, setActiveTab] = useState<"overview" | "insights" | "alerts">("overview");
  const { data, status } = useHydrateProjection<Record<string, unknown>>("bizops");
  const isLive = shouldRenderView(status);

  if (!isLive) {
    return <ProjectionStateView state={status.state} message={status.message} />;
  }

  const metrics = (data?.metrics ?? data?.kpis ?? {}) as Record<string, number | undefined>;
  const formatCurrency = (n: number) => {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
    return `$${n}`;
  };

  const mrr = Number(metrics.mrr ?? 0);
  const pipelineValue = Number(metrics.pipeline_value ?? metrics.pipeline ?? 0);
  const totalClients = Number(metrics.active_clients ?? metrics.clients ?? 0);
  const activeDeals = Number(metrics.open_deals ?? metrics.deals ?? 0);
  const pendingTasks = Number(metrics.pending_tasks ?? metrics.tasks ?? 0);
  const activeProjects = Number(metrics.active_projects ?? metrics.projects ?? 0);

  const focusItems = Array.isArray(data?.focus) ? (data.focus as unknown[]) : [];
  const pipelineStages = Array.isArray(data?.pipeline_stages) ? (data.pipeline_stages as unknown[]) : [];
  const activities = Array.isArray(data?.recent_activity) ? (data.recent_activity as unknown[]) : [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
      <div className="space-y-2 pb-6 border-b border-border/50">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Operations Cockpit</h1>
            <p className="text-base text-muted-foreground max-w-3xl">
              BizOps overview from authorized Spine projections — metrics show zero until data binds.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className="gap-1.5 py-1">
              <Activity className="h-3 w-3 text-muted-foreground" />
              Projection bound
            </Badge>
            <Link href="/admin">
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="h-4 w-4" />
                Admin
              </Button>
            </Link>
            <Link href="/release-control">
              <Button variant="outline" size="sm" className="gap-2">
                <GitBranch className="h-4 w-4" />
                Releases
              </Button>
            </Link>
            <Button size="sm" className="gap-2" disabled>
              <Bot className="h-4 w-4" />
              AI Assistant
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1 mt-4">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "insights", label: "AI Insights" },
              { id: "alerts", label: "Alerts" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "overview" ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            <LiveKPI label="MRR" value={formatCurrency(mrr)} icon={DollarSign} href="/metrics" />
            <LiveKPI label="Pipeline" value={formatCurrency(pipelineValue)} icon={Target} href="/pipeline" />
            <LiveKPI label="Active Clients" value={String(totalClients)} icon={Building2} href="/clients" />
            <LiveKPI label="Open Deals" value={String(activeDeals)} icon={BarChart3} href="/deals" />
            <LiveKPI label="Pending Tasks" value={String(pendingTasks)} icon={CheckSquare} href="/tasks" />
            <LiveKPI
              label="Active Projects"
              value={String(activeProjects)}
              icon={FolderKanban}
              href="/projects"
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Today&apos;s Focus
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {focusItems.length > 0 ? (
                    <EmptySection message="Focus items render when the bizops projection supplies a focus array." />
                  ) : (
                    <EmptySection message="No focus items from Spine yet. Twin and Work surfaces will populate governed priorities when bound." />
                  )}
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Pipeline Stages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pipelineStages.length > 0 ? (
                      <EmptySection message="Stage breakdown renders from projection pipeline_stages." />
                    ) : (
                      <EmptySection message="Pipeline stages load from authorized revenue projections." />
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Team Utilization</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <EmptySection message="Utilization metrics load from operations projections when connected." />
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="space-y-6">
              <CognitiveTwinChat />

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center justify-between">
                    <span>Recent Activity</span>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {activities.length > 0 ? (
                    <EmptySection message="Activity feed renders from projection recent_activity." />
                  ) : (
                    <EmptySection message="No recent activity in this projection yet." />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Zap className="h-4 w-4 text-muted-foreground" />
                    Connected Systems
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <EmptySection message="Connector health appears in Platform → Connected Ecosystem when capabilities are bound." />
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="py-12">
            <EmptySection
              message={
                activeTab === "insights"
                  ? "AI insights load from governed Twin and signal projections."
                  : "Alerts load from canonical signal and governance queues."
              }
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
