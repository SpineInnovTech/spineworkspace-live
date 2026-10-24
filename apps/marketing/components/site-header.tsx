"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import {
  A11Y_LABELS,
  CONTACT_FOR_EVALUATION,
  GET_STARTED,
  type NavGroup,
  SITE_NAV,
  SITE_NAV_PRIMARY,
  SOLUTIONS_MENU_SUPPORTING,
} from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

function isGroupCurrent(pathname: string, group: NavGroup): boolean {
  if (group.href && group.href.startsWith("http")) return false;
  if (group.label === "Product") return pathname === "/";
  if (group.label === "Platform") {
    return pathname === "/platform" || pathname.startsWith("/platform/");
  }
  if (group.label === "Solutions") {
    return pathname === "/solutions" || pathname.startsWith("/solutions/");
  }
  if (group.href) return pathname === group.href;
  return false;
}

function Brand() {
  return (
    <Link className="ws-logo" href="/" aria-label={`${MARKETING_POSITIONING.brand} home`}>
      <BrandMark />
      <span>{MARKETING_POSITIONING.brand}</span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const handleEnter = useCallback(
    (label: string) => {
      clearTimers();
      openTimerRef.current = setTimeout(() => setOpenMenu(label), 70);
    },
    [clearTimers],
  );

  const handleLeave = useCallback(() => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => setOpenMenu(null), 170);
  }, [clearTimers]);

  useEffect(() => {
    setOpenMenu(null);
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        if (detailsRef.current?.open) {
          detailsRef.current.open = false;
        }
      }
    }
    function onPointerDown(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
      clearTimers();
    };
  }, [clearTimers]);

  return (
    <header ref={headerRef} className="ws-bar" onMouseLeave={handleLeave}>
      <div className="ws-bar-inner">
        <Brand />
        <nav className="ws-bar-links" aria-label="Primary">
          {SITE_NAV.map((group) => {
            const active = isGroupCurrent(pathname, group);
            const hasChildren = Boolean(group.children && group.children.length > 0);
            const isOpen = openMenu === group.label;
            const external = Boolean(group.href && group.href.startsWith("http"));

            if (!hasChildren && group.href) {
              return external ? (
                <a key={group.label} className="ws-nav-link" href={group.href}>
                  {group.label}
                </a>
              ) : (
                <Link
                  key={group.label}
                  className="ws-nav-link"
                  href={group.href}
                  aria-current={active ? "page" : undefined}
                >
                  {group.label}
                </Link>
              );
            }

            return (
              <div
                key={group.label}
                className="ws-nav-item"
                onMouseEnter={() => handleEnter(group.label)}
                onMouseLeave={handleLeave}
              >
                <button
                  type="button"
                  className="ws-nav-link ws-nav-trigger"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpenMenu((prev) => (prev === group.label ? null : group.label))}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={isOpen ? "ws-nav-chevron is-open" : "ws-nav-chevron"}
                  />
                </button>
                {isOpen && group.children ? (
                  <div
                    className="ws-mega-panel ws-mega-panel-compact"
                    role="region"
                    aria-label={`${group.label} navigation`}
                    onMouseEnter={clearTimers}
                  >
                    <div className="ws-mega-panel-head">
                      <span>{group.label}</span>
                      {group.href && !group.href.startsWith("http") ? (
                        <Link href={group.href} onClick={() => setOpenMenu(null)}>
                          Explore {group.label.toLowerCase()} <ArrowRight size={13} />
                        </Link>
                      ) : null}
                    </div>
                    <div className="ws-mega-grid">
                      {group.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="ws-mega-link"
                          aria-current={pathname === child.href ? "page" : undefined}
                          onClick={() => setOpenMenu(null)}
                        >
                          <span>{child.label}</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                    {group.label === "Solutions" ? (
                      <p className="ws-mega-note">{SOLUTIONS_MENU_SUPPORTING}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <div className="ws-bar-actions">
          <Link className="ws-bar-signin" href={CONTACT_FOR_EVALUATION.href}>
            {CONTACT_FOR_EVALUATION.label}
          </Link>
          <Link className="ws-btn ws-btn-primary ws-bar-cta" href={GET_STARTED.href}>
            {GET_STARTED.label} <ArrowRight size={15} />
          </Link>
          <details ref={detailsRef} className="ws-menu">
            <summary className="ws-menu-button">
              <span><Menu size={19} aria-hidden="true" /><span className="sr-only">{A11Y_LABELS.openNav}</span></span>
              <span className="ws-menu-close"><X size={19} aria-hidden="true" /><span className="sr-only">{A11Y_LABELS.closeNav}</span></span>
            </summary>
            <nav className="ws-menu-panel" aria-label="Mobile navigation">
              {SITE_NAV_PRIMARY.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
              <div className="ws-menu-divider" aria-hidden="true" />
              {SITE_NAV.flatMap((group) => group.children ?? [])
                .slice(0, 12)
                .map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    aria-current={pathname === child.href ? "page" : undefined}
                  >
                    {child.label}
                  </Link>
                ))}
              <div className="ws-menu-divider" aria-hidden="true" />
              <Link href={CONTACT_FOR_EVALUATION.href}>{CONTACT_FOR_EVALUATION.label}</Link>
              <Link href={GET_STARTED.href}>{GET_STARTED.label}</Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
