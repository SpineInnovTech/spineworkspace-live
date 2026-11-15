"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ComponentType } from "react";
import { Boxes, ChevronDown, ChevronsLeft, ChevronsRight, Code2, Database, GitBranch, Home, PlugZap, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, TerminalSquare, X } from "lucide-react";
import { LogoMark } from "@spineworkspace/design-system/primitives";
import type { NavGroup } from "@/lib/navigation-catalog";
import { activeConsoleGroup, matchesConsoleRoute } from "@/lib/console-navigation";
import type { ViewerFacts } from "./console-shell";
import styles from "./console-sidebar.module.css";

const icons: Record<string, ComponentType<{ className?: string }>> = {
  home: Home, plug: PlugZap, sliders: SlidersHorizontal, sparkles: Sparkles,
  boxes: Boxes, database: Database, "git-branch": GitBranch, shield: ShieldCheck,
  code: Code2, settings: Settings2, terminal: TerminalSquare,
};

export function ConsoleSidebar({ viewer, groups, controlGroup, surface, isOpen, collapsed, onToggleCollapsed, onClose }: {
  viewer: ViewerFacts; groups: NavGroup[]; controlGroup: NavGroup | null;
  surface: "console" | "control"; isOpen: boolean; collapsed: boolean;
  onToggleCollapsed: () => void; onClose: () => void;
}) {
  const pathname = usePathname() ?? "/";
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const activeGroup = surface === "console" ? activeConsoleGroup(pathname, groups) : null;
  const isOpenGroup = (group: NavGroup) => manual[group.id] ?? (activeGroup === group.id || group.defaultOpen);
  const isDestinationActive = (group: NavGroup, route: string) => matchesConsoleRoute(pathname, route) && !group.destinations.some((other) => other.route.length > route.length && matchesConsoleRoute(pathname, other.route));

  return (
    <aside id="console-navigation" aria-label="Primary navigation" className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""} ${isOpen ? styles.open : ""}`}>
      <div className={styles.brand}>
        <Link href={surface === "control" ? "/control" : "/"} aria-label={surface === "control" ? "Legacy Platform Control Board home" : "Spine Intelligence Platform home"} className={styles.brandLink}>
          <LogoMark size="sm" variant="on-dark" />
          <span className={styles.brandText}><strong>SpineWorkspace</strong><small>Platform</small></span>
        </Link>
        <button type="button" className={styles.mobileClose} aria-label="Close navigation" onClick={onClose}><X aria-hidden="true" size={18} /></button>
      </div>
      <nav className={styles.navigation} aria-label="Console areas">
        {groups.map((group) => {
          const Icon = icons[group.icon] ?? Home;
          const active = activeGroup === group.id;
          const single = group.destinations.length <= 1;
          const open = isOpenGroup(group);
          return <div key={group.id} className={styles.group}>
            <div className={`${styles.groupRow} ${active ? styles.active : ""}`}>
              <Link href={group.route} title={group.label} aria-current={active && single ? "page" : undefined} onClick={onClose} className={styles.groupLink}>
                <Icon className={styles.icon} /><span className={styles.navText}>{group.label}</span>
                <span className={styles.collapsedLabel}>{group.label}</span>
              </Link>
              {!single && !collapsed ? <button type="button" aria-expanded={open} aria-controls={`nav-group-${group.id}`} aria-label={`${open ? "Collapse" : "Expand"} ${group.label}`} onClick={() => setManual((previous) => ({ ...previous, [group.id]: !open }))} className={styles.expand}><ChevronDown size={13} className={open ? styles.rotated : undefined} aria-hidden="true" /></button> : null}
            </div>
            {!single && open && !collapsed ? <ul id={`nav-group-${group.id}`} className={styles.children}>{group.destinations.map((destination) => {
              const selected = surface === "console" && isDestinationActive(group, destination.route);
              return <li key={destination.id}><Link href={destination.route} title={destination.description} onClick={onClose} aria-current={selected ? "page" : undefined} className={selected ? styles.selected : undefined}>
                <span>{destination.label}</span>{destination.binding !== "bound" ? <span className={styles.binding} aria-label={destination.binding === "contract" ? "Binding not verified" : "Unsupported"} /> : null}
              </Link></li>;
            })}</ul> : null}
          </div>;
        })}
      </nav>
      {controlGroup ? <div className={styles.control}>
        {controlGroup.id === "platform-console" ? <a href={controlGroup.route} onClick={onClose} referrerPolicy="no-referrer" rel="noreferrer" title="Open the separately authorized Platform Console" className={styles.groupLink}>
          <TerminalSquare className={styles.icon} /><span className={styles.navText}>{controlGroup.label}</span><span className={styles.collapsedLabel}>{controlGroup.label}</span>
        </a> :
        <Link href={controlGroup.route} onClick={onClose} title={surface === "control" ? "Legacy operator routes" : "Open the separately authorized Platform Console"} className={`${styles.groupLink} ${surface === "control" ? styles.active : ""}`}>
          <TerminalSquare className={styles.icon} /><span className={styles.navText}>{controlGroup.label}</span><span className={styles.collapsedLabel}>{controlGroup.label}</span>
        </Link>}
        {surface === "control" && !collapsed ? <ul className={styles.children}>{controlGroup.destinations.map((destination) => <li key={destination.id}><Link href={destination.route} onClick={onClose} aria-current={isDestinationActive(controlGroup, destination.route) ? "page" : undefined} className={isDestinationActive(controlGroup, destination.route) ? styles.selected : undefined}>{destination.label}</Link></li>)}</ul> : null}
      </div> : null}
      <div className={styles.footer}>
        <div className={styles.identity}><strong title={viewer.userId}>{viewer.userId}</strong><small title={`${viewer.profile} · ${viewer.tenantId}`}>{viewer.profile} · {viewer.tenantId}</small></div>
        <button type="button" className={styles.collapseButton} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} aria-pressed={collapsed} onClick={onToggleCollapsed}>{collapsed ? <ChevronsRight size={16} aria-hidden="true" /> : <ChevronsLeft size={16} aria-hidden="true" />}</button>
      </div>
    </aside>
  );
}
