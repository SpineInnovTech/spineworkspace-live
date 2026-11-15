"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@spineworkspace/design-system/primitives";

import { FABRIC_SCREENS, fabricHref } from "@/lib/fabric-screens";

export function FabricSubnav() {
  const pathname = usePathname();
  const lane = useSearchParams().get("lane");

  return (
    <nav
      aria-label="Configuration Fabric screens"
      className="flex flex-wrap items-center gap-1 border-b border-border pb-3"
    >
      {FABRIC_SCREENS.map((screen) => {
        const active = pathname === screen.path;
        return (
          <Button key={screen.id} asChild variant={active ? "default" : "ghost"} size="sm">
            <Link
              href={fabricHref(screen.path, lane)}
              aria-current={active ? "page" : undefined}
              title={screen.description}
            >
              {screen.label}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}
