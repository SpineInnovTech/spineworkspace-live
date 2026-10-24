"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { BrandMark } from "@/components/brand-mark";
import { A11Y_LABELS, GET_STARTED, type NavGroup, SITE_NAV, SOLUTIONS_MENU_SUPPORTING } from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

function isGroupCurrent(pathname: string, group: NavGroup): boolean {
  if (!group.href || group.href.startsWith("http")) return false;
  if (group.label === "Product") return pathname === "/";
  return pathname === group.href || pathname.startsWith(`${group.href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const id = useId();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const clearTimer = useCallback(() => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  const closeMobile = () => { if (detailsRef.current) detailsRef.current.open = false; };
  useEffect(() => { setOpenMenu(null); if (detailsRef.current) detailsRef.current.open = false; }, [pathname]);
  useEffect(() => {
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      clearTimer();
      const trigger = headerRef.current?.querySelector<HTMLButtonElement>('.ws-nav-trigger[aria-expanded="true"]');
      setOpenMenu(null);
      if (detailsRef.current?.open) {
        detailsRef.current.open = false;
        detailsRef.current.querySelector<HTMLElement>("summary")?.focus();
      } else trigger?.focus();
    }
    function outside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
        if (detailsRef.current) detailsRef.current.open = false;
      }
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("mousedown", outside);
    return () => { window.removeEventListener("keydown", escape); window.removeEventListener("mousedown", outside); clearTimer(); };
  }, [clearTimer]);
  function openWithKeyboard(event: KeyboardEvent<HTMLButtonElement>, group: NavGroup, index: number) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault(); clearTimer(); setOpenMenu(group.label);
    window.setTimeout(() => document.getElementById(`${id}-panel-${index}`)?.querySelector<HTMLAnchorElement>("a")?.focus(), 0);
  }
  function menuLinks(group: NavGroup) {
    const children = group.children ?? [];
    const sections = group.label === "Product" ? [
      { title: "Explore the product", links: children.filter(child => !child.href.startsWith("/platform")) },
      { title: "Platform", links: children.filter(child => child.href.startsWith("/platform")) },
    ] : [
      { title: "Customer and growth", links: children.filter(child => ["Sales", "Revenue Operations", "Customer Success", "Support", "Marketing"].includes(child.label)) },
      { title: "Company and operations", links: children.filter(child => ["FounderOps", "Finance", "Operations", "People", "Legal", "Platform"].includes(child.label)) },
      { title: "Product and engineering", links: children.filter(child => ["Product", "Engineering"].includes(child.label)) },
    ];
    return <>
      <div className={`ws-solutions-menu-grid ${group.label === "Solutions" ? "ws-solutions-all-domains" : ""}`}>{sections.map(section => <section key={section.title}><h3>{section.title}</h3>{section.links.map(child => <Link key={child.href} className="ws-mega-link" href={child.href} aria-current={pathname === child.href ? "page" : undefined} onClick={() => setOpenMenu(null)}>{child.label}<ArrowRight size={14} aria-hidden="true" /></Link>)}</section>)}</div>
      {group.label === "Solutions" ? <p className="ws-mega-note">{SOLUTIONS_MENU_SUPPORTING}</p> : null}
    </>;
  }
  return <header ref={headerRef} className="ws-bar">
    <div className="ws-bar-inner">
      <Link className="ws-logo" href="/" aria-label={`${MARKETING_POSITIONING.brand} home`}><BrandMark /><span>{MARKETING_POSITIONING.brand}</span></Link>
      <nav className="ws-bar-links" aria-label="Primary">
        {SITE_NAV.map((group, index) => {
          const active = isGroupCurrent(pathname, group);
          if (!group.children?.length) return group.href?.startsWith("http")
            ? <a className="ws-nav-link" key={group.label} href={group.href}>{group.label}</a>
            : <Link className="ws-nav-link" key={group.label} href={group.href!} aria-current={active ? "page" : undefined}>{group.label}</Link>;
          const isOpen = openMenu === group.label;
          return <div className="ws-nav-item" key={group.label}
            onMouseEnter={clearTimer}
            onMouseLeave={() => { clearTimer(); closeTimer.current = setTimeout(() => setOpenMenu(null), 180); }}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpenMenu(null); }}>
            <button type="button" className="ws-nav-link ws-nav-trigger" aria-expanded={isOpen} aria-controls={`${id}-panel-${index}`} aria-current={active ? "page" : undefined}
              onClick={() => { clearTimer(); setOpenMenu(previous => previous === group.label ? null : group.label); }}
              onKeyDown={event => openWithKeyboard(event, group, index)}>
              {group.label}<ChevronDown size={13} aria-hidden="true" className={isOpen ? "ws-nav-chevron is-open" : "ws-nav-chevron"} />
            </button>
            {isOpen ? <MagicCard as="div" id={`${id}-panel-${index}`} className="ws-mega-panel ws-mega-panel-grouped" role="region" aria-label={`${group.label} navigation`}>
              <div className="ws-mega-panel-head"><span>{group.label}</span>{group.href ? <Link href={group.href} onClick={() => setOpenMenu(null)}>Explore {group.label.toLowerCase()}<ArrowRight size={13} aria-hidden="true" /></Link> : null}</div>
              {menuLinks(group)}
            </MagicCard> : null}
          </div>;
        })}
      </nav>
      <div className="ws-bar-actions">
        <Link className="ws-btn ws-btn-primary ws-bar-cta" href={GET_STARTED.href}>{GET_STARTED.label}<ArrowRight size={14} aria-hidden="true" /></Link>
        <details ref={detailsRef} className="ws-menu">
          <summary className="ws-menu-button"><span><Menu size={20} aria-hidden="true" /><span className="sr-only">{A11Y_LABELS.openNav}</span></span><span className="ws-menu-close"><X size={20} aria-hidden="true" /><span className="sr-only">{A11Y_LABELS.closeNav}</span></span></summary>
          <nav className="ws-menu-panel" aria-label="Mobile navigation">
            {SITE_NAV.map(group => group.children?.length ? <details className="ws-mobile-group" key={group.label}>
              <summary>{group.label}<ChevronDown size={16} aria-hidden="true" /></summary>
              <div>{group.href ? <Link href={group.href} onClick={closeMobile}>Explore {group.label.toLowerCase()}</Link> : null}{group.children.filter(child => !SITE_NAV.some(item => !item.children?.length && item.href === child.href)).map(child => <Link key={child.href} href={child.href} onClick={closeMobile} aria-current={pathname === child.href ? "page" : undefined}>{child.label}</Link>)}</div>
            </details> : group.href?.startsWith("http") ? <a key={group.label} href={group.href} onClick={closeMobile}>{group.label}</a> : <Link key={group.label} href={group.href!} onClick={closeMobile} aria-current={pathname === group.href ? "page" : undefined}>{group.label}</Link>)}
            <div className="ws-mobile-actions"><Link className="ws-btn ws-btn-primary" href={GET_STARTED.href} onClick={closeMobile}>{GET_STARTED.label}<ArrowRight size={14} aria-hidden="true" /></Link></div>
          </nav>
        </details>
      </div>
    </div>
  </header>;
}
