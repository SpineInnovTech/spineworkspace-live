import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function ProductFrame({
  children,
  headerVariant = "default",
  lensHostLabel,
}: {
  children: ReactNode;
  headerVariant?: "default" | "lens" | "apex";
  lensHostLabel?: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#082B5E] overflow-x-clip">
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <SiteHeader variant={headerVariant === "lens" ? "lens" : "default"} lensHostLabel={lensHostLabel} />
      <main id="content" className="flex-1 w-full">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
