"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandMark } from "@/components/brand-mark";
import { GET_STARTED, OPEN_WORKSPACE, SITE_NAV_PRIMARY } from "@/lib/site-structure";

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/product") {
    return pathname === "/product" || (pathname.startsWith("/product/") && pathname !== "/product/how-it-works");
  }
  if (href === "/solutions") return pathname === "/solutions" || pathname.startsWith("/solutions/");
  if (href === "/connect/hosts") return pathname.startsWith("/connect/");
  return pathname === href;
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

  return (
    <header className="ws-bar">
      <div className="ws-bar-inner">
        <Brand />
        <nav className="ws-bar-links" aria-label="Primary">
          {SITE_NAV_PRIMARY.map((item) => (
            <Link
              key={item.href}
              className="ws-nav-link"
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ws-bar-actions">
          <a className="ws-bar-signin" href={OPEN_WORKSPACE.href}>{OPEN_WORKSPACE.label}</a>
          <a className="ws-btn ws-btn-primary ws-bar-cta" href={GET_STARTED.href}>
            {GET_STARTED.label} <ArrowRight size={15} />
          </a>
          <details className="ws-menu">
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
              <a href={OPEN_WORKSPACE.href}>{OPEN_WORKSPACE.label}</a>
              <a href={GET_STARTED.href}>Get started</a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
