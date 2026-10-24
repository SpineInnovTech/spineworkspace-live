import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";

import "./workspace-marketing.css";

export function ProductFrame({ children }: { children: ReactNode }) {
  return (
    <div className="ws-site">
      <AnimatedGridPattern className="ws-site-grid" />
      <div className="ws-site-aurora" aria-hidden="true" />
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
