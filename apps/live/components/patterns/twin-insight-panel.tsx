import { Eye, Sparkles } from "lucide-react";
import { StatusBadge } from "@/components/patterns/status-badge";
import { TwinActionBar } from "@/components/patterns/twin-action-bar";
import { oodaStageMeta } from "@/lib/status-tone";
import type { TwinInsight } from "@/lib/data/types";

interface TwinInsightPanelProps {
  entityLabel: string;
  insight?: TwinInsight;
  observation: string;
  className?: string;
}

/**
 * The generalized "click a card or field, Twin surfaces AI data" surface.
 * Works for any entity, not just ones with a pre-authored insight: if none
 * exists yet, Twin still shows what it's observing from the Spine. The user
 * never types anything here — Twin already has context.
 */
export function TwinInsightPanel({ entityLabel, insight, observation, className }: TwinInsightPanelProps) {
  const stageMeta = insight ? oodaStageMeta[insight.oodaStage] : oodaStageMeta.observe;

  return (
    <div className={className}>
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            {insight ? <Sparkles className="size-3.5" /> : <Eye className="size-3.5" />}
            Twin — {stageMeta.label}
          </div>
          <StatusBadge label={stageMeta.label} tone={stageMeta.tone} withDot={false} />
        </div>
        <p className="mt-1.5 text-sm text-foreground">{insight ? insight.body : observation}</p>
        <p className="mt-1 text-xs text-muted-foreground">Read directly from Spine — no context needed from you.</p>
      </div>
      <TwinActionBar entityLabel={entityLabel} hasPendingApproval={insight?.oodaStage === "decide" || insight?.oodaStage === "act"} className="mt-3" />
    </div>
  );
}
