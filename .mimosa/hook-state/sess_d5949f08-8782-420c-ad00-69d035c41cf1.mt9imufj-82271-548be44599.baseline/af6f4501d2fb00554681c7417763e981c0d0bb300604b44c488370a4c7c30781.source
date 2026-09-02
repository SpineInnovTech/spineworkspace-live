"use client";

import {
  BrainCog,
  Database,
  Eye,
  FileText,
  Sparkles,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CardGrid,
  EntityCard,
  FeedList,
  PageHeader,
  Stat,
  StatRow,
  StatusBadge,
} from "@/components/iw/primitives";
import { INDUSTRY_MAP } from "@/components/iw/config/workbench-catalog";
import { useRoleProjection } from "@/components/iw/state/role-context";
import { useWorkspace } from "@/components/iw/state/workspace-store";
import { useAuth } from "@/lib/auth-context";

export function HomeView() {
  const { projection } = useRoleProjection();
  const { user } = useAuth();

  const industry = projection ? INDUSTRY_MAP[projection.industry]?.label : "Enterprise";
  const department = projection ? projection.department : "General";

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mt-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Good morning, {user?.name?.split(" ")[0] || "Arya"}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here is your {industry} {department} command center.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium">
          <Sparkles className="w-4 h-4" /> Twin has 3 new insights for you
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-primary/10 shadow-sm relative overflow-hidden group cursor-pointer hover:border-primary/30 transition-all">
          <div className="absolute right-0 top-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8 pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              Unified Workbench
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your data is structured in Spine tables, projected through Views, and enriched via
              Narrative Pages. Dive into the UI Bakery-style canvas to create, update, and manage
              records directly.
            </p>
            <div className="flex items-center gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md">
                <Database className="w-3.5 h-3.5" /> Full CRUD Tables
              </div>
              <div className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md">
                <FileText className="w-3.5 h-3.5" /> Pages DB
              </div>
              <div className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md">
                <LayoutDashboard className="w-3.5 h-3.5" /> Custom Canvas
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm hover:border-primary/20 transition-all cursor-pointer">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <BrainCog className="w-5 h-5 text-blue-500" />
              Contextual Twin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Click on any record, document, or data point, and Twin will automatically surface the
              context, history, and linked entities you need.
            </p>
            <div className="text-xs text-blue-600 font-medium flex items-center gap-1">
              Active across all views <ArrowRight className="w-3 h-3" />
            </div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-bold tracking-tight mt-6 mb-2">Priority Inbox & Queue</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="border-b py-4">
            <CardTitle className="text-base">Requires Your Approval</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {[
                {
                  title: "Q4 Marketing Budget Expansion",
                  type: "Budget",
                  user: "Sarah J.",
                  time: "2h ago",
                },
                {
                  title: "Enterprise MSA - TechFlow",
                  type: "Contract",
                  user: "Alex K.",
                  time: "5h ago",
                },
                {
                  title: "New API Connector Request",
                  type: "Platform",
                  user: "System",
                  time: "1d ago",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 w-2 h-2 rounded-full bg-amber-500" />
                    <div>
                      <div className="text-sm font-semibold">{item.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {item.type} • {item.user}
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="h-8">
                    Review
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b py-4">
            <CardTitle className="text-base">Recently Accessed</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {[
                {
                  title: "Global Expansion Strategy",
                  type: "Page",
                  icon: FileText,
                  color: "text-blue-500",
                  time: "10m ago",
                },
                {
                  title: "Q3 Deal Pipeline",
                  type: "Database",
                  icon: Database,
                  color: "text-emerald-500",
                  time: "1h ago",
                },
                {
                  title: "Customer Success Dashboard",
                  type: "Canvas",
                  icon: LayoutDashboard,
                  color: "text-purple-500",
                  time: "3h ago",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-md bg-muted ${item.color}`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{item.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{item.type}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">{item.time}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
