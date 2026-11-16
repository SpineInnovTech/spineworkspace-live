import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function ProductFrame({
  children,
  headerVariant = "default",
  lensHostLabel,
  lensAuthHostLabel,
}: {
  children: ReactNode;
  headerVariant?: "default" | "lens" | "apex";
  lensHostLabel?: string;
  /** Label the lens sign-in carries when it is not the door's own, e.g. a composition host. */
  lensAuthHostLabel?: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#082B5E] overflow-x-clip">
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <SiteHeader
        variant={headerVariant === "lens" ? "lens" : "default"}
        lensHostLabel={lensHostLabel}
        lensAuthHostLabel={lensAuthHostLabel}
      />
      <main id="content" tabIndex={-1} className="flex-1 w-full">
        {children}
      </main>
      <SiteFooter domainDoor={headerVariant === "lens"} />
    </div>
  );
}
