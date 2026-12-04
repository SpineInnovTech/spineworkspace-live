"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { SURFACE_CATALOG } from "@spineworkspace/workbench-config";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type DoorClass = "identity" | "activation" | "platform";

const GROUPS: readonly { cls: DoorClass; label: string }[] = [
  { cls: "identity", label: "Access" },
  { cls: "activation", label: "Activation" },
  { cls: "platform", label: "Platform" },
];

const DOOR_LABELS: Readonly<Record<string, string>> = {
  auth: "Sign in",
  onboarding: "Onboarding",
  connector: "Connectors",
  platform: "Platform console",
  mcp: "MCP Registry",
  marketplace: "Marketplace",
  admin: "Administration",
};

interface CommonDoor {
  slug: string;
  host: string;
  aliases: string[];
  label: string;
  destination: string;
  cls: DoorClass;
}

/**
 * Doors are deduplicated by destination so aliases (activation → onboarding)
 * show as one entry. Links stay on the current origin: one deployment serves
 * every door, so the session cookie and access checks carry over unchanged.
 */
function buildDoors(): CommonDoor[] {
  const byDestination = new Map<string, CommonDoor>();
  for (const surface of Object.values(SURFACE_CATALOG)) {
    if (!GROUPS.some((g) => g.cls === surface.class) || !surface.destination) continue;
    const existing = byDestination.get(surface.destination);
    if (existing) {
      existing.aliases.push(surface.host);
      continue;
    }
    byDestination.set(surface.destination, {
      slug: surface.slug,
      host: surface.host,
      aliases: [],
      label: DOOR_LABELS[surface.slug] ?? surface.slug,
      destination: surface.destination,
      cls: surface.class as DoorClass,
    });
  }
  return [...byDestination.values()];
}

export const COMMON_DOORS = buildDoors();
const DOORS = COMMON_DOORS;

function isActive(pathname: string, destination: string) {
  return pathname === destination || pathname.startsWith(`${destination}/`);
}

export function CommonDoorsMenu() {
  const pathname = usePathname() ?? "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-9" aria-label="Shared doors" title="Shared doors">
          <LayoutGrid aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Shared across every workspace
        </DropdownMenuLabel>
        {GROUPS.map(({ cls, label }) => {
          const doors = DOORS.filter((d) => d.cls === cls);
          if (doors.length === 0) return null;
          return (
            <DropdownMenuGroup key={cls}>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs uppercase tracking-wide text-muted-foreground">
                {label}
              </DropdownMenuLabel>
              {doors.map((door) => {
                const active = isActive(pathname, door.destination);
                return (
                  <DropdownMenuItem key={door.slug} asChild>
                    <Link
                      href={door.destination}
                      aria-current={active ? "page" : undefined}
                      className={cn("flex flex-col items-start gap-0.5", active && "bg-accent")}
                    >
                      <span className="text-sm font-medium text-foreground">{door.label}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {[door.host, ...door.aliases].join(" · ")}
                      </span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
