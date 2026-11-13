"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "../lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group?: string;
  onSelect?: () => void;
}

export function CommandBar({
  items,
  placeholder = "Search…",
  emptyMessage = "No results.",
  className,
}: {
  items: CommandItem[];
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-lg border bg-popover text-popover-foreground shadow-md", className)}
    >
      <div className="flex items-center gap-2 border-b px-3">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls="iw-command-list"
          placeholder={placeholder}
          className="flex h-10 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div id="iw-command-list" role="listbox" className="max-h-72 overflow-y-auto p-1.5">
        {items.length === 0 ? (
          <p className="px-2.5 py-4 text-center text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          items.map((item) => (
            <button
              key={item.id}
              role="option"
              aria-selected="false"
              type="button"
              onClick={item.onSelect}
              className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
            >
              <span className="truncate">{item.label}</span>
              {item.hint ? (
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {item.hint}
                </span>
              ) : null}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export function CommandGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}
