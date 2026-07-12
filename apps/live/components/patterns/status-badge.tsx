import { cn } from "@/lib/utils";

export type StatusTone = "neutral" | "success" | "warning" | "error" | "info" | "brand";

const toneClasses: Record<StatusTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  error: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  info: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",
  brand: "bg-primary/10 text-primary",
};

const dotClasses: Record<StatusTone, string> = {
  neutral: "bg-muted-foreground",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
  info: "bg-blue-500",
  brand: "bg-primary",
};

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  withDot?: boolean;
  className?: string;
}

export function StatusBadge({ label, tone = "neutral", withDot = true, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        toneClasses[tone],
        className
      )}
    >
      {withDot && <span className={cn("size-1.5 rounded-full", dotClasses[tone])} />}
      {label}
    </span>
  );
}
