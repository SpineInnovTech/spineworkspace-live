"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader as DesignSystemPageHeader } from "@spineworkspace/design-system/primitives";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  meta?: ReactNode;
}

export function PageHeader({ title, description, breadcrumbs, actions, meta }: PageHeaderProps) {
  const breadcrumb = breadcrumbs?.length ? (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1">
        {breadcrumbs.map((crumb, index) => (
          <li key={crumb.label} className="flex items-center gap-1">
            {index > 0 ? <ChevronRight className="size-3 shrink-0" aria-hidden /> : null}
            {crumb.href ? (
              <Link href={crumb.href} className="hover:text-foreground hover:underline">
                {crumb.label}
              </Link>
            ) : (
              <span className="font-medium text-foreground">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  ) : undefined;

  return (
    <div className="[&_h1]:font-display">
      <DesignSystemPageHeader
        variant="enterprise"
        title={title}
        description={description}
        breadcrumb={breadcrumb}
        actions={meta || actions ? <>{meta}{actions}</> : undefined}
      />
    </div>
  );
}
