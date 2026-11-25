"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Activity, Bot, ChevronDown, HelpCircle, Menu, Search, UserRound } from "lucide-react";
import { CommandBar, LogoMark, PlatformBadge, ThemeToggle, type CommandItem } from "@spineworkspace/design-system/primitives";
import { SignOutButton } from "@/components/access/sign-out-button";
import type { NavGroup } from "@/lib/navigation-catalog";
import type { ViewerFacts } from "./console-shell";
import { OPEN_PAGE_SEARCH_EVENT } from "./console-sidebar";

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
  surface: ViewerFacts["surface"];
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
    const open = () => setCommandOpen(true);
    document.addEventListener("keydown", handler);
    window.addEventListener(OPEN_PAGE_SEARCH_EVENT, open);
    return () => {
      document.removeEventListener("keydown", handler);
      window.removeEventListener(OPEN_PAGE_SEARCH_EVENT, open);
    };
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

  const onShell = "text-shell-foreground hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
  const initials = viewer.userId.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase();

  // Shell bar of the scratch-built Figma Make shell (SpineInnovTech/DesignSystem src/App.tsx).
  return (
    <header className="relative z-40 flex h-12 shrink-0 items-center gap-2 bg-shell px-3 text-shell-foreground shadow-md">
      <button
        id="console-navigation-toggle"
        type="button"
        onClick={onMenuClick}
        aria-label="Toggle navigation"
        aria-controls="console-navigation"
        aria-expanded={navigationOpen}
        className={`flex size-8 shrink-0 items-center justify-center rounded-sm md:hidden ${onShell}`}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <Link
        href={surface === "internal-control" ? "/control" : "/"}
        aria-label={surface === "internal-control" ? "Legacy Platform Control Board home" : "Spine Intelligence Platform home"}
        className="flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-white" aria-hidden="true">
          <LogoMark size="sm" aria-label="" />
        </span>
        <span className="text-sm font-semibold tracking-tight">SpineWorkspace</span>
        <span className="hidden h-4 w-px bg-white/20 sm:block" aria-hidden="true" />
        <span className="hidden truncate text-xs text-white/70 sm:block">
          {surface === "internal-control" ? "Legacy Control Board" : "Intelligence Platform"}
        </span>
      </Link>

      {surface === "internal-control" ? (
        <PlatformBadge variant="primary" className="hidden lg:inline-flex">Control Board</PlatformBadge>
      ) : null}

      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        aria-label="Go to a page (⌘K)"
        className="ml-auto hidden h-8 w-full max-w-sm items-center gap-2 rounded-sm border border-white/20 bg-white/5 px-3 text-sm text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:flex"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Search workspace</span>
        <kbd className="ml-auto font-mono text-[11px]">⌘K</kbd>
      </button>

      {commandOpen
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh]">
              <button type="button" aria-label="Close search" className="absolute inset-0 bg-black/20" onClick={() => setCommandOpen(false)} />
              <div
                className="relative z-10 w-full max-w-lg overscroll-contain"
                role="dialog"
                aria-modal="true"
                aria-label="Console search"
              >
                <CommandBar items={commands} placeholder="Go to a page" emptyMessage="No matching page." />
              </div>
            </div>,
            document.body,
          )
        : null}

      <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-3">
        <button type="button" onClick={() => setCommandOpen(true)} aria-label="Search" className={`flex size-8 items-center justify-center rounded-sm md:hidden ${onShell}`}>
          <Search className="size-4" aria-hidden="true" />
        </button>
        <Link href="/activity" aria-label="Activity" title="Activity" className={`hidden size-8 items-center justify-center rounded-sm sm:flex ${onShell}`}>
          <Activity className="size-4" aria-hidden="true" />
        </Link>
        {surface !== "internal-control" ? (
          <button
            type="button"
            onClick={onTwinClick}
            aria-label="Toggle Twin"
            aria-expanded={twinOpen}
            aria-controls="console-twin"
            className={`flex h-8 items-center gap-1.5 rounded-sm px-2 text-xs font-medium ${twinOpen ? "bg-white/15 text-white" : onShell}`}
          >
            <Bot className="size-4" aria-hidden="true" />
            <span className="hidden lg:inline">Twin</span>
          </button>
        ) : null}
        <span className="contents [&_button]:size-8 [&_button]:rounded-sm [&_button]:border-0 [&_button]:bg-transparent [&_button]:text-shell-foreground [&_button]:shadow-none [&_button:hover]:bg-white/10">
          <ThemeToggle />
        </span>
        <a
          href="https://docs.spineworkspace.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Help and documentation"
          className={`hidden size-8 items-center justify-center rounded-sm sm:flex ${onShell}`}
        >
          <HelpCircle className="size-4" aria-hidden="true" />
        </a>
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
            aria-label="Account menu"
            aria-expanded={userMenuOpen}
            className={`flex h-8 items-center gap-2 rounded-sm px-1.5 ${onShell}`}
          >
            <span className="sr-only">{viewer.userId}</span>
            <span className="flex size-7 items-center justify-center rounded-full bg-white/15 text-[11px] font-semibold" aria-hidden="true">
              {initials || <UserRound className="size-4" />}
            </span>
            <span className="hidden text-xs sm:inline">My workspace</span>
            <ChevronDown className="hidden size-3 sm:block" aria-hidden="true" />
          </button>
          {userMenuOpen ? (
            <div className="absolute right-0 top-full z-50 mt-1 w-64 rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-lg">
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
              {surface !== "internal-control" ? <Link
                href="/account"
                onClick={() => setUserMenuOpen(false)}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <UserRound className="h-4 w-4" aria-hidden="true" /> One Access
              </Link> : null}
              <SignOutButton compact />
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
