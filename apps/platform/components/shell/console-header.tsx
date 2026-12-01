"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Activity, Bot, ChevronDown, HelpCircle, Menu, Search, UserRound } from "lucide-react";
import { CommandBar, LogoMark, PlatformBadge, ThemeToggle, type CommandItem } from "@spineworkspace/design-system/primitives";
import { SignOutButton } from "@/components/access/sign-out-button";
import type { NavGroup } from "@/lib/navigation-catalog";
import { WORKSPACE_DOMAIN } from "@/lib/runtime-url-bindings";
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

  const onShell = "text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]";
  const initials = viewer.userId.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase();
  const live = viewer.environment === "production";

  // Shell from the UX Pilot Platform Console batch (flagship 0bff10f3): white bar, ink wordmark, brand blue.
  return (
    <header className="relative z-40 flex h-12 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 text-[#0B1B3A]">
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
        href="/"
        aria-label="Spine Intelligence Platform home"
        className="flex min-w-0 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded bg-white ring-1 ring-slate-200" aria-hidden="true">
          <LogoMark size="sm" aria-label="" />
        </span>
        <span className="text-sm font-semibold tracking-tight">SpineWorkspace</span>
        <span className="text-slate-300" aria-hidden="true">/</span>
        <span className="hidden truncate text-[13px] font-medium sm:block">
          {surface === "internal-control" ? "Control Board" : "Platform Console"}
        </span>
        <span className="sr-only">Intelligence Platform</span>
      </Link>
      <nav aria-label="Applications" className="hidden items-center gap-1 md:flex">
        <span aria-current="page" className="rounded bg-[#EFF6FF] px-2 py-1 text-[13px] font-medium text-[#1D4ED8]">Platform</span>
        <a href={`https://ai.${WORKSPACE_DOMAIN}`} className="rounded px-2 py-1 text-[13px] text-slate-600 hover:bg-slate-100">Agentic Home</a>
        {viewer.platformOwner ? (
          <a href={`https://admin.${WORKSPACE_DOMAIN}`} className="rounded px-2 py-1 text-[13px] text-slate-600 hover:bg-slate-100">Admin</a>
        ) : null}
      </nav>
      <span className="hidden items-center gap-2 lg:inline-flex">
        <span className="inline-flex h-7 max-w-40 items-center gap-1.5 truncate rounded border border-slate-200 px-2 text-[13px]">
          <span className="flex size-4 shrink-0 items-center justify-center rounded bg-[#1D4ED8] text-[11px] font-bold text-white">{(viewer.tenantId || "O").slice(0, 1).toUpperCase()}</span>
          <span className="truncate">{viewer.tenantId}</span>
        </span>
        <span className="hidden h-7 max-w-40 items-center truncate rounded border border-slate-200 px-2 text-[13px] xl:inline-flex">{viewer.workspaceId}</span>
        <span className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-[11px] font-medium ${live ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
          <span className={`size-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-amber-500"}`} aria-hidden="true" />
          {live ? "Production" : "Development"}
        </span>
      </span>

      {surface === "internal-control" ? (
        <PlatformBadge variant="primary" className="hidden lg:inline-flex">Control Board</PlatformBadge>
      ) : null}

      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        aria-label="Go to a page (⌘K)"
        className="ml-auto hidden h-8 w-full max-w-sm items-center gap-2 rounded-md border border-slate-200 bg-slate-100 px-3 text-[13px] text-slate-500 hover:bg-slate-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] md:flex"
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
            className={`flex h-8 items-center gap-1.5 rounded-sm px-2 text-xs font-medium ${twinOpen ? "bg-[#EFF6FF] text-[#1D4ED8]" : onShell}`}
          >
            <Bot className="size-4" aria-hidden="true" />
            <span className="hidden lg:inline">Twin</span>
          </button>
        ) : null}
        <span className="contents [&_button]:size-8 [&_button]:rounded-sm [&_button]:border-0 [&_button]:bg-transparent [&_button]:text-slate-600 [&_button]:shadow-none [&_button:hover]:bg-slate-100">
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
            <span className="flex size-7 items-center justify-center rounded-full bg-[#EFF6FF] text-[11px] font-semibold text-[#1D4ED8]" aria-hidden="true">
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
