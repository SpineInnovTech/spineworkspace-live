"use client";

import type { ReactNode } from "react";
import { cn } from "@/components/ui/utils";

export interface WorkbenchLayoutProps {
  title?: string;
  description?: string;
  headerMeta?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function WorkbenchLayout({
  title,
  description,
  headerMeta,
  headerActions,
  children,
  className,
}: WorkbenchLayoutProps) {
  return (
    <div className={cn("flex h-full w-full flex-col", className)}>
      {(title || headerActions || headerMeta) && (
        <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[#d8d0c0] bg-white px-6 py-4">
          <div className="min-w-0">
            {title ? (
              <h2 className="truncate text-lg font-semibold text-[#0c0c0c]">{title}</h2>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-sm text-[#5a5550]">{description}</p>
            ) : null}
            {headerMeta ? <div className="mt-2">{headerMeta}</div> : null}
          </div>

          {headerActions ? (
            <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
          ) : null}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-auto p-6">{children}</div>
    </div>
  );
}
