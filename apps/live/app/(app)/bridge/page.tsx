"use client";

import { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, GitCompareArrows } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { StatTile } from "@/components/patterns/stat-tile";
import { StatusBadge } from "@/components/patterns/status-badge";
import { TwinInsightPanel } from "@/components/patterns/twin-insight-panel";
import { seedContinuityLinks } from "@/lib/data/seed/bridge";
import { formatRelativeTime } from "@/lib/format";

export default function ContinuityBridgePage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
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
        {seedContinuityLinks.map((link) => {
          const expanded = expandedId === link.id;
          return (
            <Card key={link.id} className="p-5">
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : link.id)}
                className="flex w-full flex-wrap items-center justify-between gap-4 text-left"
              >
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
              </button>
              {expanded && (
                <TwinInsightPanel
                  entityLabel={link.entityLabel}
                  observation={
                    link.driftDetected
                      ? `${link.bridgedFields} fields are bridged between ${link.sourceSystem} and ${link.targetSystem}, but drift was detected since the last sync ${formatRelativeTime(link.lastSyncedAt)}.`
                      : `${link.bridgedFields} fields stay in sync between ${link.sourceSystem} and ${link.targetSystem}. No drift observed since the last sync ${formatRelativeTime(link.lastSyncedAt)}.`
                  }
                  className="mt-4"
                />
              )}
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
