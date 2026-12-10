"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Boxes, Building2, Check, ChevronDown, ChevronsUpDown, KeyRound, Layers3, Lock, MoreHorizontal, PanelLeftClose, Sparkles, TerminalSquare, Users, X } from "lucide-react";
import { LogoMark } from "@spineworkspace/design-system/primitives";
import type { NavGroup } from "@/lib/navigation-catalog";
import { activeConsoleGroup, matchesConsoleRoute, TWIN_HOME_ROUTE } from "@/lib/console-navigation";
import { groupIcon } from "@/lib/navigation-icons";
import { PLATFORM_SCOPE_TOOLTIP } from "@/lib/platform-ux";
import { SignOutButton } from "@/components/access/sign-out-button";
import type { ViewerFacts } from "./console-shell";

/** Opens the header's page search. The header owns the command list and its keyboard grammar. */
export const OPEN_PAGE_SEARCH_EVENT = "iw:open-page-search";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const idle = "text-muted-foreground hover:bg-muted hover:text-foreground";
const selected = "bg-[#EFF6FF] font-medium text-link";

/** Display label for the server-resolved One Access profile. Presentation only; it grants nothing. */
export function profileLabel(profile: string): string {
  switch (profile) {
    case "admin": return "Organization admin";
    case "operator": return "Operator";
    case "integrator": return "Integrator";
    case "member": return "Member";
    case "guest": return "Guest";
    default: return profile;
  }
}

/**
 * Platform Console navigation, following the UX Pilot Platform Console set (design 14): the
 * product mark, the Organization, Workspace and Environment the session resolved, Overview,
 * then one collapsible group per Platform module, the Spine principle and the signed-in person.
 * Groups arrive already filtered on the server; nothing here grants access, and the scope
 * boxes display the verified session rather than choosing it.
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
  const workbenchUrl = process.env.NEXT_PUBLIC_WORKBENCH_URL || null;
  const operatorConsole = controlGroup?.id === "platform-console" ? controlGroup : null;
  const legacyControl = controlGroup && !operatorConsole ? controlGroup : null;
  const initials = viewer.userId.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "ME";
  const production = viewer.environment === "production";
  // Overview renders as one row rather than a collapsible group, as in the design.
  const isFlat = (group: NavGroup) => group.id === "home" && group.destinations.length === 1;

  return (
    <aside
      id="console-navigation"
      aria-label="Primary navigation"
      className={`${isOpen ? "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[calc(100vw-44px)] shadow-xl" : "hidden"} min-h-0 flex-col border-r border-border bg-card md:static md:z-auto md:flex md:max-w-none md:shrink-0 md:shadow-none md:transition-[width] md:motion-reduce:transition-none ${compact ? "md:w-16" : "md:w-64"}`}
    >
      <div className={`relative flex h-14 shrink-0 items-center gap-2 border-b border-border px-3 ${compact ? "justify-center" : ""}`}>
        {compact ? (
          <Link href="/" aria-label="Spine Platform home" className={`flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground ${focus}`}>
            <LogoMark size="sm" variant="on-dark" aria-label="" />
          </Link>
        ) : (
          <button type="button" onClick={() => setProductOpen((value) => !value)} aria-expanded={productOpen} aria-controls="console-products"
            aria-label="Switch product"
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1 py-1 text-left hover:bg-muted ${focus}`}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground" aria-hidden="true">
              <LogoMark size="sm" variant="on-dark" aria-label="" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold leading-5 text-foreground">{isControl ? "Legacy Control Board" : "Spine Platform"}</span>
              <span className="block truncate text-[11px] font-medium uppercase leading-4 tracking-wider text-muted-foreground">Platform Console</span>
            </span>
            <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={onToggleCollapsed} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} aria-pressed={collapsed}
          className={`hidden size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:inline-flex ${compact ? "absolute -right-3.5 top-3.5 z-10 border border-border bg-card shadow-sm" : ""} ${focus}`}>
          <PanelLeftClose className={`size-4 ${collapsed ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close navigation"
          className={`inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground md:hidden ${focus}`}>
          <X className="size-4" aria-hidden="true" />
        </button>
        {productOpen && !compact ? (
          <nav aria-label="Applications" className="absolute inset-x-3 top-full z-20 mt-1">
            <ul id="console-products" className="space-y-0.5 rounded-md border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
              <li><Link href="/" onClick={() => { setProductOpen(false); onClose(); }} aria-current={!isControl ? "page" : undefined} className={`flex h-8 items-center gap-2 rounded px-2 text-[13px] ${!isControl ? selected : idle} ${focus}`}>
                <Boxes className="size-3.5" aria-hidden="true" />Spine Platform{!isControl ? <Check className="ml-auto size-3.5" aria-hidden="true" /> : null}
              </Link></li>
              <li><a href={TWIN_HOME_ROUTE} className={`flex h-8 items-center gap-2 rounded px-2 text-[13px] ${idle} ${focus}`}>
                <Sparkles className="size-3.5" aria-hidden="true" />Twin Home
              </a></li>
              {workbenchUrl ? <li><a href={workbenchUrl} referrerPolicy="no-referrer" rel="noreferrer" className={`flex h-8 items-center gap-2 rounded px-2 text-[13px] ${idle} ${focus}`}>
                <Users className="size-3.5" aria-hidden="true" />Human Workbench
              </a></li> : null}
              {operatorConsole ? <li><a href={operatorConsole.route} referrerPolicy="no-referrer" rel="noreferrer" title="Open the separately authorized Platform Console" className={`flex h-8 items-center gap-2 rounded px-2 text-[13px] ${idle} ${focus}`}>
                <TerminalSquare className="size-3.5" aria-hidden="true" />{operatorConsole.label}
              </a></li> : null}
            </ul>
          </nav>
        ) : null}
      </div>

      {compact ? null : (
        <div className="shrink-0 space-y-2.5 border-b border-border p-3">
          {!isControl ? <>
            <ScopeBox icon={<Building2 className="size-4" aria-hidden="true" />} label="Organization" value={viewer.tenantId} />
            <ScopeBox icon={<Layers3 className="size-4" aria-hidden="true" />} label="Workspace" value={viewer.workspaceId} />
          </> : <p className="px-1 text-xs text-muted-foreground">Platform operations</p>}
          <p className="flex items-center justify-between gap-2 px-1" title="The environment that answered this session. Each environment is served from its own host.">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Environment</span>
            <span className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-[11px] font-medium capitalize ${production ? "border-success/40 bg-success-muted text-success-muted-foreground" : "border-warning/40 bg-warning-muted text-warning-muted-foreground"}`}>
              <span className={`size-1.5 rounded-full ${production ? "bg-success" : "bg-warning"}`} aria-hidden="true" />
              {viewer.environment}
            </span>
          </p>
        </div>
      )}

      <nav aria-label="Console areas" className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group) => {
          const Icon = groupIcon(group.icon);
          const active = activeGroup === group.id;
          const groupLocked = lockedForMember && group.destinations.every((destination) => destination.adminOnly);
          if (compact || isFlat(group)) {
            const label = groupLocked ? `${group.label} (organization owners and admins only)` : group.label;
            const destination = group.destinations.find((item) => item.route === group.route) ?? group.destinations[0];
            if (!destination) return null;
            const current = !isControl && active && matchesConsoleRoute(pathname, destination.route);
            return <Link key={group.id} href={destination.route} title={compact ? label : destination.description} aria-label={compact ? label : undefined} onClick={onClose}
              aria-current={current ? (isFlat(group) ? "page" : "location") : undefined}
              className={`relative mb-1 flex h-8 w-full items-center gap-2.5 rounded-md text-[13px] transition-colors motion-reduce:transition-none ${compact ? "justify-center px-0" : "px-2.5"} ${current || (compact && active) ? selected : idle} ${focus}`}>
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {compact ? null : <span className="min-w-0 flex-1 truncate">{group.label}</span>}
              {groupLocked ? <Lock className={compact ? "absolute bottom-1 right-2 size-2.5" : "size-3 shrink-0"} aria-hidden="true" /> : null}
              {groupLocked && !compact ? <span className="sr-only">Organization owners and admins only</span> : null}
            </Link>;
          }
          const open = isOpenGroup(group);
          return <section key={group.id} className="mb-0.5">
            <button type="button" aria-expanded={open} aria-controls={`nav-group-${group.id}`} onClick={() => setManual((previous) => ({ ...previous, [group.id]: !open }))}
              className={`flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-muted ${active ? "text-foreground" : "text-muted-foreground"} ${focus}`}>
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-left">{group.label}</span>
              {groupLocked ? <Lock className="size-3 shrink-0" aria-hidden="true" /> : null}
              <ChevronDown className={`size-3.5 shrink-0 transition-transform motion-reduce:transition-none ${open ? "" : "-rotate-90"}`} aria-hidden="true" />
            </button>
            {open ? <ul id={`nav-group-${group.id}`} className="mb-2 ml-[1.15rem] mt-0.5 space-y-0.5 border-l border-border pl-2.5">
              {group.destinations.map((destination) => {
                const current = !isControl && isDestinationActive(group, destination.route);
                return <li key={destination.id}>
                  <Link href={destination.route} title={destination.description} onClick={onClose} aria-current={current ? "page" : undefined}
                    className={`flex h-7 w-full items-center gap-2 rounded-md px-2 text-[13px] transition-colors motion-reduce:transition-none ${current ? selected : idle} ${focus}`}>
                    <span className="min-w-0 flex-1 truncate">{destination.label}</span>
                    {lockedForMember && destination.adminOnly ? <span className="shrink-0 text-muted-foreground"><Lock className="size-3.5" aria-hidden="true" /><span className="sr-only">Organization owners and admins only</span></span> : null}
                    {destination.binding !== "bound" ? <span className="inline-flex size-1.5 shrink-0 rounded-full border border-current opacity-60" title={destination.binding === "contract" ? "Binding not verified" : "Unsupported"}><span className="sr-only">{destination.binding === "contract" ? "Binding not verified" : "Unsupported"}</span></span> : null}
                  </Link>
                </li>;
              })}
            </ul> : null}
          </section>;
        })}

        {operatorConsole ? <section className="mt-4 border-t border-border pt-3">
          <a href={operatorConsole.route} onClick={onClose} referrerPolicy="no-referrer" rel="noreferrer" title="Open the separately authorized Platform Console" aria-label={compact ? operatorConsole.label : undefined}
            className={`flex h-8 w-full items-center gap-2.5 rounded-md text-[13px] ${compact ? "justify-center px-0" : "px-2.5"} ${idle} ${focus}`}>
            <TerminalSquare className="size-4 shrink-0" aria-hidden="true" />{compact ? null : <span className="min-w-0 flex-1 truncate">{operatorConsole.label}</span>}
          </a>
        </section> : null}

        {legacyControl ? <section className="mt-4 border-t border-border pt-3">
          <Link href={legacyControl.route} onClick={onClose} title={isControl ? "Legacy operator routes" : "Open the separately authorized Platform Console"} aria-label={compact ? legacyControl.label : undefined}
            className={`flex h-8 w-full items-center gap-2.5 rounded-md text-[13px] ${compact ? "justify-center px-0" : "px-2.5"} ${isControl ? selected : idle} ${focus}`}>
            <TerminalSquare className="size-4 shrink-0" aria-hidden="true" />{compact ? null : <span className="min-w-0 flex-1 truncate">{legacyControl.label}</span>}
          </Link>
          {isControl && !compact ? <ul className="mt-1 space-y-0.5">{legacyControl.destinations.map((destination) => {
            const current = isDestinationActive(legacyControl, destination.route);
            return <li key={destination.id}><Link href={destination.route} onClick={onClose} aria-current={current ? "page" : undefined} className={`flex h-7 items-center rounded-md pl-9 text-[13px] ${current ? selected : idle} ${focus}`}>{destination.label}</Link></li>;
          })}</ul> : null}
        </section> : null}
      </nav>

      {compact ? null : (
        <div className="shrink-0 px-3 pb-3">
          <aside aria-label="Spine principle" className="rounded-lg border border-primary/15 bg-primary/5 px-3 py-2.5">
            <p className="text-xs font-semibold text-link">Spine principle</p>
            <p className="mt-0.5 text-xs leading-5 text-foreground">Context you own. AI you rent. Approval in between.</p>
          </aside>
        </div>
      )}

      <AccountCard viewer={viewer} compact={compact} isControl={isControl} initials={initials} onClose={onClose} />
    </aside>
  );
}

/**
 * The verified scope this session resolved. It opens One Access, where memberships are shown;
 * it is not a selector, because only the Gateway chooses the organization and workspace.
 */
function ScopeBox({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Link href="/account" title={PLATFORM_SCOPE_TOOLTIP} aria-label={`${label} ${value}`}
      className={`flex w-full items-center gap-2.5 rounded-md border border-border bg-background px-2.5 py-1.5 shadow-xs hover:bg-muted ${focus}`}>
      <span className="text-muted-foreground">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase leading-4 tracking-wider text-muted-foreground">{label}</span>
        <span className="block truncate text-[13px] font-medium leading-5 text-foreground">{value}</span>
      </span>
      <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

function AccountCard({ viewer, compact, isControl, initials, onClose }: {
  viewer: ViewerFacts; compact: boolean; isControl: boolean; initials: string; onClose: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: MouseEvent) => { if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", dismiss);
    return () => document.removeEventListener("mousedown", dismiss);
  }, [open]);

  const avatar = <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-link" aria-hidden="true">{initials}</span>;

  return (
    <div ref={ref} className={`relative shrink-0 border-t border-border ${compact ? "flex justify-center p-2" : "p-3"}`}
      onKeyDown={(event) => { if (event.key === "Escape" && open) { setOpen(false); button.current?.focus(); } }}>
      <button ref={button} type="button" onClick={() => setOpen((value) => !value)} aria-label="Account menu" aria-expanded={open}
        className={`flex w-full items-center gap-2.5 rounded-md text-left hover:bg-muted ${compact ? "justify-center p-1" : "px-1.5 py-1.5"} ${focus}`}>
        {avatar}
        {compact ? <span className="sr-only">{viewer.userId}</span> : <>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium leading-5 text-foreground">{viewer.userId}</span>
            <span className="block truncate text-[11px] leading-4 text-muted-foreground">{profileLabel(viewer.profile)}</span>
          </span>
          <MoreHorizontal className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </>}
      </button>
      {open ? (
        <div className={`absolute bottom-full z-50 mb-1 w-64 rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-lg ${compact ? "left-2" : "inset-x-3 w-auto"}`}>
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-medium">{viewer.userId}</p>
            <p className="truncate font-mono text-[11px] text-muted-foreground">{viewer.profile} · {viewer.tenantId} · {viewer.environment}</p>
            <p className="truncate text-xs text-muted-foreground">Workspace {viewer.workspaceId}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">via One Access session</p>
          </div>
          {!isControl ? <Link href="/account" onClick={() => { setOpen(false); onClose(); }}
            className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent ${focus}`}>
            <KeyRound className="size-4" aria-hidden="true" /> One Access
          </Link> : null}
          <SignOutButton compact />
        </div>
      ) : null}
    </div>
  );
}
