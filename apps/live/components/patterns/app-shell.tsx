"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Bell, Check, ChevronsUpDown, Menu, PanelLeftClose, PanelLeftOpen, Search, ShieldAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BrandMark } from "@/components/patterns/brand-mark";
import { adminNavItem, navGroups, type NavItem } from "@/lib/nav-config";
import { seedWorkspace } from "@/lib/data/seed/workspace";

function WorkspaceSwitcher({ collapsed }: { collapsed: boolean }) {
  if (collapsed) {
    return (
      <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
        {seedWorkspace.name.slice(0, 1)}
      </div>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-2 rounded-xl border border-sidebar-border bg-sidebar px-2.5 py-2 text-left transition-colors hover:bg-sidebar-accent">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-semibold text-primary">
            {seedWorkspace.name.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{seedWorkspace.name}</p>
            <p className="truncate text-xs capitalize text-sidebar-foreground/50">{seedWorkspace.plan} plan</p>
          </div>
          <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground/40" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuItem className="gap-2">
          <Check className="size-4 text-primary" />
          {seedWorkspace.name}
        </DropdownMenuItem>
        <DropdownMenuItem className="text-muted-foreground">+ Create workspace</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NavLink({ item, collapsed, onNavigate }: { item: NavItem; collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
  const Icon = item.icon;

  return (
    <Link href={item.href} onClick={onNavigate} title={collapsed ? item.label : undefined}>
      <div
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          isActive
            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
            : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
      >
        <Icon className={cn("size-4.5 shrink-0", isActive ? "opacity-100" : "opacity-70 group-hover:opacity-100")} />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </div>
    </Link>
  );
}

function SidebarContent({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-1 overflow-y-auto px-3 py-4">
      {navGroups.map((group, i) => (
        <div key={group.label} className="space-y-1">
          {i > 0 && <Separator className="my-2 bg-sidebar-border" />}
          {!collapsed && (
            <div className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
              {group.label}
            </div>
          )}
          {group.items.map((item) => (
            <NavLink key={item.href} item={item} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </div>
      ))}
      <div className="flex-1" />
      <Separator className="my-2 bg-sidebar-border" />
      <Link href={adminNavItem.href} onClick={onNavigate} title={collapsed ? adminNavItem.label : undefined}>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
          <ShieldAlert className="size-4.5 shrink-0 opacity-70" />
          {!collapsed && <span>{adminNavItem.label}</span>}
        </div>
      </Link>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200",
          collapsed ? "w-[76px]" : "w-64"
        )}
      >
        <div className={cn("flex items-center gap-2 px-4 py-4", collapsed && "justify-center px-2")}>
          <Link href="/workbench" className="flex items-center">
            <BrandMark size="sm" withWordmark={!collapsed} />
          </Link>
        </div>
        <div className={cn("px-3 pb-2", collapsed && "px-2")}>
          <WorkspaceSwitcher collapsed={collapsed} />
        </div>
        <Separator className="bg-sidebar-border" />
        <div className="flex-1 overflow-hidden">
          <SidebarContent collapsed={collapsed} />
        </div>
        <div className="p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center text-sidebar-foreground/60 hover:bg-sidebar-accent"
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </Button>
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-sidebar border-r border-sidebar-border flex flex-col">
            <div className="flex items-center justify-between px-4 py-4">
              <BrandMark size="sm" />
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <div className="px-3 pb-2">
              <WorkspaceSwitcher collapsed={false} />
            </div>
            <Separator className="bg-sidebar-border" />
            <div className="flex-1 overflow-hidden">
              <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
            </div>
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="h-16 border-b border-border bg-card/80 backdrop-blur flex items-center gap-3 px-4 lg:px-6 shrink-0">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </Button>

          <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search accounts, contacts, tasks, docs, insights…"
                className="w-full h-10 rounded-xl border border-border bg-muted/60 pl-9 pr-14 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </div>
          </div>

          <div className="flex-1 md:hidden" />

          <div className="flex items-center gap-2">
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="size-5 text-muted-foreground" />
                <span className="absolute top-2 right-2 size-2 rounded-full bg-destructive" />
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6 mx-1" />
            <UserButton afterSignOutUrl="/landing" />
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-background">{children}</main>
      </div>
    </div>
  );
}
