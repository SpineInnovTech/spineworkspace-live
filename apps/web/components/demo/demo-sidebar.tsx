"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  Users,
  BarChart3,
  DollarSign,
  Megaphone,
  Settings,
  Cpu,
  Target,
  User,
  ChevronDown,
  Zap,
  Search,
  Bell,
  Bot,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { IntegrateWiseLogo } from "@/components/integratewise-logo"
import { Badge } from "@/components/ui/badge"

export const DEMO_VIEWS = [
  {
    key: "personal",
    label: "Personal",
    icon: User,
    color: "text-indigo-500",
    dot: "bg-indigo-500",
    href: "/demo",
  },
  {
    key: "sales",
    label: "Sales",
    icon: Target,
    color: "text-blue-500",
    dot: "bg-blue-500",
    href: "/demo/sales",
  },
  {
    key: "cs",
    label: "Customer Success",
    icon: Users,
    color: "text-purple-500",
    dot: "bg-purple-500",
    href: "/demo/cs",
  },
  {
    key: "finance",
    label: "Finance",
    icon: DollarSign,
    color: "text-emerald-500",
    dot: "bg-emerald-500",
    href: "/demo/finance",
  },
  {
    key: "marketing",
    label: "Marketing",
    icon: Megaphone,
    color: "text-orange-500",
    dot: "bg-orange-500",
    href: "/demo/marketing",
  },
  {
    key: "operations",
    label: "Operations",
    icon: Cpu,
    color: "text-cyan-500",
    dot: "bg-cyan-500",
    href: "/demo/operations",
  },
  {
    key: "hr",
    label: "HR",
    icon: Users,
    color: "text-pink-500",
    dot: "bg-pink-500",
    href: "/demo/hr",
  },
  {
    key: "executive",
    label: "Executive",
    icon: BarChart3,
    color: "text-amber-500",
    dot: "bg-amber-500",
    href: "/demo/executive",
  },
]

const BOTTOM_NAV = [
  { label: "Integrations", icon: Zap, href: "/demo/integrations" },
  { label: "AI Assistant", icon: Bot, href: "/demo/chat" },
  { label: "Settings", icon: Settings, href: "/demo/settings" },
]

export function DemoSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r border-border bg-sidebar text-sidebar-foreground transition-all duration-200 shrink-0",
        collapsed ? "w-14" : "w-56"
      )}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b border-sidebar-border px-3 gap-2.5 shrink-0">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <IntegrateWiseLogo className="h-4 w-4" />
        </button>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-sidebar-foreground">IntegrateWise</p>
            <p className="text-[10px] text-muted-foreground">Demo Workspace</p>
          </div>
        )}
      </div>

      {/* Search */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1 shrink-0">
          <button className="flex w-full items-center gap-2 rounded-md border border-sidebar-border bg-muted/40 px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/70 transition-colors">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span>Search workspace...</span>
            <kbd className="ml-auto text-[10px] bg-background border border-border rounded px-1">⌘K</kbd>
          </button>
        </div>
      )}

      {/* Views label */}
      {!collapsed && (
        <p className="px-4 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Workbench Views
        </p>
      )}

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {DEMO_VIEWS.map((view) => {
          const isActive = pathname === view.href || (view.href !== "/demo" && pathname.startsWith(view.href))
          return (
            <Link
              key={view.key}
              href={view.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {collapsed ? (
                <span className={cn("h-2 w-2 rounded-full shrink-0", view.dot)} />
              ) : (
                <view.icon className={cn("h-4 w-4 shrink-0", isActive ? view.color : "")} strokeWidth={1.75} />
              )}
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{view.label}</span>
                  {isActive && (
                    <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", view.dot)} />
                  )}
                </>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom items */}
      <div className="border-t border-sidebar-border px-2 py-2 space-y-0.5 shrink-0">
        {BOTTOM_NAV.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground transition-colors"
          >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}

        {/* User row */}
        <div className="flex items-center gap-2.5 rounded-md px-2.5 py-2 mt-1">
          <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold shrink-0">
            D
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">Demo User</p>
              <p className="text-[10px] text-muted-foreground truncate">demo@integratewise.ai</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
