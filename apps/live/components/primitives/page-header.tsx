"use client";

import type { ReactNode } from "react";
import { cn } from "@/components/ui/utils";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export type PageStatusVariant = "default" | "success" | "warning" | "danger" | "info";

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  primaryAction?: ReactNode;
  secondaryActions?: ReactNode[];
  status?: {
    label: string;
    variant?: PageStatusVariant;
  };
  className?: string;
}

const statusClasses: Record<string, string> = {
  default: "border border-[#d8d0c0] bg-[#f4f0e8] text-[#5a5550]",
  success: "border border-[#3d7a50]/20 bg-[#3d7a50]/10 text-[#2d5a3d]",
  warning: "border border-[#b8943f]/20 bg-[#f0e0b0]/70 text-[#8c6d2b]",
  danger: "border border-[#8b2020]/20 bg-[#f5e0e0] text-[#8b2020]",
  info: "border border-[#28332c]/15 bg-[#28332c]/10 text-[#28332c]",
};

export function PageHeader({
  title,
  description,
  breadcrumbs,
  primaryAction,
  secondaryActions,
  status,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-[#8a8580]">
              {breadcrumbs.map((item, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span key={index} className="inline-flex items-center gap-1">
                    {index > 0 && <ChevronRight className="h-3 w-3 text-[#c4baa8]" />}
                    {isLast || !item.href ? (
                      <span className="font-medium text-[#5a5550]">{item.label}</span>
                    ) : item.onClick ? (
                      <button
                        type="button"
                        onClick={item.onClick}
                        className="hover:text-[#2d5a3d] transition-colors"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <span className="hover:text-[#2d5a3d] transition-colors">{item.label}</span>
                    )}
                  </span>
                );
              })}
            </nav>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-[#0c0c0c] tracking-tight">{title}</h1>
            {status ? (
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                  statusClasses[status.variant || "default"]
                )}
              >
                {status.label}
              </span>
            ) : null}
          </div>

          {description && (
            <p className="text-sm text-[#5a5550] max-w-2xl leading-relaxed">{description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {secondaryActions}
          {primaryAction}
        </div>
      </div>
    </div>
  );
}
