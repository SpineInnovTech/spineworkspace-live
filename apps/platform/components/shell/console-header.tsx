"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bot, Building2, HelpCircle, Menu, Search, UserRound } from "lucide-react";
import { CommandBar, PlatformBadge, ThemeToggle, type CommandItem } from "@spineworkspace/design-system/primitives";
import { SignOutButton } from "@/components/access/sign-out-button";
import type { NavGroup } from "@/lib/navigation-catalog";
import { PLATFORM_SCOPE_TOOLTIP, platformScopeLabel } from "@/lib/platform-ux";
import type { ViewerFacts } from "./console-shell";

export function ConsoleHeader({
  viewer,
  groups,
  controlGroup,
  surface,
  navigationOpen,
  twinOpen,
  onMenuClick,
  onTwinClick,
}: {
  viewer: ViewerFacts;
  groups: NavGroup[];
  controlGroup: NavGroup | null;
  surface: "console" | "control";
  navigationOpen: boolean;
  twinOpen: boolean;
  onMenuClick: () => void;
  onTwinClick: () => void;
}) {
  const router = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setCommandOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const commands = useMemo<CommandItem[]>(() => {
    const all = controlGroup ? [...groups, controlGroup] : groups;
    return all.flatMap((group) =>
      group.destinations.map((dest) => ({
        id: `${group.id}:${dest.id}`,
        label: dest.label,
        hint: dest.route,
        group: group.label,
        onSelect: () => {
          setCommandOpen(false);
          router.push(dest.route);
        },
      }))
    );
  }, [groups, controlGroup, router]);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <button
        id="console-navigation-toggle"
        type="button"
        onClick={onMenuClick}
        aria-label="Toggle navigation"
        aria-controls="console-navigation"
        aria-expanded={navigationOpen}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent md:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      {surface === "console" ? <Link
        href="/account"
        aria-label={`Scope ${platformScopeLabel(viewer.tenantId, viewer.workspaceId)}, ${viewer.environment}`}
        title={PLATFORM_SCOPE_TOOLTIP}
        className="flex h-8 min-w-0 max-w-36 items-center gap-1.5 rounded-md border border-border px-2 text-xs hover:bg-accent sm:max-w-52 lg:max-w-xs"
      >
        <Building2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 truncate">{platformScopeLabel(viewer.tenantId, viewer.workspaceId)}</span>
        <span className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[11px] capitalize text-muted-foreground md:inline">
          {viewer.environment}
        </span>
      </Link> : <span className="text-sm font-medium text-muted-foreground">Platform operations</span>}

      {surface === "control" ? (
        <PlatformBadge variant="primary">Control Board</PlatformBadge>
      ) : null}

      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        aria-label="Go to a page (⌘K)"
        className="ml-auto flex h-9 min-w-0 max-w-xs flex-1 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground shadow-xs hover:bg-muted md:ml-2"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">Go to a page</span>
        <kbd className="ml-auto hidden rounded border border-border bg-card px-1 font-mono text-[11px] md:inline">
          ⌘K
        </kbd>
      </button>

      {commandOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-start justify-center bg-black/20 pt-[12vh]"
              onClick={() => setCommandOpen(false)}
            >
              <div
                className="w-full max-w-lg"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="Console search"
              >
                <CommandBar items={commands} placeholder="Go to a page" emptyMessage="No matching page." />
              </div>
            </div>,
            document.body,
          )
        : null}

      <div className="flex shrink-0 items-center gap-0.5 md:ml-1">
        {surface === "console" ? (
          <button
            type="button"
            onClick={onTwinClick}
            aria-label="Toggle Twin"
            aria-expanded={twinOpen}
            aria-controls="console-twin"
            className={`flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium ${
              twinOpen
                ? "bg-primary/10 text-link"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Bot className="h-4 w-4" />
            <span className="hidden lg:inline">Twin</span>
          </button>
        ) : null}
        <ThemeToggle />
        <a
          href="https://docs.spineworkspace.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Help and documentation"
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <HelpCircle className="h-4 w-4" />
        </a>
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
            aria-label="Account menu"
            aria-expanded={userMenuOpen}
            className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
          >
            <span className="sr-only">{viewer.userId}</span>
            {viewer.userId.trim().slice(0, 1).toUpperCase() || <UserRound className="h-4 w-4" />}
          </button>
          {userMenuOpen ? (
            <div className="absolute right-0 top-full z-20 mt-1 w-64 rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-lg">
              <div className="border-b border-border px-3 py-2">
                <p className="truncate text-sm font-medium">{viewer.userId}</p>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  {viewer.profile} · {viewer.tenantId} · {viewer.environment}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  Workspace {viewer.workspaceId}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">via One Access session</p>
              </div>
              {surface === "console" ? <Link
                href="/account"
                onClick={() => setUserMenuOpen(false)}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
              >
                <UserRound className="h-4 w-4" /> One Access
              </Link> : null}
              <SignOutButton compact />
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
