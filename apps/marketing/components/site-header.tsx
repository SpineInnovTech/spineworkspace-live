"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/brand-mark";
import { marketingCtaClassName } from "@/components/marketing-cta";
import {
  A11Y_LABELS,
  CONTACT_FOR_EVALUATION,
  GET_STARTED,
  type NavGroup,
  SITE_NAV,
  SOLUTIONS_MENU_SUPPORTING,
} from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { SITE_LINKS } from "@/lib/site-links";
import { lensSignInUrl, lensSignUpUrl } from "@/lib/workspace-lenses";
import { launchSolutionByHost } from "@/lib/launch-solutions";
import { cn } from "@/lib/utils";

function isGroupCurrent(pathname: string, group: NavGroup): boolean {
  if (group.href && group.href.startsWith("http")) return false;
  if (group.label === "Product") {
    return (
      pathname === "/product" ||
      pathname === "/features" ||
      pathname === "/how-it-works" ||
      pathname === "/demo" ||
      pathname === "/connections" ||
      pathname === "/compare" ||
      pathname === "/faq"
    );
  }
  if (group.label === "Features") return pathname === "/features";
  if (group.label === "Platform") {
    return pathname === "/platform" || pathname.startsWith("/platform/");
  }
  if (group.label === "Solutions") {
    return pathname === "/solutions" || pathname.startsWith("/solutions/");
  }
  if (group.href) return pathname === group.href;
  return false;
}

function megaPanelClass(group: NavGroup): string {
  const childCount = group.children?.length ?? 0;
  if (group.label === "Platform" || childCount > 4) {
    return "ws-mega-panel ws-mega-panel-wide";
  }
  return "ws-mega-panel ws-mega-panel-compact";
}

function megaGridClass(group: NavGroup): string {
  const childCount = group.children?.length ?? 0;
  if (group.label === "Platform" || childCount > 4) {
    return "ws-mega-grid ws-mega-grid-wide";
  }
  return "ws-mega-grid";
}

function Brand() {
  return (
    <Link className="ws-logo" href="/" aria-label={`${MARKETING_POSITIONING.brand} home`}>
      <BrandMark />
      <span translate="no">{MARKETING_POSITIONING.brand}</span>
    </Link>
  );
}

export type SiteHeaderProps = {
  variant?: "default" | "lens";
  lensHostLabel?: string;
};

export function SiteHeader({ variant = "default", lensHostLabel }: SiteHeaderProps = {}) {
  const pathname = usePathname() ?? "/";
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const isLens = variant === "lens";
  const lensSolution = lensHostLabel ? launchSolutionByHost(lensHostLabel) : null;
  const domainLabel = lensSolution?.navLabel ?? "Domain";
  const lensSignIn = lensHostLabel ? lensSignInUrl(lensHostLabel) : SITE_LINKS.login;
  const lensSignUp = lensHostLabel ? lensSignUpUrl(lensHostLabel) : SITE_LINKS.signup;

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

  const closeMobile = useCallback(() => {
    if (detailsRef.current) detailsRef.current.open = false;
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    closeMobile();
  }, [pathname, closeMobile]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        closeMobile();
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
  }, [clearTimers, closeMobile]);

  return (
    <header ref={headerRef} className="ws-bar" onMouseLeave={handleLeave}>
      <div className="ws-bar-inner">
        <div className="ws-bar-logo">
          <Brand />
        </div>

        {isLens ? (
          <nav className="ws-bar-nav" aria-label="Domain in-page navigation">
            <a className="ws-nav-link" href="#why-domain">
              Why {domainLabel}
            </a>
            <a className="ws-nav-link" href="#features">
              Features
            </a>
            <a className="ws-nav-link" href="#workbench">
              Workbench
            </a>
            <a className="ws-nav-link" href="#pricing">
              Pricing
            </a>
          </nav>
        ) : (
          <nav className="ws-bar-nav" aria-label="Primary">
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
                      className={megaPanelClass(group)}
                      role="region"
                      aria-label={`${group.label} navigation`}
                      onMouseEnter={clearTimers}
                    >
                      <div className="ws-mega-panel-head">
                        <span>{group.label}</span>
                        {group.href && !group.href.startsWith("http") ? (
                          <Link href={group.href} onClick={() => setOpenMenu(null)}>
                            Overview <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        ) : null}
                      </div>
                      <div className={megaGridClass(group)}>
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
        )}

        <div className="ws-bar-actions">
          {isLens ? (
            <>
              <a className="ws-bar-signin" href={lensSignIn}>
                Sign in
              </a>
              <a className={cn(marketingCtaClassName("primary"), "ws-bar-cta")} href={lensSignUp}>
                Start {domainLabel} Workspace
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </>
          ) : (
            <>
              <a className="ws-bar-signin" href={SITE_LINKS.login}>
                Sign in
              </a>
              <Link className="ws-bar-contact" href={CONTACT_FOR_EVALUATION.href}>
                {CONTACT_FOR_EVALUATION.label}
              </Link>
              <Link className={cn(marketingCtaClassName("primary"), "ws-bar-cta")} href="/solutions">
                Explore Solutions
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </>
          )}

          <details ref={detailsRef} className="ws-menu">
            <summary className="ws-menu-button">
              <span>{A11Y_LABELS.openNav}</span>
              <span className="ws-menu-close">{A11Y_LABELS.closeNav}</span>
            </summary>
            <nav className="ws-menu-panel" aria-label="Mobile navigation">
              {isLens ? (
                <div className="ws-menu-section">
                  <p className="ws-menu-section-label">{domainLabel} Solutions</p>
                  <a className="ws-menu-overview" href="#why-domain" onClick={closeMobile}>
                    Why {domainLabel}
                  </a>
                  <a className="ws-menu-overview" href="#features" onClick={closeMobile}>
                    Features
                  </a>
                  <a className="ws-menu-overview" href="#workbench" onClick={closeMobile}>
                    Workbench
                  </a>
                  <a className="ws-menu-overview" href="#pricing" onClick={closeMobile}>
                    Pricing
                  </a>
                </div>
              ) : (
                SITE_NAV.map((group) => {
                  const external = Boolean(group.href && group.href.startsWith("http"));
                  const hasChildren = Boolean(group.children?.length);
                  if (!hasChildren && !group.href) return null;

                  return (
                    <div key={group.label} className="ws-menu-section">
                      <p className="ws-menu-section-label">{group.label}</p>
                      {group.href ? (
                        external ? (
                          <a className="ws-menu-overview" href={group.href}>
                            {group.label}
                          </a>
                        ) : (
                          <Link
                            className="ws-menu-overview"
                            href={group.href}
                            aria-current={pathname === group.href ? "page" : undefined}
                            onClick={closeMobile}
                          >
                            {group.label === "Product" ? "Home" : `All ${group.label}`}
                          </Link>
                        )
                      ) : null}
                      {group.children?.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          aria-current={pathname === child.href ? "page" : undefined}
                          onClick={closeMobile}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  );
                })
              )}
              <div className="ws-menu-cta-row">
                {isLens ? (
                  <>
                    <a className={marketingCtaClassName("primary")} href={lensSignUp} onClick={closeMobile}>
                      Start {domainLabel} Workspace
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                    <a className={marketingCtaClassName("secondary")} href={lensSignIn} onClick={closeMobile}>
                      Sign in
                    </a>
                  </>
                ) : (
                  <>
                    <Link className={marketingCtaClassName("primary")} href="/solutions" onClick={closeMobile}>
                      Explore Solutions
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                    <a className={marketingCtaClassName("secondary")} href={SITE_LINKS.login} onClick={closeMobile}>
                      Sign in
                    </a>
                    <Link className="ws-menu-contact" href={CONTACT_FOR_EVALUATION.href} onClick={closeMobile}>
                      {CONTACT_FOR_EVALUATION.label}
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
