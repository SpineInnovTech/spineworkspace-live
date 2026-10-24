import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

import "./workspace-marketing.css";
import "./product-site-design.css";

export function ProductFrame({ children }: { children: ReactNode }) {
  return (
    <div className="ws-site ws-magic-site">
      <a className="ws-skip" href="#content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="content" className="ws-story">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
