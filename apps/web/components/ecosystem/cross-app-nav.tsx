"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { ECOSYSTEM_NAV_ITEMS } from "@/lib/ecosystem/configs"

interface CrossAppNavProps {
  activeSection: string
}

export function CrossAppNav({ activeSection }: CrossAppNavProps) {
  const pathname = usePathname()

  return (
    <nav
      className="flex w-56 shrink-0 flex-col gap-1 border-r border-border bg-background px-3 py-4"
      aria-label="Section navigation"
    >
      {ECOSYSTEM_NAV_ITEMS.map((item) => {
        const isActive = pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
