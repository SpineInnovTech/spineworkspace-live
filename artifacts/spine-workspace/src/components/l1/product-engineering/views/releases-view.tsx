"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitBranch, Rocket, Code, Tag, Server } from "lucide-react";
import { cn } from "@/lib/utils";

export function ReleaseControlView() {
  const [activeTab, setActiveTab] = useState<"releases" | "deployments" | "environments">("releases");
  const { status } = useHydrateProjection<Record<string, unknown>>("product-engineering");

  if (!shouldRenderView(status)) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-2 pb-6 border-b border-border/50">
          <div className="flex items-center gap-3">
            <GitBranch className="h-8 w-8 text-primary flex-shrink-0" />
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Release Control Panel</h1>
          </div>
          <p className="text-base text-muted-foreground max-w-3xl">
            Version management, deployments, and environment control
          </p>
        </div>
        <ProjectionStateView state={status.state} message={status.message} />
      </div>
    );
  }

  const emptyMessage =
    activeTab === "releases"
      ? "No releases in this projection yet."
      : activeTab === "deployments"
        ? "No deployment history in this projection yet."
        : "No environment records in this projection yet.";

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
      <div className="space-y-2 pb-6 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <GitBranch className="h-8 w-8 text-primary flex-shrink-0" />
              <h1 className="text-3xl font-bold text-foreground tracking-tight">Release Control Panel</h1>
            </div>
            <p className="text-base text-muted-foreground max-w-3xl">
              Version management, deployments, and environment control — authorized projection data only
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" disabled>
              <Code className="h-4 w-4 mr-2" />
              View Code
            </Button>
            <Button disabled>
              <Rocket className="h-4 w-4 mr-2" />
              Deploy
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-1 mt-4">
          {[
            { id: "releases", label: "Releases", icon: Tag },
            { id: "deployments", label: "Deployments", icon: Rocket },
            { id: "environments", label: "Environments", icon: Server },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="capitalize">{activeTab}</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectionStateView state="empty" message={emptyMessage} />
        </CardContent>
      </Card>
    </div>
  );
}
