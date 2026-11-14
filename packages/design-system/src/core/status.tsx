import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const dotTone: Record<StatusTone, string> = {
  success: "bg-success-muted-foreground",
  warning: "bg-warning-muted-foreground",
  danger: "bg-danger-muted-foreground",
  info: "bg-info-muted-foreground",
  neutral: "bg-muted-foreground",
};

const pillTone: Record<StatusTone, string> = {
  success: "border-success/40 bg-success-muted text-success-muted-foreground",
  warning: "border-warning/40 bg-warning-muted text-warning-muted-foreground",
  danger: "border-destructive/40 bg-danger-muted text-danger-muted-foreground",
  info: "border-info/40 bg-info-muted text-info-muted-foreground",
  neutral: "border-border bg-muted text-muted-foreground",
};

export function StatusDot({
  tone = "neutral",
  className,
}: {
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("inline-block h-2 w-2 shrink-0 rounded-full", dotTone[tone], className)}
    />
  );
}

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: StatusTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium leading-5",
        pillTone[tone],
        className
      )}
    >
      <StatusDot tone={tone} />
      {children}
    </span>
  );
}
