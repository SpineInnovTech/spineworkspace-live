"use client";

import Link from "next/link";
import { Bell, HelpCircle, LogOut, Menu, Search, Settings, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Input } from "@spineworkspace/design-system/primitives";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
import { signOut } from "@/lib/api-client";
import { OrgWorkspaceSwitcher } from "./org-workspace-switcher";

interface PlatformHeaderProps {
  discovery: WorkspaceDiscoveryProjection | null;
  onMenuClick: () => void;
  navigationOpen: boolean;
  scrolled: boolean;
}

const commands = [
  { label: "Go to Overview", href: "/" },
  { label: "Connected Ecosystem", href: "/integrate/marketplace" },
  { label: "Integration Manager", href: "/integrate" },
  { label: "Knowledge", href: "/context/knowledge" },
  { label: "Memory & Continuity", href: "/context/continuity" },
  { label: "Capability Manager", href: "/capabilities" },
  { label: "MCP Pool", href: "/capabilities/mcp-pool" },
  { label: "Automation", href: "/pipelines/workflows" },
  { label: "Pipelines", href: "/pipelines" },
  { label: "Approvals", href: "/govern/approvals" },
  { label: "Audit Log", href: "/govern/audit" },
];

export function PlatformHeader({
  discovery,
  onMenuClick,
  navigationOpen,
  scrolled,
}: PlatformHeaderProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  async function handleSignOut() {
    setSignOutError(false);
    try {
      await signOut();
      window.location.assign("/login");
    } catch {
      setSignOutError(true);
    }
  }

  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur transition-shadow md:left-60 ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <Button
        id="platform-navigation-toggle"
        type="button"
        variant="ghost"
        size="icon"
        onClick={onMenuClick}
        aria-label="Toggle navigation"
        aria-controls="platform-navigation"
        aria-expanded={navigationOpen}
        className="size-8 shrink-0 md:hidden"
      >
        <Menu className="size-5" />
      </Button>

      <div className="hidden shrink-0 md:flex">
        <OrgWorkspaceSwitcher discovery={discovery} />
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => setCommandOpen(true)}
        aria-label="Search commands (⌘K)"
        className="h-9 min-w-0 max-w-md flex-1 justify-start gap-2 bg-muted/50 px-3 font-normal text-muted-foreground hover:bg-muted"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden truncate sm:inline">Search commands, entities, work…</span>
        <span className="truncate sm:hidden">Search…</span>
        <kbd className="ml-auto hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] md:inline-flex">
          ⌘K
        </kbd>
      </Button>

      {commandOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/10 pt-20 backdrop-blur-[1px]"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-border bg-card p-4 shadow-xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <label htmlFor="platform-command-search" className="sr-only">
              Command search
            </label>
            <Input
              id="platform-command-search"
              autoFocus
              type="text"
              placeholder="Type a command or search…"
              className="bg-background"
            />
            <div className="mt-3 max-h-64 space-y-0.5 overflow-y-auto">
              {commands.map((command) => (
                <Link
                  key={command.label}
                  href={command.href}
                  onClick={() => setCommandOpen(false)}
                  className="flex w-full items-center rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent"
                >
                  {command.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          className="size-8"
        >
          <Bell className="size-4" />
        </Button>
        <div ref={userMenuRef} className="relative">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setUserMenuOpen((open) => !open)}
            aria-label="User menu"
            aria-expanded={userMenuOpen}
            className="size-8"
          >
            <User className="size-4" />
          </Button>
          {userMenuOpen ? (
            <div className="absolute right-0 top-full z-20 mt-1.5 w-56 rounded-md border border-border bg-popover py-1 shadow-lg">
              <div className="border-b border-border px-3 py-2">
                <p className="truncate text-sm font-medium">{discovery?.userId ?? "Operator"}</p>
                <p className="truncate text-xs capitalize text-muted-foreground">
                  {discovery?.role ?? "Member"}
                </p>
                {discovery?.tenantId ? (
                  <p className="truncate font-mono text-[10px] text-muted-foreground">
                    {discovery.tenantId}
                  </p>
                ) : null}
              </div>
              <Link
                href="/"
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                onClick={() => setUserMenuOpen(false)}
              >
                <Settings className="size-4" aria-hidden />
                Overview
              </Link>
              <Link
                href="/settings/preferences"
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                onClick={() => setUserMenuOpen(false)}
              >
                <Settings className="size-4" aria-hidden />
                Settings
              </Link>
              <hr className="my-1 border-border" />
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive hover:bg-accent"
              >
                <LogOut className="size-4" aria-hidden />
                Sign out
              </button>
              {signOutError ? (
                <p role="alert" className="px-3 pb-2 text-xs leading-5 text-destructive">
                  Sign-out could not be confirmed. Try again.
                </p>
              ) : null}
              <a
                href="https://docs.spineworkspace.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
              >
                <HelpCircle className="size-4" aria-hidden />
                Help & docs
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
