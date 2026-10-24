"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import {
  A11Y_LABELS,
  CONTACT_FOR_EVALUATION,
  GET_STARTED,
  type NavGroup,
  SITE_NAV,
  SITE_NAV_PRIMARY,
  SOLUTIONS_MENU_SUPPORTING,
} from "@/lib/site-structure";

function isGroupCurrent(pathname: string, group: NavGroup): boolean {
  if (group.href?.startsWith("http")) return false;
  if (group.label === "Product") return pathname === "/";
  if (group.label === "Platform") {
    return pathname === "/platform" || pathname.startsWith("/platform/");
  }
  if (group.label === "Solutions") {
    return pathname === "/solutions" || pathname.startsWith("/solutions/");
  }
  return Boolean(group.href && pathname === group.href);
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
  const companyLink = SITE_NAV.find((item) => item.label === "Company");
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
    if (detailsRef.current) detailsRef.current.open = false;
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      if (detailsRef.current?.open) detailsRef.current.open = false;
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
            const hasChildren = Boolean(group.children?.length);
            const isOpen = openMenu === group.label;
            const external = Boolean(group.href?.startsWith("http"));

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
                  aria-controls={`ws-menu-${group.label.toLowerCase()}`}
                  onClick={() => setOpenMenu((previous) => (previous === group.label ? null : group.label))}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={13}
                    aria-hidden="true"
                    className={isOpen ? "ws-nav-chevron is-open" : "ws-nav-chevron"}
                  />
                </button>

                {isOpen && group.children ? (
                  <div
                    id={`ws-menu-${group.label.toLowerCase()}`}
                    className="ws-mega-panel"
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
          <Link className="ws-bar-contact" href={CONTACT_FOR_EVALUATION.href}>
            {CONTACT_FOR_EVALUATION.label}
          </Link>
          <Link className="ws-btn ws-btn-primary ws-bar-cta" href={GET_STARTED.href}>
            {GET_STARTED.label} <ArrowRight size={14} />
          </Link>

          <details ref={detailsRef} className="ws-menu">
            <summary className="ws-menu-button">
              <Menu className="ws-menu-open-icon" size={19} aria-hidden="true" />
              <X className="ws-menu-close-icon" size={19} aria-hidden="true" />
              <span className="ws-menu-open-label">{A11Y_LABELS.openNav}</span>
              <span className="ws-menu-close-label">{A11Y_LABELS.closeNav}</span>
            </summary>
            <nav className="ws-menu-panel" aria-label="Mobile navigation">
              <div className="ws-mobile-primary">
                {SITE_NAV_PRIMARY.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    {item.label}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <div className="ws-menu-divider" aria-hidden="true" />
              <div className="ws-mobile-groups">
                {SITE_NAV.filter((group) => group.children?.length).map((group) => (
                  <div className="ws-mobile-group" key={group.label}>
                    <span>{group.label}</span>
                    <div>
                      {group.children?.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          aria-current={pathname === child.href ? "page" : undefined}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="ws-menu-divider" aria-hidden="true" />
              {companyLink?.href ? <a href={companyLink.href}>Company</a> : null}
              <Link href={CONTACT_FOR_EVALUATION.href}>{CONTACT_FOR_EVALUATION.label}</Link>
              <Link className="ws-mobile-cta" href={GET_STARTED.href}>
                {GET_STARTED.label} <ArrowRight size={14} />
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
