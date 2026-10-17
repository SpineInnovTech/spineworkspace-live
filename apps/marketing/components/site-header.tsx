"use client";

import { usePathname } from "next/navigation";

import { GET_STARTED, SIGN_IN, SITE_NAV_PRIMARY } from "@/lib/site-structure";

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/product") return pathname === "/product" || pathname.startsWith("/product/");
  if (href === "/solutions") return pathname === "/solutions" || pathname.startsWith("/solutions/");
  if (href === "/connect/hosts") return pathname.startsWith("/connect/");
  return pathname === href;
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";

  return (
    <header className="ws-bar">
      <div className="ws-bar-start">
        <a className="ws-logo" href="/">
          SpineWorkspace
        </a>
        <nav className="ws-bar-links" aria-label="Primary">
          {SITE_NAV_PRIMARY.map((item) => (
            <a
              key={item.href}
              className="ws-nav-link"
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="ws-bar-actions">
        <a className="ws-bar-signin" href={SIGN_IN.href}>
          Sign in
        </a>
        <a className="ws-btn ws-btn-primary" href={GET_STARTED.href}>
          {GET_STARTED.label}
        </a>
        <details className="ws-menu">
          <summary className="ws-menu-button">
            <span>Menu</span>
            <span className="ws-menu-close">Close</span>
          </summary>
          <div className="ws-menu-panel">
            {SITE_NAV_PRIMARY.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
            <a href={SIGN_IN.href}>Sign in</a>
            <a href={GET_STARTED.href}>{GET_STARTED.label}</a>
          </div>
        </details>
      </div>
    </header>
  );
}
