"use client";

import { Bell, HelpCircle, LogOut, Menu, Search, Settings, Sparkles, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
import { OrgWorkspaceSwitcher } from "./org-workspace-switcher";

interface PlatformHeaderProps {
  discovery: WorkspaceDiscoveryProjection | null;
  onMenuClick: () => void;
  navigationOpen: boolean;
  scrolled: boolean;
}

const commands = [
  { label: "Platform Home", href: "/" },
  { label: "Twin Home", href: "/intelligence/twin" },
  { label: "Integrate", href: "/integrate" },
  { label: "Configure", href: "/configure" },
  { label: "Intelligence", href: "/intelligence" },
  { label: "Personal Account", href: "/account" },
  { label: "Agent Inspection", href: "/intelligence/twin/agents" },
];

export function PlatformHeader({ discovery, onMenuClick, navigationOpen, scrolled }: PlatformHeaderProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
      if (event.key === "Escape") setCommandOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <header className={`fixed left-0 right-0 top-0 z-30 flex h-14 items-center gap-3 border-b bg-card px-4 transition-shadow md:left-72 ${scrolled ? "border-border shadow-sm" : "border-transparent"}`}>
      <button id="platform-navigation-toggle" type="button" onClick={onMenuClick} aria-label="Toggle navigation" aria-controls="platform-navigation" aria-expanded={navigationOpen} className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent md:hidden"><Menu className="size-5" /></button>
      <div className="hidden shrink-0 md:flex"><OrgWorkspaceSwitcher discovery={discovery} /></div>
      <button type="button" onClick={() => setCommandOpen(true)} aria-label="Search commands (⌘K)" className="flex min-w-0 max-w-md flex-1 items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted"><Search className="size-4 shrink-0" /><span className="hidden truncate sm:inline">Search routes, records and work…</span><span className="truncate sm:hidden">Search…</span><kbd className="ml-auto hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] md:inline-flex">⌘K</kbd></button>
      {commandOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/20 pt-20 backdrop-blur-[1px]" onClick={() => setCommandOpen(false)}>
          <div className="w-full max-w-lg rounded-lg border border-border bg-card p-4 shadow-xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Command palette">
            <label htmlFor="platform-command-search" className="sr-only">Command search</label>
            <input id="platform-command-search" autoFocus type="text" placeholder="Type a command or search…" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            <div className="mt-3 max-h-64 space-y-0.5 overflow-y-auto">
              {commands.map((command) => (
                <Link key={command.label} href={command.href} onClick={() => setCommandOpen(false)} className="flex w-full items-center rounded-md px-3 py-2 text-sm hover:bg-accent">{command.label}</Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" aria-label="Notifications" className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"><Bell className="size-4" /></button>
        <Link href="/intelligence/twin" aria-label="Open Twin Home" className="hidden size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent md:flex"><Sparkles className="size-4" /></Link>
        <div ref={userMenuRef} className="relative">
          <button type="button" onClick={() => setUserMenuOpen((value) => !value)} aria-label="User menu" aria-expanded={userMenuOpen} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"><User className="size-4" /></button>
          {userMenuOpen ? (
            <div className="absolute right-0 top-full z-20 mt-1.5 w-56 rounded-md border border-border bg-popover py-1 shadow-lg">
              <div className="border-b border-border px-3 py-2">
                <p className="truncate text-sm font-medium">{discovery?.userId ?? "Operator"}</p>
                <p className="truncate text-xs capitalize text-muted-foreground">{discovery?.role ?? "Member"}</p>
                {discovery?.tenantId ? <p className="truncate font-mono text-[10px] text-muted-foreground">{discovery.tenantId}</p> : null}
              </div>
              <Link href="/account" className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent" onClick={() => setUserMenuOpen(false)}><Settings className="size-4" />Personal Account</Link>
              <hr className="my-1 border-border" />
              <a href="/api/auth/logout" className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent"><LogOut className="size-4" />Sign out</a>
              <a href="https://docs.spineworkspace.com" target="_blank" rel="noopener noreferrer" className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent"><HelpCircle className="size-4" />Help & docs</a>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
