"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
interface BreadcrumbItem { label: string; href?: string; }
interface PageHeaderProps { title: string; description?: string; breadcrumbs?: BreadcrumbItem[]; actions?: ReactNode; meta?: ReactNode; }
export function PageHeader({ title, description, breadcrumbs, actions, meta }: PageHeaderProps) {
  return (
    <div className="border-b border-border bg-card">
      <div className="px-6 py-5">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-2">
            <ol className="flex items-center gap-1 text-xs text-muted-foreground">
              {breadcrumbs.map((crumb, i) => (
                <li key={crumb.label} className="flex items-center gap-1">
                  {i > 0 ? <ChevronRight className="size-3 shrink-0" /> : null}
                  {crumb.href ? <Link href={crumb.href} className="hover:text-foreground hover:underline">{crumb.label}</Link> : <span className="font-medium text-foreground">{crumb.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-foreground text-balance">{title}</h1>
            {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground text-pretty">{description}</p> : null}
            {meta ? <div className="mt-2 flex items-center gap-2">{meta}</div> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}
