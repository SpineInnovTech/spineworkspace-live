import type { ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  Card as DesignSystemCard,
  KPI,
  PageHeader as DesignSystemPageHeader,
  cn,
} from "@spineworkspace/design-system";

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({ children, className, padding = true }: CardProps) {
  return (
    <DesignSystemCard className={cn("gap-0", !padding && "py-0", className)}>
      {children}
    </DesignSystemCard>
  );
}

interface StatsCardProps {
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  icon?: ReactNode;
  iconBg?: string;
  description?: string;
}

export function StatsCard({ label, value, change, trend, icon, iconBg, description }: StatsCardProps) {
  return (
    <KPI
      label={label}
      value={value}
      delta={change}
      tone={trend === "up" ? "success" : trend === "down" ? "danger" : "neutral"}
      hint={
        <span className="flex items-center gap-2">
          {icon ? (
            <span className={cn("flex size-7 items-center justify-center rounded-md", iconBg || "bg-primary/10 text-primary")}>
              {trend === "up" ? <TrendingUp className="size-3.5" /> : trend === "down" ? <TrendingDown className="size-3.5" /> : icon}
            </span>
          ) : null}
          <span>{description || (trend && trend !== "neutral" ? "vs last month" : "")}</span>
        </span>
      }
    />
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export function PageHeader({ title, description, action, breadcrumbs }: PageHeaderProps) {
  return (
    <DesignSystemPageHeader
      title={title}
      description={description}
      breadcrumb={breadcrumbs?.map((crumb) => crumb.label).join(" / ")}
      actions={action}
    />
  );
}
