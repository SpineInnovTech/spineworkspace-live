"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { useTenant } from "@/contexts/tenant-context";

export interface UsageMeterProps {
  metricKey: string;
  label: string;
  className?: string;
  compact?: boolean;
  formatValue?: (value: number) => string;
  formatLimit?: (limit: number | "unlimited") => string;
}

export function UsageMeter({
  metricKey,
  label,
  className,
  compact = false,
  formatValue = (v) => v.toLocaleString(),
  formatLimit = (l) =>
    l === "unlimited" ? "∞" : typeof l === "number" ? l.toLocaleString() : String(l),
}: UsageMeterProps) {
  const { limits, usage } = useTenant();

  const currentUsage = (usage?.[metricKey] ?? 0) as number;
  const limit = limits?.[metricKey];
  const isUnlimited = limit === "unlimited" || limit === undefined;
  const percentage = isUnlimited ? 0 : (currentUsage / (limit as number)) * 100;
  const cappedPercentage = Math.min(100, Math.max(0, percentage));

  const getTextColor = () => {
    if (isUnlimited) return "text-muted-foreground";
    if (percentage >= 95) return "text-red-600";
    if (percentage >= 80) return "text-amber-600";
    return "text-muted-foreground";
  };

  if (compact) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Progress
          value={isUnlimited ? 0 : cappedPercentage}
          max={100}
          className={cn("h-2 flex-1", isUnlimited && "opacity-50")}
        />
        <span className={cn("text-xs tabular-nums", getTextColor())}>
          {formatValue(currentUsage)}/{formatLimit((limit ?? "unlimited") as number | "unlimited")}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <span className={cn("text-sm tabular-nums", getTextColor())}>
          {formatValue(currentUsage)} /{" "}
          {formatLimit((limit as number | "unlimited") ?? "unlimited")}
        </span>
      </div>
      <div className="relative">
        <Progress
          value={isUnlimited ? 0 : cappedPercentage}
          max={100}
          className={cn(
            "h-2",
            isUnlimited && "opacity-50",
            !isUnlimited && percentage >= 95 && "[&>div]:bg-red-500",
            !isUnlimited && percentage >= 80 && percentage < 95 && "[&>div]:bg-amber-500"
          )}
        />
      </div>
      {!isUnlimited && percentage >= 80 && (
        <p className={cn("text-xs", getTextColor())}>
          {percentage >= 95 ? "Limit almost reached. Upgrade for more." : "Approaching limit."}
        </p>
      )}
    </div>
  );
}

export function useUsage(metricKey: string) {
  const { limits, usage } = useTenant();

  return React.useMemo(() => {
    const currentUsage = (usage?.[metricKey] ?? 0) as number;
    const limit = limits?.[metricKey];
    const isUnlimited = limit === "unlimited" || limit === undefined;
    const percentage = isUnlimited ? 0 : (currentUsage / (limit as number)) * 100;

    return {
      current: currentUsage,
      limit,
      isUnlimited,
      percentage,
      isNearLimit: percentage >= 80,
      isAtLimit: percentage >= 100,
    };
  }, [limits, usage, metricKey]);
}
