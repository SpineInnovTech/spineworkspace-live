"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid, Home, Settings } from "lucide-react";
import { useDepartment } from "@/components/providers/department-provider";
import { cn } from "@/lib/utils";

/**
 * Canonical sidebar groups — matches the Two-Path architecture:
 * User Path (Home → My Work → Communications → Personal)
 * Domain Projections (Work)
 * System Path (Platform → Administration)
 *
 * Source: apps/docs/architecture/CANONICAL_ARCHITECTURE_SPEC.mdx §17
 */
const commonGroups = [
  { id: "home", label: null },
  { id: "my-work", label: "My Work" },
  { id: "communications", label: "Communications" },
  { id: "personal", label: "Personal" },
] as const;

interface IASidebarProps {
  compact?: boolean;
  className?: string;
}

function ProfileLink({
  href,
  label,
  active,
  compact,
  external = false,
}: {
  href: string;
  label: string;
  active: boolean;
  compact: boolean;
  external?: boolean;
}) {
  const Icon = external ? Settings : href === "/home" ? Home : Grid;
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm",
        active
          ? "bg-accent font-medium text-accent-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {!compact && <span className="truncate">{label}</span>}
    </Link>
  );
}

export function IASidebar({ compact = false, className }: IASidebarProps) {
  const pathname = usePathname();
  const { department, profile, isDepartmentResolved } = useDepartment();

  return (
    <div
      className={cn(
        "h-full overflow-y-auto border-r border-border bg-background",
        compact ? "w-16" : "w-64",
        className
      )}
    >
      <div className="space-y-4 p-3">
        {!compact && (
          <div className="px-3 py-2">
            <h1 className="text-sm font-bold">{department?.name ?? "IntegrateWise"}</h1>
          </div>
        )}
        {!isDepartmentResolved || !profile ? (
          !compact && (
            <p className="px-3 py-2 text-xs text-muted-foreground">Workbench unavailable</p>
          )
        ) : (
          <nav className="space-y-4">
            {commonGroups.map((group) => {
              const items = profile.navigation.common.filter((item) => item.group === group.id);
              if (items.length === 0) return null;
              return (
                <section key={group.id} aria-label={group.label ?? "Home"} className="space-y-1">
                  {!compact && group.label && (
                    <h2 className="px-3 text-xs font-semibold uppercase text-muted-foreground">
                      {group.label}
                    </h2>
                  )}
                  {items.map((item) => (
                    <ProfileLink
                      key={item.id}
                      href={item.href}
                      label={item.label}
                      active={pathname === item.href}
                      compact={compact}
                    />
                  ))}
                </section>
              );
            })}
            <section aria-label="Work" className="space-y-1 border-t pt-3">
              {!compact && (
                <h2 className="px-3 text-xs font-semibold uppercase text-muted-foreground">Work</h2>
              )}
              {profile.navigation.work.map((view) => (
                <ProfileLink
                  key={view.id}
                  href={`/${view.path}`}
                  label={view.label}
                  active={pathname === `/${view.path}`}
                  compact={compact}
                />
              ))}
            </section>
            <section aria-label="Shared services" className="space-y-1 border-t pt-3">
              {profile.navigation.platform.map((item) => (
                <ProfileLink
                  key={item.id}
                  href={item.href}
                  label={item.label}
                  active={false}
                  compact={compact}
                  external
                />
              ))}
            </section>
          </nav>
        )}
      </div>
    </div>
  );
}
