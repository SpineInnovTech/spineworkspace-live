"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid, Home, Settings } from "lucide-react";
import { useDepartment } from "@/components/providers/department-provider";
import { cn } from "@/lib/utils";

/**
 * Canonical sidebar groups — matches the SpineWorkspace Information Architecture:
 * User Path (Home → My Work → Communications → Personal)
 * Connected Ecosystem (what approved tools, information, and actions are available)
 * Domain Projections (Work)
 * System Path (Platform & Administration → Platform / Administration / Commercial)
 *
 * Only Work adapts dynamically; the shell stays stable and human-readable.
 */
const commonGroups = [
  { id: "home", label: null },
  { id: "my-work", label: "My Work" },
  { id: "communications", label: "Communications" },
  { id: "personal", label: "Personal" },
] as const;

/**
 * System-path subgroups — the frozen canonical sidebar nests Connected
 * Ecosystem under Platform and Plan & Usage (commercial) under Administration.
 * `profile.navigation.platform` arrives flat, tagged with `group`; the
 * `profile.navigation.ecosystem` list is the Connected Ecosystem surface.
 * Rendered as two top-level sections: Platform and Administration.
 */
const PLATFORM_GROUP = "platform";
const ADMIN_GROUP = "administration";
const COMMERCIAL_GROUP = "commercial";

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
  const Icon = external ? Settings : href === "/workspace/home" ? Home : Grid;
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

type NavItem = {
  id: string;
  label: string;
  href: string;
  group?: string;
  external?: boolean;
};

function SystemSubsection({
  label,
  items,
  pathname,
  compact,
}: {
  label: string | null;
  items: NavItem[];
  pathname: string;
  compact: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1 pt-1">
      {!compact && label && (
        <h3 className="px-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">
          {label}
        </h3>
      )}
      {items.map((item) => (
        <ProfileLink
          key={item.id}
          href={item.href}
          label={item.label}
          active={pathname === item.href}
          compact={compact}
          external={item.external ?? false}
        />
      ))}
    </div>
  );
}

export function IASidebar({ compact = false, className }: IASidebarProps) {
  const pathname = usePathname();
  const { department, profile, isDepartmentResolved } = useDepartment();

  const platformItems =
    profile?.navigation.platform.filter((item) => item.group === PLATFORM_GROUP) ?? [];
  const ecosystemItems = (profile?.navigation.ecosystem ?? []) as NavItem[];
  const administrationItems =
    profile?.navigation.platform.filter((item) => item.group === ADMIN_GROUP) ?? [];
  const commercialItems =
    profile?.navigation.platform.filter((item) => item.group === COMMERCIAL_GROUP) ?? [];

  return (
    <div
      data-testid="ia-sidebar"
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
              {profile.navigation.work.map((view) => {
                const href = profile.projectionId
                  ? `/workspace/work/${profile.projectionId}/${view.path}`
                  : `/workspace/work/${view.path}`;
                return (
                  <ProfileLink
                    key={view.id}
                    href={href}
                    label={view.label}
                    active={pathname === href}
                    compact={compact}
                  />
                );
              })}
            </section>
            {platformItems.length + ecosystemItems.length > 0 && (
              <section aria-label="Platform" className="space-y-1 border-t pt-3">
                {!compact && (
                  <h2 className="px-3 text-xs font-semibold uppercase text-muted-foreground">
                    Platform
                  </h2>
                )}
                <SystemSubsection
                  label={null}
                  items={platformItems}
                  pathname={pathname}
                  compact={compact}
                />
                <SystemSubsection
                  label="Connected Ecosystem"
                  items={ecosystemItems}
                  pathname={pathname}
                  compact={compact}
                />
              </section>
            )}
            {administrationItems.length + commercialItems.length > 0 && (
              <section aria-label="Administration" className="space-y-1 border-t pt-3">
                {!compact && (
                  <h2 className="px-3 text-xs font-semibold uppercase text-muted-foreground">
                    Administration
                  </h2>
                )}
                <SystemSubsection
                  label={null}
                  items={administrationItems}
                  pathname={pathname}
                  compact={compact}
                />
                <SystemSubsection
                  label="Plan & Usage"
                  items={commercialItems}
                  pathname={pathname}
                  compact={compact}
                />
              </section>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
