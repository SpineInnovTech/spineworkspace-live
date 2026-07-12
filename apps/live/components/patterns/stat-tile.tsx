import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  trend?: { label: string; positive?: boolean };
  className?: string;
}

export function StatTile({ label, value, icon, trend, className }: StatTileProps) {
  return (
    <Card className={cn("p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <div className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">{value}</div>
      {trend && (
        <p className={cn("mt-1 text-xs font-medium", trend.positive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
          {trend.label}
        </p>
      )}
    </Card>
  );
}
