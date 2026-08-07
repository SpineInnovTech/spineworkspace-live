"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { adminNav } from "@/lib/admin-data"

export function AdminSubnav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Control board sections"
      className="flex items-center gap-1 overflow-x-auto border-b border-border"
    >
      {adminNav.map((item) => {
        const active =
          item.route === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.route)
        return (
          <Link
            key={item.id}
            href={item.route}
            aria-current={active ? "page" : undefined}
            className={`relative whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
            {active ? (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[var(--primary)]" />
            ) : null}
          </Link>
        )
      })}
    </nav>
  )
}
