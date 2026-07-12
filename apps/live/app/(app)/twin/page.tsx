"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Eye, Lightbulb, Sparkles, Target, Wand2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { StatTile } from "@/components/patterns/stat-tile";
import { StatusBadge } from "@/components/patterns/status-badge";
import { TwinActionBar } from "@/components/patterns/twin-action-bar";
import { seedTwinInsights } from "@/lib/data/seed/twin";
import { formatRelativeTime } from "@/lib/format";
import { oodaStageMeta } from "@/lib/status-tone";
import type { OodaStage, TwinInsightKind } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const kindMeta: Record<TwinInsightKind, { icon: typeof Sparkles; label: string; tone: string }> = {
  risk: { icon: AlertTriangle, label: "Risk", tone: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10" },
  suggestion: { icon: Lightbulb, label: "Suggestion", tone: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10" },
  automation: { icon: Wand2, label: "Automation", tone: "text-primary bg-primary/10" },
  summary: { icon: Sparkles, label: "Summary", tone: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10" },
};

const oodaIcon: Record<OodaStage, typeof Eye> = {
  observe: Eye,
  orient: Target,
  decide: Lightbulb,
  act: Wand2,
};

const oodaOrder: OodaStage[] = ["observe", "orient", "decide", "act"];

export default function AiTwinPage() {
  const [stageFilter, setStageFilter] = useState<OodaStage | "all">("all");

  const avgConfidence = Math.round((seedTwinInsights.reduce((s, i) => s + i.confidence, 0) / seedTwinInsights.length) * 100);
  const automationCount = seedTwinInsights.filter((i) => i.kind === "automation").length;

  const filtered = useMemo(
    () => seedTwinInsights.filter((i) => stageFilter === "all" || i.oodaStage === stageFilter),
    [stageFilter]
  );

  return (
    <PageShell>
      <PageHeader
        eyebrow="Operate"
        title="AI Twin"
        description="Twin reasons in a continuous Observe → Orient → Decide → Act loop over Spine data. You never explain context — every insight below is already grounded in what's connected."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Active insights" value={seedTwinInsights.length} icon={<Sparkles className="size-4" />} />
        <StatTile label="Average confidence" value={`${avgConfidence}%`} />
        <StatTile label="Automations ready" value={automationCount} icon={<Wand2 className="size-4" />} />
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
          </span>
          Twin is online — learning from 3 connected systems and 6 active Workbench items
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant={stageFilter === "all" ? "default" : "outline"} className="rounded-full" onClick={() => setStageFilter("all")}>
            All stages
          </Button>
          {oodaOrder.map((stage) => {
            const Icon = oodaIcon[stage];
            return (
              <Button
                key={stage}
                size="sm"
                variant={stageFilter === stage ? "default" : "outline"}
                className="gap-1.5 rounded-full"
                onClick={() => setStageFilter(stage)}
              >
                <Icon className="size-3.5" />
                {oodaStageMeta[stage].label}
              </Button>
            );
          })}
        </div>
      </Card>

      <div className="space-y-4">
        {filtered.map((insight) => {
          const meta = kindMeta[insight.kind];
          const stageMeta = oodaStageMeta[insight.oodaStage];
          return (
            <Card key={insight.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={cn("flex size-9 items-center justify-center rounded-full", meta.tone)}>
                    <meta.icon className="size-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{insight.title}</h3>
                    <p className="text-xs text-muted-foreground">{meta.label} · {formatRelativeTime(insight.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={stageMeta.label} tone={stageMeta.tone} />
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">{Math.round(insight.confidence * 100)}%</span>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{insight.body}</p>
              <p className="mt-1 text-xs text-muted-foreground/80">{stageMeta.description}</p>
              <TwinActionBar entityLabel={insight.title} hasPendingApproval={insight.oodaStage === "decide" || insight.oodaStage === "act"} className="mt-4" />
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">No insights at this stage right now.</p>
        )}
      </div>
    </PageShell>
  );
}
