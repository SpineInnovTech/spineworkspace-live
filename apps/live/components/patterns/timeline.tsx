import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  title: ReactNode;
  timestamp: string;
  description?: ReactNode;
  icon?: ReactNode;
  tone?: "neutral" | "primary" | "warning" | "error";
}

const toneClasses: Record<NonNullable<TimelineEntry["tone"]>, string> = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  error: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
};

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="space-y-0">
      {entries.map((entry, i) => (
        <li key={entry.id} className="relative flex gap-3 pb-6 last:pb-0">
          {i < entries.length - 1 && (
            <span className="absolute left-[15px] top-8 h-full w-px bg-border" />
          )}
          <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", toneClasses[entry.tone ?? "neutral"])}>
            {entry.icon}
          </div>
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <div className="text-sm font-medium text-foreground">{entry.title}</div>
              <span className="text-xs text-muted-foreground shrink-0">{entry.timestamp}</span>
            </div>
            {entry.description && <p className="mt-0.5 text-sm text-muted-foreground">{entry.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
