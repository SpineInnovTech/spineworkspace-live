"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Boxes,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Code2,
  Database,
  GitBranch,
  Home,
  PlugZap,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TerminalSquare,
  X,
} from "lucide-react";
import { LogoMark } from "@spineworkspace/design-system";
import type { NavGroup } from "@/lib/navigation-catalog";
import type { ViewerFacts } from "./console-shell";

const groupIcon: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  plug: PlugZap,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  boxes: Boxes,
  database: Database,
  "git-branch": GitBranch,
  shield: ShieldCheck,
  code: Code2,
  settings: Settings2,
  terminal: TerminalSquare,
};

function isActiveRoute(pathname: string, route: string): boolean {
  if (route === "/") return pathname === "/";
  return pathname === route || pathname.startsWith(`${route}/`);
}

function groupIsActive(pathname: string, group: NavGroup): boolean {
  if (group.route === "/") return pathname === "/" || group.destinations.some((d) => d.route !== "/" && isActiveRoute(pathname, d.route));
  return isActiveRoute(pathname, group.route);
}

export function ConsoleSidebar({
  viewer,
  groups,
  controlGroup,
  surface,
  isOpen,
  collapsed,
  onToggleCollapsed,
  onClose,
}: {
  viewer: ViewerFacts;
  groups: NavGroup[];
  controlGroup: NavGroup | null;
  surface: "console" | "control";
  isOpen: boolean;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onClose: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const [manual, setManual] = useState<Record<string, boolean>>({});

  const isGroupOpen = (group: NavGroup) =>
    manual[group.id] ?? (groupIsActive(pathname, group) || group.defaultOpen);

  const toggle = (group: NavGroup) =>
    setManual((prev) => ({ ...prev, [group.id]: !isGroupOpen(group) }));

  const width = collapsed ? "md:w-14" : "md:w-60";

  return (
    <aside
      id="console-navigation"
      aria-label="Primary navigation"
      className={`fixed left-0 top-0 z-40 flex h-dvh w-60 shrink-0 flex-col border-r border-border bg-card text-card-foreground md:relative ${width} ${
        isOpen ? "flex" : "hidden md:flex"
      }`}
    >
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
        <Link href="/" className="flex items-center gap-2" aria-label="Spine Platform Console home">
          <LogoMark className="h-6 w-6" />
          {!collapsed ? (
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight">Spine</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Platform Console
              </span>
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-accent md:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-2" aria-label="Console areas">
        {groups.map((group) => {
          const Icon = groupIcon[group.icon] ?? Home;
          const active = surface === "console" && groupIsActive(pathname, group);
          const open = isGroupOpen(group);
          const single = group.destinations.length <= 1;

          if (collapsed) {
            return (
              <Link
                key={group.id}
                href={group.route}
                title={group.label}
                aria-current={active ? "page" : undefined}
                onClick={onClose}
                className={`flex h-9 items-center justify-center rounded-md ${
                  active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="sr-only">{group.label}</span>
              </Link>
            );
          }

          return (
            <div key={group.id} className="flex flex-col">
              <div className="flex items-center">
                <Link
                  href={group.route}
                  onClick={onClose}
                  aria-current={active && single ? "page" : undefined}
                  className={`flex h-8 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : ""}`} />
                  <span className="truncate">{group.label}</span>
                </Link>
                {!single ? (
                  <button
                    type="button"
                    onClick={() => toggle(group)}
                    aria-expanded={open}
                    aria-label={`${open ? "Collapse" : "Expand"} ${group.label}`}
                    className="flex h-8 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                ) : null}
              </div>
              {!single && open ? (
                <ul className="mb-1 ml-[18px] flex flex-col gap-px border-l border-border pl-2">
                  {group.destinations.map((dest) => {
                    const destActive = surface === "console" && isActiveRoute(pathname, dest.route) &&
                      // Prefer the most specific match among siblings.
                      !group.destinations.some(
                        (o) => o !== dest && o.route.length > dest.route.length && isActiveRoute(pathname, o.route)
                      );
                    return (
                      <li key={dest.id}>
                        <Link
                          href={dest.route}
                          onClick={onClose}
                          title={dest.description}
                          aria-current={destActive ? "page" : undefined}
                          className={`flex h-7 items-center gap-2 rounded-md px-2 text-xs ${
                            destActive
                              ? "bg-accent text-foreground"
                              : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                          }`}
                        >
                          <span className="truncate">{dest.label}</span>
                          {dest.binding !== "bound" ? (
                            <span
                              aria-label={dest.binding === "contract" ? "needs contract" : "unsupported"}
                              className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${
                                dest.binding === "contract" ? "border border-muted-foreground/50" : "bg-muted-foreground/40"
                              }`}
                            />
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </nav>

      {controlGroup ? (
        <div className="border-t border-border px-2 py-2">
          <Link
            href={controlGroup.route}
            onClick={onClose}
            title="Platform Control Board — operator boundary"
            aria-current={surface === "control" ? "page" : undefined}
            className={`flex h-9 items-center gap-2.5 rounded-md px-2 text-[13px] font-medium ${
              surface === "control"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            } ${collapsed ? "justify-center" : ""}`}
          >
            <TerminalSquare className="h-4 w-4 shrink-0" />
            {!collapsed ? <span className="truncate">Control Board</span> : <span className="sr-only">Control Board</span>}
          </Link>
          {surface === "control" && !collapsed ? (
            <ul className="mt-1 ml-[18px] flex flex-col gap-px border-l border-border pl-2">
              {controlGroup.destinations.map((dest) => {
                const destActive = isActiveRoute(pathname, dest.route);
                return (
                  <li key={dest.id}>
                    <Link
                      href={dest.route}
                      onClick={onClose}
                      aria-current={destActive ? "page" : undefined}
                      className={`flex h-7 items-center rounded-md px-2 text-xs ${
                        destActive ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      <span className="truncate">{dest.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="hidden items-center justify-between border-t border-border px-2 py-2 md:flex">
        {!collapsed ? (
          <div className="min-w-0 px-1">
            <p className="truncate text-xs font-medium">{viewer.userId}</p>
            <p className="truncate font-mono text-[10px] text-muted-foreground">
              {viewer.profile} · {viewer.tenantId}
            </p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          aria-pressed={collapsed}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          {collapsed ? <ChevronsRight className="h-3.5 w-3.5" /> : <ChevronsLeft className="h-3.5 w-3.5" />}
        </button>
      </div>
    </aside>
  );
}
