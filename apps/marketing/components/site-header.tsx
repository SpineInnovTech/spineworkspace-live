"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/components/marketing-link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import {
  A11Y_LABELS,
  type NavGroup,
  SITE_NAV,
  SOLUTIONS_MENU_SUPPORTING,
} from "@/lib/site-structure";
import { SITE_LINKS } from "@/lib/site-links";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { isSolutionActive } from "@/lib/solution-availability";
import { lensSignInUrl } from "@/lib/workspace-lenses";
import { launchSolutionByHost } from "@/lib/launch-solutions";
import { cn } from "@/lib/utils";
import { apexMarketingUrl } from "@/lib/marketing-apex-url";
import { marketingPathname } from "@/lib/vercel-preview";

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

export type SiteHeaderProps = {
  variant?: "default" | "lens" | "apex";
  lensHostLabel?: string;
  /** Label the lens sign-in carries when it is not the door's own, e.g. a composition host. */
  lensAuthHostLabel?: string;
};

export function SiteHeader({
  variant = "default",
  lensHostLabel,
  lensAuthHostLabel,
}: SiteHeaderProps = {}) {
  const pathname = marketingPathname(usePathname() ?? "/");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuTriggers = useRef(new Map<string, HTMLButtonElement>());
  const mobileTrigger = useRef<HTMLButtonElement | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const isLens = variant === "lens";
  const lensSolution = lensHostLabel ? launchSolutionByHost(lensHostLabel) : null;
  const domainLabel = lensSolution?.navLabel ?? "Domain";
  const comingSoon = Boolean(lensSolution && !isSolutionActive(lensSolution.id));
  const lensSignIn = comingSoon
    ? `${SITE_LINKS.app}/login`
    : lensHostLabel
      ? lensSignInUrl(lensAuthHostLabel ?? lensHostLabel)
      : "/solutions";
  const lensSignUp = comingSoon ? "#waitlist" : "#design-partner";

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const handleEnter = useCallback(
    (label: string) => {
      clearTimers();
      openTimerRef.current = setTimeout(() => setOpenMenu(label), 70);
    },
    [clearTimers]
  );

  const handleLeave = useCallback(() => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => setOpenMenu(null), 170);
  }, [clearTimers]);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    closeMobile();
  }, [pathname, closeMobile]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        clearTimers();
        if (headerRef.current?.contains(document.activeElement)) {
          if (mobileOpen) mobileTrigger.current?.focus();
          else if (openMenu) menuTriggers.current.get(openMenu)?.focus();
        }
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
  }, [clearTimers, closeMobile, openMenu, mobileOpen]);

  return (
    <>
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-0.5 bg-[#006FE8] origin-left z-[60]"
      />
      <header
        ref={headerRef}
        className="sticky top-0 z-50 w-full border-b border-[#D6E8F8] bg-white/90 backdrop-blur-md transition-colors"
        onMouseLeave={handleLeave}
      >
        <div className="mx-auto grid h-16 md:h-20 max-w-[1280px] grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-3 lg:px-8">
          <Link
            href={isLens ? apexMarketingUrl("/") : "/"}
            className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006FE8]"
            aria-label={`${MARKETING_POSITIONING.brand} home`}
          >
            <BrandMark />
            <span
              className="text-[18px] sm:text-[20px] font-bold tracking-tight text-[#082B5E]"
              translate="no"
            >
              Spine<span className="text-[#0055B8]">Workspace</span>
            </span>
          </Link>

          {isLens ? (
            <nav
              className="hidden lg:flex items-center justify-center gap-6 whitespace-nowrap"
              aria-label="Domain in-page navigation"
            >
              <a
                className="text-[14px] font-medium text-[#4E607A] transition hover:text-[#0055B8]"
                href="#why-domain"
              >
                Overview
              </a>
              <a
                className="text-[14px] font-medium text-[#4E607A] transition hover:text-[#0055B8]"
                href={comingSoon ? "#workbench" : "#features"}
              >
                {comingSoon ? "Planned views" : "Features"}
              </a>
              <a
                className="text-[14px] font-medium text-[#4E607A] transition hover:text-[#0055B8]"
                href="#workbench"
              >
                Workbench
              </a>
              <a
                className="text-[14px] font-medium text-[#4E607A] transition hover:text-[#0055B8]"
                href={lensSignUp}
              >
                {comingSoon ? "Waitlist" : "Design partners"}
              </a>
            </nav>
          ) : (
            <nav
              className="relative hidden lg:flex items-center justify-center gap-0 xl:gap-1 whitespace-nowrap"
              aria-label="Primary"
            >
              {SITE_NAV.map((group) => {
                const active = isGroupCurrent(pathname, group);
                const hasChildren = Boolean(group.children && group.children.length > 0);
                const isOpen = openMenu === group.label;
                const external = Boolean(group.href && group.href.startsWith("http"));
                const isWideMenu =
                  group.label === "Platform" ||
                  Boolean(group.children && group.children.length > 6);

                if (!hasChildren && group.href) {
                  return external ? (
                    <a
                      key={group.label}
                      className={cn(
                        "inline-flex h-10 items-center rounded-lg px-3 text-[14px] font-medium transition-colors hover:bg-[#EBF7FF] hover:text-[#0055B8]",
                        active ? "bg-[#EBF7FF] font-semibold text-[#0055B8]" : "text-[#4E607A]"
                      )}
                      href={group.href}
                    >
                      {group.label}
                    </a>
                  ) : (
                    <Link
                      key={group.label}
                      className={cn(
                        "inline-flex h-10 items-center rounded-lg px-3 text-[14px] font-medium transition-colors hover:bg-[#EBF7FF] hover:text-[#0055B8]",
                        active ? "bg-[#EBF7FF] font-semibold text-[#0055B8]" : "text-[#4E607A]"
                      )}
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
                    className={cn(!isWideMenu && "relative")}
                    onMouseEnter={() => handleEnter(group.label)}
                    onMouseLeave={handleLeave}
                  >
                    <button
                      ref={(element) => {
                        if (element) menuTriggers.current.set(group.label, element);
                        else menuTriggers.current.delete(group.label);
                      }}
                      type="button"
                      className={cn(
                        "inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-[14px] font-medium transition-colors hover:bg-[#EBF7FF] hover:text-[#0055B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006FE8]",
                        isOpen || active
                          ? "bg-[#EBF7FF] font-semibold text-[#082B5E]"
                          : "text-[#4E607A]"
                      )}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        clearTimers();
                        setOpenMenu((prev) => (prev === group.label ? null : group.label));
                      }}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={cn("transition-transform duration-200", isOpen && "rotate-180")}
                      />
                    </button>

                    {isOpen && group.children ? (
                      <div
                        className={cn(
                          "ws-mega-panel absolute top-full z-50 pt-2 whitespace-normal",
                          isWideMenu
                            ? "left-1/2 w-[min(680px,calc(100vw-32px))] -translate-x-1/2"
                            : "left-0 w-[min(360px,calc(100vw-32px))]"
                        )}
                        role="region"
                        aria-label={`${group.label} navigation`}
                        data-testid="mega-panel"
                        onMouseEnter={clearTimers}
                      >
                        <div className="overflow-hidden rounded-2xl border border-[#CBE5FA] bg-white/98 p-4 shadow-[0_20px_50px_rgba(8,43,94,0.12)] backdrop-blur-md">
                          <div className="mb-3 flex items-center justify-between border-b border-[#D6E8F8] pb-2.5">
                            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#0055B8]">
                              {group.label}
                            </span>
                            {group.href && !group.href.startsWith("http") ? (
                              <Link
                                href={group.href}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#4E607A] hover:text-[#0055B8]"
                                onClick={() => setOpenMenu(null)}
                              >
                                Overview <ArrowRight size={12} aria-hidden="true" />
                              </Link>
                            ) : null}
                          </div>
                          <div
                            className={cn(
                              "grid gap-1.5",
                              group.children.length > 6 ? "grid-cols-2" : "grid-cols-1"
                            )}
                          >
                            {group.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                className={cn(
                                  "flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-[#082B5E] transition-colors hover:bg-[#EBF7FF] hover:text-[#0055B8]",
                                  pathname === child.href &&
                                    "bg-[#F0F8FF] text-[#0055B8] font-semibold"
                                )}
                                aria-current={pathname === child.href ? "page" : undefined}
                                onClick={() => setOpenMenu(null)}
                              >
                                <span>{child.label}</span>
                                <ArrowRight
                                  size={12}
                                  className="text-[#8CBAE8]"
                                  aria-hidden="true"
                                />
                              </Link>
                            ))}
                          </div>
                          {group.label === "Solutions" ? (
                            <p className="mt-3 border-t border-[#D6E8F8] pt-2.5 text-[11px] text-[#6B7C93] leading-relaxed">
                              {SOLUTIONS_MENU_SUPPORTING}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          )}

          <div
            className="ws-bar-actions hidden lg:flex items-center justify-self-end gap-2 whitespace-nowrap"
            data-testid="header-actions"
          >
            {isLens ? (
              <>
                <a
                  className="ws-bar-signin text-[14px] font-semibold text-[#082B5E] transition hover:text-[#0055B8] px-3 py-2 rounded-lg"
                  href={lensSignIn}
                >
                  Sign in
                </a>
                <a
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] px-4 py-2 text-[14px] font-semibold text-white shadow-[0_4px_14px_rgba(0,111,232,0.25)] hover:from-[#0062CC] hover:to-[#00489E] transition-all"
                  href={lensSignUp}
                >
                  {comingSoon ? "Join the waitlist" : "Apply as a design partner"}
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </>
            ) : (
              <>
                <a
                  className="text-[14px] font-semibold text-[#082B5E] transition hover:text-[#0055B8] px-3 py-2 rounded-lg"
                  href={`${SITE_LINKS.app}/login`}
                >
                  Sign in
                </a>
                <Link
                  className="inline-flex items-center px-3 py-2 text-[14px] font-semibold text-[#082B5E] transition hover:text-[#0055B8]"
                  href="/demo"
                >
                  Book a Demo
                </Link>
                <Link
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] px-4 py-2 text-[14px] font-semibold text-white shadow-[0_4px_14px_rgba(0,111,232,0.25)] hover:from-[#0062CC] hover:to-[#00489E] transition-all"
                  href="/get-started"
                >
                  Get started
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          <div className="lg:hidden flex items-center">
            <button
              type="button"
              className="ws-menu-trigger inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6E8F8] text-[#082B5E] hover:bg-[#EBF7FF]"
              aria-label={mobileOpen ? A11Y_LABELS.closeNav : A11Y_LABELS.openNav}
              aria-expanded={mobileOpen}
              ref={mobileTrigger}
              data-testid="mobile-nav-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            data-testid="mobile-nav"
            className="lg:hidden max-h-[calc(100dvh-4rem)] md:max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-[#D6E8F8] bg-white px-4 py-6 shadow-xl"
          >
            {isLens ? (
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#0055B8]">
                  {domainLabel} Solutions
                </p>
                <a
                  className="block text-[15px] font-medium text-[#082B5E] py-1.5"
                  href="#why-domain"
                  onClick={closeMobile}
                >
                  Why {domainLabel}
                </a>
                <a
                  className="block text-[15px] font-medium text-[#082B5E] py-1.5"
                  href={comingSoon ? "#workbench" : "#features"}
                  onClick={closeMobile}
                >
                  {comingSoon ? "Planned views" : "Features"}
                </a>
                <a
                  className="block text-[15px] font-medium text-[#082B5E] py-1.5"
                  href="#workbench"
                  onClick={closeMobile}
                >
                  Workbench
                </a>
                <a
                  className="block text-[15px] font-medium text-[#082B5E] py-1.5"
                  href={lensSignUp}
                  onClick={closeMobile}
                >
                  {comingSoon ? "Waitlist" : "Design partners"}
                </a>
                <div className="pt-4 border-t border-[#D6E8F8] space-y-3">
                  <a
                    className="block w-full text-center rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] py-2.5 text-[14px] font-semibold text-white"
                    href={lensSignUp}
                    onClick={closeMobile}
                  >
                    {comingSoon ? "Join the waitlist" : "Apply as a design partner"}
                  </a>
                  <a
                    className="ws-bar-signin block w-full text-center rounded-xl border border-[#D6E8F8] py-2.5 text-[14px] font-semibold text-[#082B5E]"
                    href={lensSignIn}
                    onClick={closeMobile}
                  >
                    Sign in
                  </a>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {SITE_NAV.map((group) => {
                  const external = Boolean(group.href && group.href.startsWith("http"));
                  return (
                    <div key={group.label} className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#0055B8]">
                        {group.label}
                      </p>
                      {group.href ? (
                        external ? (
                          <a
                            className="block text-[14px] font-medium text-[#082B5E] py-1"
                            href={group.href}
                            onClick={closeMobile}
                          >
                            {group.label}
                          </a>
                        ) : (
                          <Link
                            className="block text-[14px] font-medium text-[#082B5E] py-1"
                            href={group.href}
                            onClick={closeMobile}
                          >
                            {group.children?.length ? `${group.label} overview` : group.label}
                          </Link>
                        )
                      ) : null}
                      {group.children?.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block text-[13px] text-[#4E607A] pl-3 py-1 hover:text-[#0055B8]"
                          onClick={closeMobile}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  );
                })}
                <div className="pt-4 border-t border-[#D6E8F8] space-y-2.5">
                  <Link
                    className="block w-full text-center rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] py-2.5 text-[14px] font-semibold text-white"
                    href="/get-started"
                    onClick={closeMobile}
                  >
                    Get started
                  </Link>
                  <a
                    className="block w-full text-center rounded-xl border border-[#D6E8F8] py-2.5 text-[14px] font-semibold text-[#082B5E]"
                    href={`${SITE_LINKS.app}/login`}
                    onClick={closeMobile}
                  >
                    Sign in
                  </a>
                  <Link
                    className="block w-full text-center rounded-xl border border-[#D6E8F8] py-2.5 text-[14px] font-semibold text-[#082B5E]"
                    href="/demo"
                    onClick={closeMobile}
                  >
                    Book a Demo
                  </Link>
                </div>
              </div>
            )}
          </nav>
        )}
      </header>
    </>
  );
}
