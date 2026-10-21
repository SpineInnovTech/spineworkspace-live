"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import {
  GET_STARTED,
  type NavGroup,
  OPEN_WORKSPACE,
  SIGN_IN,
  SITE_NAV,
  SITE_NAV_PRIMARY,
} from "@/lib/site-structure";

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/product") {
    return pathname === "/product" || (pathname.startsWith("/product/") && pathname !== "/product/how-it-works");
  }
  if (href === "/solutions") return pathname === "/solutions" || pathname.startsWith("/solutions/");
  if (href === "/connect/hosts") return pathname.startsWith("/connect/");
  return pathname === href;
}

function isGroupCurrent(pathname: string, group: NavGroup): boolean {
  if (group.href && pathname === group.href) return true;
  if (group.label === "Product") {
    return pathname === "/product" || (pathname.startsWith("/product/") && pathname !== "/product/platform");
  }
  if (group.label === "Solutions") {
    return pathname === "/solutions" || pathname.startsWith("/solutions/");
  }
  if (group.label === "Connect") {
    return pathname.startsWith("/connect/") || pathname === "/marketplace";
  }
  if (group.label === "Platform") {
    return pathname === "/product/platform";
  }
  if (group.children) {
    return group.children.some((child) => pathname === child.href);
  }
  return false;
}

function Brand() {
  return (
    <Link className="ws-logo" href="/" aria-label="Spine Workspace home">
      <BrandMark />
      <span>Spine Workspace</span>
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
            const isWide = group.children && group.children.length > 6;

            if (!hasChildren && group.href) {
              return (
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
                    className={
                      isWide ? "ws-mega-panel ws-mega-panel-wide" : "ws-mega-panel ws-mega-panel-compact"
                    }
                    role="region"
                    aria-label={`${group.label} navigation`}
                    onMouseEnter={clearTimers}
                  >
                    <div className="ws-mega-panel-head">
                      <span>{group.label}</span>
                      {group.href ? (
                        <Link href={group.href} onClick={() => setOpenMenu(null)}>
                          Explore {group.label.toLowerCase()} <ArrowRight size={13} />
                        </Link>
                      ) : null}
                    </div>
                    <div className={isWide ? "ws-mega-grid ws-mega-grid-wide" : "ws-mega-grid"}>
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
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <div className="ws-bar-actions">
          <a className="ws-bar-signin" href={OPEN_WORKSPACE.href}>{OPEN_WORKSPACE.label}</a>
          <a className="ws-btn ws-btn-primary ws-bar-cta" href={GET_STARTED.href}>
            {GET_STARTED.label} <ArrowRight size={15} />
          </a>
          <details ref={detailsRef} className="ws-menu">
            <summary className="ws-menu-button">
              <span>Menu</span>
              <span className="ws-menu-close">Close</span>
            </summary>
            <nav className="ws-menu-panel" aria-label="Mobile navigation">
              {SITE_NAV_PRIMARY.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
              <div className="ws-menu-divider" aria-hidden="true" />
              {SITE_NAV.flatMap((group) => group.children ?? [])
                .filter((child) => !SITE_NAV_PRIMARY.some((primary) => primary.href === child.href))
                .slice(0, 10)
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
              <a href={OPEN_WORKSPACE.href}>{OPEN_WORKSPACE.label}</a>
              <a href={SIGN_IN.href}>{SIGN_IN.label}</a>
              <a href={GET_STARTED.href}>Get started</a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
