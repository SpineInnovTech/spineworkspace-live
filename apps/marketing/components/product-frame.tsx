import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "./workspace-marketing.css";
import "./site-chrome.css";

export function ProductFrame({
  children,
  headerVariant = "default",
  lensHostLabel,
}: {
  children: ReactNode;
  headerVariant?: "default" | "lens";
  lensHostLabel?: string;
}) {
  return (
    <div className="ws-site">
      <a className="ws-skip" href="#content">
        Skip to content
      </a>
      <SiteHeader variant={headerVariant} lensHostLabel={lensHostLabel} />
      <main id="content" className="ws-story">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
