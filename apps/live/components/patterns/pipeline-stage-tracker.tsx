import { Check, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PipelineStage } from "@/lib/data/types";

function StageDot({ status }: { status: PipelineStage["status"] }) {
  if (status === "complete") {
    return (
      <div className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-4" />
      </div>
    );
  }
  if (status === "active") {
    return (
      <div className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-primary ring-2 ring-primary/40">
        <Loader2 className="size-4 animate-spin" />
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="flex size-7 items-center justify-center rounded-full bg-destructive/15 text-destructive">
        <X className="size-4" />
      </div>
    );
  }
  return <div className="size-7 rounded-full border-2 border-border bg-background" />;
}

interface PipelineStageTrackerProps {
  stages: PipelineStage[];
  orientation?: "horizontal" | "vertical";
  compact?: boolean;
}

export function PipelineStageTracker({ stages, orientation = "horizontal", compact = false }: PipelineStageTrackerProps) {
  if (orientation === "vertical") {
    return (
      <ol className="space-y-0">
        {stages.map((stage, i) => (
          <li key={stage.id} className="relative flex gap-3 pb-6 last:pb-0">
            {i < stages.length - 1 && (
              <span
                className={cn(
                  "absolute left-[13px] top-7 h-full w-0.5",
                  stage.status === "complete" ? "bg-primary" : "bg-border"
                )}
              />
            )}
            <StageDot status={stage.status} />
            <div className="pt-0.5">
              <div className="text-sm font-medium text-foreground">{stage.label}</div>
              <p className="text-xs text-muted-foreground">{stage.detail}</p>
              {typeof stage.recordCount === "number" && (
                <p className="mt-0.5 text-xs text-muted-foreground">{stage.recordCount.toLocaleString()} records</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="flex w-full items-center">
      {stages.map((stage, i) => (
        <div key={stage.id} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <StageDot status={stage.status} />
            {!compact && <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">{stage.label}</span>}
          </div>
          {i < stages.length - 1 && (
            <div className={cn("mx-1 h-0.5 flex-1", stage.status === "complete" ? "bg-primary" : "bg-border")} />
          )}
        </div>
      ))}
    </div>
  );
}
