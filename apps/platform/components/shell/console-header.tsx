"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bell, Bot, BookOpen, ChevronDown, ChevronRight, Menu, Plus, Search, Store, X } from "lucide-react";
import { Button, CommandBar, PlatformBadge, ThemeToggle, type CommandItem } from "@spineworkspace/design-system/primitives";
import { activeConsoleGroup, matchesConsoleRoute } from "@/lib/console-navigation";
import type { NavGroup } from "@/lib/navigation-catalog";
import { WORKSPACE_DOMAIN } from "@/lib/runtime-url-bindings";
import type { ViewerFacts } from "./console-shell";
import { OPEN_PAGE_SEARCH_EVENT } from "./console-sidebar";
import { RuntimeSyncPill } from "./runtime-sync-pill";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const quiet = `text-muted-foreground hover:bg-muted hover:text-foreground ${focus}`;

/** Public developer documentation lives on Marketing (ADR-2026-12-06-01, phase C2); `docs.*` was never a live host. */
export const DOCS_URL = `https://${WORKSPACE_DOMAIN}/developers`;

/** Create actions in the top bar. Each appears only when the server already permitted its destination. */
export const CREATE_ACTIONS: readonly { label: string; route: string }[] = [
  { label: "Connect a system", route: "/integrate/marketplace" },
  { label: "Add an MCP server", route: "/capabilities/mcp-marketplace" },
  { label: "Create an API key", route: "/developers/keys" },
  { label: "Invite a member", route: "/admin/members" },
  { label: "Draft a configuration", route: "/configuration" },
];

/**
 * Platform Console top bar, following the UX Pilot Platform Console set (design 14): where you
 * are (organization › workspace › module › page), the environment that answered, page search,
 * Docs, Marketplace, Twin, activity and Create. Every link it offers comes from the
 * server-filtered navigation; nothing here grants access.
 */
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
  const [createOpen, setCreateOpen] = useState(false);
  const createRef = useRef<HTMLDivElement>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const searchReturnFocus = useRef<HTMLElement | null>(null);
  const isControl = surface === "internal-control";

  function openSearch(trigger = document.activeElement) {
    searchReturnFocus.current = trigger instanceof HTMLElement ? trigger : null;
    setCommandOpen(true);
  }

  useEffect(() => {
    const dialog = searchDialog.current;
    if (!commandOpen || !dialog) return;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => {
      dialog.close();
      const trigger = searchReturnFocus.current;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [commandOpen]);

  useEffect(() => {
    if (!createOpen) return;
    const dismiss = (event: MouseEvent) => {
      if (createRef.current && !createRef.current.contains(event.target as Node)) setCreateOpen(false);
    };
    document.addEventListener("mousedown", dismiss);
    return () => document.removeEventListener("mousedown", dismiss);
  }, [createOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchDialog.current?.open) setCommandOpen(false);
        else openSearch();
      }
    };
    const open = () => {
      const toggle = document.getElementById("console-navigation-toggle");
      openSearch(toggle?.getClientRects().length ? toggle : document.activeElement);
    };
    document.addEventListener("keydown", handler);
    window.addEventListener(OPEN_PAGE_SEARCH_EVENT, open);
    return () => {
      document.removeEventListener("keydown", handler);
      window.removeEventListener(OPEN_PAGE_SEARCH_EVENT, open);
    };
  }, []);

  const commands = useMemo<CommandItem[]>(() => {
    const all = isControl ? (controlGroup ? [controlGroup] : []) : groups;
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
  }, [groups, controlGroup, router, isControl]);

  const permittedRoutes = useMemo(() => new Set(groups.flatMap((group) => group.destinations.map((dest) => dest.route))), [groups]);
  const createActions = isControl ? [] : CREATE_ACTIONS.filter((action) => permittedRoutes.has(action.route));

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-3 md:px-5">
      <button
        id="console-navigation-toggle"
        type="button"
        onClick={onMenuClick}
        aria-label="Toggle navigation"
        aria-controls="console-navigation"
        aria-expanded={navigationOpen}
        className={`flex size-9 shrink-0 items-center justify-center rounded-md md:hidden ${quiet}`}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <ConsoleBreadcrumb viewer={viewer} groups={groups} controlGroup={controlGroup} surface={surface} />

      {isControl ? <PlatformBadge variant="primary" className="hidden lg:inline-flex">Control Board</PlatformBadge> : null}

      <EnvironmentSwitch environment={viewer.environment} />

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <span className="hidden 2xl:contents"><RuntimeSyncPill /></span>
        <button
          type="button"
          onClick={(event) => openSearch(event.currentTarget)}
          aria-haspopup="dialog"
          aria-label="Go to a page (⌘K)"
          className={`hidden h-9 w-52 items-center gap-2 rounded-md border border-border bg-background px-3 text-[13px] text-muted-foreground shadow-xs hover:bg-muted lg:flex 2xl:w-72 ${focus}`}
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Search connections, tools, runs, keys…</span>
          <kbd className="ml-auto rounded border border-border px-1 font-mono text-[11px]">⌘K</kbd>
        </button>
        <button type="button" onClick={(event) => openSearch(event.currentTarget)} aria-label="Search" aria-haspopup="dialog" className={`flex size-9 items-center justify-center rounded-md lg:hidden ${quiet}`}>
          <Search className="size-4" aria-hidden="true" />
        </button>

        <a href={DOCS_URL} target="_blank" rel="noopener noreferrer" aria-label="Docs" className={`hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium md:flex ${quiet}`}>
          <BookOpen className="size-4 xl:hidden" aria-hidden="true" /><span className="hidden xl:inline">Docs</span>
        </a>
        {!isControl && permittedRoutes.has("/integrate/marketplace") ? (
          <Link href="/integrate/marketplace" aria-label="Marketplace" className={`hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium md:flex ${quiet}`}>
            <Store className="size-4 xl:hidden" aria-hidden="true" /><span className="hidden xl:inline">Marketplace</span>
          </Link>
        ) : null}

        {!isControl ? (
          <button
            type="button"
            onClick={onTwinClick}
            aria-label="Toggle Twin"
            aria-expanded={twinOpen}
            aria-controls="console-twin"
            className={`flex h-9 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium ${twinOpen ? "bg-[#EFF6FF] text-[#1D4ED8]" : quiet}`}
          >
            <Bot className="size-4" aria-hidden="true" />
            <span className="hidden xl:inline">Twin</span>
          </button>
        ) : null}
        {!isControl ? <Link href="/activity" aria-label="Activity" title="Activity" className={`hidden size-9 items-center justify-center rounded-md sm:flex ${quiet}`}>
          <Bell className="size-4" aria-hidden="true" />
        </Link> : null}
        <span className="contents [&_button]:size-9 [&_button]:rounded-md [&_button]:border-0 [&_button]:bg-transparent [&_button]:text-muted-foreground [&_button]:shadow-none [&_button:hover]:bg-muted">
          <ThemeToggle />
        </span>

        {createActions.length ? (
          <div ref={createRef} className="relative ml-1" onKeyDown={(event) => {
            if (event.key === "Escape" && createOpen) { setCreateOpen(false); createButton.current?.focus(); }
          }}>
            <Button ref={createButton} type="button" size="sm" onClick={() => setCreateOpen((value) => !value)} aria-haspopup="menu" aria-expanded={createOpen}
              className="h-9 font-semibold shadow-sm">
              <Plus className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Create</span>
              <ChevronDown className="hidden size-3.5 sm:block" aria-hidden="true" />
            </Button>
            {createOpen ? (
              <ul role="menu" aria-label="Create" className="absolute right-0 top-full z-50 mt-1 w-56 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                {createActions.map((action) => (
                  <li key={action.route} role="none">
                    <Link role="menuitem" href={action.route} onClick={() => setCreateOpen(false)} className={`flex h-8 items-center rounded px-2 text-[13px] hover:bg-muted ${focus}`}>{action.label}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      {commandOpen
        ? createPortal(
            <dialog
              ref={searchDialog}
              aria-label="Console search"
              className="fixed inset-x-0 top-[12vh] mx-auto max-h-[75dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover text-popover-foreground shadow-lg backdrop:bg-black/30"
              onCancel={(event) => { event.preventDefault(); setCommandOpen(false); }}
              onClick={(event) => { if (event.target === event.currentTarget) setCommandOpen(false); }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 px-3 py-1">
                  <p className="text-sm font-medium">Search workspace pages</p>
                  <button type="button" aria-label="Close search" className={`grid size-11 place-items-center rounded-md ${quiet}`} onClick={() => setCommandOpen(false)}>
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <CommandBar items={commands} placeholder="Go to a page" emptyMessage="No matching page." />
              </div>
            </dialog>,
            document.body,
          )
        : null}
    </header>
  );
}

/**
 * The environment that answered this session. Development and production are the two active
 * environments (AGENTS.md, 2026-10-28); each is served from its own host, so this shows which
 * one you are in rather than switching it.
 */
export function EnvironmentSwitch({ environment }: { environment: ViewerFacts["environment"] }) {
  const options: { id: ViewerFacts["environment"]; label: string }[] = [
    { id: "production", label: "Production" },
    { id: "development", label: "Development" },
  ];
  return (
    <div role="group" aria-label="Environment" title="Each environment is served from its own host."
      className="hidden shrink-0 items-center rounded-md border border-border bg-muted p-0.5 xl:flex">
      {options.map((option) => {
        const current = option.id === environment;
        return (
          <span key={option.id} aria-current={current ? "true" : undefined}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium ${current ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
            {current ? <span className={`size-1.5 shrink-0 rounded-full ${option.id === "production" ? "bg-success" : "bg-warning"}`} aria-hidden="true" /> : null}
            {option.label}
          </span>
        );
      })}
    </div>
  );
}

/** Where the viewer is: organization › workspace › module › page, from the same server-filtered navigation. */
export function ConsoleBreadcrumb({ viewer, groups, controlGroup, surface }: {
  viewer: Pick<ViewerFacts, "tenantId" | "workspaceId">;
  groups: NavGroup[];
  controlGroup: NavGroup | null;
  surface: ViewerFacts["surface"];
}) {
  const pathname = usePathname() ?? "/";
  const isControl = surface === "internal-control";
  const pool = isControl && controlGroup ? [controlGroup] : groups;
  const groupId = activeConsoleGroup(pathname, pool);
  const group = pool.find((entry) => entry.id === groupId) ?? null;
  const page = group?.destinations
    .filter((destination) => matchesConsoleRoute(pathname, destination.route))
    .sort((a, b) => b.route.length - a.route.length)[0] ?? null;
  const parent = group?.destinations.find((destination) => destination.route === group.route) ?? null;
  const nested = Boolean(page && pathname !== page.route);
  const showGroup = Boolean(group && !(group.destinations.length === 1 && parent === page));
  const separator = <li aria-hidden="true"><ChevronRight className="size-3.5 shrink-0 text-muted-foreground" /></li>;
  const crumbLink = `rounded hover:text-foreground hover:underline ${focus}`;
  return (
    <nav aria-label="Current location" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
        {!isControl ? <>
          <li className="hidden max-w-36 truncate text-muted-foreground 2xl:block">{viewer.tenantId}</li>
          <li aria-hidden="true" className="hidden 2xl:block"><ChevronRight className="size-3.5 shrink-0 text-muted-foreground" /></li>
          <li className="hidden max-w-36 truncate text-muted-foreground 2xl:block">{viewer.workspaceId}</li>
          <li aria-hidden="true" className="hidden 2xl:block"><ChevronRight className="size-3.5 shrink-0 text-muted-foreground" /></li>
        </> : null}
        {showGroup && group ? (
          <li className="truncate text-muted-foreground">
            {!isControl && parent && parent !== page ? <Link href={parent.route} className={crumbLink}>{group.label}</Link> : group.label}
          </li>
        ) : !group ? <li className="truncate text-muted-foreground">{isControl ? "Legacy Control Board" : "Platform"}</li> : null}
        {page ? <>
          {showGroup || !group ? separator : null}
          <li aria-current={nested ? undefined : "page"} className="truncate font-semibold text-foreground">
            {nested ? <Link href={page.route} className={crumbLink}>{page.label}</Link> : page.label}
          </li>
          {nested ? <>
            {separator}
            <li aria-current="page" className="truncate text-foreground">Details</li>
          </> : null}
        </> : null}
      </ol>
    </nav>
  );
}
