"use client"

/**
 * Business Intelligence Projection Shell
 *
 * Independent application shell for the Business Intelligence surface.
 * Speaks directly to the backend via lib/shared/services.
 * Mounts TwinWorkbench — Sales/Marketing/Finance dept context.
 */

import { useState } from "react"
import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Users,
  TrendingUp,
  BarChart3,
  FolderKanban,
  DollarSign,
  PanelLeftClose,
  PanelLeft,
  Search,
  Settings,
  LogOut,
  User,
  ChevronDown,
  Briefcase,
  Target,
  PieChart,
  Layers,
  Bot,
  Globe,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TwinWorkbench } from "@/components/twin-workbench/twin-workbench"

// ─── Nav definition ────────────────────────────────────────────────────────────

const NAV_GROUPS = [
  {
    label: "Revenue",
    items: [
      { href: "/pipeline", icon: TrendingUp, label: "Pipeline" },
      { href: "/clients", icon: Users, label: "Clients" },
      { href: "/spend", icon: DollarSign, label: "Spend" },
    ],
  },
  {
    label: "Insights",
    items: [
      { href: "/metrics", icon: BarChart3, label: "Metrics" },
      { href: "/segments", icon: PieChart, label: "Segments" },
      { href: "/market", icon: Globe, label: "Market Intel" },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/projects", icon: FolderKanban, label: "Projects" },
      { href: "/goals", icon: Target, label: "Goals" },
      { href: "/integrations", icon: Layers, label: "Integrations" },
      { href: "/automations", icon: Zap, label: "Automations" },
    ],
  },
]

// ─── Sidebar nav link ──────────────────────────────────────────────────────────

function NavLink({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string
  icon: React.ElementType
  label: string
  active: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
        active
          ? "bg-[--app-accent-subtle] text-[--app-accent] font-medium"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  )
}

// ─── Shell ─────────────────────────────────────────────────────────────────────

interface BusinessShellProps {
  children: ReactNode
  user?: { name: string; email: string }
}

export function BusinessShell({ children, user }: BusinessShellProps) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [workbenchOpen, setWorkbenchOpen] = useState(false)

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "BI"

  return (
    // Scoped CSS var: emerald accent for Business Intelligence
    <div
      className="flex h-screen bg-background overflow-hidden"
      style={{
        "--app-accent": "oklch(0.52 0.16 155)",
        "--app-accent-subtle": "oklch(0.52 0.16 155 / 0.08)",
        "--app-accent-border": "oklch(0.52 0.16 155 / 0.20)",
      } as React.CSSProperties}
    >
      {/* Sidebar */}
      <aside
        className={cn(
          "h-full flex-shrink-0 bg-card border-r border-border flex flex-col transition-all duration-300 ease-in-out overflow-hidden",
          sidebarOpen ? "w-56" : "w-0"
        )}
      >
        <div className="w-56 flex flex-col h-full">
          {/* App identity */}
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-border flex-shrink-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "var(--app-accent-subtle)", border: "1px solid var(--app-accent-border)" }}
            >
              <Briefcase className="w-4 h-4" style={{ color: "var(--app-accent)" }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate leading-tight">Business Intel</p>
              <p className="text-[10px] text-muted-foreground truncate">Revenue & Growth</p>
            </div>
          </div>

          {/* TwinWorkbench trigger */}
          <div className="px-3 py-2 border-b border-border flex-shrink-0">
            <button
              onClick={() => setWorkbenchOpen(true)}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors hover:bg-muted/60"
              style={{ color: "var(--app-accent)" }}
            >
              <Bot className="w-3.5 h-3.5 flex-shrink-0" />
              Twin Workbench
              <span
                className="ml-auto text-[10px] px-1.5 py-0.5 rounded font-medium"
                style={{ backgroundColor: "var(--app-accent-subtle)", color: "var(--app-accent)" }}
              >
                AI
              </span>
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.href}
                      href={item.href}
                      icon={item.icon}
                      label={item.label}
                      active={pathname === item.href}
                    />
                  ))}
                </div>
              </div>
            ))}
          </nav>

          {/* Settings */}
          <div className="px-3 pb-3 flex-shrink-0 border-t border-border pt-2">
            <NavLink href="/settings" icon={Settings} label="Settings" active={pathname === "/settings"} />
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="h-12 flex-shrink-0 border-b border-border bg-card flex items-center px-3 gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            {sidebarOpen
              ? <PanelLeftClose className="h-4 w-4" />
              : <PanelLeft className="h-4 w-4" />}
          </Button>

          <Separator orientation="vertical" className="h-4" />

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search clients, metrics, pipeline..."
                className="h-7 pl-8 text-xs bg-muted/40 border-0 focus-visible:ring-1 focus-visible:ring-ring"
                readOnly
              />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs px-2">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
                    style={{ backgroundColor: "var(--app-accent-subtle)", color: "var(--app-accent)" }}
                  >
                    {initials}
                  </div>
                  {user?.name && <span className="max-w-24 truncate hidden sm:block">{user.name}</span>}
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {user?.email && (
                  <div className="px-2 py-1.5">
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2 text-sm cursor-pointer">
                    <User className="h-3.5 w-3.5" /> Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="flex items-center gap-2 text-sm cursor-pointer">
                    <Settings className="h-3.5 w-3.5" /> Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex items-center gap-2 text-sm text-destructive cursor-pointer">
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-auto">{children}</main>
      </div>

      {/* TwinWorkbench — Sales dept context, all industries */}
      <TwinWorkbench
        open={workbenchOpen}
        onOpenChange={setWorkbenchOpen}
        defaultDepartment="SALES"
        defaultIndustry="SAAS"
      />
    </div>
  )
}
