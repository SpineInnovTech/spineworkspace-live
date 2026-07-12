"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, GitCompareArrows } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { StatTile } from "@/components/patterns/stat-tile";
import { StatusBadge } from "@/components/patterns/status-badge";
import { seedContinuityLinks } from "@/lib/data/seed/bridge";
import { formatRelativeTime } from "@/lib/format";

export default function ContinuityBridgePage() {
  const driftCount = seedContinuityLinks.filter((l) => l.driftDetected).length;
  const totalFields = seedContinuityLinks.reduce((sum, l) => sum + l.bridgedFields, 0);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Operate"
        title="Continuity Bridge"
        description="Tracks whether context stays synchronized for the same entity across every connected system."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Bridged entities" value={seedContinuityLinks.length} icon={<GitCompareArrows className="size-4" />} />
        <StatTile label="Drift detected" value={driftCount} icon={<AlertTriangle className="size-4" />} />
        <StatTile label="Fields kept in sync" value={totalFields} icon={<CheckCircle2 className="size-4" />} />
      </div>

      <div className="space-y-3">
        {seedContinuityLinks.map((link) => (
          <Card key={link.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <span className="rounded-lg bg-muted px-2.5 py-1.5">{link.sourceSystem}</span>
                <ArrowRight className="size-4 text-muted-foreground" />
                <span className="rounded-lg bg-muted px-2.5 py-1.5">{link.targetSystem}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{link.entityLabel}</p>
                <p className="text-xs text-muted-foreground">
                  {link.bridgedFields} fields bridged · synced {formatRelativeTime(link.lastSyncedAt)}
                </p>
              </div>
            </div>
            <StatusBadge
              label={link.driftDetected ? "Drift detected" : "In sync"}
              tone={link.driftDetected ? "warning" : "success"}
            />
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
