"use client"

/**
 * Workspace Projection Shell
 *
 * Independent application shell for the Workspace surface.
 * Collaborative workspace — projects, boards, threads, docs.
 * No TwinWorkbench. Speaks directly to the backend via lib/shared/services.
 */

import { useState } from "react"
import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FolderKanban,
  MessageSquare,
  FileText,
  Users,
  PanelLeftClose,
  PanelLeft,
  Search,
  Settings,
  LogOut,
  User,
  ChevronDown,
  LayoutGrid,
  Link2,
  Bell,
  CalendarDays,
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

const NAV_GROUPS = [
  {
    label: "Work",
    items: [
      { href: "/workspace", icon: LayoutDashboard, label: "Home" },
      { href: "/workspace/projects", icon: FolderKanban, label: "Projects" },
      { href: "/workspace/boards", icon: LayoutGrid, label: "Boards" },
      { href: "/workspace/calendar", icon: CalendarDays, label: "Calendar" },
    ],
  },
  {
    label: "Collaborate",
    items: [
      { href: "/workspace/threads", icon: MessageSquare, label: "Threads" },
      { href: "/workspace/docs", icon: FileText, label: "Docs" },
      { href: "/workspace/people", icon: Users, label: "People" },
    ],
  },
  {
    label: "Configure",
    items: [
      { href: "/workspace/integrations", icon: Link2, label: "Integrations" },
      { href: "/workspace/notifications", icon: Bell, label: "Notifications" },
    ],
  },
]

function NavLink({ href, icon: Icon, label, active }: { href: string; icon: React.ElementType; label: string; active: boolean }) {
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

interface WorkspaceShellProps {
  children: ReactNode
  user?: { name: string; email: string }
}

export function WorkspaceShell({ children, user }: WorkspaceShellProps) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "WS"

  return (
    <div
      className="flex h-screen bg-background overflow-hidden"
      style={{
        "--app-accent": "oklch(0.52 0.14 230)",
        "--app-accent-subtle": "oklch(0.52 0.14 230 / 0.08)",
        "--app-accent-border": "oklch(0.52 0.14 230 / 0.20)",
      } as React.CSSProperties}
    >
      <aside
        className={cn(
          "h-full flex-shrink-0 bg-card border-r border-border flex flex-col transition-all duration-300 ease-in-out overflow-hidden",
          sidebarOpen ? "w-56" : "w-0"
        )}
      >
        <div className="w-56 flex flex-col h-full">
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-border flex-shrink-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: "var(--app-accent-subtle)", border: "1px solid var(--app-accent-border)" }}
            >
              <LayoutGrid className="w-4 h-4" style={{ color: "var(--app-accent)" }} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate leading-tight">Workspace</p>
              <p className="text-[10px] text-muted-foreground truncate">Projects & collaboration</p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-2.5 mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink key={item.href} href={item.href} icon={item.icon} label={item.label} active={pathname === item.href} />
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="px-3 pb-3 flex-shrink-0 border-t border-border pt-2">
            <NavLink href="/workspace/settings" icon={Settings} label="Settings" active={pathname === "/workspace/settings"} />
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="h-12 flex-shrink-0 border-b border-border bg-card flex items-center px-3 gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" onClick={() => setSidebarOpen((v) => !v)}>
            {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
          </Button>
          <Separator orientation="vertical" className="h-4" />
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <Input placeholder="Search projects, docs, threads..." className="h-7 pl-8 text-xs bg-muted/40 border-0 focus-visible:ring-1" readOnly />
            </div>
          </div>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-xs px-2">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0" style={{ backgroundColor: "var(--app-accent-subtle)", color: "var(--app-accent)" }}>
                    {initials}
                  </div>
                  {user?.name && <span className="max-w-24 truncate hidden sm:block">{user.name}</span>}
                  <ChevronDown className="h-3 w-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {user?.email && <div className="px-2 py-1.5"><p className="text-xs text-muted-foreground truncate">{user.email}</p></div>}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href="/profile" className="flex items-center gap-2 text-sm cursor-pointer"><User className="h-3.5 w-3.5" /> Profile</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/workspace/settings" className="flex items-center gap-2 text-sm cursor-pointer"><Settings className="h-3.5 w-3.5" /> Settings</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex items-center gap-2 text-sm text-destructive cursor-pointer"><LogOut className="h-3.5 w-3.5" /> Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
