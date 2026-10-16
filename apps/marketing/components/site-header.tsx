"use client";

import { usePathname } from "next/navigation";

import { PRODUCT_NAV, SIGN_IN_HREF, START_HREF, START_LABEL } from "@/lib/product-story";

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/solutions") return pathname === "/solutions" || pathname.startsWith("/solutions/");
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
          {PRODUCT_NAV.map((item) => (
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
        <a className="ws-bar-signin" href={SIGN_IN_HREF}>
          Sign in
        </a>
        <a className="ws-btn ws-btn-primary" href={START_HREF}>
          {START_LABEL}
        </a>
        <details className="ws-menu">
          <summary className="ws-menu-button">
            <span>Menu</span>
            <span className="ws-menu-close">Close</span>
          </summary>
          <div className="ws-menu-panel">
            {PRODUCT_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
            <a href={SIGN_IN_HREF}>Sign in</a>
            <a href={START_HREF}>{START_LABEL}</a>
          </div>
        </details>
      </div>
    </header>
  );
}
