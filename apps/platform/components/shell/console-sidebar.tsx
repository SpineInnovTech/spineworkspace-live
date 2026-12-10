"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppWindow, Boxes, Check, ChevronDown, ChevronRight, Lock, PanelLeftClose, Search, TerminalSquare, Users, X } from "lucide-react";
import type { NavGroup } from "@/lib/navigation-catalog";
import { activeConsoleGroup, matchesConsoleRoute } from "@/lib/console-navigation";
import { destinationIcon, groupIcon } from "@/lib/navigation-icons";
import { PLATFORM_SCOPE_TOOLTIP, platformScopeLabel } from "@/lib/platform-ux";
import { SignOutButton } from "@/components/access/sign-out-button";
import type { ViewerFacts } from "./console-shell";

/** Opens the header's page search. The header owns the command list and its keyboard grammar. */
export const OPEN_PAGE_SEARCH_EVENT = "iw:open-page-search";

const item = "flex h-7 w-full items-center gap-2 rounded px-2 text-[13px] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const idle = "text-slate-600 hover:bg-slate-100 hover:text-[#0B1B3A]";
const selected = "bg-primary/10 font-semibold text-link";
/** UX Pilot flagship uses a filled brand row, not an inset bar. */
const marker = "";

/**
 * Platform navigation, following the scratch-built Figma Make shell
 * (SpineInnovTech/DesignSystem src/App.tsx): a Navigation header, the product and
 * Organization / Workspace scope, page search, then uppercase destination groups.
 * Groups arrive already filtered on the server; nothing here grants access.
 */
export function ConsoleSidebar({ viewer, groups, controlGroup, surface, isOpen, collapsed, onToggleCollapsed, onClose }: {
  viewer: ViewerFacts; groups: NavGroup[]; controlGroup: NavGroup | null;
  surface: ViewerFacts["surface"]; isOpen: boolean; collapsed: boolean;
  onToggleCollapsed: () => void; onClose: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const [productOpen, setProductOpen] = useState(false);
  // The overlay on small screens always shows labels.
  const compact = collapsed && !isOpen;
  const isControl = surface === "internal-control";
  const lockedForMember = viewer.profile !== "admin";
  const activeGroup = !isControl ? activeConsoleGroup(pathname, groups) : null;
  const isOpenGroup = (group: NavGroup) => manual[group.id] ?? (activeGroup === group.id || group.defaultOpen);
  const isDestinationActive = (group: NavGroup, route: string) => activeGroup === group.id && matchesConsoleRoute(pathname, route) && !group.destinations.some((other) => other.route.length > route.length && matchesConsoleRoute(pathname, other.route));
  const scope = platformScopeLabel(viewer.tenantId, viewer.workspaceId);
  const workbenchUrl = process.env.NEXT_PUBLIC_WORKBENCH_URL || null;
  const operatorConsole = controlGroup?.id === "platform-console" ? controlGroup : null;
  const legacyControl = controlGroup && !operatorConsole ? controlGroup : null;
  const initials = viewer.userId.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "ME";

  return (
    <aside
      id="console-navigation"
      aria-label="Primary navigation"
      className={`${isOpen ? "fixed bottom-0 left-0 top-12 z-50 flex w-72 max-w-[calc(100vw-44px)] shadow-xl" : "hidden"} min-h-0 flex-col border-r border-border bg-card md:static md:z-auto md:flex md:max-w-none md:shrink-0 md:shadow-sm md:transition-[width] md:motion-reduce:transition-none ${compact ? "md:w-16" : "md:w-64"}`}
    >
      <div className={`flex h-12 shrink-0 items-center border-b border-border bg-muted/30 px-3 ${compact ? "justify-center" : "justify-between"}`}>
        {compact ? null : <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Navigation</span>}
        <button type="button" onClick={onToggleCollapsed} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} aria-pressed={collapsed}
          className={`hidden size-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground md:inline-flex ${focus}`}>
          <PanelLeftClose className={`size-4 ${collapsed ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close navigation"
          className={`inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground md:hidden ${focus}`}>
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {compact ? null : (
        <div className="shrink-0 space-y-2 border-b border-border p-3">
          <button type="button" onClick={() => setProductOpen((value) => !value)} aria-expanded={productOpen} aria-controls="console-products"
            className={`flex w-full items-center gap-2 rounded-sm border border-transparent px-2 py-1.5 text-left hover:border-border hover:bg-muted/50 ${focus}`}>
            <AppWindow className="size-4 shrink-0 text-link" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold">{isControl ? "Legacy Control Board" : "Platform"}</span>
              <span className="block text-[11px] text-muted-foreground">Product switcher</span>
            </span>
            <ChevronDown className={`size-3.5 shrink-0 text-muted-foreground ${productOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {productOpen ? (
            <ul id="console-products" className="space-y-0.5 rounded-sm border border-border bg-card p-1.5 shadow-sm">
              <li><Link href="/" onClick={onClose} className={`${item} ${!isControl ? selected : idle}`}>
                <Boxes className="size-3.5" aria-hidden="true" />Platform{!isControl ? <Check className="ml-auto size-3.5" aria-hidden="true" /> : null}
              </Link></li>
              {workbenchUrl ? <li><a href={workbenchUrl} referrerPolicy="no-referrer" rel="noreferrer" className={`${item} ${idle}`}>
                <Users className="size-3.5" aria-hidden="true" />Human Workbench
              </a></li> : null}
              {operatorConsole ? <li><a href={operatorConsole.route} referrerPolicy="no-referrer" rel="noreferrer" title="Open the separately authorized Platform Console" className={`${item} ${idle}`}>
                <TerminalSquare className="size-3.5" aria-hidden="true" />{operatorConsole.label}
              </a></li> : null}
            </ul>
          ) : null}
          {!isControl ? (
            <Link href="/account" onClick={onClose} title={PLATFORM_SCOPE_TOOLTIP} aria-label={`Scope ${scope}, ${viewer.environment}`}
              className={`flex w-full items-center gap-2 rounded-sm border border-border bg-background px-3 py-2 shadow-xs hover:bg-accent ${focus}`}>
              <Users className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium">Organization / Workspace</span>
                <span className="mt-0.5 flex min-w-0 items-center gap-1.5">
                  <span className="min-w-0 truncate text-[11px] text-muted-foreground">{scope}</span>
                  <span className="shrink-0 rounded-sm border border-border px-1 text-[11px] capitalize leading-4 text-muted-foreground">{viewer.environment}</span>
                </span>
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          ) : <p className="px-2 text-xs text-muted-foreground">Platform operations</p>}
          <p className="flex items-center gap-2 px-2 text-[11px] text-muted-foreground">
            <span className="size-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
            One Access session · {viewer.profile}
          </p>
        </div>
      )}

      <div className="shrink-0 border-b border-border bg-muted/20 p-3">
        <button type="button" onClick={() => { onClose(); window.dispatchEvent(new Event(OPEN_PAGE_SEARCH_EVENT)); }}
          aria-label="Search platform" title="Search platform (⌘K)"
          className={`flex h-9 w-full items-center gap-2 rounded-sm border border-border bg-background text-sm shadow-xs hover:bg-accent ${focus} ${compact ? "justify-center" : "px-3"}`}>
          <Search className="size-4 shrink-0" aria-hidden="true" />
          {compact ? null : <><span className="flex-1 text-left text-muted-foreground">Search platform</span><kbd className="font-mono text-[11px] text-muted-foreground">⌘K</kbd></>}
        </button>
      </div>

      <nav aria-label="Console areas" className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group) => {
          const Icon = groupIcon(group.icon);
          const active = activeGroup === group.id;
          if (compact) {
            const groupLocked = lockedForMember && group.destinations.every((destination) => destination.adminOnly);
            const label = groupLocked ? `${group.label} (organization owners and admins only)` : group.label;
            const destination = group.destinations.find((item) => item.route === group.route) ?? group.destinations[0];
            if (!destination) return null;
            return <Link key={group.id} href={destination.route} title={label} aria-label={label} aria-current={active ? "location" : undefined} onClick={onClose}
              className={`${item} relative mb-0.5 justify-center px-0 ${active ? `${selected} ${marker}` : idle}`}>
              <Icon className="size-4" aria-hidden="true" />
              {groupLocked ? <Lock className="absolute bottom-1 right-2 size-2.5" aria-hidden="true" /> : null}
            </Link>;
          }
          const open = isOpenGroup(group);
          return <section key={group.id} className="mb-3">
            <button type="button" aria-expanded={open} aria-controls={`nav-group-${group.id}`} onClick={() => setManual((previous) => ({ ...previous, [group.id]: !open }))}
              className={`mb-1 flex h-7 w-full items-center gap-1.5 rounded-sm px-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground hover:bg-accent ${focus}`}>
              <Icon className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{group.label}</span>
              {lockedForMember && group.destinations.every((destination) => destination.adminOnly) ? <Lock className="size-3 shrink-0" aria-hidden="true" /> : null}
              <ChevronDown className={`size-3 shrink-0 transition-transform motion-reduce:transition-none ${open ? "" : "-rotate-90"}`} aria-hidden="true" />
            </button>
            {open ? <ul id={`nav-group-${group.id}`} className="space-y-0.5">
              {group.destinations.map((destination) => {
                const current = !isControl && isDestinationActive(group, destination.route);
                const ItemIcon = destinationIcon(destination.id, group.icon);
                return <li key={destination.id}>
                  <Link href={destination.route} title={destination.description} onClick={onClose} aria-current={current ? "page" : undefined} className={`${item} ${current ? `${selected} ${marker}` : idle}`}>
                    <ItemIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{destination.label}</span>
                    {lockedForMember && destination.adminOnly ? <span className="shrink-0 text-muted-foreground"><Lock className="size-3.5" aria-hidden="true" /><span className="sr-only">Organization owners and admins only</span></span> : null}
                    {destination.binding !== "bound" ? <span className="inline-flex size-1.5 shrink-0 rounded-full border border-current opacity-60" title={destination.binding === "contract" ? "Binding not verified" : "Unsupported"}><span className="sr-only">{destination.binding === "contract" ? "Binding not verified" : "Unsupported"}</span></span> : null}
                    {current ? <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" /> : null}
                  </Link>
                </li>;
              })}
            </ul> : null}
          </section>;
        })}

        {operatorConsole ? <section className="mt-4 border-t border-border pt-3">
          <a href={operatorConsole.route} onClick={onClose} referrerPolicy="no-referrer" rel="noreferrer" title="Open the separately authorized Platform Console" aria-label={compact ? operatorConsole.label : undefined}
            className={`${item} ${compact ? "justify-center px-0" : ""} ${idle}`}>
            <TerminalSquare className="size-4 shrink-0" aria-hidden="true" />{compact ? null : <span className="min-w-0 flex-1 truncate">{operatorConsole.label}</span>}
          </a>
        </section> : null}

        {legacyControl ? <section className="mt-4 border-t border-border pt-3">
          <Link href={legacyControl.route} onClick={onClose} title={isControl ? "Legacy operator routes" : "Open the separately authorized Platform Console"} aria-label={compact ? legacyControl.label : undefined}
            className={`${item} ${compact ? "justify-center px-0" : ""} ${isControl ? selected : idle}`}>
            <TerminalSquare className="size-4 shrink-0" aria-hidden="true" />{compact ? null : <span className="min-w-0 flex-1 truncate">{legacyControl.label}</span>}
          </Link>
          {isControl && !compact ? <ul className="mt-1 space-y-0.5">{legacyControl.destinations.map((destination) => {
            const current = isDestinationActive(legacyControl, destination.route);
            return <li key={destination.id}><Link href={destination.route} onClick={onClose} aria-current={current ? "page" : undefined} className={`${item} pl-9 ${current ? `${selected} ${marker}` : idle}`}>{destination.label}</Link></li>;
          })}</ul> : null}
        </section> : null}
      </nav>

      <div className={`shrink-0 border-t border-border ${compact ? "flex justify-center p-2" : "p-3"}`}>
        {compact ? <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-link" title={viewer.userId}>
          <span aria-hidden="true">{initials}</span><span className="sr-only">{viewer.userId}</span>
        </span> : <>
          {!isControl ? (
            <Link href="/account" onClick={onClose} className={`flex w-full items-center gap-2 rounded-sm px-2 py-2 hover:bg-accent ${focus}`}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-link" aria-hidden="true">{initials}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium">My Profile</span>
                <span className="block truncate text-[11px] text-muted-foreground" title={`${viewer.userId} · ${viewer.profile}`}>{viewer.userId} · {viewer.profile}</span>
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          ) : (
            <div className="flex items-center gap-2 px-2 py-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-link" aria-hidden="true">{initials}</span>
              <span className="min-w-0 flex-1 truncate text-xs font-medium" title={viewer.userId}>{viewer.userId}</span>
            </div>
          )}
          <SignOutButton variant="navigation" />
        </>}
      </div>
    </aside>
  );
}
