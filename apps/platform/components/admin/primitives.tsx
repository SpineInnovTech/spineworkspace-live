import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import {
  Card as DesignSystemCard,
  KPI,
  PlatformBadge,
  StatusDot as DesignSystemStatusDot,
  cn,
} from "@spineworkspace/design-system";
import type { Health, Trend } from "@/lib/admin-data";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <DesignSystemCard className={cn("gap-0 py-0", className)}>{children}</DesignSystemCard>;
}

export function CardHeader({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
}) {
  return (
    <KPI
      label={label}
      value={value}
      hint={
        <span className="flex items-center gap-2">
          <Icon className="size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{sub}</span>
        </span>
      }
    />
  );
}

export function StatusDot({ health }: { health: Health }) {
  const tone = health === "healthy" ? "success" : health === "degraded" ? "warning" : "danger";
  return <DesignSystemStatusDot tone={tone} />;
}

type Tone = "neutral" | "success" | "warning" | "danger" | "info";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return <PlatformBadge tone={tone}>{children}</PlatformBadge>;
}

export function TrendPill({ trend, delta }: { trend: Trend; delta: string }) {
  const Icon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;
  const tone = trend === "up" ? "text-success" : trend === "down" ? "text-destructive" : "text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", tone)}>
      <Icon className="size-3" aria-hidden />
      {delta}
    </span>
  );
}

export function Bar({
  value,
  tone = "primary",
}: {
  value: number;
  tone?: "primary" | "success" | "danger";
}) {
  const color = tone === "success" ? "bg-success" : tone === "danger" ? "bg-destructive" : "bg-primary";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={cn("h-full rounded-full transition", color)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
