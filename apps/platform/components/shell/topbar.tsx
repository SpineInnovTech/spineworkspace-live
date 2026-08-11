"use client";

import { Search, Bell, PanelRight } from "lucide-react";

export function Topbar({
  onToggleTwin,
  twinOpen,
}: {
  onToggleTwin: () => void;
  twinOpen: boolean;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex h-8 w-full max-w-sm items-center gap-2 rounded-md border border-border bg-card px-2.5">
          <Search className="size-3.5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search across workspace and tools…"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            aria-label="Search"
          />
          <kbd className="hidden rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground sm:block">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground lg:flex">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Spine healthy
        </span>
        <button
          type="button"
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
        </button>
        <button
          type="button"
          onClick={onToggleTwin}
          aria-pressed={twinOpen}
          className={`flex size-8 items-center justify-center rounded-md transition-colors hover:bg-accent ${
            twinOpen ? "text-primary" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Toggle Active Context panel"
        >
          <PanelRight className="size-4" />
        </button>
        <div
          className="ml-1 flex size-7 items-center justify-center rounded-full bg-secondary text-xs font-medium"
          aria-label="Account"
        >
          IW
        </div>
      </div>
    </header>
  );
}
