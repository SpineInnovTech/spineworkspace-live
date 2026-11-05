"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { FABRIC_SCREENS, fabricHref } from "@/lib/fabric-screens";

export function FabricSubnav() {
  const pathname = usePathname();
  const lane = useSearchParams().get("lane");

  return (
    <nav
      aria-label="Configuration Fabric screens"
      className="flex items-center gap-1 overflow-x-auto border-b border-border"
    >
      {FABRIC_SCREENS.map((screen) => {
        const active = pathname === screen.path;
        return (
          <Link
            key={screen.id}
            href={fabricHref(screen.path, lane)}
            aria-current={active ? "page" : undefined}
            title={screen.description}
            className={`relative whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {screen.label}
            {active ? (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
